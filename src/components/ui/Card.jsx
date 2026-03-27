// Glass-style card with dark background, subtle border and optional hover.
export default function Card({
  children,
  className  = '',
  hover      = false,
  padding    = true,
  onClick,
}) {
  return (
    <div
      onClick={onClick}
      className={[
        'glass rounded-2xl',
        padding    ? 'p-5'        : '',
        hover      ? 'card-hover' : '',
        onClick    ? 'cursor-pointer' : '',
        className,
      ].join(' ')}
    >
      {children}
    </div>
  )
}

// Convenience sub-components
Card.Header = function CardHeader({ children, className = '' }) {
  return (
    <div className={`mb-4 ${className}`}>
      {children}
    </div>
  )
}

Card.Title = function CardTitle({ children, className = '' }) {
  return (
    <h3 className={`text-lg font-semibold text-white ${className}`}>
      {children}
    </h3>
  )
}

Card.Body = function CardBody({ children, className = '' }) {
  return <div className={className}>{children}</div>
}
