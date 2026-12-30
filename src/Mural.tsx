import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from './supabase'

type Note = { id: string; body: string }
type Errors = { body?: string; form?: string }

const MAX_BODY = 5000
// O Supabase devolve no máximo 1.000 linhas por consulta, por padrão.
const MAX_NOTES = 1000

function check(body: string) {
  if (!body.trim()) return 'Escreva algo na nota.'
  // Conta como o Postgres: um emoji simples vale 1, e não 2 como no length.
  const size = [...body].length
  if (size > MAX_BODY) {
    const [max, current] = [MAX_BODY, size].map((n) =>
      n.toLocaleString('pt-BR', { useGrouping: 'always' }),
    )
    return `Use no máximo ${max} caracteres. Este texto tem ${current}.`
  }
}

// O supabase-js devolve status 0 quando o pedido não chega ao servidor.
const explain = (status: number) =>
  status === 0
    ? 'Não foi possível conectar. Confira a internet e tente de novo.'
    : 'Algo deu errado. Tente de novo.'

export default function Mural() {
  // undefined: carregando.
  const [loaded, setLoaded] = useState<Note[]>()
  const [loadError, setLoadError] = useState<string>()
  const [attempt, setAttempt] = useState(0)
  // Separadas das carregadas, para enviar sem esperar o mural.
  const [sent, setSent] = useState<Note[]>([])
  // O mesmo id vale até a confirmação, para o reenvio não duplicar (ADR 0009).
  const [id, setId] = useState<string>(() => crypto.randomUUID())
  const [errors, setErrors] = useState<Errors>({})
  const [sending, setSending] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      const { data, error, status } = await supabase
        .from('notes')
        .select('id, body')
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .limit(MAX_NOTES)
      if (!active) return
      if (error) setLoadError(explain(status))
      else setLoaded(data)
    }
    void load()
    return () => {
      active = false
    }
  }, [attempt])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const body = (form.elements.namedItem('body') as HTMLTextAreaElement).value

    const invalid = check(body)
    setErrors({ body: invalid })
    if (invalid) return

    setSending(true)
    const { error, status } = await supabase.from('notes').insert({ id, body })
    setSending(false)
    if (error) {
      setErrors({ form: explain(status) })
      return
    }
    setSent((notes) => [{ id, body }, ...notes])
    setId(crypto.randomUUID())
    form.reset()
  }

  const notes = [
    ...sent,
    ...(loaded ?? []).filter((note) => !sent.some(({ id }) => id === note.id)),
  ]

  return (
    <>
      <form noValidate onSubmit={handleSubmit}>
        <label htmlFor="body">Nova nota</label>
        {/* Sem maxLength: ele cortaria um texto colado sem avisar. */}
        <textarea
          id="body"
          name="body"
          rows={4}
          required
          readOnly={sending}
          aria-invalid={Boolean(errors.body)}
          aria-describedby="body-error"
        />
        <p id="body-error" className="error">
          {errors.body}
        </p>
        <p role="alert" className="error">
          {errors.form}
        </p>
        <button type="submit" disabled={sending}>
          Enviar
        </button>
      </form>

      <h2>Mural</h2>
      {loadError && (
        <>
          <p className="error">{loadError}</p>
          <button
            type="button"
            onClick={() => {
              setLoadError(undefined)
              setAttempt(attempt + 1)
            }}
          >
            Tentar de novo
          </button>
        </>
      )}
      {!loaded && !loadError && <p>Carregando…</p>}
      {loaded && notes.length === 0 && <p>Nenhuma nota ainda.</p>}
      <ul className="mural">
        {notes.map((note) => (
          <li key={note.id}>{note.body}</li>
        ))}
      </ul>
      {loaded && loaded.length >= MAX_NOTES && (
        <p>
          O mural mostra só as 1.000 notas mais novas. As mais antigas continuam
          salvas.
        </p>
      )}
    </>
  )
}
