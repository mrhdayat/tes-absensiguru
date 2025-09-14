"use client"
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

export default function AdminCMSPage() {
  const [sections, setSections] = useState<any[]>([])
  const [form, setForm] = useState({ key: '', title: '', content: '', order: 0 })
  const load = async()=>{ const d = await api<{sections:any[]}>("/api/cms/sections"); setSections(d.sections) }
  useEffect(()=>{ load() }, [])
  return (
    <main className="container-page py-8">
      <h1 className="text-2xl font-semibold">CMS Landing</h1>
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <div className="rounded border p-4">
          <h2 className="font-medium">Tambah Section</h2>
          <form className="mt-3 space-y-2" onSubmit={async(e)=>{e.preventDefault(); await api('/api/cms/sections',{method:'POST',body:JSON.stringify(form)}); setForm({key:'',title:'',content:'',order:0}); await load()}}>
            <input className="input input-bordered w-full" placeholder="Key" value={form.key} onChange={e=>setForm({...form,key:e.target.value})}/>
            <input className="input input-bordered w-full" placeholder="Title" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/>
            <textarea className="textarea textarea-bordered w-full" rows={6} placeholder="Content markdown" value={form.content} onChange={e=>setForm({...form,content:e.target.value})}/>
            <input type="number" className="input input-bordered w-full" placeholder="Order" value={form.order} onChange={e=>setForm({...form,order:Number(e.target.value)})}/>
            <button className="btn btn-primary">Simpan</button>
          </form>
        </div>
        <div className="rounded border p-4">
          <h2 className="font-medium mb-2">Sections</h2>
          <ul className="space-y-2">
            {sections.map(s => (
              <li key={s.id} className="rounded border p-2 flex justify-between items-center">
                <div>
                  <div className="font-medium">{s.key} — {s.title}</div>
                  <div className="text-xs text-slate-500">Order: {s.order}</div>
                </div>
                <button className="btn btn-xs" onClick={async()=>{await api('/api/cms/sections',{method:'DELETE',body:JSON.stringify({id:s.id})}); await load()}}>Hapus</button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  )
}
