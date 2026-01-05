// Minimal worker for testing purposes
// This worker is only used to satisfy the @cloudflare/vitest-pool-workers requirement
// The actual tests use the D1 binding directly

export default {
  async fetch(): Promise<Response> {
    return new Response('Test worker')
  },
}
