import { jsPDF } from 'jspdf';
import { SCORE_THRESHOLDS } from './constants';

/**
 * Gets a human-readable score label.
 * @param {number} score
 * @returns {string}
 */
function getScoreLabel(score) {
  if (score >= SCORE_THRESHOLDS.EXCELLENT) return 'Excellent';
  if (score >= SCORE_THRESHOLDS.GOOD)      return 'Good';
  if (score >= SCORE_THRESHOLDS.FAIR)      return 'Fair';
  return 'Needs Work';
}

/**
 * Generates and downloads a formatted PDF report.
 * @param {object} results - AnalysisResult from atsEngine
 * @param {string} resumeText - Original resume text
 */
export function generatePDFReport(results, resumeText) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const PAGE_W = 210;
  const MARGIN = 18;
  const CONTENT_W = PAGE_W - MARGIN * 2;
  let y = 0;

  // ── Color Palette ──────────────────────────────────────────────
  const COLORS = {
    bg: [15, 15, 26],
    card: [22, 22, 42],
    blue: [59, 130, 246],
    purple: [139, 92, 246],
    cyan: [6, 182, 212],
    green: [16, 185, 129],
    red: [239, 68, 68],
    amber: [245, 158, 11],
    white: [255, 255, 255],
    light: [226, 232, 240],
    muted: [100, 116, 139],
    border: [42, 42, 74],
  };

  // ── Helper Functions ───────────────────────────────────────────
  const setFill = (rgb) => doc.setFillColor(...rgb);
  const setDraw = (rgb) => doc.setDrawColor(...rgb);
  const setFont = (size, style = 'normal', rgb = COLORS.light) => {
    doc.setFontSize(size);
    doc.setFont('helvetica', style);
    doc.setTextColor(...rgb);
  };

  const checkPageBreak = (neededHeight) => {
    if (y + neededHeight > 280) {
      doc.addPage();
      setFill(COLORS.bg);
      doc.rect(0, 0, PAGE_W, 297, 'F');
      y = MARGIN;
    }
  };

  const drawSectionHeader = (title, iconText) => {
    checkPageBreak(16);
    // Accent line
    setFill(COLORS.blue);
    doc.rect(MARGIN, y, 3, 7, 'F');
    setFont(11, 'bold', COLORS.white);
    doc.text(`${iconText}  ${title}`, MARGIN + 6, y + 5.5);
    y += 12;
    setDraw(COLORS.border);
    doc.setLineWidth(0.3);
    doc.line(MARGIN, y, MARGIN + CONTENT_W, y);
    y += 5;
  };

  const wrapText = (text, maxWidth) => doc.splitTextToSize(text, maxWidth);

  // ── Page 1: Dark Background ────────────────────────────────────
  setFill(COLORS.bg);
  doc.rect(0, 0, PAGE_W, 297, 'F');

  // ── Header Banner ─────────────────────────────────────────────
  // Gradient simulation via overlapping rects
  for (let i = 0; i < CONTENT_W; i++) {
    const t = i / CONTENT_W;
    const r = Math.round(59 + t * (139 - 59));
    const g = Math.round(130 + t * (92 - 130));
    const b = Math.round(246 + t * (246 - 246));
    doc.setFillColor(r, g, b);
    doc.rect(MARGIN + i, 0, 1, 42, 'F');
  }

  // Header text
  y = 14;
  setFont(20, 'bold', COLORS.white);
  doc.text('ATS Resume Optimizer', MARGIN, y);
  y += 7;
  setFont(9, 'normal', [200, 210, 255]);
  doc.text('Resume Analysis Report', MARGIN, y);
  y += 5;
  setFont(7, 'normal', [180, 190, 240]);
  const dateStr = new Date(results.analyzedAt).toLocaleString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
  doc.text(`Generated: ${dateStr}`, MARGIN, y);
  y = 52;

  // ── Score Card ─────────────────────────────────────────────────
  const scoreColor = results.score >= 80 ? COLORS.green
    : results.score >= 60 ? COLORS.blue
    : results.score >= 40 ? COLORS.amber
    : COLORS.red;

  setFill(COLORS.card);
  doc.roundedRect(MARGIN, y, CONTENT_W, 38, 4, 4, 'F');
  setDraw(scoreColor);
  doc.setLineWidth(0.5);
  doc.roundedRect(MARGIN, y, CONTENT_W, 38, 4, 4, 'S');

  // Score circle (simulated)
  const cx = MARGIN + 28;
  const cy = y + 19;
  setFill(COLORS.bg);
  doc.circle(cx, cy, 16, 'F');
  setDraw(scoreColor);
  doc.setLineWidth(2.5);
  doc.circle(cx, cy, 14, 'S');

  setFont(18, 'bold', scoreColor);
  doc.text(`${results.score}%`, cx, cy + 1.5, { align: 'center' });

  setFont(7, 'normal', COLORS.muted);
  doc.text('ATS Score', cx, cy + 7, { align: 'center' });

  // Stats
  const statsX = MARGIN + 60;
  setFont(11, 'bold', COLORS.white);
  doc.text(getScoreLabel(results.score), statsX, y + 10);

  const stats = [
    { label: 'Matched Keywords', value: results.matched.length, color: COLORS.green },
    { label: 'Missing Keywords', value: results.missing.length, color: COLORS.red },
    { label: 'Total JD Keywords', value: results.totalJdKeywords, color: COLORS.blue },
  ];

  stats.forEach((stat, i) => {
    const sx = statsX + i * 50;
    setFont(14, 'bold', stat.color);
    doc.text(String(stat.value), sx, y + 24);
    setFont(6.5, 'normal', COLORS.muted);
    doc.text(stat.label, sx, y + 30);
  });

  y += 46;

  // ── Matched Keywords ───────────────────────────────────────────
  drawSectionHeader('Matched Keywords', '✓');

  const matchedChunks = chunkArray(results.matched, 4);
  for (const row of matchedChunks) {
    checkPageBreak(10);
    row.forEach((kw, i) => {
      const bx = MARGIN + i * (CONTENT_W / 4 + 1);
      const bw = CONTENT_W / 4 - 2;
      setFill([16, 60, 40]);
      doc.roundedRect(bx, y, bw, 7, 2, 2, 'F');
      setFont(7, 'normal', COLORS.green);
      doc.text(kw, bx + bw / 2, y + 4.8, { align: 'center', maxWidth: bw - 2 });
    });
    y += 10;
  }
  y += 3;

  // ── Missing Keywords ───────────────────────────────────────────
  checkPageBreak(20);
  drawSectionHeader('Missing Keywords', '✗');

  const missingChunks = chunkArray(results.missing, 4);
  for (const row of missingChunks) {
    checkPageBreak(10);
    row.forEach((kw, i) => {
      const bx = MARGIN + i * (CONTENT_W / 4 + 1);
      const bw = CONTENT_W / 4 - 2;
      setFill([60, 20, 20]);
      doc.roundedRect(bx, y, bw, 7, 2, 2, 'F');
      setFont(7, 'normal', COLORS.red);
      doc.text(kw, bx + bw / 2, y + 4.8, { align: 'center', maxWidth: bw - 2 });
    });
    y += 10;
  }
  y += 3;

  // ── Improvement Suggestions ────────────────────────────────────
  checkPageBreak(20);
  drawSectionHeader('Improvement Suggestions', '★');

  results.suggestions.forEach((suggestion, idx) => {
    const plainText = suggestion.replace(/\*\*/g, '');
    const lines = wrapText(`${idx + 1}. ${plainText}`, CONTENT_W - 8);
    const blockH = lines.length * 5 + 6;
    checkPageBreak(blockH);

    setFill(COLORS.card);
    doc.roundedRect(MARGIN, y, CONTENT_W, blockH, 2, 2, 'F');
    setFont(7.5, 'normal', COLORS.light);
    doc.text(lines, MARGIN + 4, y + 5);
    y += blockH + 3;
  });

  // ── Footer ─────────────────────────────────────────────────────
  const totalPages = doc.internal.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    setFill(COLORS.card);
    doc.rect(0, 287, PAGE_W, 10, 'F');
    setFont(7, 'normal', COLORS.muted);
    doc.text('ATS Resume Optimizer — Free Tool', MARGIN, 293);
    doc.text(`Page ${p} of ${totalPages}`, PAGE_W - MARGIN, 293, { align: 'right' });
  }

  doc.save(`ATS_Report_${Date.now()}.pdf`);
}

/**
 * Splits an array into chunks of n.
 * @param {any[]} arr
 * @param {number} n
 * @returns {any[][]}
 */
function chunkArray(arr, n) {
  const chunks = [];
  for (let i = 0; i < arr.length; i += n) {
    chunks.push(arr.slice(i, i + n));
  }
  return chunks;
}
