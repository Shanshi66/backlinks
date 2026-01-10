import { createMiddleware } from '@tanstack/react-start'
import { useAppSession } from './session'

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
