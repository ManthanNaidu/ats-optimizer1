import React, { useEffect, useRef } from 'react';
import { SCORE_THRESHOLDS } from '../../utils/constants';

const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS; // ≈ 339.3

/**
 * Determines the ring color based on the score value.
 * @param {number} score
 * @returns {{ stroke: string, glow: string }}
 */
function getScoreStyle(score) {
  if (score >= SCORE_THRESHOLDS.EXCELLENT) {
    return { stroke: '#10B981', glow: 'rgba(16,185,129,0.4)', label: 'Excellent', textColor: '#10B981' };
  }
  if (score >= SCORE_THRESHOLDS.GOOD) {
    return { stroke: '#3B82F6', glow: 'rgba(59,130,246,0.4)', label: 'Good', textColor: '#3B82F6' };
  }
  if (score >= SCORE_THRESHOLDS.FAIR) {
    return { stroke: '#F59E0B', glow: 'rgba(245,158,11,0.4)', label: 'Fair', textColor: '#F59E0B' };
  }
  return { stroke: '#EF4444', glow: 'rgba(239,68,68,0.4)', label: 'Needs Work', textColor: '#EF4444' };
}

/**
 * Animated SVG circular progress ring showing the ATS match score.
 *
 * @param {object} props
 * @param {number} props.score - 0 to 100
 * @param {number} props.size - SVG width/height in px (default 140)
 */
export default function ProgressRing({ score, size = 140 }) {
  const circleRef = useRef(null);
  const { stroke, glow, label, textColor } = getScoreStyle(score);
  const offset = CIRCUMFERENCE - (score / 100) * CIRCUMFERENCE;

  // Animate the stroke-dashoffset from full circumference to target offset
  useEffect(() => {
    const circle = circleRef.current;
    if (!circle) return;

    // Start from empty (fully offset)
    circle.style.strokeDashoffset = String(CIRCUMFERENCE);
    circle.style.transition = 'none';

    // Force reflow
    void circle.getBoundingClientRect();

    // Animate to target
    requestAnimationFrame(() => {
      circle.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)';
      circle.style.strokeDashoffset = String(offset);
    });
  }, [score, offset]);

  const CENTER = size / 2;
  const scale = size / 140; // relative scale factor
  const scaledRadius = RADIUS * scale;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      {/* Glow layer */}
      <div
        className="absolute inset-0 rounded-full blur-xl opacity-30"
        style={{ background: glow }}
        aria-hidden="true"
      />

      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`ATS Match Score: ${score}%`}
      >
        {/* Background track */}
        <circle
          cx={CENTER}
          cy={CENTER}
          r={scaledRadius}
          fill="none"
          stroke="rgba(42,42,74,0.8)"
          strokeWidth={size * 0.07}
        />
        {/* Foreground progress */}
        <circle
          ref={circleRef}
          cx={CENTER}
          cy={CENTER}
          r={scaledRadius}
          fill="none"
          stroke={stroke}
          strokeWidth={size * 0.07}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE * scale * (scaledRadius / RADIUS)}
          style={{
            transform: 'rotate(-90deg)',
            transformOrigin: 'center',
            filter: `drop-shadow(0 0 6px ${stroke})`,
          }}
        />
      </svg>

      {/* Center text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center select-none">
        <span className="text-3xl font-bold" style={{ color: textColor }}>
          {score}%
        </span>
        <span className="text-xs font-medium text-slate-400 mt-0.5">{label}</span>
      </div>
    </div>
  );
}
