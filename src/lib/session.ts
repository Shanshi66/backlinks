import { useSession } from '@tanstack/react-start/server'
import { createMiddleware } from '@tanstack/react-start'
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

export const authMiddleware = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    const session = await useAppSession()
    if (!session.data.isAuthenticated) {
      throw new Error('Unauthorized')
    }
    return next({
      context: {
        user: session.data,
      },
    })
  },
)
