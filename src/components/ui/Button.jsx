// Reusable button component with variants and sizes.
const variants = {
  primary:   'bg-primary hover:bg-orange-500 text-white shadow-orange btn-glow',
  secondary: 'bg-accent hover:bg-teal-400 text-dark font-semibold',
  outline:   'border border-primary text-primary hover:bg-primary/10',
  ghost:     'text-gray-300 hover:text-white hover:bg-white/5',
  danger:    'bg-red-600 hover:bg-red-500 text-white',
}

const sizes = {
  sm:  'px-3 py-1.5 text-sm rounded-lg',
  md:  'px-5 py-2.5 text-base rounded-xl',
  lg:  'px-8 py-4 text-lg rounded-2xl',
}

function Spinner() {
  return (
    <svg
      className="animate-spin h-4 w-4"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12" cy="12" r="10"
        stroke="currentColor" strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  )
}

export default function Button({
  children,
  variant  = 'primary',
  size     = 'md',
  loading  = false,
  disabled = false,
  fullWidth = false,
  className = '',
  onClick,
  type     = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium ' +
    'transition-all duration-200 focus:outline-none focus:ring-2 ' +
    'focus:ring-primary/50 disabled:opacity-50 disabled:cursor-not-allowed ' +
    'active:scale-95'

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={[
        base,
        variants[variant] || variants.primary,
        sizes[size]       || sizes.md,
        fullWidth ? 'w-full' : '',
        className,
      ].join(' ')}
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </button>
  )
}
