import { useEffect, useRef, useState } from 'react'

/**
 * Displays a LOYAL token amount with an animated counter and coin emoji.
 * Props:
 *   amount    — string or number, the token amount to display
 *   size      — 'sm' | 'md' | 'lg' | 'xl'
 *   showLabel — whether to show "LOYAL" suffix
 *   animate   — whether to run counter animation on mount/change
 */
export default function TokenAmount({
  amount    = '0',
  size      = 'md',
  showLabel = true,
  animate   = true,
  className = '',
}) {
  const numericAmount = parseFloat(String(amount).replace(/[^0-9.]/g, '')) || 0
  const [displayed, setDisplayed] = useState(animate ? 0 : numericAmount)
  const frameRef = useRef(null)

  useEffect(() => {
    if (!animate) {
      setDisplayed(numericAmount)
      return
    }

    const start   = 0
    const end     = numericAmount
    const duration = 800 // ms
    const startTime = performance.now()

    const tick = (now) => {
      const elapsed  = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayed(Math.round(start + (end - start) * eased))
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick)
      }
    }

    frameRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameRef.current)
  }, [numericAmount, animate])

  const formattedDisplay = displayed.toLocaleString('es-AR')

  const sizeClasses = {
    sm: 'text-base',
    md: 'text-2xl',
    lg: 'text-4xl',
    xl: 'text-6xl',
  }[size] || 'text-2xl'

  const labelClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-lg',
    xl: 'text-2xl',
  }[size] || 'text-sm'

  return (
    <span className={`inline-flex items-center gap-1.5 font-bold ${className}`}>
      <span className={size === 'xl' || size === 'lg' ? 'text-4xl' : 'text-xl'}>
        🪙
      </span>
      <span className={`${sizeClasses} text-gradient-orange tabular-nums`}>
        {formattedDisplay}
      </span>
      {showLabel && (
        <span className={`${labelClasses} text-gray-400 font-medium`}>
          LOYAL
        </span>
      )}
    </span>
  )
}
