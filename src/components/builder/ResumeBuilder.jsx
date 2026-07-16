import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wand2, Download, Copy, CheckCircle2, Edit3, Check, X,
  User, Briefcase, GraduationCap, Award, Code2, FolderGit2,
  ChevronDown, ChevronUp, Sparkles, RefreshCw, Eye, FileText,
} from 'lucide-react';
import { buildResumeFromJD } from '../../utils/resumeBuilder';
import { generateResumeBuilderPDF } from '../../utils/pdfResumeGenerator';
import Card from '../ui/Card';
import Button from '../ui/Button';

// ── Skill category colors ─────────────────────────────────────────
const CATEGORY_COLORS = {
  'Languages':          'bg-blue-500/20 text-blue-300 border-blue-500/30',
  'Frameworks':         'bg-purple-500/20 text-purple-300 border-purple-500/30',
  'Cloud & DevOps':     'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  'Databases':          'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  'Data & ML':          'bg-orange-500/20 text-orange-300 border-orange-500/30',
  'Testing & QA':       'bg-rose-500/20 text-rose-300 border-rose-500/30',
  'Methodologies':      'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
  'Tools & Platforms':  'bg-amber-500/20 text-amber-300 border-amber-500/30',
};

const LEVEL_COLORS = {
  junior: 'from-emerald-500 to-teal-600',
  mid:    'from-blue-500 to-indigo-600',
  senior: 'from-purple-500 to-violet-600',
};

