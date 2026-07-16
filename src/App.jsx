import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Briefcase, Zap, RotateCcw, AlertCircle, Sparkles, Wand2, BarChart3 } from 'lucide-react';

import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import Card from './components/ui/Card';
import Button from './components/ui/Button';
import TextAreaInput from './components/inputs/TextAreaInput';
import ResultsPanel from './components/results/ResultsPanel';
import ResumeBuilder from './components/builder/ResumeBuilder';

import { useAtsAnalyzer } from './hooks/useAtsAnalyzer';
import { useLocalStorage } from './hooks/useLocalStorage';
import { LOCAL_STORAGE_KEYS } from './utils/constants';

// ── Background decoration ────────────────────────────────────────────────────
function BackgroundOrbs() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {/* Blue orb — top left */}
      <div
        className="absolute -top-32 -left-32 w-96 h-96 rounded-full blur-3xl opacity-[0.07]"
        style={{ background: 'radial-gradient(circle, #3B82F6 0%, transparent 70%)' }}
      />
      {/* Purple orb — top right */}
      <div
        className="absolute -top-20 right-0 w-80 h-80 rounded-full blur-3xl opacity-[0.08]"
        style={{ background: 'radial-gradient(circle, #8B5CF6 0%, transparent 70%)' }}
      />
      {/* Cyan orb — bottom center */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-64 rounded-full blur-3xl opacity-[0.05]"
        style={{ background: 'radial-gradient(circle, #06B6D4 0%, transparent 70%)' }}
      />
    </div>
  );
}

// ── Hero section ─────────────────────────────────────────────────────────────
function Hero() {
  return (
    <div className="text-center mb-10">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-5
                   bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium"
      >
        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
        100% Free · Works Offline · No Sign-up Required
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.08 }}
        className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight tracking-tight"
      >
        Beat the ATS.{' '}
        <span
          style={{
            background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 50%, #06B6D4 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          Land the Interview.
        </span>
      </motion.h2>

      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.16 }}
        className="mt-4 text-slate-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed"
      >
        Instantly compare your resume against any job description. Discover missing keywords,
        get your ATS match score, and receive actionable suggestions — all in seconds.
      </motion.p>
    </div>
  );
}

