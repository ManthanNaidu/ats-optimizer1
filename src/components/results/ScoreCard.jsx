import React from 'react';
import ProgressRing from '../ui/ProgressRing';
import { SCORE_THRESHOLDS } from '../../utils/constants';

/**
 * Displays the ATS match score with ring, label, and stat pills.
 *
 * @param {object} props
 * @param {number} props.score
 * @param {number} props.matchedCount
 * @param {number} props.missingCount
 * @param {number} props.totalJdKeywords
 */
export default function ScoreCard({ score, matchedCount, missingCount, totalJdKeywords }) {
  const getCoverageColor = (pct) => {
    if (pct >= 80) return 'text-emerald-400';
    if (pct >= 60) return 'text-blue-400';
    if (pct >= 40) return 'text-amber-400';
    return 'text-red-400';
  };

  const scoreColor = getCoverageColor(score);

  const stats = [
    {
      label: 'Keywords Matched',
      value: matchedCount,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10 border-emerald-500/20',
      icon: '✓',
    },
    {
      label: 'Keywords Missing',
      value: missingCount,
      color: 'text-red-400',
      bg: 'bg-red-500/10 border-red-500/20',
      icon: '✗',
    },
    {
      label: 'Total JD Keywords',
      value: totalJdKeywords,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10 border-blue-500/20',
      icon: '#',
    },
  ];

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Score ring */}
      <ProgressRing score={score} size={148} />

      {/* Stat pills */}
      <div className="grid grid-cols-3 gap-3 w-full">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`flex flex-col items-center gap-1 rounded-xl px-3 py-3 border ${stat.bg}`}
          >
            <span className={`text-xl font-bold ${stat.color}`}>{stat.value}</span>
            <span className="text-[10px] text-slate-400 text-center leading-tight">{stat.label}</span>
          </div>
        ))}
      </div>

      {/* Score interpretation */}
      <p className="text-xs text-slate-400 text-center leading-relaxed max-w-[220px]">
        {score >= SCORE_THRESHOLDS.EXCELLENT && (
          <span className="text-emerald-400 font-medium">Excellent match! </span>
        )}
        {score >= SCORE_THRESHOLDS.GOOD && score < SCORE_THRESHOLDS.EXCELLENT && (
          <span className="text-blue-400 font-medium">Good match. </span>
        )}
        {score >= SCORE_THRESHOLDS.FAIR && score < SCORE_THRESHOLDS.GOOD && (
          <span className="text-amber-400 font-medium">Fair match. </span>
        )}
        {score < SCORE_THRESHOLDS.FAIR && (
          <span className="text-red-400 font-medium">Needs improvement. </span>
        )}
        Your resume matches{' '}
        <span className={`font-semibold ${scoreColor}`}>{score}%</span> of the job requirements.
      </p>
    </div>
  );
}
