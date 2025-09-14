import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function DashboardEntry() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  const role = (session.user as any)?.role as string | undefined
  switch (role) {
    case 'super_admin':
      redirect('/admin')
    case 'admin_tu':
      redirect('/tu')
    case 'waka_kurikulum':
      redirect('/waka')
    case 'kepala_sekolah':
      redirect('/kepsek')
    case 'guru':
      redirect('/guru')
    default:
      redirect('/')
  }
}