// ── Tab Switcher ──────────────────────────────────────────────────────────────
function TabSwitcher({ activeTab, onTabChange }) {
  const tabs = [
    { id: 'analyzer', label: 'ATS Analyzer',   icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'builder',  label: 'Resume Builder', icon: <Wand2 className="w-4 h-4" />, badge: 'NEW' },
  ];
  return (
    <div className="flex items-center justify-center mb-8">
      <div className="flex p-1 rounded-2xl bg-[#16162a] border border-[#2A2A4A] gap-1">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => onTabChange(tab.id)}
            className={['relative flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60',
              activeTab === tab.id ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-900/30' : 'text-slate-400 hover:text-white hover:bg-white/5',
            ].join(' ')}
            aria-selected={activeTab === tab.id}
          >
            {tab.icon}{tab.label}
            {tab.badge && <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-purple-500/30 text-purple-300 border border-purple-500/40">{tab.badge}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [activeTab, setActiveTab]       = useState('analyzer');
  const [resumeText, setResumeText]     = useLocalStorage(LOCAL_STORAGE_KEYS.RESUME, '');
  const [jobDescText, setJobDescText]   = useLocalStorage(LOCAL_STORAGE_KEYS.JOB_DESC, '');
  const [resumeError, setResumeError]   = useState('');
  const [jobDescError, setJobDescError] = useState('');

  const { results, isLoading, error, analyze, reset } = useAtsAnalyzer();

  const validate = () => {
    let valid = true;

    if (!resumeText.trim()) {
      setResumeError('Please paste your resume text.');
      valid = false;
    } else if (resumeText.trim().split(/\s+/).length < 20) {
      setResumeError('Resume seems too short. Please add more content.');
      valid = false;
    } else {
      setResumeError('');
    }

    if (!jobDescText.trim()) {
      setJobDescError('Please paste the job description.');
      valid = false;
    } else if (jobDescText.trim().split(/\s+/).length < 10) {
      setJobDescError('Job description seems too short. Please add more content.');
      valid = false;
    } else {
      setJobDescError('');
    }

    return valid;
  };

  const handleAnalyze = () => {
    if (validate()) {
      analyze(resumeText, jobDescText);
    }
  };

  const handleClear = () => {
    setResumeText('');
    setJobDescText('');
    setResumeError('');
    setJobDescError('');
    reset();
  };

  const handleKeyDown = (e) => {
    // Ctrl/Cmd + Enter to analyze
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      handleAnalyze();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0F0F1A]" onKeyDown={handleKeyDown}>
      <BackgroundOrbs />
      <Header />

      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Hero />
        <TabSwitcher activeTab={activeTab} onTabChange={setActiveTab} />

        {/* ── Resume Builder Tab ── */}
        <AnimatePresence mode="wait">
          {activeTab === 'builder' && (
            <motion.div key="builder" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.3 }}>
              <ResumeBuilder initialJD={jobDescText} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── ATS Analyzer Tab ── */}
        <AnimatePresence mode="wait">
          {activeTab === 'analyzer' && (
            <motion.div key="analyzer" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.3 }}>
        {/* Input + Results layout */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_420px] gap-6">

          {/* ── Left column: Inputs ─────────────────────────────── */}
          <div className="flex flex-col gap-6">
            <Card glow>
              <TextAreaInput
                id="resume-input"
                label="Your Resume"
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your full resume text here…&#10;&#10;Include your work experience, skills, education, and any other relevant sections."
                rows={14}
                icon={<FileText className="w-4 h-4" />}
                error={resumeError}
              />
            </Card>

            <Card glow>
              <TextAreaInput
                id="job-desc-input"
                label="Job Description"
                value={jobDescText}
                onChange={(e) => setJobDescText(e.target.value)}
                placeholder="Paste the full job description here…&#10;&#10;Include required qualifications, responsibilities, and preferred skills."
                rows={12}
                icon={<Briefcase className="w-4 h-4" />}
                error={jobDescError}
              />
            </Card>

            {/* Action buttons */}
            <div className="flex flex-wrap gap-3">
              <Button
                variant="primary"
                size="lg"
                isLoading={isLoading}
                onClick={handleAnalyze}
                icon={<Zap className="w-5 h-5" />}
                aria-label="Analyze resume against job description"
                className="flex-1 sm:flex-none"
              >
                Analyze Resume
              </Button>

              <Button
                variant="secondary"
                size="lg"
                onClick={handleClear}
                disabled={isLoading}
                icon={<RotateCcw className="w-4 h-4" />}
                aria-label="Clear all inputs and results"
              >
                Clear All
              </Button>
            </div>

            {/* Keyboard shortcut hint */}
            <p className="text-[11px] text-slate-600 -mt-2">
              Tip: Press{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-[#1e1e3a] border border-[#2A2A4A] text-slate-400 font-mono text-[10px]">
                Ctrl
              </kbd>{' '}
              +{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-[#1e1e3a] border border-[#2A2A4A] text-slate-400 font-mono text-[10px]">
                Enter
              </kbd>{' '}
              to analyze
            </p>

            {/* Engine-level error */}
            <AnimatePresence>
              {error && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  role="alert"
                  className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400"
                >
                  <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <p className="text-sm">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── Right column: Results ────────────────────────────── */}
          <div className="flex flex-col gap-6">
            <AnimatePresence mode="wait">
              {/* Empty state */}
              {!results && !isLoading && (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card className="flex flex-col items-center justify-center min-h-[340px] text-center gap-5">
                    <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/15">
                      <Zap className="w-10 h-10 text-blue-400" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-slate-200 mb-1.5">
                        Ready to Analyze
                      </h3>
                      <p className="text-sm text-slate-500 leading-relaxed max-w-[260px]">
                        Paste your resume and job description, then click{' '}
                        <span className="text-blue-400 font-medium">Analyze Resume</span> to see
                        your ATS score.
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 text-xs text-slate-600 w-full max-w-[240px]">
                      {['ATS Match Score (0–100%)', 'Matched & Missing Keywords', 'Improvement Suggestions', 'PDF Report Download'].map(
                        (feature) => (
                          <div key={feature} className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500/50 shrink-0" aria-hidden="true" />
                            {feature}
                          </div>
                        )
                      )}
                    </div>
                  </Card>
                </motion.div>
              )}

              {/* Loading state */}
              {isLoading && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <Card className="flex flex-col items-center justify-center min-h-[340px] text-center gap-6">
                    <div className="relative">
                      <div className="w-16 h-16 rounded-full border-4 border-[#2A2A4A] border-t-blue-500 animate-spin" />
                      <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-purple-500 animate-spin" style={{ animationDelay: '0.3s', animationDuration: '1.5s' }} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-200">Analyzing your resume…</p>
                      <p className="text-xs text-slate-500 mt-1">Extracting and matching keywords</p>
                    </div>
                  </Card>
                </motion.div>
              )}

              {/* Results */}
              {results && !isLoading && (
                <motion.div
                  key="results"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <ResultsPanel results={results} resumeText={resumeText} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* How it works section */}
        <HowItWorks />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}

// ── How It Works ─────────────────────────────────────────────────────────────
function HowItWorks() {
  const steps = [
    {
      num: '01',
      title: 'Paste Your Resume',
      desc: 'Copy and paste the full text of your resume into the left panel.',
      color: 'from-blue-500/20 to-blue-600/10 border-blue-500/20',
      text: 'text-blue-400',
    },
    {
      num: '02',
      title: 'Add Job Description',
      desc: 'Paste the complete job description from any job board.',
      color: 'from-purple-500/20 to-purple-600/10 border-purple-500/20',
      text: 'text-purple-400',
    },
    {
      num: '03',
      title: 'Get Your ATS Score',
      desc: 'Instantly see your match percentage, keywords, and suggestions.',
      color: 'from-cyan-500/20 to-cyan-600/10 border-cyan-500/20',
      text: 'text-cyan-400',
    },
    {
      num: '04',
      title: 'Download Report',
      desc: 'Export a professional PDF report to share or keep for reference.',
      color: 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/20',
      text: 'text-emerald-400',
    },
  ];

  return (
    <section className="mt-20" aria-labelledby="how-it-works-heading">
      <h2
        id="how-it-works-heading"
        className="text-center text-2xl font-bold text-white mb-8"
      >
        How It Works
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {steps.map((step, i) => (
          <motion.div
            key={step.num}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.1 }}
          >
            <div
              className={`h-full rounded-2xl p-5 bg-gradient-to-br ${step.color} border`}
            >
              <span className={`text-3xl font-black ${step.text} opacity-50`}>{step.num}</span>
              <h3 className="text-sm font-semibold text-white mt-3 mb-1.5">{step.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
