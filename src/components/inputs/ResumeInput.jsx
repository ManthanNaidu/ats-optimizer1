import React, { useState, useRef, useCallback } from 'react';
import { FileText, Upload, X, CheckCircle2, AlertCircle, FileUp, ClipboardPaste } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';

// Point worker to the bundled worker file
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

const MAX_CHARS = 8000;
const ACCEPTED_TYPES = ['.pdf', '.txt'];

/**
 * Extracts plain text from a PDF ArrayBuffer using pdfjs-dist.
 */
async function extractPdfText(arrayBuffer) {
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let fullText = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page    = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map((item) => item.str).join(' ');
    fullText += pageText + '\n';
  }
  return fullText.trim();
}

/**
 * Dual-mode Resume input: file upload (PDF / TXT) + plain text paste.
 *
 * Props:
 *   value        {string}   – controlled textarea value
 *   onChange     {fn}       – (newText: string) => void  (NOT an event)
 *   error        {string}   – optional validation error
 */
export default function ResumeInput({ value, onChange, error }) {
  const [mode, setMode]         = useState('paste');   // 'paste' | 'upload'
  const [fileName, setFileName] = useState('');
  const [loading, setLoading]   = useState(false);
  const [fileError, setFileError] = useState('');
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef(null);

  // ── Process any accepted file ───────────────────────────────────
  const processFile = useCallback(async (file) => {
    setFileError('');
    if (!file) return;

    const ext = '.' + file.name.split('.').pop().toLowerCase();
    if (!ACCEPTED_TYPES.includes(ext)) {
      setFileError('Only PDF or TXT files are supported.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFileError('File must be under 5 MB.');
      return;
    }

    setLoading(true);
    setFileName(file.name);

    try {
      let text = '';
      if (ext === '.pdf') {
        const buffer = await file.arrayBuffer();
        text = await extractPdfText(buffer);
      } else {
        text = await file.text();
      }

      if (!text || text.trim().length < 20) {
        setFileError('Could not extract text. Try copy-pasting instead.');
        setFileName('');
        setLoading(false);
        return;
      }

      onChange(text.slice(0, MAX_CHARS));
      setMode('paste');   // switch to paste mode to show extracted text
    } catch (err) {
      console.error(err);
      setFileError('Failed to read file. Try copy-pasting instead.');
      setFileName('');
    } finally {
      setLoading(false);
    }
  }, [onChange]);

  // ── Drag handlers ───────────────────────────────────────────────
  const onDragOver  = (e) => { e.preventDefault(); setDragging(true);  };
  const onDragLeave = ()  => setDragging(false);
  const onDrop      = (e) => {
    e.preventDefault();
    setDragging(false);
    processFile(e.dataTransfer.files[0]);
  };

  // ── Clear file ──────────────────────────────────────────────────
  const clearFile = () => {
    setFileName('');
    setFileError('');
    onChange('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const charCount   = value?.length ?? 0;
  const isNearLimit = charCount > MAX_CHARS * 0.85;
  const isAtLimit   = charCount >= MAX_CHARS;

  return (
    <div className="flex flex-col gap-2">

      {/* ── Label + mode toggle ─────────────────────────────────── */}
      <div className="flex items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-200">
          <span className="text-blue-400"><FileText className="w-4 h-4" /></span>
          Your Resume
        </label>

        {/* Toggle pill */}
        <div className="flex p-0.5 rounded-lg bg-[#1a1a30] border border-[#2A2A4A] gap-0.5">
          <button
            type="button"
            onClick={() => setMode('paste')}
            className={[
              'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all duration-150',
              mode === 'paste'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200',
            ].join(' ')}
          >
            <ClipboardPaste className="w-3 h-3" /> Paste Text
          </button>
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={[
              'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all duration-150',
              mode === 'upload'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200',
            ].join(' ')}
          >
            <FileUp className="w-3 h-3" /> Upload File
          </button>
        </div>
      </div>

      {/* ── Upload mode ─────────────────────────────────────────── */}
      {mode === 'upload' && (
        <div className="flex flex-col gap-3">
          {/* Drop zone */}
          <div
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            onClick={() => !loading && fileRef.current?.click()}
            className={[
              'relative flex flex-col items-center justify-center gap-3',
              'rounded-xl border-2 border-dashed cursor-pointer',
              'py-10 px-6 transition-all duration-200',
              dragging
                ? 'border-blue-500 bg-blue-500/10'
                : 'border-[#2A2A4A] bg-[#1a1a30] hover:border-blue-500/60 hover:bg-blue-500/5',
              loading ? 'cursor-wait opacity-70' : '',
            ].join(' ')}
          >
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.txt"
              className="sr-only"
              onChange={(e) => processFile(e.target.files[0])}
            />

            {loading ? (
              <>
                <div className="w-10 h-10 rounded-full border-2 border-blue-500/30 border-t-blue-500 animate-spin" />
                <p className="text-sm text-slate-400 font-medium">Extracting text…</p>
              </>
            ) : fileName && value ? (
              <>
                <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                <div className="text-center">
                  <p className="text-sm font-semibold text-emerald-400">{fileName}</p>
                  <p className="text-xs text-slate-500 mt-0.5">Text extracted — switch to "Paste Text" to review</p>
                </div>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); clearFile(); }}
                  className="absolute top-3 right-3 p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                  <Upload className="w-6 h-6 text-blue-400" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-slate-200">
                    Drop your resume here
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    or <span className="text-blue-400 font-medium">click to browse</span>
                  </p>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  {['.PDF', '.TXT'].map((t) => (
                    <span key={t} className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#16162a] border border-[#2A2A4A] text-slate-400">
                      {t}
                    </span>
                  ))}
                  <span className="text-[10px] text-slate-600">· Max 5 MB</span>
                </div>
              </>
            )}
          </div>

          {/* File error */}
          {fileError && (
            <p className="flex items-center gap-1.5 text-xs text-red-400">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {fileError}
            </p>
          )}
        </div>
      )}

      {/* ── Paste mode ──────────────────────────────────────────── */}
      {mode === 'paste' && (
        <div className="relative">
          <textarea
            id="resume-input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={'Paste your full resume text here…\n\nInclude your work experience, skills, education, and any other relevant sections.'}
            rows={14}
            maxLength={MAX_CHARS}
            className={[
              'w-full resize-y rounded-xl px-4 py-3.5 text-sm leading-relaxed',
              'bg-[#1a1a30] text-slate-200 placeholder-slate-500',
              'border transition-all duration-200',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60',
              error
                ? 'border-red-500/50 focus:border-red-500'
                : 'border-[#2A2A4A] focus:border-blue-500/60 hover:border-[#3a3a5e]',
            ].join(' ')}
          />
          {/* char counter */}
          <div className={[
            'absolute bottom-3 right-3 text-[10px] font-mono tabular-nums pointer-events-none',
            isAtLimit ? 'text-red-400' : isNearLimit ? 'text-amber-400' : 'text-slate-600',
          ].join(' ')}>
            {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()}
          </div>
          {/* clear button if text exists */}
          {value && (
            <button
              type="button"
              onClick={clearFile}
              title="Clear"
              className="absolute top-3 right-3 p-1 rounded-md text-slate-600 hover:text-slate-300 hover:bg-white/5 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* ── Field error ─────────────────────────────────────────── */}
      {error && (
        <p role="alert" className="flex items-center gap-1.5 text-xs text-red-400">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
