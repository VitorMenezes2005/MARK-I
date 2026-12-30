import { createClient } from '@supabase/supabase-js'
import { beforeAll, beforeEach, expect, test } from 'vitest'

const device = () =>
  createClient(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  )

const [ana, bia, visitor] = [device(), device(), device()]
let anaId: string
let note: { id: string; body: string }

async function signUp(client: typeof ana) {
  const { data, error } = await client.auth.signUp({
    email: `${crypto.randomUUID()}@example.com`,
    password: crypto.randomUUID(),
  })
  expect(error).toBeNull()
  return data.user!.id
}

const newNote = (body = `nota ${crypto.randomUUID()}`) => ({
  id: crypto.randomUUID() as string,
  body,
})

// Relê como a dona: a nota precisa existir e estar igual.
async function expectNoteIntact() {
  const { data } = await ana.from('notes').select('id, body').eq('id', note.id)
  expect(data).toEqual([note])
}

beforeAll(async () => {
  anaId = await signUp(ana)
  await signUp(bia)
})

beforeEach(async () => {
  note = newNote()
  expect((await ana.from('notes').insert(note)).error).toBeNull()
  await expectNoteIntact()
})

test('CA-05: a nota mais nova vem primeiro', async () => {
  const newer = newNote()
  expect((await ana.from('notes').insert(newer)).error).toBeNull()
  const { data } = await ana
    .from('notes')
    .select('id, body')
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
  expect(data?.slice(0, 2)).toEqual([newer, note])
})

test.each([
  ['1 caractere', 'a'],
  ['5.000 caracteres', 'a'.repeat(5000)],
  ['5.000 emojis', '😀'.repeat(5000)],
])('CA-05: aceita %s', async (_name, body) => {
  const { data, error } = await ana
    .from('notes')
    .insert(newNote(body))
    .select('body')
    .single()
  expect(error).toBeNull()
  expect(data?.body).toBe(body)
})

test.each([
  ['texto vazio', ''],
  ['só espaços e quebras de linha', ' \n\t '],
  ['5.001 caracteres', 'a'.repeat(5001)],
])('CA-06: o banco recusa %s', async (_name, body) => {
  const { error } = await ana.from('notes').insert(newNote(body))
  expect(error?.code).toBe('23514')
})

test('CA-26: B não lê a nota de A', async () => {
  const own = newNote()
  expect((await bia.from('notes').insert(own)).error).toBeNull()

  const list = await bia.from('notes').select('id')
  expect(list.data).toContainEqual({ id: own.id })
  expect(list.data).not.toContainEqual({ id: note.id })

  const byId = await bia.from('notes').select('id').eq('id', note.id)
  expect(byId.error).toBeNull()
  expect(byId.data).toEqual([])
})

test('CA-26: B não edita a nota de A', async () => {
  await bia.from('notes').update({ body: 'invadida' }).eq('id', note.id)
  await expectNoteIntact()
})

test('CA-26: B não apaga a nota de A', async () => {
  await bia.from('notes').delete().eq('id', note.id)
  await expectNoteIntact()
})

test('CA-26: B não cria nota em nome de A', async () => {
  const forged = newNote()
  const { error } = await bia
    .from('notes')
    .insert({ ...forged, user_id: anaId })
  expect(error?.message).toContain('row-level security')

  const { data } = await ana.from('notes').select('id').eq('id', forged.id)
  expect(data).toEqual([])
})

test('CA-27: sem login, nenhuma nota é lida', async () => {
  const { data, error } = await visitor.from('notes').select('id')
  expect(error?.code).toBe('42501')
  expect(data).toBeNull()
})

test('CA-27: sem login, não cria, não edita e não apaga nota', async () => {
  const forged = newNote()
  const notes = () => visitor.from('notes')
  const created = await notes().insert({ ...forged, user_id: anaId })
  const edited = await notes().update({ body: 'invadida' }).eq('id', note.id)
  const deleted = await notes().delete().eq('id', note.id)
  for (const { error } of [created, edited, deleted]) {
    expect(error?.code).toBe('42501')
  }

  await expectNoteIntact()
  const { data } = await ana.from('notes').select('id').eq('id', forged.id)
  expect(data).toEqual([])
})
