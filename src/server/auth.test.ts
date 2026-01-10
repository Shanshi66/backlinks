import { beforeEach, describe, expect, it, vi } from 'vitest'

// Mock session module
const mockSession = {
  data: { email: '', isAuthenticated: false },
  update: vi.fn(),
  clear: vi.fn(),
}
const mockUseAppSession = vi.fn(() => Promise.resolve(mockSession))

vi.mock('@/lib/session', () => ({
  useAppSession: () => mockUseAppSession(),
}))

// Mock cloudflare:workers env
vi.mock('cloudflare:workers', () => ({
  env: {
    AUTH_EMAIL: 'admin@test.com',
    AUTH_PASSWORD: 'secret123',
  },
}))

// Mock TanStack server functions to return the handler directly
vi.mock('@tanstack/react-start', () => ({
  createServerFn: () => ({
    inputValidator: () => ({
      handler: (fn: unknown) => fn,
    }),
    handler: (fn: unknown) => fn,
  }),
  createServerOnlyFn: (fn: unknown) => fn,
}))

describe('Auth Server Functions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockSession.data = { email: '', isAuthenticated: false }
    mockSession.update.mockReset()
    mockSession.clear.mockReset()
  })

  describe('loginFn', () => {
    it('should return success and update session with valid credentials', async () => {
      const { loginFn } = await import('./auth')

      const result = await loginFn({
        data: { email: 'admin@test.com', password: 'secret123' },
      })

      expect(result).toEqual({ success: true })
      expect(mockSession.update).toHaveBeenCalledWith({
        email: 'admin@test.com',
        isAuthenticated: true,
      })
    })

    it('should return error with invalid email', async () => {
      const { loginFn } = await import('./auth')

      const result = await loginFn({
        data: { email: 'wrong@test.com', password: 'secret123' },
      })

      expect(result).toEqual({ error: 'Invalid email or password' })
      expect(mockSession.update).not.toHaveBeenCalled()
    })

    it('should return error with invalid password', async () => {
      const { loginFn } = await import('./auth')

      const result = await loginFn({
        data: { email: 'admin@test.com', password: 'wrongpassword' },
      })

      expect(result).toEqual({ error: 'Invalid email or password' })
      expect(mockSession.update).not.toHaveBeenCalled()
    })
  })

  describe('logoutFn', () => {
    it('should clear session and return success', async () => {
      const { logoutFn } = await import('./auth')

      const result = await logoutFn()

      expect(result).toEqual({ success: true })
      expect(mockSession.clear).toHaveBeenCalled()
    })
  })

  describe('getCurrentUserFn', () => {
    it('should return null when not authenticated', async () => {
      mockSession.data = { email: '', isAuthenticated: false }
      const { getCurrentUserFn } = await import('./auth')

      const result = await getCurrentUserFn()

      expect(result).toBeNull()
    })

    it('should return user email when authenticated', async () => {
      mockSession.data = { email: 'user@test.com', isAuthenticated: true }
      const { getCurrentUserFn } = await import('./auth')

      const result = await getCurrentUserFn()

      expect(result).toEqual({ email: 'user@test.com' })
    })
  })
})