// ── Editable field ────────────────────────────────────────────────
function EditableField({ value, onSave, multiline = false, className = '' }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft]     = useState(value);

  const handleSave = () => { onSave(draft); setEditing(false); };
  const handleCancel = () => { setDraft(value); setEditing(false); };

  if (editing) {
    return (
      <div className="flex flex-col gap-2">
        {multiline ? (
          <textarea
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={4}
            className="w-full bg-[#0f0f1a] border border-blue-500/50 rounded-lg px-3 py-2 text-sm text-slate-200 resize-y focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        ) : (
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="w-full bg-[#0f0f1a] border border-blue-500/50 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        )}
        <div className="flex gap-2">
          <button onClick={handleSave}   className="flex items-center gap-1 px-3 py-1 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-500 transition-colors"><Check className="w-3 h-3"/>Save</button>
          <button onClick={handleCancel} className="flex items-center gap-1 px-3 py-1 rounded-lg bg-[#1e1e3a] border border-[#2A2A4A] text-slate-400 text-xs hover:text-white transition-colors"><X className="w-3 h-3"/>Cancel</button>
        </div>
      </div>
    );
  }

  return (
    <div className={`group relative cursor-pointer ${className}`} onClick={() => setEditing(true)}>
      <div className="absolute -right-1 -top-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="bg-blue-500/20 text-blue-400 text-[10px] px-1.5 py-0.5 rounded flex items-center gap-0.5">
          <Edit3 className="w-2.5 h-2.5"/>edit
        </span>
      </div>
      {value}
    </div>
  );
}

// ── Resume preview ────────────────────────────────────────────────
function ResumePreview({ data, onChange }) {
  const update = (path, value) => {
    const parts = path.split('.');
    const updated = JSON.parse(JSON.stringify(data));
    let obj = updated;
    for (let i = 0; i < parts.length - 1; i++) obj = obj[parts[i]];
    obj[parts[parts.length - 1]] = value;
    onChange(updated);
  };

  const updateBullet = (expIdx, bulletIdx, value) => {
    const updated = JSON.parse(JSON.stringify(data));
    updated.experience[expIdx].bullets[bulletIdx] = value;
    onChange(updated);
  };

  const renderBullet = (text) => {
    const parts = text.split(/\*\*(.*?)\*\*/g);
    return parts.map((p, i) =>
      i % 2 === 1 ? <strong key={i} className="text-white font-semibold">{p}</strong> : <span key={i}>{p}</span>
    );
  };

  return (
    <div className="bg-[#16162a] border border-[#2A2A4A] rounded-2xl overflow-hidden">
      {/* Header band */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600 p-6">
        <EditableField
          value={data.contacts.name}
          onSave={(v) => update('contacts.name', v)}
          className="text-2xl font-black text-white tracking-wide"
        />
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-blue-100">
          {[
            { key: 'contacts.email',    val: data.contacts.email },
            { key: 'contacts.phone',    val: data.contacts.phone },
            { key: 'contacts.linkedin', val: data.contacts.linkedin },
            { key: 'contacts.github',   val: data.contacts.github },
            { key: 'contacts.location', val: data.contacts.location },
          ].map(({ key, val }) => (
            <EditableField key={key} value={val} onSave={(v) => update(key, v)} className="text-blue-100" />
          ))}
        </div>
        <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-medium">
          <Briefcase className="w-3 h-3" /> {data.role} · {data.level.label}
        </div>
      </div>

      <div className="p-6 flex flex-col gap-6">
        {/* Professional Summary */}
        <Section icon={<User className="w-4 h-4 text-blue-400" />} title="Professional Summary">
          <EditableField
            value={data.summary}
            onSave={(v) => update('summary', v)}
            multiline
            className="text-sm text-slate-300 leading-relaxed"
          />
        </Section>

        {/* Skills */}
        {Object.keys(data.skills).length > 0 && (
          <Section icon={<Code2 className="w-4 h-4 text-purple-400" />} title="Technical Skills">
            <div className="flex flex-col gap-3">
              {Object.entries(data.skills).map(([cat, terms]) => (
                <div key={cat} className="flex flex-wrap items-start gap-2">
                  <span className="text-xs font-semibold text-slate-400 w-28 shrink-0 pt-0.5">{cat}:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {terms.map((term) => (
                      <span key={term} className={`text-xs px-2 py-0.5 rounded-md border font-medium ${CATEGORY_COLORS[cat] || 'bg-slate-700 text-slate-300 border-slate-600'}`}>
                        {term}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Experience */}
        <Section icon={<Briefcase className="w-4 h-4 text-cyan-400" />} title="Professional Experience">
          <div className="flex flex-col gap-5">
            {data.experience.map((exp, ei) => (
              <div key={ei} className="border-l-2 border-[#2A2A4A] pl-4">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 mb-2">
                  <div>
                    <EditableField value={exp.title}    onSave={(v) => { const u = JSON.parse(JSON.stringify(data)); u.experience[ei].title = v; onChange(u); }} className="text-sm font-bold text-white" />
                    <EditableField value={exp.company}  onSave={(v) => { const u = JSON.parse(JSON.stringify(data)); u.experience[ei].company = v; onChange(u); }} className="text-xs text-blue-400 font-medium" />
                  </div>
                  <EditableField value={exp.duration}   onSave={(v) => { const u = JSON.parse(JSON.stringify(data)); u.experience[ei].duration = v; onChange(u); }} className="text-xs text-slate-500 shrink-0" />
                </div>
                <ul className="flex flex-col gap-1.5">
                  {exp.bullets.map((b, bi) => (
                    <li key={bi} className="flex gap-2 text-xs text-slate-300 leading-relaxed">
                      <span className="text-purple-400 mt-1 shrink-0">▸</span>
                      <EditableField value={b} multiline onSave={(v) => updateBullet(ei, bi, v)} className="flex-1">{renderBullet(b)}</EditableField>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        {/* Education */}
        <Section icon={<GraduationCap className="w-4 h-4 text-emerald-400" />} title="Education">
          <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
            <div>
              <EditableField value={data.education.degree}     onSave={(v) => update('education.degree', v)}     className="text-sm font-semibold text-white" />
              <EditableField value={data.education.university} onSave={(v) => update('education.university', v)} className="text-xs text-slate-400 mt-0.5" />
            </div>
            <div className="text-right">
              <EditableField value={data.education.year} onSave={(v) => update('education.year', v)} className="text-xs text-slate-500" />
              <EditableField value={data.education.gpa}  onSave={(v) => update('education.gpa', v)}  className="text-xs text-slate-500" />
            </div>
          </div>
        </Section>

        {/* Certifications */}
        {data.certifications.length > 0 && (
          <Section icon={<Award className="w-4 h-4 text-amber-400" />} title="Certifications">
            <ul className="flex flex-col gap-1">
              {data.certifications.map((cert, i) => (
                <li key={i} className="flex gap-2 text-sm text-slate-300">
                  <span className="text-amber-400">✦</span>
                  <EditableField value={cert} onSave={(v) => { const u = JSON.parse(JSON.stringify(data)); u.certifications[i] = v; onChange(u); }} className="flex-1" />
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* Projects */}
        {data.projects.length > 0 && (
          <Section icon={<FolderGit2 className="w-4 h-4 text-rose-400" />} title="Projects">
            {data.projects.map((proj, pi) => (
              <div key={pi} className="border-l-2 border-[#2A2A4A] pl-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1.5">
                  <EditableField value={proj.name} onSave={(v) => { const u = JSON.parse(JSON.stringify(data)); u.projects[pi].name = v; onChange(u); }} className="text-sm font-bold text-white" />
                  <span className="text-[10px] text-slate-500">{proj.tech}</span>
                </div>
                {proj.bullets.map((b, bi) => (
                  <div key={bi} className="flex gap-2 text-xs text-slate-300 leading-relaxed">
                    <span className="text-rose-400 mt-0.5">▸</span>
                    <EditableField value={b} multiline onSave={(v) => { const u = JSON.parse(JSON.stringify(data)); u.projects[pi].bullets[bi] = v; onChange(u); }} className="flex-1" />
                  </div>
                ))}
              </div>
            ))}
          </Section>
        )}
      </div>
    </div>
  );
}

function Section({ icon, title, children }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[#2A2A4A]">
        {icon}
        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest">{title}</h3>
      </div>
      {children}
    </div>
  );
}

// ── Stats bar ─────────────────────────────────────────────────────
function StatsBar({ data }) {
  const totalSkills = data.allSkills.length;
  const categories  = Object.keys(data.skills).length;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {[
        { label: 'Role Detected',   value: data.role.split(' ').slice(-1)[0], color: 'text-blue-400'   },
        { label: 'Experience Level', value: data.level.label,                  color: 'text-purple-400' },
        { label: 'Skills Found',    value: `${totalSkills} skills`,            color: 'text-cyan-400'   },
        { label: 'Categories',      value: `${categories} areas`,              color: 'text-emerald-400' },
      ].map((stat) => (
        <div key={stat.label} className="flex flex-col items-center gap-1 p-3 rounded-xl bg-[#1a1a30] border border-[#2A2A4A]">
          <span className={`text-sm font-bold ${stat.color}`}>{stat.value}</span>
          <span className="text-[10px] text-slate-500">{stat.label}</span>
        </div>
      ))}
    </div>
  );
}

// ── Plain text export ─────────────────────────────────────────────
function buildPlainText(data) {
  const line = '─'.repeat(60);
  const skillLines = Object.entries(data.skills)
    .map(([cat, terms]) => `  ${cat}: ${terms.join(', ')}`)
    .join('\n');

  const expLines = data.experience.map((exp) =>
    [`${exp.title} | ${exp.company} | ${exp.duration}`,
      ...exp.bullets.map(b => `  • ${b.replace(/\*\*/g, '')}`)
    ].join('\n')
  ).join('\n\n');

  const certLines = data.certifications.length
    ? ['CERTIFICATIONS', ...data.certifications.map(c => `  • ${c}`)].join('\n')
    : '';

  const projLines = data.projects.length
    ? ['PROJECTS', ...data.projects.flatMap(p => [`  ${p.name} | ${p.tech}`, ...p.bullets.map(b => '    • ' + b.replace(/\*\*/g, ''))])].join('\n')
    : '';

  return [
    data.contacts.name,
    `${data.contacts.email} | ${data.contacts.phone} | ${data.contacts.linkedin}`,
    `${data.contacts.github} | ${data.contacts.location}`,
    line,
    'PROFESSIONAL SUMMARY',
    data.summary,
    line,
    'TECHNICAL SKILLS',
    skillLines,
    line,
    'PROFESSIONAL EXPERIENCE',
    expLines,
    line,
    'EDUCATION',
    `${data.education.degree} | ${data.education.university} | ${data.education.year}`,
    certLines,
    projLines,
  ].filter(Boolean).join('\n\n');
}

// ── Main ResumeBuilder component ──────────────────────────────────
export default function ResumeBuilder({ initialJD = '' }) {
  const [jdText, setJdText]       = useState(initialJD);
  const [resumeData, setResumeData] = useState(null);
  const [isBuilding, setIsBuilding] = useState(false);
  const [error, setError]           = useState('');
  const [copied, setCopied]         = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const previewRef = useRef(null);

  const handleBuild = () => {
    if (!jdText.trim() || jdText.trim().split(/\s+/).length < 20) {
      setError('Please paste a complete job description (at least 20 words).');
      return;
    }
    setError('');
    setIsBuilding(true);
    setTimeout(() => {
      try {
        const data = buildResumeFromJD(jdText);
        setResumeData(data);
      } catch (e) {
        setError(e.message);
      } finally {
        setIsBuilding(false);
      }
    }, 800);
  };

  const handleCopy = async () => {
    if (!resumeData) return;
    const text = buildPlainText(resumeData);
    try { await navigator.clipboard.writeText(text); } catch { /* ignore */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePDF = () => {
    if (!resumeData) return;
    setPdfLoading(true);
    setTimeout(() => {
      try { generateResumeBuilderPDF(resumeData); }
      finally { setPdfLoading(false); }
    }, 100);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* ── Input Card ── */}
      <Card glow>
        <div className="flex items-center gap-2 mb-4">
          <div className="p-1.5 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/20">
            <Wand2 className="w-4 h-4 text-purple-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Resume Builder</h3>
            <p className="text-[11px] text-slate-500">Paste a JD → get a complete ATS-optimized resume instantly</p>
          </div>
        </div>

        <textarea
          value={jdText}
          onChange={(e) => setJdText(e.target.value)}
          placeholder="Paste the complete job description here…&#10;&#10;The AI will detect the role, required skills, experience level, and generate a tailored resume with professional summary, categorized skills, achievement-based bullet points, and more."
          rows={10}
          className="w-full resize-y rounded-xl px-4 py-3.5 text-sm leading-relaxed
                     bg-[#1a1a30] text-slate-200 placeholder-slate-500
                     border border-[#2A2A4A] hover:border-[#3a3a5e]
                     focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500/60 focus:border-purple-500/60
                     transition-all duration-200"
        />

        {error && (
          <p className="mt-2 text-xs text-red-400 flex items-center gap-1.5">
            ⚠ {error}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            variant="primary"
            size="lg"
            isLoading={isBuilding}
            onClick={handleBuild}
            icon={<Sparkles className="w-5 h-5" />}
            className="flex-1 sm:flex-none bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500"
          >
            {isBuilding ? 'Building Your Resume…' : 'Build My Resume'}
          </Button>
          {resumeData && (
            <Button variant="secondary" size="lg" onClick={() => { setResumeData(null); setJdText(''); }} icon={<RefreshCw className="w-4 h-4" />}>
              Start Over
            </Button>
          )}
        </div>
      </Card>

      {/* ── Building animation ── */}
      <AnimatePresence>
        {isBuilding && (
          <motion.div
            key="building"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <Card className="flex flex-col items-center justify-center py-16 gap-6 text-center">
              <div className="relative">
                <div className="w-20 h-20 rounded-full border-4 border-[#2A2A4A] border-t-purple-500 animate-spin" />
                <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-pink-500 animate-spin" style={{ animationDelay: '0.4s', animationDuration: '1.8s' }} />
                <div className="absolute inset-3 flex items-center justify-center">
                  <Wand2 className="w-6 h-6 text-purple-400" />
                </div>
              </div>
              <div>
                <p className="text-base font-semibold text-white">Crafting your resume…</p>
                <p className="text-sm text-slate-500 mt-1">Detecting role · Categorizing skills · Writing bullet points</p>
              </div>
              <div className="flex flex-wrap justify-center gap-2 text-xs">
                {['Role Detection','Skill Mapping','Summary Generation','Bullet Points','ATS Optimization'].map((step, i) => (
                  <motion.span
                    key={step}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 0.4] }}
                    transition={{ delay: i * 0.15, duration: 0.8, repeat: Infinity, repeatDelay: 1 }}
                    className="px-2.5 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400"
                  >
                    {step}
                  </motion.span>
                ))}
              </div>
            </Card>
          </motion.div>
        )}

        {/* ── Results ── */}
        {resumeData && !isBuilding && (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col gap-5"
          >
            {/* Stats bar */}
            <StatsBar data={resumeData} />

            {/* Action bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-sm font-semibold text-white">Resume Generated</span>
                <span className="text-xs text-slate-500">— Click any field to edit</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary" size="sm"
                  onClick={handleCopy}
                  icon={copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                >
                  {copied ? 'Copied!' : 'Copy as Text'}
                </Button>
                <Button
                  variant="primary" size="sm"
                  isLoading={pdfLoading}
                  onClick={handlePDF}
                  icon={<Download className="w-4 h-4" />}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500"
                >
                  Download PDF
                </Button>
              </div>
            </div>

            {/* Edit hint */}
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-400">
              <Edit3 className="w-3.5 h-3.5 shrink-0" />
              <span><strong>Every field is editable</strong> — hover and click any text to customize it. Replace all <strong>[brackets]</strong> with your real information.</span>
            </div>

            {/* Resume preview */}
            <div ref={previewRef}>
              <ResumePreview data={resumeData} onChange={setResumeData} />
            </div>

            {/* Bottom CTA */}
            <div className="flex flex-wrap gap-3 justify-center pt-2">
              <Button variant="secondary" size="sm" onClick={handleCopy} icon={<Copy className="w-4 h-4" />}>Copy Full Resume</Button>
              <Button
                variant="primary" size="sm" isLoading={pdfLoading} onClick={handlePDF}
                icon={<FileText className="w-4 h-4" />}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500"
              >
                Download as PDF
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
