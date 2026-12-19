'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { createBrowserSupabase } from '@/lib/supabase/browser'

export default function LoginPage() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const f = new FormData(e.currentTarget)
    const { error } = await createBrowserSupabase().auth.signInWithPassword({
      email: String(f.get('email')),
      password: String(f.get('password')),
    })
    setBusy(false)
    if (error) return setError('Email atau password salah')
    router.replace('/admin')
    router.refresh()
  }

  return (
    <main className="wrap admin-login">
      <form className="pricebox" onSubmit={onSubmit}>
        <h1>Masuk Admin</h1>
        {!configured && <p className="form-error">Supabase belum diatur. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY.</p>}
        <label className="field"><span>Email</span><input name="email" type="email" required autoComplete="email" /></label>
        <label className="field"><span>Password</span><input name="password" type="password" required autoComplete="current-password" /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn btn-gold" disabled={busy || !configured}>{busy ? 'Memproses…' : 'Masuk'}</button>
      </form>
    </main>
  )
}
