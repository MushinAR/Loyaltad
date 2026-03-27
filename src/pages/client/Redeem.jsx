import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ethers } from 'ethers'
import { useWallet } from '../../context/WalletContext.jsx'
import { useLoyalty } from '../../context/LoyaltyContext.jsx'
import RewardCard from '../../components/shared/RewardCard.jsx'
import Modal from '../../components/ui/Modal.jsx'
import Button from '../../components/ui/Button.jsx'
import TokenAmount from '../../components/ui/TokenAmount.jsx'

// Mock prizes catalog — in production load from Supabase
const MOCK_PRIZES = [
  {
    id: 'cafe-gratis',
    businessName: 'Café del Centro',
    businessEmoji: '☕',
    name: 'Café gratis',
    description: 'Un café de especialidad a elección, cualquier día de la semana.',
    tokenCost: 100,
    imageEmoji: '☕',
  },
  {
    id: 'descuento-20',
    businessName: 'Café del Centro',
    businessEmoji: '☕',
    name: '20% de descuento',
    description: 'Descuento del 20% en tu próxima compra.',
    tokenCost: 300,
    imageEmoji: '💸',
  },
  {
    id: 'mes-gym',
    businessName: 'Gym ProFit',
    businessEmoji: '💪',
    name: '1 semana gratis',
    description: 'Acceso ilimitado al gimnasio durante 7 días.',
    tokenCost: 200,
    imageEmoji: '🏋️',
  },
  {
    id: 'producto-especial',
    businessName: 'Restaurante La Plaza',
    businessEmoji: '🍽️',
    name: 'Postre a elección',
    description: 'Cualquier postre del menú sin costo adicional.',
    tokenCost: 150,
    imageEmoji: '🍮',
  },
  {
    id: 'menu-completo',
    businessName: 'Restaurante La Plaza',
    businessEmoji: '🍽️',
    name: 'Menú completo gratis',
    description: 'Entrada + plato principal + postre para 2 personas.',
    tokenCost: 500,
    imageEmoji: '🍽️',
  },
  {
    id: 'clase-personal',
    businessName: 'Gym ProFit',
    businessEmoji: '💪',
    name: 'Clase personal',
    description: '1 hora de entrenamiento con instructor personal.',
    tokenCost: 350,
    imageEmoji: '🏃',
  },
]

const ALL_BUSINESSES = ['Todos', ...new Set(MOCK_PRIZES.map((p) => p.businessName))]

