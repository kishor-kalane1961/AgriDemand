import type { ReactNode } from 'react'

const variants = {
  default: 'bg-slate-100 text-slate-700',
  success: 'bg-emerald-100 text-emerald-800',
  warning: 'bg-amber-100 text-amber-800',
  info: 'bg-sky-100 text-sky-800',
  danger: 'bg-rose-100 text-rose-800',
  outline: 'border border-slate-200 text-slate-600',
}

interface BadgeProps {
  children: ReactNode
  variant?: keyof typeof variants
  size?: 'sm' | 'md'
  className?: string
}

export function Badge({ children, variant = 'default', size = 'sm', className = '' }: BadgeProps) {
  return (
    <span className={`ui-badge inline-flex items-center rounded-full font-semibold ${size === 'md' ? 'px-3 py-1 text-[13px]' : 'px-2.5 py-0.5'} ${variants[variant]} ${className}`}>
      {children}
    </span>
  )
}
