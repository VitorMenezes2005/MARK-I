import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import App from './App'

type Listener = (event: string, session: unknown) => void

// Imita o Supabase: avisa a tela sempre que a sessão muda.
const auth = vi.hoisted(() => {
  let notify: Listener = () => {}
  const enter = async ({ email }: { email: string }) => {
    notify('SIGNED_IN', { user: { email } })
    return { error: null }
  }
  return {
    onAuthStateChange: (listener: Listener) => {
      notify = listener
      listener('INITIAL_SESSION', null)
      return { data: { subscription: { unsubscribe: () => {} } } }
    },
    signUp: enter,
    signInWithPassword: enter,
    signOut: vi.fn(async () => {
      notify('SIGNED_OUT', null)
      return { error: null }
    }),
  }
})
vi.mock('./supabase', () => ({ supabase: { auth } }))
vi.mock('./Mural', () => ({ default: () => <p>mural</p> }))

const email = 'ana@example.com'

async function submit(button: string) {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('E-mail'), email)
  await user.type(screen.getByLabelText('Senha'), crypto.randomUUID())
  await user.click(screen.getByRole('button', { name: button }))
}

beforeEach(() => {
  render(<App />)
})

test('mostra o título MARK I', () => {
  expect(
    screen.getByRole('heading', { level: 1, name: 'MARK I' }),
  ).toBeInTheDocument()
})

test('CA-01: depois do cadastro mostra o e-mail e o botão Sair', async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Criar uma conta' }))
  await submit('Criar conta')
  expect(screen.getByText(email)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Sair' })).toBeInTheDocument()
})

test('entrar mostra a área logada, e Sair volta ao login', async () => {
  expect(screen.queryByText('mural')).not.toBeInTheDocument()
  await submit('Entrar')
  expect(screen.getByText(email)).toBeInTheDocument()
  expect(screen.getByText('mural')).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
  expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' })
  expect(screen.getByRole('button', { name: 'Entrar' })).toBeInTheDocument()
  expect(screen.queryByText(email)).not.toBeInTheDocument()
  expect(screen.queryByText('mural')).not.toBeInTheDocument()
})
