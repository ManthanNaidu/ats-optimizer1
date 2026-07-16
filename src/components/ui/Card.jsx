import React from 'react';

/**
 * Glassmorphism card container.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children
 * @param {string} props.className - Additional Tailwind classes
 * @param {boolean} props.glow - Enable blue glow border animation
 */
export default function Card({ children, className = '', glow = false }) {
  return (
    <div
      className={[
        'rounded-2xl p-6',
        'bg-[rgba(22,22,42,0.75)] backdrop-blur-xl',
        'border border-[#2A2A4A]',
        glow ? 'shadow-[0_0_30px_rgba(59,130,246,0.12)] hover:shadow-[0_0_40px_rgba(139,92,246,0.18)] transition-shadow duration-500' : '',
        className,
      ].join(' ')}
    >
      {children}
    </div>
  );
}
