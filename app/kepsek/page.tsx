"use client"
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { StatCard } from '@/components/StatCard'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

export default function KepsekHome() {
  const [items, setItems] = useState<any[]>([])
  useEffect(()=>{ api<{items:any[]}>("/api/attendance").then(d=>setItems(d.items)) },[])
  const hadir = items.filter(i=>i.status==='HADIR').length
  const alfa = items.filter(i=>i.status==='ALFA').length
  const sakit = items.filter(i=>i.status==='SAKIT').length
  const izin = items.filter(i=>i.status==='IZIN').length
  const data = [
    { name:'HADIR', value: hadir },
    { name:'ALFA', value: alfa },
    { name:'SAKIT', value: sakit },
    { name:'IZIN', value: izin },
  ]
  return (
    <main className="container-page py-8" id="content">
      <h1 className="text-2xl font-semibold">Kepala Sekolah — Ringkasan</h1>
      <div className="grid gap-4 md:grid-cols-4 mt-4">
        <StatCard title="Hadir" value={hadir}/>
        <StatCard title="Alfa" value={alfa}/>
        <StatCard title="Sakit" value={sakit}/>
        <StatCard title="Izin" value={izin}/>
      </div>
      <div className="rounded border p-4 mt-6 h-80">
        <h2 className="font-medium mb-2">Headline Chart</h2>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <XAxis dataKey="name"/><YAxis/><Tooltip/>
            <Bar dataKey="value" fill="#0D47A1" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </main>
  )
}
