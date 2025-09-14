"use client"
import { useState } from 'react'

export function FilterBar({ onChange }: { onChange: (q: { q?: string, status?: string, date?: string }) => void }) {
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [date, setDate] = useState('')
  return (
    <div className="flex flex-wrap gap-2">
      <input placeholder="Cari Nama/NIP" className="rounded-md border px-3 py-2" value={q} onChange={(e)=>{ setQ(e.target.value); onChange({ q: e.target.value, status, date }) }} />
      <select className="rounded-md border px-3 py-2" value={status} onChange={(e)=>{ setStatus(e.target.value); onChange({ q, status: e.target.value, date }) }}>
        <option value="">Semua Status</option>
        {['HADIR','IZIN','SAKIT','ALFA','LIBUR'].map(s=> <option key={s} value={s}>{s}</option>)}
      </select>
      <input type="date" className="rounded-md border px-3 py-2" value={date} onChange={(e)=>{ setDate(e.target.value); onChange({ q, status, date: e.target.value }) }} />
    </div>
  )
}
