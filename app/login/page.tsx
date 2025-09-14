"use client"
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const res = await signIn('credentials', { redirect: false, email, password })
    setLoading(false)
    if (res?.ok) router.push('/dashboard')
    else alert(res?.error || 'Login gagal')
  }

  return (
    <main className="container-page py-16" id="content">
      <div className="mx-auto max-w-md">
        <h1 className="text-2xl font-semibold">Login</h1>
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="text-sm">Email</span>
            <input type="email" required className="mt-1 w-full rounded-md border px-3 py-2" value={email} onChange={(e)=>setEmail(e.target.value)} />
          </label>
          <label className="block">
            <span className="text-sm">Password</span>
            <input type="password" required className="mt-1 w-full rounded-md border px-3 py-2" value={password} onChange={(e)=>setPassword(e.target.value)} />
          </label>
          <button className="btn-primary w-full" disabled={loading}>{loading? 'Memproses...' : 'Masuk'}</button>
        </form>
      </div>
    </main>
  )
}
