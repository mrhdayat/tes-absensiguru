"use client"
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

export default function BrandingPage() {
  const [branding, setBranding] = useState<any>({ title: '', colors: { primary: '#0D47A1', gold: '#D4AF37' }, logoUrl: '', faviconUrl: '' })
  const load = async()=>{ const d = await api<{branding:any}>("/api/branding"); setBranding({ ...branding, ...d.branding }) }
  useEffect(()=>{ load() }, [])
  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>, key: 'logoUrl'|'faviconUrl') => {
    const file = e.target.files?.[0]; if(!file) return; const fd = new FormData(); fd.append('file', file)
    const res = await fetch('/api/upload', { method: 'POST', body: fd })
    const data = await res.json(); if(res.ok) setBranding((b:any)=>({ ...b, [key]: data.url }))
  }
  return (
    <main className="container-page py-8">
      <h1 className="text-2xl font-semibold">Branding</h1>
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <div className="rounded border p-4 space-y-2">
          <input className="input input-bordered w-full" placeholder="Judul" value={branding.title} onChange={e=>setBranding({...branding,title:e.target.value})}/>
          <label className="text-sm">Warna Utama</label>
          <input className="input input-bordered" type="color" value={branding.colors?.primary || '#0D47A1'} onChange={e=>setBranding({...branding,colors:{...branding.colors,primary:e.target.value}})}/>
          <label className="text-sm">Warna Emas</label>
          <input className="input input-bordered" type="color" value={branding.colors?.gold || '#D4AF37'} onChange={e=>setBranding({...branding,colors:{...branding.colors,gold:e.target.value}})}/>
          <div className="flex items-center gap-2">
            <input type="file" className="file-input file-input-bordered" onChange={(e)=>onUpload(e,'logoUrl')}/>
            {branding.logoUrl && <img src={branding.logoUrl} alt="logo" className="h-10"/>}
          </div>
          <div className="flex items-center gap-2">
            <input type="file" className="file-input file-input-bordered" onChange={(e)=>onUpload(e,'faviconUrl')}/>
            {branding.faviconUrl && <img src={branding.faviconUrl} alt="favicon" className="h-10"/>}
          </div>
          <button className="btn btn-primary" onClick={async()=>{ await api('/api/branding',{method:'POST',body:JSON.stringify(branding)}); }}>Simpan</button>
        </div>
      </div>
    </main>
  )
}
