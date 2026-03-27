import { useWallet } from '../../context/WalletContext.jsx'
import Button from '../ui/Button.jsx'

export default function WalletButton({ className = '' }) {
  const { isConnected, isConnecting, displayAddress, connect, disconnect } = useWallet()

  if (isConnected) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        {/* Address pill */}
        <div className="flex items-center gap-2 glass px-3 py-2 rounded-xl border border-white/10">
          <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
          <span className="text-sm text-gray-300 font-mono">{displayAddress}</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={disconnect}
          className="border border-red-500/30 text-red-400 hover:bg-red-500/10"
        >
          Salir
        </Button>
      </div>
    )
  }

  return (
    <Button
      variant="primary"
      size="sm"
      loading={isConnecting}
      onClick={connect}
      className={className}
    >
      {isConnecting ? 'Conectando…' : '🔐 Conectar Wallet'}
    </Button>
  )
}
