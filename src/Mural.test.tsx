import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import Mural from './Mural'

const { list, insert } = vi.hoisted(() => ({ list: vi.fn(), insert: vi.fn() }))
vi.mock('./supabase', () => ({
  supabase: {
    from: () => ({
      select: () => ({ order: () => ({ order: () => ({ limit: list }) }) }),
      insert,
    }),
  },
}))

const offline = { data: null, error: { message: 'falha' }, status: 0 }
const NO_CONNECTION =
  'Não foi possível conectar. Confira a internet e tente de novo.'
const sentNote = (call: number) => insert.mock.calls[call]![0]
const field = () => screen.getByLabelText('Nova nota')
const cards = () =>
  screen.queryAllByRole('listitem').map((card) => card.textContent)

// fireEvent, porque digitar 5.000 letras uma a uma é lento.
async function send(body: string) {
  fireEvent.change(field(), { target: { value: body } })
  await userEvent.click(screen.getByRole('button', { name: 'Enviar' }))
}

beforeEach(() => {
  list.mockReset().mockResolvedValue({
    data: [{ id: 'antiga', body: 'nota antiga' }],
    error: null,
    status: 200,
  })
  insert.mockReset().mockResolvedValue({ error: null, status: 201 })
})

test('CA-05: a nota enviada vira o primeiro cartão e o campo é limpo', async () => {
  render(<Mural />)
  await screen.findByText('nota antiga')
  const body = '  linha 1\nlinha 2 '
  await send(body)
  expect(cards()).toEqual([body, 'nota antiga'])
  expect(field()).toHaveValue('')
  expect(insert).toHaveBeenCalledExactlyOnceWith({
    id: expect.any(String),
    body,
  })

  await send('terceira')
  expect(cards()).toEqual(['terceira', body, 'nota antiga'])
  expect(sentNote(1).id).not.toBe(sentNote(0).id)
})

test.each([
  ['5.000 caracteres', 'a'.repeat(5000)],
  ['5.000 emojis', '😀'.repeat(5000)],
])('CA-05: %s são enviados', async (_name, body) => {
  render(<Mural />)
  await send(body)
  expect(insert).toHaveBeenCalledOnce()
})

test.each([
  ['texto vazio', '', 'Escreva algo na nota.'],
  ['só espaços', ' \n ', 'Escreva algo na nota.'],
  [
    '5.001 caracteres',
    'a'.repeat(5001),
    'Use no máximo 5.000 caracteres. Este texto tem 5.001.',
  ],
])(
  'CA-06: %s mostra erro no campo, mantém o texto e não envia',
  async (_name, body, message) => {
    render(<Mural />)
    await send(body)
    expect(field()).toHaveAccessibleDescription(message)
    expect(field()).toBeInvalid()
    expect(field()).toHaveValue(body)
    expect(insert).not.toHaveBeenCalled()
  },
)

test('falha ao enviar avisa, mantém o texto e reenvia com o mesmo id', async () => {
  render(<Mural />)
  await screen.findByText('nota antiga')
  insert.mockResolvedValueOnce(offline)
  await send('minha ideia')
  expect(screen.getByRole('alert')).toHaveTextContent(NO_CONNECTION)
  expect(field()).toHaveValue('minha ideia')
  expect(cards()).toEqual(['nota antiga'])

  await userEvent.click(screen.getByRole('button', { name: 'Enviar' }))
  expect(cards()).toEqual(['minha ideia', 'nota antiga'])
  expect(screen.getByRole('alert')).toBeEmptyDOMElement()
  expect(sentNote(1)).toEqual(sentNote(0))
})

test('nota enviada antes de o mural carregar não aparece duas vezes', async () => {
  let finish = (_result: unknown) => {}
  list.mockReturnValue(new Promise((resolve) => (finish = resolve)))
  render(<Mural />)
  await send('rápida')
  const { id } = sentNote(0)
  finish({
    data: [
      { id, body: 'rápida' },
      { id: 'antiga', body: 'nota antiga' },
    ],
    error: null,
    status: 200,
  })
  await screen.findByText('nota antiga')
  expect(cards()).toEqual(['rápida', 'nota antiga'])
})

test('falha ao carregar avisa e permite tentar de novo', async () => {
  list.mockResolvedValueOnce(offline)
  render(<Mural />)
  const retry = await screen.findByRole('button', { name: 'Tentar de novo' })
  expect(screen.queryByText('Nenhuma nota ainda.')).not.toBeInTheDocument()
  await userEvent.click(retry)
  await waitFor(() => expect(cards()).toEqual(['nota antiga']))
})

test('mural sem notas mostra que está vazio', async () => {
  list.mockResolvedValue({ data: [], error: null, status: 200 })
  render(<Mural />)
  expect(await screen.findByText('Nenhuma nota ainda.')).toBeInTheDocument()
})

test.each([
  [999, false],
  [1000, true],
])('com %i notas, o aviso de limite aparece: %s', async (total, shown) => {
  const data = Array.from({ length: total }, (_, i) => ({
    id: String(i),
    body: `nota ${i}`,
  }))
  list.mockResolvedValue({ data, error: null, status: 200 })
  render(<Mural />)
  await screen.findByText('nota 0')
  expect(list).toHaveBeenCalledWith(1000)
  expect(screen.queryAllByText(/só as 1\.000 notas mais novas/)).toHaveLength(
    shown ? 1 : 0,
  )
})
