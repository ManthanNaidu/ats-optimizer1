import React from 'react';
import { AlertCircle } from 'lucide-react';

const MAX_CHARS = 8000;

/**
 * Rich textarea input with character counter, label, and error state.
 *
 * @param {object} props
 * @param {string} props.id - Unique ID for accessibility
 * @param {string} props.label - Field label text
 * @param {string} props.value - Controlled value
 * @param {Function} props.onChange - Change handler (event) => void
 * @param {string} props.placeholder
 * @param {number} props.rows
 * @param {React.ReactNode} props.icon - Label icon
 * @param {string} props.error - Optional error message
 */
export default function TextAreaInput({
  id,
  label,
  value,
  onChange,
  placeholder,
  rows = 10,
  icon,
  error,
}) {
  const charCount = value?.length ?? 0;
  const isNearLimit = charCount > MAX_CHARS * 0.85;
  const isAtLimit   = charCount >= MAX_CHARS;

  return (
    <div className="flex flex-col gap-2">
      {/* Label row */}
      <label
        htmlFor={id}
        className="flex items-center gap-2 text-sm font-semibold text-slate-200"
      >
        {icon && <span className="text-blue-400" aria-hidden="true">{icon}</span>}
        {label}
      </label>

      {/* Textarea */}
      <div className="relative">
        <textarea
          id={id}
          name={id}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          rows={rows}
          maxLength={MAX_CHARS}
          aria-describedby={error ? `${id}-error` : `${id}-count`}
          aria-invalid={!!error}
          className={[
            'w-full resize-y rounded-xl px-4 py-3.5 text-sm leading-relaxed',
            'bg-[#1a1a30] text-slate-200 placeholder-slate-500',
            'border transition-all duration-200',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 focus-visible:ring-offset-1 focus-visible:ring-offset-[#0F0F1A]',
            'scrollbar-thin',
            error
              ? 'border-red-500/50 focus:border-red-500'
              : 'border-[#2A2A4A] focus:border-blue-500/60 hover:border-[#3a3a5e]',
          ].join(' ')}
        />

        {/* Character counter */}
        <div
          id={`${id}-count`}
          className={[
            'absolute bottom-3 right-3 text-[10px] font-mono tabular-nums pointer-events-none',
            isAtLimit   ? 'text-red-400'
            : isNearLimit ? 'text-amber-400'
            : 'text-slate-600',
          ].join(' ')}
          aria-live="polite"
        >
          {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()}
        </div>
      </div>

      {/* Error message */}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="flex items-center gap-1.5 text-xs text-red-400"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}
