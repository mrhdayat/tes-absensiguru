"use client"
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

export default function GuruCrudPage() {
  const [list, setList] = useState<any[]>([])
  const [form, setForm] = useState({ nip: '', pin: '', category: 'GTT', active: true })
  const load = async ()=>{ const d = await api<{teachers:any[]}>("/api/teachers"); setList(d.teachers) }
  useEffect(()=>{ load() }, [])
  return (
    <main className="container-page py-8">
      <h1 className="text-2xl font-semibold">CRUD Guru</h1>
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <div className="rounded border p-4">
          <h2 className="font-medium">Tambah Guru</h2>
          <form className="mt-3 space-y-2" onSubmit={async (e)=>{e.preventDefault(); await api('/api/teachers',{method:'POST',body:JSON.stringify(form)}); setForm({nip:'',pin:'',category:'GTT',active:true}); await load()}}>
            <input className="input input-bordered w-full" placeholder="NIP" value={form.nip} onChange={e=>setForm({...form,nip:e.target.value})}/>
            <input className="input input-bordered w-full" placeholder="PIN" value={form.pin} onChange={e=>setForm({...form,pin:e.target.value})}/>
            <select className="select select-bordered w-full" value={form.category} onChange={e=>setForm({...form,category:e.target.value as any})}>
              <option value="GTT">GTT</option>
              <option value="HONORER">HONORER</option>
            </select>
            <label className="label cursor-pointer justify-start gap-2"><input type="checkbox" className="checkbox" checked={form.active} onChange={e=>setForm({...form,active:e.target.checked})}/> Aktif</label>
            <button className="btn btn-primary">Simpan</button>
          </form>
        </div>
        <div className="rounded border p-4">
          <h2 className="font-medium mb-2">Daftar Guru</h2>
          <table className="table w-full">
            <thead><tr><th>NIP</th><th>Kategori</th><th>Aktif</th><th>Aksi</th></tr></thead>
            <tbody>
              {list.map(t => (
                <tr key={t.id}>
                  <td>{t.nip}</td><td>{t.category}</td><td>{t.active? 'Ya':'Tidak'}</td>
                  <td><button className="btn btn-xs" onClick={async()=>{await api('/api/teachers',{method:'DELETE',body:JSON.stringify({id:t.id})}); await load()}}>Hapus</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  )
}
