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
