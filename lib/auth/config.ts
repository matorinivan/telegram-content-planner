import NextAuth from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import CredentialsProvider from 'next-auth/providers/credentials'
import { PrismaAdapter } from '@auth/prisma-adapter'
import { prisma } from '@/lib/prisma'
import { verifyPassword } from './passwords'

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: 'database',
    maxAge: 30 * 24 * 60 * 60, // 30 days
    updateAge: 24 * 60 * 60, // 24 hours
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id
        // Custom fields from User model (type-safe via module augmentation in types/next-auth.d.ts)
        ;(session.user as any).telegramId = (user as any).telegramId || null
        ;(session.user as any).role = (user as any).role || 'USER'
      }
      return session
    },
  },
  providers: [
    // Google OAuth
    GoogleProvider({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    }),

    // Email/Password
    CredentialsProvider({
      id: 'credentials',
      name: 'Email/Password',
      credentials: {
        email: { type: 'email' },
        password: { type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email and password required')
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
        })

        if (!user?.password) {
          throw new Error('Invalid credentials')
        }

        const isValid = await verifyPassword(
          credentials.password as string,
          user.password
        )

        if (!isValid) {
          throw new Error('Invalid credentials')
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name || user.firstName,
          image: user.image || user.photoUrl,
        }
      },
    }),

    // Telegram CredentialsProvider (currently unused)
    // Note: Telegram auth uses custom callback at /api/auth/telegram/callback
    // This provider is kept for potential future NextAuth integration
    CredentialsProvider({
      id: 'telegram',
      name: 'Telegram',
      credentials: {
        telegramId: { type: 'text' },
      },
      async authorize(credentials) {
        if (!credentials?.telegramId) {
          return null
        }

        const user = await prisma.user.findUnique({
          where: { telegramId: BigInt(credentials.telegramId as string) },
        })

        if (!user) {
          return null
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name || user.firstName,
          image: user.image || user.photoUrl,
        }
      },
    }),
  ],
})
