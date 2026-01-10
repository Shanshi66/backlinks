import { createServerFn, createServerOnlyFn } from '@tanstack/react-start'
import { env } from 'cloudflare:workers'
import { useAppSession } from '@/lib/session'

// Server-only function to validate credentials against environment variables
// This ensures sensitive env vars are never exposed to client bundle
const validateCredentials = createServerOnlyFn(
  (email: string, password: string) => {
    const validEmail = env.AUTH_EMAIL
    const validPassword = env.AUTH_PASSWORD
    return email === validEmail && password === validPassword
  },
)

// Login server function
export const loginFn = createServerFn({ method: 'POST' })
  .inputValidator((data: { email: string; password: string }) => data)
  .handler(async ({ data }) => {
    const { email, password } = data

    // Validate credentials using server-only function
    if (!validateCredentials(email, password)) {
      return { error: 'Invalid email or password' }
    }

    // Create session
    const session = await useAppSession()
    await session.update({
      email: email,
      isAuthenticated: true,
    })

    // Return success, redirect will be handled by client
    return { success: true }
  })

// Logout server function
export const logoutFn = createServerFn({ method: 'POST' }).handler(async () => {
  const session = await useAppSession()
  await session.clear()
  return { success: true }
})

// Get current user
export const getCurrentUserFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await useAppSession()

    if (!session.data.isAuthenticated) {
      return null
    }

    return {
      email: session.data.email,
    }
  },
)
