import { Link } from 'react-router-dom'
import { useWallet } from '../../context/WalletContext.jsx'
import { useLoyalty } from '../../context/LoyaltyContext.jsx'
import TokenAmount from '../../components/ui/TokenAmount.jsx'
import Card from '../../components/ui/Card.jsx'
import Badge from '../../components/ui/Badge.jsx'

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('es-AR', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

export default function MyRewards() {
  const { displayAddress }                                      = useWallet()
  const { userTokenBalance, userPrograms, recentActivity, isLoading, refreshAll } = useLoyalty()

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 pb-24 space-y-8">

      {/* Header */}
      <div>
        <Link to="/client" className="text-gray-500 text-sm hover:text-gray-300 mb-4 inline-block">
          ← Volver
        </Link>
        <h1 className="text-2xl font-black text-white">Mis Tokens</h1>
        <p className="text-gray-400 text-sm mt-1">
          Historial completo de tus tokens por programa
        </p>
      </div>

      {/* Total balance */}
      <Card className="bg-gradient-to-br from-primary/15 to-accent/5 border-primary/20 text-center py-8">
        <p className="text-gray-400 text-sm mb-3">Balance total</p>
        <TokenAmount amount={userTokenBalance} size="xl" animate />
        <p className="text-xs text-gray-500 mt-3 font-mono">{displayAddress}</p>
      </Card>

      {/* Per-program breakdown */}
      <div>
        <h2 className="text-white font-bold text-lg mb-4">Por Programa</h2>
        <div className="space-y-3">
          {userPrograms.map((prog) => {
            const earned   = recentActivity
              .filter((tx) => tx.business_name === prog.name && tx.type === 'mint')
              .reduce((acc, tx) => acc + tx.amount, 0)
            const redeemed = recentActivity
              .filter((tx) => tx.business_name === prog.name && tx.type === 'redeem')
              .reduce((acc, tx) => acc + Math.abs(tx.amount), 0)

            return (
              <Card key={prog.address} className="flex flex-col sm:flex-row sm:items-center gap-4">
                <span className="text-4xl">{prog.emoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-white font-semibold">{prog.name}</p>
                    <Badge variant="active" dot>Activo</Badge>
                  </div>
                  <p className="text-gray-500 text-xs font-mono mt-0.5 truncate">
                    {prog.address}
                  </p>
                  <div className="flex gap-4 mt-2 text-xs">
                    <span className="text-accent">+{earned || prog.tokensEarned} ganados</span>
                    <span className="text-gray-500">{redeemed} canjeados</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <TokenAmount amount={prog.tokensEarned} size="sm" animate={false} />
                </div>
              </Card>
            )
          })}
          {userPrograms.length === 0 && !isLoading && (
            <div className="glass rounded-2xl p-10 text-center">
              <p className="text-4xl mb-3">🏪</p>
              <p className="text-gray-400">No tenés tokens en ningún programa.</p>
            </div>
          )}
        </div>
      </div>

      {/* Transaction history */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-bold text-lg">Historial</h2>
          <button
            onClick={refreshAll}
            disabled={isLoading}
            className="text-primary text-sm hover:underline disabled:opacity-50"
          >
            {isLoading ? 'Cargando…' : '🔄 Actualizar'}
          </button>
        </div>

        <div className="space-y-2">
          {recentActivity.map((tx) => (
            <div
              key={tx.id}
              className="glass rounded-xl px-4 py-3.5 flex items-center gap-3"
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${
                  tx.type === 'mint' ? 'bg-accent/10' : 'bg-primary/10'
                }`}
              >
                {tx.type === 'mint' ? '⬆️' : '🎁'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">{tx.business_name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-gray-500 text-xs">{formatDate(tx.created_at)}</span>
                  {tx.type === 'redeem' && tx.reward_id && (
                    <Badge variant="orange" className="text-xs">
                      Premio: {tx.reward_id}
                    </Badge>
                  )}
                </div>
              </div>
              <div className="text-right shrink-0">
                <span
                  className={`font-bold text-sm ${
                    tx.type === 'mint' ? 'text-accent' : 'text-primary'
                  }`}
                >
                  {tx.type === 'mint' ? '+' : '-'}{Math.abs(tx.amount)}
                </span>
                <span className="text-gray-500 text-xs ml-1">🪙</span>
              </div>
            </div>
          ))}
          {recentActivity.length === 0 && !isLoading && (
            <div className="glass rounded-xl p-8 text-center text-gray-500 text-sm">
              Sin historial de transacciones.
            </div>
          )}
        </div>
      </div>

      {/* Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 glass border-t border-white/10 flex justify-around py-3 z-30">
        <Link to="/client" className="flex flex-col items-center gap-1 text-gray-400 hover:text-white">
          <span className="text-xl">🏠</span>
          <span className="text-xs">Inicio</span>
        </Link>
        <Link to="/client/rewards" className="flex flex-col items-center gap-1 text-primary">
          <span className="text-xl">🪙</span>
          <span className="text-xs font-medium">Mis Tokens</span>
        </Link>
        <Link to="/client/redeem" className="flex flex-col items-center gap-1 text-gray-400 hover:text-white">
          <span className="text-xl">🎁</span>
          <span className="text-xs">Canjear</span>
        </Link>
      </div>
    </div>
  )
}
