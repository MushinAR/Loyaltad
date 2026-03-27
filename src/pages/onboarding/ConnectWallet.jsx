import { useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useWallet } from '../../context/WalletContext.jsx'
import { RSK_TESTNET } from '../../lib/xo-connect.js'
import Button from '../../components/ui/Button.jsx'

export default function ConnectWallet() {
  const { connect, isConnected, isConnecting, error, displayAddress } = useWallet()
  const [searchParams] = useSearchParams()
  const navigate       = useNavigate()
  const role           = searchParams.get('role') || 'client' // 'client' | 'business'

  // Redirect once connected
  useEffect(() => {
    if (isConnected) {
      const dest = role === 'business' ? '/business' : '/client'
      navigate(dest, { replace: true })
    }
  }, [isConnected, role, navigate])

  return (
    <div className="hero-gradient min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md animate-slide-up">

        {/* Card */}
        <div className="glass-strong p-8 text-center">

          {/* Icon */}
          <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-primary/20 border border-primary/30 flex items-center justify-center text-4xl shadow-orange">
            {role === 'business' ? '🏪' : '🪙'}
          </div>

          <h1 className="text-2xl font-black text-white mb-2">
            {role === 'business' ? 'Registrá tu Negocio' : 'Conectá tu Wallet'}
          </h1>
          <p className="text-gray-400 mb-8 text-sm leading-relaxed">
            {role === 'business'
              ? 'Conectá la wallet de tu negocio para crear y gestionar tu programa de fidelización.'
              : 'Conectá tu wallet para empezar a acumular tokens LOYAL en tus negocios favoritos.'}
          </p>

          {/* XO Connect info */}
          <div className="glass p-4 rounded-xl mb-6 text-left">
            <div className="flex items-start gap-3">
              <span className="text-2xl">🔐</span>
              <div>
                <p className="text-white text-sm font-semibold">XO Connect</p>
                <p className="text-gray-400 text-xs mt-0.5 leading-relaxed">
                  Wallet nativa para Rootstock y el ecosistema Bitcoin.
                  También compatible con MetaMask y otras wallets EVM.
                </p>
              </div>
            </div>
          </div>

          {/* RSK Testnet info */}
          <div className="glass p-4 rounded-xl mb-8 text-left">
            <div className="flex items-start gap-3">
              <span className="text-2xl">⚡</span>
              <div>
                <p className="text-white text-sm font-semibold">
                  Red: {RSK_TESTNET.chainName}
                </p>
                <p className="text-gray-400 text-xs mt-0.5">
                  Chain ID: 31 · Moneda: {RSK_TESTNET.nativeCurrency.symbol}
                </p>
                <p className="text-gray-500 text-xs mt-0.5 font-mono break-all">
                  {RSK_TESTNET.rpcUrls[0]}
                </p>
              </div>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-6 text-left">
              <p className="text-red-400 text-sm">
                ❌ {error}
              </p>
            </div>
          )}

          {/* Connect button */}
          <Button
            variant="primary"
            size="lg"
            fullWidth
            loading={isConnecting}
            onClick={connect}
            className="mb-4"
          >
            {isConnecting
              ? 'Conectando con wallet…'
              : '🔐 Conectar con XO Connect'}
          </Button>

          <Link
            to="/"
            className="text-sm text-gray-500 hover:text-gray-300 transition-colors"
          >
            ← Volver al inicio
          </Link>
        </div>

        {/* Disclaimer */}
        <p className="text-center text-xs text-gray-600 mt-6 px-4">
          Loyaltad nunca accede a tus fondos. Solo lee tu dirección y firma
          transacciones de tokens que vos iniciás.
        </p>
      </div>
    </div>
  )
}
