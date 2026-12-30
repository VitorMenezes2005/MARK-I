import type { Session } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import AuthForm from './AuthForm'
import Mural from './Mural'
import { supabase } from './supabase'

function App() {
  // undefined: ainda não se sabe se há sessão guardada no aparelho.
  const [session, setSession] = useState<Session | null>()

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, current) =>
      setSession(current),
    )
    return () => data.subscription.unsubscribe()
  }, [])

  return (
    <main>
      <h1>MARK I</h1>
      {session === undefined && <p>Carregando…</p>}
      {session === null && <AuthForm />}
      {session && (
        <>
          <div className="account">
            <span>{session.user.email}</span>
            <button
              type="button"
              // "local" sai só deste aparelho; o padrão sairia de todos.
              onClick={() => supabase.auth.signOut({ scope: 'local' })}
            >
              Sair
            </button>
          </div>
          {/* A key impede que as notas de uma conta fiquem na tela de outra. */}
          <Mural key={session.user.id} />
        </>
      )}
    </main>
  )
}

export default App
