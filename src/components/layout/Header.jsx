import React from 'react';
import { Zap } from 'lucide-react';

/**
 * App header with logo, tagline, and a subtle gradient separator.
 */
export default function Header() {
  return (
    <header className="relative z-10 border-b border-[#2A2A4A]/60">
      {/* Gradient top bar */}
      <div
        className="absolute top-0 left-0 right-0 h-[2px]"
        style={{ background: 'linear-gradient(90deg, #3B82F6, #8B5CF6, #06B6D4)' }}
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 shadow-lg shadow-blue-900/30">
            <Zap className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white leading-none tracking-tight">
              ATS Optimizer
            </h1>
            <p className="text-[11px] text-slate-400 mt-0.5 leading-none">
              Resume Keyword Analyzer
            </p>
          </div>
        </div>

        {/* Badge */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
          <span className="text-xs font-medium text-emerald-400">Free &amp; Offline</span>
        </div>
      </div>
    </header>
  );
}
