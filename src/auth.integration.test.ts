import { createClient } from '@supabase/supabase-js'
import { expect, test } from 'vitest'

// Cada cliente faz o papel de um aparelho.
const device = () =>
  createClient(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  ).auth

const randomText = (length: number) => crypto.randomUUID().slice(0, length)
const newAccount = (passwordLength = 8) => ({
  email: `${crypto.randomUUID()}@example.com`,
  password: randomText(passwordLength),
})

test('CA-01: cadastro cria a conta e já devolve a sessão', async () => {
  const account = newAccount()
  const { data, error } = await device().signUp(account)
  expect(error).toBeNull()
  expect(data.session?.user.email).toBe(account.email)
  expect((await device().signInWithPassword(account)).error).toBeNull()
})

test('CA-01: o servidor recusa senha com 7 caracteres e não cria a conta', async () => {
  const account = newAccount(7)
  const { error } = await device().signUp(account)
  expect(error?.code).toBe('weak_password')
  const login = await device().signInWithPassword(account)
  expect(login.error?.code).toBe('invalid_credentials')
})

test('CA-01: e-mail repetido é recusado e a senha original continua valendo', async () => {
  const account = newAccount()
  await device().signUp(account)
  const repeated = await device().signUp({
    ...account,
    password: randomText(12),
  })
  expect(repeated.error?.code).toBe('user_already_exists')
  expect(repeated.data.session).toBeNull()
  expect((await device().signInWithPassword(account)).error).toBeNull()
})

test('CA-03: e-mail inexistente e senha errada devolvem o mesmo erro', async () => {
  const account = newAccount()
  await device().signUp(account)
  const unknown = await device().signInWithPassword(newAccount())
  const wrong = await device().signInWithPassword({
    ...account,
    password: randomText(12),
  })
  expect(wrong.error?.code).toBe('invalid_credentials')
  expect(unknown.error?.code).toBe(wrong.error?.code)
  expect(unknown.error?.message).toBe(wrong.error?.message)
})

test('sair encerra a sessão só neste aparelho', async () => {
  const account = newAccount()
  const [phone, computer] = [device(), device()]
  const { data } = await phone.signUp(account)
  await computer.signInWithPassword(account)

  expect((await phone.signOut({ scope: 'local' })).error).toBeNull()

  expect((await phone.getSession()).data.session).toBeNull()
  const revoked = await device().refreshSession({
    refresh_token: data.session!.refresh_token,
  })
  expect(revoked.error).not.toBeNull()
  expect((await computer.refreshSession()).error).toBeNull()
})
