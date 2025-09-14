export default function TUHome() {
  return (
    <main className="container-page py-8" id="content">
      <h1 className="text-2xl font-semibold">Admin TU</h1>
      <p className="mt-2 text-slate-600">Input & kelola absensi, CRUD guru & jadwal, export.</p>
      <div className="mt-4 flex gap-2">
        <a className="btn" href="/tu/absen">Absensi</a>
        <a className="btn" href="/tu/guru">Guru</a>
        <a className="btn" href="/tu/jadwal">Jadwal</a>
      </div>
    </main>
  )
}
