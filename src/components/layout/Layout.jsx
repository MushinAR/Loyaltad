import Navbar from './Navbar.jsx'

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-dark flex flex-col">
      <Navbar />

      <main className="flex-1">
        {children}
      </main>

      <footer className="border-t border-white/5 py-6 px-4 mt-auto">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <span className="text-lg">⚡</span>
            <span className="text-primary font-semibold">Loyaltad</span>
            <span className="text-gray-600">·</span>
            <span>Fidelización en Bitcoin</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              ⚡ <span>Powered by Rootstock</span>
            </span>
            <span className="text-gray-600">·</span>
            <span>🔐 Seguridad Bitcoin</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
