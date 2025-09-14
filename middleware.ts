import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

const PROTECTED_PREFIXES = ['/dashboard', '/admin', '/tu', '/waka', '/kepsek', '/guru']

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p))
  if (!isProtected) return NextResponse.next()

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })
  if (!token) {
    const url = req.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  const role = token.role as string | undefined
  if (!role) return NextResponse.redirect(new URL('/login', req.url))

  // Simple RBAC guard by prefix
  if (pathname.startsWith('/admin') && role !== 'super_admin') return NextResponse.redirect(new URL('/dashboard', req.url))
  if (pathname.startsWith('/tu') && role !== 'admin_tu' && role !== 'super_admin') return NextResponse.redirect(new URL('/dashboard', req.url))
  if (pathname.startsWith('/waka') && role !== 'waka_kurikulum' && role !== 'super_admin') return NextResponse.redirect(new URL('/dashboard', req.url))
  if (pathname.startsWith('/kepsek') && role !== 'kepala_sekolah' && role !== 'super_admin') return NextResponse.redirect(new URL('/dashboard', req.url))
  if (pathname.startsWith('/guru') && role !== 'guru' && role !== 'super_admin') return NextResponse.redirect(new URL('/dashboard', req.url))

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/admin/:path*',
    '/tu/:path*',
    '/waka/:path*',
    '/kepsek/:path*',
    '/guru/:path*',
  ],
}
