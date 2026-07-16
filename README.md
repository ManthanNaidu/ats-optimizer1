# ATS Resume Optimizer

> **Beat the ATS. Land the Interview.**
> A free, offline-first Resume ATS Keyword Optimizer built with React + Vite + Tailwind CSS.

![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)
![Zero Backend](https://img.shields.io/badge/Backend-None-green?style=flat-square)
![Offline](https://img.shields.io/badge/Works-Offline-purple?style=flat-square)

---

## Features

| Feature | Description |
|---|---|
| 🎯 ATS Match Score | Weighted keyword match percentage (0–100%) |
| ✅ Matched Keywords | Keywords your resume already contains |
| ❌ Missing Keywords | Keywords the JD requires but your resume lacks |
| 💡 Improvement Suggestions | 8+ contextual, actionable resume tips |
| 📋 Copy Results | One-click copy of full analysis to clipboard |
| 📄 Download PDF | Professional A4 dark-themed report via jsPDF |
| 💾 Auto-Save | Resume + JD persist via localStorage |
| ⌨️ Keyboard Shortcut | `Ctrl + Enter` to trigger analysis |
| 📱 Fully Responsive | Works on mobile, tablet, and desktop |
| 🌑 Dark Premium UI | Glassmorphism, gradients, smooth animations |

---

## Tech Stack

- **React 18** + **Vite 5**
- **Tailwind CSS v4** (via `@tailwindcss/vite`)
- **Framer Motion** — page and element animations
- **Lucide React** — consistent icon set
- **jsPDF** — client-side PDF generation
- **LocalStorage API** — zero-backend persistence

---

## Project Structure

```
src/
├── components/
│   ├── ui/            # Button, Card, Badge, ProgressRing
│   ├── layout/        # Header, Footer
│   ├── inputs/        # TextAreaInput
│   └── results/       # ScoreCard, KeywordList, SuggestionList, ResultsPanel
├── hooks/
│   ├── useAtsAnalyzer.js   # Analysis state machine
│   └── useLocalStorage.js  # Persistent state
├── utils/
│   ├── atsEngine.js        # Core ATS algorithm (n-gram, TF-weighted scoring)
│   ├── pdfGenerator.js     # jsPDF A4 report builder
│   ├── textProcessor.js    # Tokenizer, n-gram extractor
│   └── constants.js        # Stopwords, thresholds, keys
├── styles/
│   └── globals.css         # Tailwind + custom utilities
├── App.jsx
└── main.jsx
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm 9+

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/ats-optimizer.git
cd ats-optimizer

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

---

## Deploying to Vercel

### Option 1: Vercel CLI

```bash
npm install -g vercel
vercel
```

Follow prompts — Vite is auto-detected.

### Option 2: Vercel Dashboard

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project
3. Import your GitHub repository
4. Settings (auto-detected for Vite):
   - **Framework**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Click **Deploy**

---

## ATS Algorithm

The engine (`src/utils/atsEngine.js`) uses **TF-weighted n-gram matching**:

1. **Tokenize** — lowercase, remove punctuation, filter 200+ stopwords
2. **Extract n-grams** — unigrams + bigrams (e.g., `"machine learning"`)
3. **Deduplicate** — bigrams subsume constituent unigrams
4. **Weight** — bigrams = 2× weight; higher JD frequency = higher weight
5. **Score** = `matched_weight / total_jd_weight × 100`
6. **Suggest** — 12+ rule-based checks (quantification, action verbs, sections, length)

---

## Privacy

- All processing happens **in your browser**
- No data sent to any server
- No analytics, no tracking, no ads
- Works completely offline after first load

---

## License

MIT © 2025 — Free to use, modify, and distribute.
