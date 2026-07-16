import React from 'react';

const variantClasses = {
  matched: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 hover:bg-emerald-500/25',
  missing:  'bg-red-500/15 text-red-300 border border-red-500/25 hover:bg-red-500/25',
  neutral:  'bg-blue-500/15 text-blue-300 border border-blue-500/25 hover:bg-blue-500/25',
  purple:   'bg-purple-500/15 text-purple-300 border border-purple-500/25 hover:bg-purple-500/25',
};

/**
 * Keyword badge / pill component.
 *
 * @param {object} props
 * @param {'matched'|'missing'|'neutral'|'purple'} props.variant
 * @param {React.ReactNode} props.children
 * @param {string} props.className
 */
export default function Badge({ variant = 'neutral', children, className = '' }) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium',
        'transition-colors duration-150 cursor-default select-text',
        variantClasses[variant],
        className,
      ].join(' ')}
    >
      {children}
    </span>
  );
}
