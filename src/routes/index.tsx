import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({ component: App })

function App() {
  return (
    <div className="min-h-screen bg-linear-to-b from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-6">
      <section className="relative max-w-4xl w-full text-center">
        <div className="absolute inset-0 bg-linear-to-r from-cyan-500/10 via-blue-500/10 to-purple-500/10 blur-3xl"></div>

        <div className="relative bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-12 shadow-2xl">
          <h1 className="text-6xl md:text-7xl font-black text-white mb-6 tracking-tight">
            <span className="bg-linear-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              Hello World
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-gray-300 mb-4 font-light">
            Welcome to your new application
          </p>

          <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-8">
            This is a clean TanStack Start project ready for development.
            Start building your next generation web application with server-side rendering,
            type safety, and streaming support.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="https://tanstack.com/start"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 bg-cyan-500 hover:bg-cyan-600 text-white font-semibold rounded-lg transition-colors shadow-lg shadow-cyan-500/50"
            >
              View Documentation
            </a>
            <button
              onClick={() => alert('Start building something amazing!')}
              className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition-colors border border-slate-600"
            >
              Get Started
            </button>
          </div>

          <div className="mt-12 pt-8 border-t border-slate-700">
            <p className="text-gray-500 text-sm">
              Edit{' '}
              <code className="px-2 py-1 bg-slate-700 rounded text-cyan-400">
                src/routes/index.tsx
              </code>
              {' '}to get started
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
