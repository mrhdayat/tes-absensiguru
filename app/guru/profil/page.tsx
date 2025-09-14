"use client"
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

export default function ProfilPage() {
  const [user, setUser] = useState<any>(null)
  const [display_name, setDisplayName] = useState('')
  const [avatar_url, setAvatarUrl] = useState('')
  useEffect(()=>{ api<{user:any}>("/api/profile").then(d=>{ setUser(d.user); setDisplayName(d.user?.profile?.display_name||''); setAvatarUrl(d.user?.profile?.avatar_url||'') }) },[])
  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; if(!f) return; const fd = new FormData(); fd.append('file', f); const res = await fetch('/api/upload',{method:'POST',body:fd}); const d = await res.json(); if(res.ok) setAvatarUrl(d.url) }
  return (
    <main className="container-page py-8">
      <h1 className="text-2xl font-semibold">Profil</h1>
      <div className="mt-4 rounded border p-4 space-y-2">
        <div className="flex items-center gap-3">
          {avatar_url && <img src={avatar_url} alt="avatar" className="h-12 w-12 rounded-full"/>}
          <input type="file" className="file-input file-input-bordered" onChange={onUpload}/>
        </div>
        <input className="input input-bordered w-full" placeholder="Nama Tampilan" value={display_name} onChange={e=>setDisplayName(e.target.value)}/>
        <button className="btn btn-primary" onClick={async()=>{ await api('/api/profile',{method:'PATCH',body:JSON.stringify({display_name,avatar_url})}); }}>Simpan</button>
      </div>
    </main>
  )
}
