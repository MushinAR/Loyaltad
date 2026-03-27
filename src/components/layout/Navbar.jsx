import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useWallet } from '../../context/WalletContext.jsx'
import { useLoyalty } from '../../context/LoyaltyContext.jsx'
import TokenAmount from '../ui/TokenAmount.jsx'

const clientLinks = [
  { label: 'Inicio',      to: '/client'            },
  { label: 'Misiones',    to: '/client/missions'   },
  { label: 'Mis Tokens',  to: '/client/rewards'    },
  { label: 'Canjear',     to: '/client/redeem'     },
]

const businessLinks = [
  { label: 'Dashboard',  to: '/business'         },
  { label: 'Reglas',     to: '/business/rules'   },
  { label: 'Premios',    to: '/business/prizes'  },
]

export default function Navbar() {
  const { isConnected, displayAddress, connect, disconnect, isConnecting } = useWallet()
  const { userTokenBalance } = useLoyalty()
  const location  = useLocation()
  const navigate  = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const isClient   = location.pathname.startsWith('/client')
  const isBusiness = location.pathname.startsWith('/business')
  const links      = isClient ? clientLinks : isBusiness ? businessLinks : []

  const isActive = (to) => location.pathname === to

  return (
    <nav className="sticky top-0 z-40 glass border-b border-white/10 px-4">
      <div className="max-w-6xl mx-auto flex items-center justify-between h-16">

        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 shrink-0"
          onClick={() => setMenuOpen(false)}
        >
          <span className="text-2xl">⚡</span>
          <span className="font-extrabold text-xl">
            <span className="text-gradient-orange">Loyaltad</span>
          </span>
        </Link>

        {/* Desktop links */}
        {links.length > 0 && (
          <div className="hidden md:flex items-center gap-1">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={[
                  'px-4 py-2 rounded-xl text-sm font-medium transition-all',
                  isActive(link.to)
                    ? 'bg-primary/20 text-primary'
                    : 'text-gray-400 hover:text-white hover:bg-white/5',
                ].join(' ')}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}

        {/* Right side */}
        <div className="hidden md:flex items-center gap-3">
          {isConnected ? (
            <>
              {/* Token balance pill */}
              <div className="glass px-3 py-1.5 rounded-xl border border-white/10">
                <TokenAmount amount={userTokenBalance} size="sm" animate={false} />
              </div>

              {/* Address pill */}
              <div className="flex items-center gap-2 glass px-3 py-2 rounded-xl border border-white/10">
                <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                <span className="text-sm text-gray-300 font-mono">{displayAddress}</span>
              </div>

              <button
                onClick={() => { disconnect(); navigate('/') }}
                className="text-xs text-red-400 border border-red-500/30 hover:bg-red-500/10 px-3 py-1.5 rounded-xl transition-colors"
              >
                Salir
              </button>
            </>
          ) : (
            <button
              onClick={connect}
              disabled={isConnecting}
              className="bg-primary hover:bg-orange-500 text-white text-sm font-medium px-4 py-2 rounded-xl btn-glow transition-all disabled:opacity-50"
            >
              {isConnecting ? 'Conectando…' : '🔐 Conectar Wallet'}
            </button>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Abrir menú"
        >
          {menuOpen ? (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-white/10 py-3 px-2 flex flex-col gap-1 animate-fade-in">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMenuOpen(false)}
              className={[
                'px-4 py-2.5 rounded-xl text-sm font-medium transition-all',
                isActive(link.to)
                  ? 'bg-primary/20 text-primary'
                  : 'text-gray-400 hover:text-white hover:bg-white/5',
              ].join(' ')}
            >
              {link.label}
            </Link>
          ))}

          <div className="mt-2 pt-2 border-t border-white/10">
            {isConnected ? (
              <div className="flex flex-col gap-2 px-2">
                <div className="flex items-center justify-between">
                  <TokenAmount amount={userTokenBalance} size="sm" animate={false} />
                  <span className="text-sm text-gray-400 font-mono">{displayAddress}</span>
                </div>
                <button
                  onClick={() => { disconnect(); navigate('/'); setMenuOpen(false) }}
                  className="text-sm text-red-400 border border-red-500/30 hover:bg-red-500/10 px-4 py-2 rounded-xl transition-colors w-full"
                >
                  Desconectar Wallet
                </button>
              </div>
            ) : (
              <button
                onClick={() => { connect(); setMenuOpen(false) }}
                disabled={isConnecting}
                className="w-full bg-primary hover:bg-orange-500 text-white text-sm font-medium px-4 py-2.5 rounded-xl btn-glow transition-all disabled:opacity-50"
              >
                {isConnecting ? 'Conectando…' : '🔐 Conectar Wallet'}
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
