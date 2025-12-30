import { createServerFn } from '@tanstack/react-start'
import { useAppSession } from '@/lib/session'

// Login server function
export const loginFn = createServerFn({ method: 'POST' })
  .inputValidator((data: { email: string; password: string }) => data)
  .handler(async ({ data }) => {
    const { email, password } = data

    // Validate against environment variables
    const validEmail = process.env.AUTH_EMAIL
    const validPassword = process.env.AUTH_PASSWORD

    if (email !== validEmail || password !== validPassword) {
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
