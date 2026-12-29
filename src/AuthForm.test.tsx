import { AuthApiError, AuthRetryableFetchError } from '@supabase/supabase-js'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import AuthForm from './AuthForm'

const auth = vi.hoisted(() => ({
  signUp: vi.fn(),
  signInWithPassword: vi.fn(),
}))
vi.mock('./supabase', () => ({ supabase: { auth } }))

const email = 'ana@example.com'
const password = (length: number) => crypto.randomUUID().slice(0, length)
const emailField = () => screen.getByLabelText('E-mail')
const passwordField = () => screen.getByLabelText('Senha')

async function fill(
  mode: 'Entrar' | 'Criar conta',
  mail: string,
  pass: string,
) {
  const user = userEvent.setup()
  render(<AuthForm />)
  if (mode === 'Criar conta') {
    await user.click(screen.getByRole('button', { name: 'Criar uma conta' }))
  }
  if (mail) await user.type(emailField(), mail)
  await user.type(passwordField(), pass)
  await user.click(screen.getByRole('button', { name: mode }))
}

beforeEach(() => {
  auth.signUp.mockReset().mockResolvedValue({ error: null })
  auth.signInWithPassword.mockReset().mockResolvedValue({ error: null })
})

test('CA-01: senha com 7 caracteres mostra erro no campo e não envia', async () => {
  await fill('Criar conta', email, password(7))
  expect(passwordField()).toHaveAccessibleDescription(
    'Use uma senha com no mínimo 8 caracteres.',
  )
  expect(passwordField()).toBeInvalid()
  expect(auth.signUp).not.toHaveBeenCalled()
})

test('CA-01: e-mail válido e senha com 8 caracteres são enviados', async () => {
  const pass = password(8)
  await fill('Criar conta', email, pass)
  expect(auth.signUp).toHaveBeenCalledExactlyOnceWith({ email, password: pass })
})

test.each(['', 'ana'])(
  'CA-01: e-mail inválido (%j) mostra erro no campo e não envia',
  async (mail) => {
    await fill('Criar conta', mail, password(8))
    expect(emailField()).toHaveAccessibleDescription('Digite um e-mail válido.')
    expect(auth.signUp).not.toHaveBeenCalled()
  },
)

test('CA-01: e-mail já cadastrado mostra erro no campo', async () => {
  auth.signUp.mockResolvedValue({
    error: new AuthApiError('', 422, 'user_already_exists'),
  })
  await fill('Criar conta', email, password(8))
  expect(emailField()).toHaveAccessibleDescription(
    'Este e-mail já tem conta. Entre com ele.',
  )
})

test('senha acima do limite do Supabase mostra erro no campo', async () => {
  auth.signUp.mockResolvedValue({
    error: new AuthApiError(
      'Password cannot be longer than 72 characters',
      400,
      'validation_failed',
    ),
  })
  await fill('Criar conta', email, password(36).repeat(3))
  expect(passwordField()).toHaveAccessibleDescription(
    'Use uma senha com no máximo 72 caracteres.',
  )
})

test('CA-03: login recusado mostra a mensagem única', async () => {
  auth.signInWithPassword.mockResolvedValue({
    error: new AuthApiError('', 400, 'invalid_credentials'),
  })
  await fill('Entrar', email, password(7))
  expect(screen.getByRole('alert')).toHaveTextContent(
    'E-mail ou senha incorretos.',
  )
})

test('falha de conexão mostra aviso e mantém o que foi digitado', async () => {
  const pass = password(8)
  auth.signInWithPassword.mockResolvedValue({
    error: new AuthRetryableFetchError('', 0),
  })
  await fill('Entrar', email, pass)
  expect(screen.getByRole('alert')).toHaveTextContent(
    'Não foi possível conectar',
  )
  expect(emailField()).toHaveValue(email)
  expect(passwordField()).toHaveValue(pass)
  expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled()
})
