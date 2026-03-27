import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useWallet } from '../../context/WalletContext.jsx'
import { useLoyalty } from '../../context/LoyaltyContext.jsx'
import TokenAmount from '../../components/ui/TokenAmount.jsx'
import QRScanner from '../../components/shared/QRScanner.jsx'
import Modal from '../../components/ui/Modal.jsx'
import Card from '../../components/ui/Card.jsx'
import Button from '../../components/ui/Button.jsx'

const BOT_NAV_ITEMS = [
  { to: '/client',           emoji: '🏠', label: 'Inicio'    },
  { to: '/client/missions',  emoji: '🎯', label: 'Misiones'  },
  { to: '/client/rewards',   emoji: '🪙', label: 'Tokens'    },
  { to: '/client/redeem',    emoji: '🎁', label: 'Canjear'   },
]

function BottomNav() {
  const location = useLocation()
  return (
    <div className="fixed bottom-0 left-0 right-0 glass border-t border-white/10 flex justify-around py-2 z-50">
      {BOT_NAV_ITEMS.map((item) => {
        const active = location.pathname === item.to
        return (
          <Link
            key={item.to}
            to={item.to}
            className={[
              'flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all',
              active ? 'text-primary' : 'text-gray-400 hover:text-white',
            ].join(' ')}
          >
            <span className="text-xl">{item.emoji}</span>
            <span className={`text-xs font-medium ${active ? 'font-bold' : ''}`}>{item.label}</span>
          </Link>
        )
      })}
    </div>
  )
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('es-AR', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
  })
}

export default function ClientHome() {
  const { displayAddress } = useWallet()
  const { userTokenBalance, userPrograms, recentActivity, refreshAll, isLoading } = useLoyalty()

  const [scannerOpen,   setScannerOpen]  = useState(false)
  const [scannedData,   setScannedData]  = useState(null)
  const [scanSuccess,   setScanSuccess]  = useState(false)

  function handleScan(data) {
    setScannedData(data)
    setScannerOpen(false)
    setScanSuccess(true)
    // In production: call contract.mintTokens or notify backend
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 pb-28 space-y-6">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-400 text-sm">Hola 👋</p>
          <p className="text-white font-bold font-mono">{displayAddress}</p>
        </div>
        <Button variant="ghost" size="sm" loading={isLoading} onClick={refreshAll}>
          🔄 Actualizar
        </Button>
      </div>

      {/* ── Balance ────────────────────────────────────────────────────────── */}
      <Card className="text-center py-10 bg-gradient-to-br from-primary/10 to-accent/5 border-primary/20">
        <p className="text-gray-400 text-sm mb-3">Tu saldo total</p>
        <div className="text-5xl md:text-6xl font-black text-gradient-orange">
          {userTokenBalance} <span className="text-4xl md:text-5xl">🪙</span>
        </div>
        <p className="text-gray-500 text-xs mt-3">
          Tokens acumulados en todos tus programas
        </p>
      </Card>

      {/* ── Scan QR ────────────────────────────────────────────────────────── */}
      <button
        onClick={() => { setScannerOpen(true); setScanSuccess(false) }}
        className="w-full glass rounded-2xl p-6 flex items-center gap-4 border border-primary/20 hover:border-primary/50 transition-all card-hover text-left btn-glow"
      >
        <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center text-3xl shrink-0">
          📱
        </div>
        <div>
          <p className="text-white font-bold text-lg">Escanear QR</p>
          <p className="text-gray-400 text-sm">
            Apuntá al código del negocio para ganar tokens
          </p>
        </div>
        <svg className="ml-auto text-gray-500 w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* ── Programs ───────────────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-white font-bold text-lg">Mis Programas</h2>
          <Link to="/client/rewards" className="text-primary text-sm hover:underline">
            Ver todos
          </Link>
        </div>
        <div className="space-y-3">
          {userPrograms.map((prog) => (
            <Card key={prog.address} hover className="flex items-center gap-4">
              <span className="text-3xl">{prog.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold truncate">{prog.name}</p>
                <p className="text-gray-500 text-xs font-mono truncate">{prog.address.slice(0,16)}…</p>
              </div>
              <div className="text-right shrink-0">
                <TokenAmount amount={prog.tokensEarned} size="sm" animate={false} />
              </div>
            </Card>
          ))}
          {userPrograms.length === 0 && (
            <div className="glass rounded-2xl p-8 text-center text-gray-500">
              <p className="text-3xl mb-3">🏪</p>
              <p>Todavía no participás en ningún programa.</p>
              <p className="text-sm mt-1">Escanéa el QR de un negocio para empezar.</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Recent Activity ────────────────────────────────────────────────── */}
      <div>
        <h2 className="text-white font-bold text-lg mb-3">Actividad Reciente</h2>
        <div className="space-y-2">
          {recentActivity.slice(0, 5).map((tx) => (
            <div
              key={tx.id}
              className="glass rounded-xl px-4 py-3 flex items-center gap-3"
            >
              <span className="text-2xl">
                {tx.type === 'mint' ? '➕' : '🎁'}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">
                  {tx.business_name}
                </p>
                <p className="text-gray-500 text-xs">{formatDate(tx.created_at)}</p>
              </div>
              <span
                className={`font-bold text-sm ${tx.type === 'mint' ? 'text-accent' : 'text-primary'}`}
              >
                {tx.type === 'mint' ? '+' : ''}{tx.amount} 🪙
              </span>
            </div>
          ))}
          {recentActivity.length === 0 && (
            <div className="glass rounded-xl p-6 text-center text-gray-500 text-sm">
              Sin actividad reciente.
            </div>
          )}
        </div>
      </div>

      {/* ── Bottom Nav ─────────────────────────────────────────────────────── */}
      <BottomNav />

      {/* ── QR Scanner Modal ───────────────────────────────────────────────── */}
      <Modal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        title="Escanear QR del negocio"
      >
        <div className="flex flex-col items-center gap-4">
          <QRScanner
            isActive={scannerOpen}
            onScan={handleScan}
            onError={(e) => console.error(e)}
          />
        </div>
      </Modal>

      {/* ── Scan Success Modal ─────────────────────────────────────────────── */}
      <Modal
        isOpen={scanSuccess}
        onClose={() => setScanSuccess(false)}
        title="¡Tokens ganados!"
      >
        <div className="text-center py-4 space-y-4">
          <div className="text-6xl">🎉</div>
          <p className="text-white font-bold text-xl">¡Escaneado con éxito!</p>
          <p className="text-gray-400 text-sm break-all">Datos: {scannedData}</p>
          <p className="text-accent text-sm">
            Los tokens serán acreditados una vez confirmada la transacción.
          </p>
          <Button fullWidth onClick={() => setScanSuccess(false)}>
            Perfecto
          </Button>
        </div>
      </Modal>
    </div>
  )
}
