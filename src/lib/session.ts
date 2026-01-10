import { useSession } from '@tanstack/react-start/server'

export type SessionData = {
  email?: string
  isAuthenticated?: boolean
}

export function useAppSession() {
  return useSession<SessionData>({
    password: process.env.SESSION_SECRET,
  })
}

export async function requireAuth() {
  const session = await useAppSession()
  if (!session.data.isAuthenticated) {
    throw new Error('Unauthorized')
  }
  return session.data
}