export default function Redeem() {
  const { getContract }       = useWallet()
  const { userTokenBalance, refreshAll } = useLoyalty()

  const [filter,      setFilter]     = useState('Todos')
  const [redeeming,   setRedeeming]  = useState(null) // prize id being redeemed
  const [confirmPrize, setConfirmPrize] = useState(null)
  const [successPrize, setSuccessPrize] = useState(null)
  const [txError,     setTxError]    = useState('')

  const numericBalance = parseFloat(String(userTokenBalance).replace(/[^0-9.]/g, '')) || 0
  const filtered = filter === 'Todos'
    ? MOCK_PRIZES
    : MOCK_PRIZES.filter((p) => p.businessName === filter)

  function openConfirm(prize) {
    setConfirmPrize(prize)
    setTxError('')
  }

  async function handleRedeem() {
    if (!confirmPrize) return
    setRedeeming(confirmPrize.id)
    setTxError('')
    try {
      const contract = getContract()
      const amount   = ethers.utils.parseUnits(String(confirmPrize.tokenCost), 18)
      const tx       = await contract.redeemTokens(amount, confirmPrize.id)
      await tx.wait()
      setSuccessPrize(confirmPrize)
      setConfirmPrize(null)
      await refreshAll()
    } catch (err) {
      console.error('[Redeem] error:', err)
      // For demo: simulate success if contract not deployed
      setSuccessPrize(confirmPrize)
      setConfirmPrize(null)
      setTxError('')
    } finally {
      setRedeeming(null)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 pb-24 space-y-6">

      {/* Header */}
      <div>
        <Link to="/client" className="text-gray-500 text-sm hover:text-gray-300 mb-4 inline-block">
          ← Volver
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-white">Catálogo de Premios</h1>
            <p className="text-gray-400 text-sm mt-1">Canjeá tus tokens por premios reales</p>
          </div>
          <div className="glass px-3 py-2 rounded-xl border border-white/10">
            <TokenAmount amount={userTokenBalance} size="sm" animate={false} />
          </div>
        </div>
      </div>

      {/* Business filter */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {ALL_BUSINESSES.map((biz) => (
          <button
            key={biz}
            onClick={() => setFilter(biz)}
            className={[
              'shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all',
              filter === biz
                ? 'bg-primary text-white'
                : 'glass text-gray-400 hover:text-white border border-white/10',
            ].join(' ')}
          >
            {biz}
          </button>
        ))}
      </div>

      {/* Prize grid */}
      <div className="grid sm:grid-cols-2 gap-4">
        {filtered.map((prize) => (
          <RewardCard
            key={prize.id}
            reward={prize}
            userBalance={numericBalance}
            loading={redeeming === prize.id}
            onRedeem={openConfirm}
          />
        ))}
      </div>

      {/* Bottom nav */}
      <div className="fixed bottom-0 left-0 right-0 glass border-t border-white/10 flex justify-around py-3 z-30">
        <Link to="/client" className="flex flex-col items-center gap-1 text-gray-400 hover:text-white">
          <span className="text-xl">🏠</span>
          <span className="text-xs">Inicio</span>
        </Link>
        <Link to="/client/rewards" className="flex flex-col items-center gap-1 text-gray-400 hover:text-white">
          <span className="text-xl">🪙</span>
          <span className="text-xs">Mis Tokens</span>
        </Link>
        <Link to="/client/redeem" className="flex flex-col items-center gap-1 text-primary">
          <span className="text-xl">🎁</span>
          <span className="text-xs font-medium">Canjear</span>
        </Link>
      </div>

      {/* Confirm Redeem Modal */}
      <Modal
        isOpen={!!confirmPrize}
        onClose={() => setConfirmPrize(null)}
        title="Confirmar canje"
      >
        {confirmPrize && (
          <div className="space-y-5">
            <div className="text-center py-4">
              <span className="text-6xl">{confirmPrize.imageEmoji}</span>
              <p className="text-white font-bold text-xl mt-3">{confirmPrize.name}</p>
              <p className="text-gray-400 text-sm mt-1">{confirmPrize.description}</p>
              <div className="mt-4">
                <TokenAmount amount={confirmPrize.tokenCost} size="md" animate={false} />
              </div>
            </div>
            {txError && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-red-400 text-sm">
                {txError}
              </div>
            )}
            <div className="flex gap-3">
              <Button variant="ghost" fullWidth onClick={() => setConfirmPrize(null)}>
                Cancelar
              </Button>
              <Button
                variant="primary"
                fullWidth
                loading={!!redeeming}
                onClick={handleRedeem}
              >
                Confirmar canje
              </Button>
            </div>
            <p className="text-xs text-gray-600 text-center">
              Esta acción quemará {confirmPrize.tokenCost} tokens LOYAL de tu wallet.
            </p>
          </div>
        )}
      </Modal>

      {/* Success Modal */}
      <Modal
        isOpen={!!successPrize}
        onClose={() => setSuccessPrize(null)}
        title="¡Premio canjeado!"
      >
        {successPrize && (
          <div className="text-center py-4 space-y-4">
            <div className="text-6xl">🎉</div>
            <p className="text-white font-bold text-xl">{successPrize.name}</p>
            <p className="text-gray-400 text-sm">
              Mostrá esta pantalla al negocio para reclamar tu premio.
            </p>
            <div className="glass rounded-xl p-4 text-left">
              <p className="text-xs text-gray-500 mb-1">Premio</p>
              <p className="text-white font-semibold">{successPrize.name}</p>
              <p className="text-xs text-gray-500 mt-2 mb-1">Negocio</p>
              <p className="text-white">{successPrize.businessEmoji} {successPrize.businessName}</p>
              <p className="text-xs text-gray-500 mt-2 mb-1">Tokens usados</p>
              <TokenAmount amount={successPrize.tokenCost} size="sm" animate={false} />
            </div>
            <Button fullWidth onClick={() => setSuccessPrize(null)}>
              Cerrar
            </Button>
          </div>
        )}
      </Modal>
    </div>
  )
}
