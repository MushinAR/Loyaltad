const variantMap = {
  active:   'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
  pending:  'bg-yellow-500/20  text-yellow-400  border border-yellow-500/30',
  inactive: 'bg-red-500/20     text-red-400     border border-red-500/30',
  info:     'bg-blue-500/20    text-blue-400    border border-blue-500/30',
  orange:   'bg-primary/20     text-primary     border border-primary/30',
  teal:     'bg-accent/20      text-accent      border border-accent/30',
}

export default function Badge({
  children,
  variant   = 'info',
  className = '',
  dot       = false,
}) {
  return (
    <span
      className={[
        'badge-base',
        variantMap[variant] || variantMap.info,
        className,
      ].join(' ')}
    >
      {dot && (
        <span
          className={[
            'w-1.5 h-1.5 rounded-full mr-1',
            variant === 'active'   ? 'bg-emerald-400' : '',
            variant === 'pending'  ? 'bg-yellow-400'  : '',
            variant === 'inactive' ? 'bg-red-400'     : '',
            variant === 'info'     ? 'bg-blue-400'    : '',
            variant === 'orange'   ? 'bg-primary'     : '',
            variant === 'teal'     ? 'bg-accent'      : '',
          ].join(' ')}
        />
      )}
      {children}
    </span>
  )
}
