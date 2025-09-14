"use client"
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

export default function JadwalPage() {
  const [teacherId, setTeacherId] = useState('')
  const [teachers, setTeachers] = useState<any[]>([])
  const [schedules, setSchedules] = useState<any[]>([])
  const [form, setForm] = useState({ day_of_week: 1, start_time: '07:30', end_time: '12:00', tolerance_min: 5 })
  const loadTeachers = async()=>{ const d = await api<{teachers:any[]}>("/api/teachers"); setTeachers(d.teachers) }
  const loadSchedules = async()=>{ if(!teacherId) return; const d = await api<{schedules:any[]}>(`/api/teaching-schedules?teacherId=${teacherId}`); setSchedules(d.schedules) }
  useEffect(()=>{ loadTeachers() }, [])
  useEffect(()=>{ loadSchedules() }, [teacherId])
  return (
    <main className="container-page py-8">
      <h1 className="text-2xl font-semibold">CRUD Jadwal Mengajar</h1>
      <div className="mt-4">
        <select className="select select-bordered" value={teacherId} onChange={e=>setTeacherId(e.target.value)}>
          <option value="">Pilih Guru</option>
          {teachers.map(t=> <option key={t.id} value={t.id}>{t.nip} ({t.category})</option>)}
        </select>
      </div>
      {teacherId && (
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <div className="rounded border p-4">
            <h2 className="font-medium">Tambah Jadwal</h2>
            <form className="mt-3 space-y-2" onSubmit={async(e)=>{e.preventDefault(); await api('/api/teaching-schedules',{method:'POST',body:JSON.stringify({teacherId,...form})}); await loadSchedules()}}>
              <select className="select select-bordered w-full" value={form.day_of_week} onChange={e=>setForm({...form,day_of_week:Number(e.target.value)})}>
                <option value={1}>Senin</option><option value={2}>Selasa</option><option value={3}>Rabu</option><option value={4}>Kamis</option><option value={5}>Jumat</option>
              </select>
              <input className="input input-bordered w-full" placeholder="Start HH:mm" value={form.start_time} onChange={e=>setForm({...form,start_time:e.target.value})}/>
              <input className="input input-bordered w-full" placeholder="End HH:mm" value={form.end_time} onChange={e=>setForm({...form,end_time:e.target.value})}/>
              <input className="input input-bordered w-full" type="number" placeholder="Tolerance (min)" value={form.tolerance_min} onChange={e=>setForm({...form,tolerance_min:Number(e.target.value)})}/>
              <button className="btn btn-primary">Simpan</button>
            </form>
          </div>
          <div className="rounded border p-4">
            <h2 className="font-medium mb-2">Jadwal</h2>
            <table className="table w-full">
              <thead><tr><th>Hari</th><th>Mulai</th><th>Selesai</th><th>Toleransi</th><th>Aksi</th></tr></thead>
              <tbody>
                {schedules.map((s:any)=> (
                  <tr key={s.id}>
                    <td>{['','Sen','Sel','Rab','Kam','Jum'][s.day_of_week]}</td>
                    <td>{s.start_time}</td>
                    <td>{s.end_time}</td>
                    <td>{s.tolerance_min}m</td>
                    <td><button className="btn btn-xs" onClick={async()=>{await api('/api/teaching-schedules',{method:'DELETE',body:JSON.stringify({id:s.id})}); await loadSchedules()}}>Hapus</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  )
}
