import {
  isAuthRetryableFetchError,
  type AuthError,
} from '@supabase/supabase-js'
import { useState, type FormEvent } from 'react'
import { supabase } from './supabase'

type Errors = { email?: string; password?: string; form?: string }

const MIN_PASSWORD = 8
const SHORT_PASSWORD = `Use uma senha com no mínimo ${MIN_PASSWORD} caracteres.`

function explain(error: AuthError): Errors {
  if (isAuthRetryableFetchError(error)) {
    return {
      form: 'Não foi possível conectar. Confira a internet e tente de novo.',
    }
  }
  // O Supabase usa o mesmo código para outros campos; só o texto diferencia.
  if (error.code === 'validation_failed' && /password/i.test(error.message)) {
    return { password: 'Use uma senha com no máximo 72 caracteres.' }
  }
  switch (error.code) {
    case 'invalid_credentials':
      return { form: 'E-mail ou senha incorretos.' }
    case 'user_already_exists':
    case 'email_exists':
      return { email: 'Este e-mail já tem conta. Entre com ele.' }
    case 'weak_password':
      return { password: SHORT_PASSWORD }
    case 'over_request_rate_limit':
      return { form: 'Muitas tentativas. Espere alguns minutos.' }
    default:
      return { form: 'Algo deu errado. Confira os dados e tente de novo.' }
  }
}

export default function AuthForm() {
  const [creating, setCreating] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [sending, setSending] = useState(false)
  const action = creating ? 'Criar conta' : 'Entrar'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = event.currentTarget.elements
    const emailInput = fields.namedItem('email') as HTMLInputElement
    const email = emailInput.value.trim()
    const password = (fields.namedItem('password') as HTMLInputElement).value

    const found: Errors = {}
    if (!emailInput.validity.valid) found.email = 'Digite um e-mail válido.'
    if (creating && password.length < MIN_PASSWORD) {
      found.password = SHORT_PASSWORD
    } else if (!password) {
      found.password = 'Digite a senha.'
    }
    setErrors(found)
    if (found.email || found.password) return

    setSending(true)
    const { error } = creating
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password })
    setSending(false)
    // No sucesso, o App recebe a sessão e troca de tela.
    if (error) setErrors(explain(error))
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <h2>{action}</h2>

      <label htmlFor="email">E-mail</label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="username"
        required
        aria-invalid={Boolean(errors.email)}
        aria-describedby="email-error"
      />
      <p id="email-error" className="error">
        {errors.email}
      </p>

      <label htmlFor="password">Senha</label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete={creating ? 'new-password' : 'current-password'}
        required
        aria-invalid={Boolean(errors.password)}
        aria-describedby="password-error"
      />
      <p id="password-error" className="error">
        {errors.password}
      </p>

      <p role="alert" className="error">
        {errors.form}
      </p>
      <button type="submit" disabled={sending}>
        {action}
      </button>
      <button
        type="button"
        className="link"
        disabled={sending}
        onClick={() => {
          setCreating(!creating)
          setErrors({})
        }}
      >
        {creating ? 'Já tenho conta' : 'Criar uma conta'}
      </button>
    </form>
  )
}
