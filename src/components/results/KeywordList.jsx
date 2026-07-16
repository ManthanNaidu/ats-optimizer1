import React, { useState } from 'react';
import Badge from '../ui/Badge';
import { ChevronDown, ChevronUp } from 'lucide-react';

const INITIAL_VISIBLE = 20;

/**
 * Displays a list of keywords as colored badges with a show-more toggle.
 *
 * @param {object} props
 * @param {string[]} props.keywords
 * @param {'matched'|'missing'} props.type
 * @param {string} props.title
 * @param {React.ReactNode} props.icon
 * @param {string} props.emptyMessage
 */
export default function KeywordList({ keywords, type, title, icon, emptyMessage }) {
  const [showAll, setShowAll] = useState(false);

  const visibleKeywords = showAll ? keywords : keywords.slice(0, INITIAL_VISIBLE);
  const hasMore = keywords.length > INITIAL_VISIBLE;

  return (
    <div className="flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span aria-hidden="true">{icon}</span>
          <h3 className="text-sm font-semibold text-slate-200">{title}</h3>
          <span
            className={[
              'text-xs font-bold px-2 py-0.5 rounded-full',
              type === 'matched'
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'bg-red-500/20 text-red-400',
            ].join(' ')}
          >
            {keywords.length}
          </span>
        </div>
      </div>

      {/* Keyword badges */}
      {keywords.length === 0 ? (
        <p className="text-sm text-slate-500 italic">{emptyMessage}</p>
      ) : (
        <div className="flex flex-wrap gap-2" role="list" aria-label={title}>
          {visibleKeywords.map((kw) => (
            <Badge key={kw} variant={type} role="listitem">
              {type === 'matched' ? '✓' : '✗'} {kw}
            </Badge>
          ))}
        </div>
      )}

      {/* Show more/less toggle */}
      {hasMore && (
        <button
          onClick={() => setShowAll((prev) => !prev)}
          className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors duration-150 w-fit"
          aria-expanded={showAll}
        >
          {showAll ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              Show fewer
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              Show {keywords.length - INITIAL_VISIBLE} more
            </>
          )}
        </button>
      )}
    </div>
  );
}
