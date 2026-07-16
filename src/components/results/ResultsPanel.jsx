import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Download, CheckCircle2, TrendingUp, CheckCheck, XCircle, Lightbulb } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import ScoreCard from './ScoreCard';
import KeywordList from './KeywordList';
import SuggestionList from './SuggestionList';
import { generatePDFReport } from '../../utils/pdfGenerator';

const SLIDE_UP = {
  hidden: { opacity: 0, y: 24 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: i * 0.08, ease: [0.4, 0, 0.2, 1] },
  }),
};

/**
 * Full results panel — shown when analysis is complete.
 * Contains the score, keywords, suggestions, and action buttons.
 *
 * @param {object} props
 * @param {object} props.results - AnalysisResult from atsEngine
 * @param {string} props.resumeText - Original resume for PDF
 */
export default function ResultsPanel({ results, resumeText }) {
  const [copied, setCopied]       = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  const handleCopy = async () => {
    const text = buildCopyText(results);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback for browsers without Clipboard API
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDownloadPDF = () => {
    setPdfLoading(true);
    setTimeout(() => {
      try {
        generatePDFReport(results, resumeText);
      } finally {
        setPdfLoading(false);
      }
    }, 100);
  };

  return (
    <AnimatePresence>
      <motion.section
        key="results"
        initial="hidden"
        animate="visible"
        aria-label="Analysis Results"
        className="flex flex-col gap-6"
      >
        {/* Action bar */}
        <motion.div
          custom={0}
          variants={SLIDE_UP}
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <div>
            <h2 className="text-xl font-bold text-white">Analysis Results</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Analyzed{' '}
              {new Date(results.analyzedAt).toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleCopy}
              icon={copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              aria-label="Copy results to clipboard"
            >
              {copied ? 'Copied!' : 'Copy Results'}
            </Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={pdfLoading}
              onClick={handleDownloadPDF}
              icon={<Download className="w-4 h-4" />}
              aria-label="Download PDF report"
            >
              Download PDF
            </Button>
          </div>
        </motion.div>

        {/* Score card */}
        <motion.div custom={1} variants={SLIDE_UP}>
          <Card glow>
            <div className="flex items-center gap-2 mb-5">
              <TrendingUp className="w-4 h-4 text-blue-400" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-slate-200">ATS Match Score</h3>
            </div>
            <ScoreCard
              score={results.score}
              matchedCount={results.matched.length}
              missingCount={results.missing.length}
              totalJdKeywords={results.totalJdKeywords}
            />
          </Card>
        </motion.div>

        {/* Matched Keywords */}
        <motion.div custom={2} variants={SLIDE_UP}>
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <CheckCheck className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-slate-200">Matched Keywords</h3>
            </div>
            <KeywordList
              keywords={results.matched}
              type="matched"
              title="Found in your resume"
              icon={<span className="text-emerald-400 text-sm">●</span>}
              emptyMessage="No matching keywords found."
            />
          </Card>
        </motion.div>

        {/* Missing Keywords */}
        <motion.div custom={3} variants={SLIDE_UP}>
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <XCircle className="w-4 h-4 text-red-400" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-slate-200">Missing Keywords</h3>
            </div>
            <KeywordList
              keywords={results.missing}
              type="missing"
              title="Not found in your resume"
              icon={<span className="text-red-400 text-sm">●</span>}
              emptyMessage="Great! No missing keywords found."
            />
          </Card>
        </motion.div>

        {/* Suggestions */}
        <motion.div custom={4} variants={SLIDE_UP}>
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb className="w-4 h-4 text-purple-400" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-slate-200">Improvement Suggestions</h3>
            </div>
            <SuggestionList suggestions={results.suggestions} />
          </Card>
        </motion.div>
      </motion.section>
    </AnimatePresence>
  );
}

/**
 * Formats the analysis results as plain text for clipboard copy.
 * @param {object} results
 * @returns {string}
 */
function buildCopyText(results) {
  const line = '─'.repeat(50);
  return [
    '🎯 ATS RESUME OPTIMIZER — ANALYSIS REPORT',
    line,
    `ATS Match Score: ${results.score}%`,
    `Analyzed: ${new Date(results.analyzedAt).toLocaleString()}`,
    '',
    `✅ MATCHED KEYWORDS (${results.matched.length})`,
    results.matched.join(', ') || 'None',
    '',
    `❌ MISSING KEYWORDS (${results.missing.length})`,
    results.missing.join(', ') || 'None',
    '',
    `💡 IMPROVEMENT SUGGESTIONS`,
    ...results.suggestions.map((s, i) => `${i + 1}. ${s.replace(/\*\*/g, '')}`),
    '',
    line,
    'Generated by ATS Resume Optimizer — Free & Offline',
  ].join('\n');
}
