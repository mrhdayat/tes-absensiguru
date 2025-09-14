"use client"
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

export default function GuruHome() {
  const [items, setItems] = useState<any[]>([])
  useEffect(()=>{ api<{items:any[]}>("/api/attendance").then(d=>setItems(d.items)) },[])
  return (
    <main className="container-page py-8" id="content">
      <h1 className="text-2xl font-semibold">Histori Absensi Saya</h1>
      <div className="overflow-auto mt-4">
        <table className="table w-full">
          <thead><tr><th>Tanggal</th><th>In</th><th>Out</th><th>Status</th><th>Late</th></tr></thead>
          <tbody>
            {items.map(a=> (
              <tr key={a.id}>
                <td>{new Date(a.date).toLocaleDateString()}</td>
                <td>{a.time_in? new Date(a.time_in).toLocaleTimeString() : '-'}</td>
                <td>{a.time_out? new Date(a.time_out).toLocaleTimeString() : '-'}</td>
                <td>{a.status}</td>
                <td>{a.late ? 'Ya' : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}
