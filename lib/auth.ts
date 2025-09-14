import type { NextAuthOptions } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { prisma } from './prisma'

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt' },
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    Credentials({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null
        const user = await prisma.user.findUnique({ where: { email: credentials.email }, include: { profile: true, teacher: true } })
        if (!user) return null
        const ok = await bcrypt.compare(credentials.password, user.password_hash)
        if (!ok) return null
        return { id: user.id, email: user.email, name: user.name, role: user.profile?.role, teacherId: user.teacher?.id }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role
        token.teacherId = (user as any).teacherId
      } else if (token.sub) {
        const profile = await prisma.profile.findUnique({ where: { userId: token.sub } })
        const teacher = await prisma.teacher.findUnique({ where: { userId: token.sub } })
        token.role = profile?.role
        token.teacherId = teacher?.id
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        ;(session.user as any).role = token.role
        ;(session.user as any).teacherId = token.teacherId
      }
      return session
    },
  },
}

export type SessionUser = {
  id: string
  email?: string | null
  name?: string | null
  role?: string
  teacherId?: string | null
}
