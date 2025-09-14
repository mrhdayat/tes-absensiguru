"use client"
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

export default function TUAbsenPage() {
  const [items, setItems] = useState<any[]>([])
  const [date, setDate] = useState('')
  const [status, setStatus] = useState('')
  const load = async ()=>{ const qs = new URLSearchParams(); if(date) qs.set('date', date); if(status) qs.set('status', status); const d = await api<{items:any[]}>(`/api/attendance?${qs.toString()}`); setItems(d.items) }
  useEffect(()=>{ load() }, [date, status])
  const [manual, setManual] = useState({ teacher_id: '', date: '', time: '', status: 'HADIR', comment: '' })
  const [teachers, setTeachers] = useState<any[]>([])
  useEffect(()=>{ api<{teachers:any[]}>("/api/teachers").then(d=>setTeachers(d.teachers)) }, [])
  return (
    <main className="container-page py-8">
      <h1 className="text-2xl font-semibold">Kelola Absensi</h1>
      <div className="mt-4 flex gap-2 items-end">
        <div>
          <label className="text-sm">Tanggal</label>
          <input className="input input-bordered ml-2" type="date" value={date} onChange={e=>setDate(e.target.value)} />
        </div>
        <div>
          <label className="text-sm">Status</label>
          <select className="select select-bordered ml-2" value={status} onChange={e=>setStatus(e.target.value)}>
            <option value="">Semua</option>
            {['HADIR','IZIN','SAKIT','ALFA','LIBUR'].map(s=> <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <button className="btn" onClick={load}>Refresh</button>
      </div>
      <div className="mt-4 overflow-auto">
        <table className="table w-full">
          <thead><tr><th>Tanggal</th><th>NIP</th><th>In</th><th>Out</th><th>Status</th><th>Late</th></tr></thead>
          <tbody>
            {items.map(a => (
              <tr key={a.id}>
                <td>{new Date(a.date).toLocaleDateString()}</td>
                <td>{a.teacher?.nip}</td>
                <td>{a.time_in ? new Date(a.time_in).toLocaleTimeString() : '-'}</td>
                <td>{a.time_out ? new Date(a.time_out).toLocaleTimeString() : '-'}</td>
                <td>{a.status}</td>
                <td>{a.late? 'Ya':'-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-8 rounded border p-4">
        <h2 className="font-medium">Input Manual</h2>
        <form className="mt-3 grid gap-2 md:grid-cols-6 items-end" onSubmit={async (e)=>{ e.preventDefault(); await api('/api/admin/manual-input',{method:'POST',body:JSON.stringify(manual)}); setManual({ teacher_id:'', date:'', time:'', status:'HADIR', comment:''}); await load() }}>
          <select className="select select-bordered" value={manual.teacher_id} onChange={e=>setManual({...manual,teacher_id:e.target.value})}>
            <option value="">Pilih Guru</option>
            {teachers.map(t=> <option key={t.id} value={t.id}>{t.nip}</option>)}
          </select>
          <input className="input input-bordered" type="date" value={manual.date} onChange={e=>setManual({...manual,date:e.target.value})}/>
          <input className="input input-bordered" placeholder="Jam HH:mm" value={manual.time} onChange={e=>setManual({...manual,time:e.target.value})}/>
          <select className="select select-bordered" value={manual.status} onChange={e=>setManual({...manual,status:e.target.value})}>
            {['HADIR','IZIN','SAKIT','ALFA','LIBUR'].map(s=> <option key={s} value={s}>{s}</option>)}
          </select>
          <input className="input input-bordered" placeholder="Komentar (wajib)" value={manual.comment} onChange={e=>setManual({...manual,comment:e.target.value})}/>
          <button className="btn btn-primary">Simpan</button>
        </form>
      </div>
    </main>
  )
}
