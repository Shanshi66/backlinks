import { useSession } from '@tanstack/react-start/server'
import { env } from 'cloudflare:workers'

export type SessionData = {
  email?: string
  isAuthenticated?: boolean
}

export function useAppSession() {
  return useSession<SessionData>({
    password: env.SESSION_SECRET,
  })
}
