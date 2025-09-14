"use client"
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'

export default function WakaHome() {
  const [data, setData] = useState<any[]>([])
  useEffect(()=>{(async()=>{ const d = await api<{items:any[]}>("/api/attendance");
    const byStatus: Record<string, number> = {}
    d.items.forEach(a=>{ byStatus[a.status] = (byStatus[a.status]||0)+1 })
    setData(Object.entries(byStatus).map(([k,v])=>({ name:k, value:v })))
  })()},[])
  const colors = ['#0D47A1','#D4AF37','#1B5E20','#ef4444','#64748b']
  return (
    <main className="container-page py-8" id="content">
      <h1 className="text-2xl font-semibold">Waka Kurikulum — Analitik</h1>
      <div className="grid gap-6 md:grid-cols-2 mt-4">
        <div className="rounded border p-4 h-80">
          <h2 className="font-medium mb-2">Distribusi Status</h2>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <XAxis dataKey="name"/><YAxis/><Tooltip/><Legend/>
              <Bar dataKey="value" fill="#0D47A1" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded border p-4 h-80">
          <h2 className="font-medium mb-2">Ringkasan</h2>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" outerRadius={100} label>
                {data.map((_,i)=>(<Cell key={i} fill={colors[i%colors.length]} />))}
              </Pie>
              <Tooltip/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </main>
  )
}
