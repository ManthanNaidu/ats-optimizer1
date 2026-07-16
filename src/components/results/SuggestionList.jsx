import React from 'react';
import { Lightbulb } from 'lucide-react';

/**
 * Renders improvement suggestions as a numbered list with icons.
 *
 * @param {object} props
 * @param {string[]} props.suggestions
 */
export default function SuggestionList({ suggestions }) {
  if (!suggestions || suggestions.length === 0) return null;

  // Parse **bold** markdown in suggestion text
  const renderText = (text) => {
    const parts = text.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, i) =>
      i % 2 === 1 ? (
        <strong key={i} className="text-white font-semibold">
          {part}
        </strong>
      ) : (
        <span key={i}>{part}</span>
      )
    );
  };

  return (
    <div className="flex flex-col gap-3" role="list" aria-label="Improvement suggestions">
      {suggestions.map((suggestion, idx) => (
        <div
          key={idx}
          role="listitem"
          className="flex gap-3 p-3.5 rounded-xl bg-[#1a1a30] border border-[#2A2A4A] hover:border-purple-500/30 transition-colors duration-200 group"
        >
          {/* Index badge */}
          <div className="shrink-0 w-6 h-6 rounded-lg bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
            <span className="text-[10px] font-bold text-purple-400">{idx + 1}</span>
          </div>

          {/* Text */}
          <p className="text-sm text-slate-300 leading-relaxed group-hover:text-slate-200 transition-colors duration-200">
            {renderText(suggestion)}
          </p>
        </div>
      ))}
    </div>
  );
}
