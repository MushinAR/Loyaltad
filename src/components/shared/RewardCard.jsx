import Button from '../ui/Button.jsx'
import TokenAmount from '../ui/TokenAmount.jsx'

/**
 * Displays a single prize/reward that the user can redeem.
 *
 * Props:
 *   reward      — { id, name, description, tokenCost, imageEmoji }
 *   onRedeem(reward) — callback when user clicks "Canjear"
 *   userBalance — number; current user token balance
 *   loading     — boolean; shows spinner on redeem button
 */
export default function RewardCard({
  reward,
  onRedeem,
  userBalance = 0,
  loading = false,
}) {
  const canAfford = Number(userBalance) >= reward.tokenCost

  return (
    <div
      className={[
        'glass rounded-2xl p-5 flex flex-col gap-4 card-hover',
        !canAfford ? 'opacity-60' : '',
      ].join(' ')}
    >
      {/* Emoji / Image */}
      <div className="flex items-start justify-between">
        <span className="text-5xl">{reward.imageEmoji || '🎁'}</span>
        {!canAfford && (
          <span className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-1 rounded-full">
            Saldo insuficiente
          </span>
        )}
        {canAfford && (
          <span className="text-xs text-accent bg-accent/10 border border-accent/20 px-2 py-1 rounded-full">
            Disponible ✓
          </span>
        )}
      </div>

      {/* Info */}
      <div className="flex-1">
        <h3 className="font-semibold text-white text-lg leading-tight">
          {reward.name}
        </h3>
        {reward.description && (
          <p className="text-gray-400 text-sm mt-1 leading-relaxed">
            {reward.description}
          </p>
        )}
      </div>

      {/* Cost + CTA */}
      <div className="flex items-center justify-between pt-2 border-t border-white/10">
        <TokenAmount
          amount={reward.tokenCost}
          size="sm"
          animate={false}
        />
        <Button
          variant={canAfford ? 'primary' : 'ghost'}
          size="sm"
          disabled={!canAfford || loading}
          loading={loading}
          onClick={() => canAfford && onRedeem && onRedeem(reward)}
        >
          Canjear
        </Button>
      </div>
    </div>
  )
}
