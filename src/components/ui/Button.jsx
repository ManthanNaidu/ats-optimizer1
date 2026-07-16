import React from 'react';

const variants = {
  primary:
    'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-lg shadow-blue-900/30 hover:shadow-blue-700/40',
  secondary:
    'bg-[#1e1e3a] border border-[#2A2A4A] hover:border-blue-500/50 text-slate-200 hover:text-white hover:bg-[#252545]',
  danger:
    'bg-red-600/20 border border-red-500/30 hover:bg-red-600/30 text-red-400 hover:text-red-300',
  ghost:
    'text-slate-400 hover:text-white hover:bg-white/5',
  success:
    'bg-emerald-600/20 border border-emerald-500/30 hover:bg-emerald-600/30 text-emerald-400 hover:text-emerald-300',
};

const sizes = {
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-5 py-2.5 text-sm gap-2',
  lg: 'px-6 py-3 text-base gap-2.5',
};

/**
 * Reusable Button component with multiple visual variants, sizes, and loading state.
 *
 * @param {object} props
 * @param {'primary'|'secondary'|'danger'|'ghost'|'success'} props.variant
 * @param {'sm'|'md'|'lg'} props.size
 * @param {boolean} props.isLoading
 * @param {boolean} props.disabled
 * @param {React.ReactNode} props.icon
 * @param {React.ReactNode} props.children
 * @param {string} props.className
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  icon,
  children,
  className = '',
  ...rest
}) {
  const isDisabled = disabled || isLoading;

  return (
    <button
      disabled={isDisabled}
      className={[
        'inline-flex items-center justify-center font-medium rounded-xl',
        'transition-all duration-200 ease-out',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F0F1A]',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
        'active:scale-[0.97]',
        variants[variant],
        sizes[size],
        className,
      ].join(' ')}
      {...rest}
    >
      {isLoading ? (
        <>
          <svg
            className="animate-spin h-4 w-4 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span>Analyzing…</span>
        </>
      ) : (
        <>
          {icon && <span className="shrink-0">{icon}</span>}
          {children}
        </>
      )}
    </button>
  );
}
