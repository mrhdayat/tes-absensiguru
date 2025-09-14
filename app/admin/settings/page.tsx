"use client"
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

export default function AdminSettingsPage() {
  const [rules, setRules] = useState<any[]>([])
  const [holidays, setHolidays] = useState<any[]>([])
  const [rform, setRform] = useState({ type: 'GLOBAL', day_of_week: 1, masuk_at: '07:30', pulang_at: '15:15', tolerance_min: 10 })
  const [hform, setHform] = useState({ date: '', name: '', scope: 'SCHOOL', is_school_closed: true })
  const load = async()=>{ const r = await api<{rules:any[]}>("/api/settings/rules"); setRules(r.rules); const h = await api<{holidays:any[]}>("/api/settings/holidays"); setHolidays(h.holidays) }
  useEffect(()=>{ load() }, [])
  return (
    <main className="container-page py-8">
      <h1 className="text-2xl font-semibold">Pengaturan</h1>
      <div className="grid gap-6 md:grid-cols-2 mt-4">
        <div className="rounded border p-4">
          <h2 className="font-medium">Aturan Absensi</h2>
          <form className="mt-3 space-y-2" onSubmit={async(e)=>{e.preventDefault(); await api('/api/settings/rules',{method:'POST',body:JSON.stringify(rform)}); setRform({ type: 'GLOBAL', day_of_week: 1, masuk_at: '07:30', pulang_at: '15:15', tolerance_min: 10 }); await load()}}>
            <select className="select select-bordered w-full" value={rform.day_of_week} onChange={e=>setRform({...rform,day_of_week:Number(e.target.value)})}>
              <option value={1}>Senin</option><option value={2}>Selasa</option><option value={3}>Rabu</option><option value={4}>Kamis</option><option value={5}>Jumat</option>
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input className="input input-bordered" placeholder="Masuk HH:mm" value={rform.masuk_at} onChange={e=>setRform({...rform,masuk_at:e.target.value})}/>
              { /* For Fri you may set 11:25 */ }
              <input className="input input-bordered" placeholder="Pulang HH:mm" value={rform.pulang_at} onChange={e=>setRform({...rform,pulang_at:e.target.value})}/>
            </div>
            <input className="input input-bordered w-full" type="number" placeholder="Toleransi (menit)" value={rform.tolerance_min} onChange={e=>setRform({...rform,tolerance_min:Number(e.target.value)})}/>
            <button className="btn btn-primary">Tambah</button>
          </form>
          <ul className="mt-4 space-y-2">
            {rules.map((r:any)=> (
              <li key={r.id} className="rounded border p-2 flex justify-between items-center">
                <span>D{r.day_of_week}: {r.masuk_at} / {r.pulang_at} (±{r.tolerance_min}m)</span>
                <button className="btn btn-xs" onClick={async()=>{await api('/api/settings/rules',{method:'DELETE',body:JSON.stringify({id:r.id})}); await load()}}>Hapus</button>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded border p-4">
          <h2 className="font-medium">Tanggal Merah/Libur</h2>
          <form className="mt-3 grid grid-cols-2 gap-2 items-end" onSubmit={async(e)=>{e.preventDefault(); await api('/api/settings/holidays',{method:'POST',body:JSON.stringify(hform)}); setHform({ date:'', name:'', scope:'SCHOOL', is_school_closed:true }); await load()}}>
            <input className="input input-bordered" type="date" value={hform.date} onChange={e=>setHform({...hform,date:e.target.value})}/>
            <input className="input input-bordered" placeholder="Nama" value={hform.name} onChange={e=>setHform({...hform,name:e.target.value})}/>
            <select className="select select-bordered" value={hform.scope} onChange={e=>setHform({...hform,scope:e.target.value as any})}><option value="SCHOOL">SCHOOL</option><option value="NATIONAL">NATIONAL</option></select>
            <label className="label cursor-pointer justify-start gap-2"><input type="checkbox" className="checkbox" checked={hform.is_school_closed} onChange={e=>setHform({...hform,is_school_closed:e.target.checked})}/> Tutup Sekolah</label>
            <button className="btn btn-primary">Tambah</button>
          </form>
          <ul className="mt-4 space-y-2">
            {holidays.map((h:any)=> (
              <li key={h.date} className="rounded border p-2 flex justify-between items-center">
                <span>{new Date(h.date).toLocaleDateString()} — {h.name} ({h.scope}) {h.is_school_closed? 'CLOSED':''}</span>
                <button className="btn btn-xs" onClick={async()=>{await api('/api/settings/holidays',{method:'DELETE',body:JSON.stringify({date:h.date})}); await load()}}>Hapus</button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  )
}
