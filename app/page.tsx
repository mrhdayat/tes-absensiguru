import Link from 'next/link'
import { Suspense } from 'react'

export default function LandingPage() {
  return (
    <main id="content">
      <section className="relative overflow-hidden bg-[--mu-blue] text-white">
        <div className="container-page py-16 md:py-24">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1">
              <h1 className="text-3xl md:text-5xl font-poppins font-bold">SMKS Muhammadiyah Satui</h1>
              <p className="mt-4 text-lg opacity-90">Sistem Absensi Guru — cepat, aman, dan akurat.</p>
              <div className="mt-6 flex gap-3">
                <Link href="/login" className="btn btn-primary">Login</Link>
                <Link href="/scan" className="btn bg-white/10">Scan QR</Link>
              </div>
            </div>
            <div className="flex-1">
              <div className="aspect-video rounded-lg bg-white/10 border border-white/20" aria-hidden />
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-12">
        <h2 className="text-xl md:text-2xl font-semibold">Tentang</h2>
        <p className="mt-2 text-slate-600">Aplikasi absensi guru yang mendukung QR scan, NIP+PIN, dan laporan lengkap. Mobile-first, dengan pengaturan jam masuk/pulang sesuai aturan sekolah dan hari Jumat.</p>
      </section>

      <section className="container-page py-12">
        <h2 className="text-xl md:text-2xl font-semibold">Fitur Unggulan</h2>
        <ul className="mt-4 grid md:grid-cols-3 gap-4">
          {['QR Scan', 'Manual Input TU', 'Analitik & Export'].map((f) => (
            <li key={f} className="rounded-lg border p-4">{f}</li>
          ))}
        </ul>
      </section>

      <section className="container-page py-12">
        <h2 className="text-xl md:text-2xl font-semibold">Kontak</h2>
        <div className="mt-4 rounded-lg border p-4">
          <p>Google Maps (sematkan di sini)</p>
        </div>
      </section>

      <footer className="border-t py-8 text-center text-sm text-slate-500">© {new Date().getFullYear()} SMKS Muhammadiyah Satui</footer>
      <Suspense></Suspense>
    </main>
  )
}
