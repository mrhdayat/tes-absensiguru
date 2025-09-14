"use client"
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([])
  const [form, setForm] = useState({ email: '', name: '', password: '', role: 'admin_tu' })
  const load = async () => { const d = await api<{ users: any[] }>("/api/admin/users"); setUsers(d.users) }
  useEffect(()=>{ load() }, [])
  return (
    <main className="container-page py-8" id="content">
      <h1 className="text-2xl font-semibold">Kelola User</h1>
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <div className="rounded border p-4">
          <h2 className="font-medium">Tambah User</h2>
          <form className="mt-3 space-y-2" onSubmit={async (e)=>{e.preventDefault(); await api('/api/admin/users',{method:'POST',body:JSON.stringify(form)}); setForm({ email:'', name:'', password:'', role:'admin_tu'}); await load()}}>
            <input className="input input-bordered w-full" placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
            <input className="input input-bordered w-full" placeholder="Nama" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
            <input className="input input-bordered w-full" type="password" placeholder="Password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
            <select className="select select-bordered w-full" value={form.role} onChange={e=>setForm({...form,role:e.target.value})}>
              {['super_admin','admin_tu','waka_kurikulum','kepala_sekolah','guru'].map(r=> <option key={r} value={r}>{r}</option>)}
            </select>
            <button className="btn btn-primary">Simpan</button>
          </form>
        </div>
        <div className="rounded border p-4">
          <h2 className="font-medium mb-2">Daftar User</h2>
          <div className="overflow-auto">
            <table className="table table-zebra w-full">
              <thead><tr><th>Email</th><th>Nama</th><th>Role</th><th>Aksi</th></tr></thead>
              <tbody>
                {users.map(u=> (
                  <tr key={u.id}>
                    <td>{u.email}</td>
                    <td>{u.name}</td>
                    <td>{u.profile?.role}</td>
                    <td>
                      <button className="btn btn-xs" onClick={async()=>{await api('/api/admin/users',{method:'DELETE',body:JSON.stringify({id:u.id})}); await load()}}>Hapus</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  )
}
