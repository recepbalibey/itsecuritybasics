import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { Loader2 } from 'lucide-react'

type Variant = 'primary' | 'secondary' | 'ghost'
type Size = 'md' | 'sm'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
  success?: boolean
}

const variantClass = (variant: Variant) => {
  switch (variant) {
    case 'primary':
      return 'btn btn--primary'
    case 'secondary':
      return 'btn btn--secondary'
    case 'ghost':
      return 'btn btn--ghost'
  }
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { variant = 'primary', size = 'md', loading, success, disabled, children, className, ...rest },
    ref,
  ) => (
    <button
      ref={ref}
      className={[
        variantClass(variant),
        size === 'sm' ? 'btn--sm' : '',
        success ? 'btn--success' : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? (
        <>
          <Loader2 size={16} strokeWidth={1.75} aria-hidden className="btn__spin" />
          <span>{children}</span>
        </>
      ) : (
        children
      )}
    </button>
  ),
)

Button.displayName = 'Button'