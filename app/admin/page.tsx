export default function AdminHome() {
  return (
    <main className="container-page py-8" id="content">
      <h1 className="text-2xl font-semibold">Super Admin</h1>
      <p className="mt-2 text-slate-600">Kelola pengguna, role, aturan global, CMS, audit & backup.</p>
      <div className="mt-4 flex gap-2">
        <a className="btn" href="/admin/users">Users</a>
        <a className="btn" href="/admin/cms">CMS</a>
        <a className="btn" href="/admin/settings">Settings</a>
        <a className="btn" href="/admin/branding">Branding</a>
      </div>
    </main>
  )
}
