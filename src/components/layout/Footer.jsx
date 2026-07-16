import React from 'react';
import { Heart, Mail, ExternalLink } from 'lucide-react';

/**
 * App footer — includes:
 *  - Builder credit (name + email — requirement #3)
 *  - "Built for Digital Heroes" CTA button (requirement #2)
 *  - Privacy notice
 */
export default function Footer() {
  return (
    <footer className="border-t border-[#2A2A4A]/60 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">

        {/* ── Top row: Built for Digital Heroes button ── */}
        <div className="flex justify-center">
          <a
            href="https://digitalheroesco.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Built for Digital Heroes — visit digitalheroesco.com"
            className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-xl font-semibold text-sm
                       bg-gradient-to-r from-blue-600 to-purple-600
                       hover:from-blue-500 hover:to-purple-500
                       text-white shadow-lg shadow-blue-900/30
                       hover:shadow-blue-700/40 hover:scale-[1.03]
                       transition-all duration-200 ease-out
                       focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F0F1A]"
          >
            <span
              className="text-lg"
              role="img"
              aria-label="shield"
            >🛡️</span>
            Built for Digital Heroes
            <ExternalLink
              className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200"
              aria-hidden="true"
            />
          </a>
        </div>

        {/* ── Bottom row: builder info + privacy ── */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#2A2A4A]/40">

          {/* Builder credit — requirement #3 */}
          <div className="flex flex-col sm:flex-row items-center gap-3 text-sm">
            <span className="text-slate-400">
              Built with{' '}
              <Heart className="inline w-3.5 h-3.5 text-red-400 mb-0.5" aria-hidden="true" />
              {' '}by{' '}
              <span className="font-semibold text-slate-200">MANTHAN M Y</span>
            </span>
            <a
              href="mailto:manthanmymanthan@gmail.com"
              className="flex items-center gap-1.5 text-blue-400 hover:text-blue-300 transition-colors duration-150
                         focus:outline-none focus-visible:underline"
              aria-label="Email MANTHAN M Y"
            >
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              manthanmymanthan@gmail.com
            </a>
          </div>

          <p className="text-xs text-slate-600">
            Free · No Sign-up · No Ads · No data leaves your browser
          </p>
        </div>

      </div>
    </footer>
  );
}
