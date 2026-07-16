import { jsPDF } from 'jspdf';

/**
 * Generates a clean, ATS-friendly PDF resume from the builder data.
 * @param {object} data - ResumeData from resumeBuilder.js
 */
export function generateResumeBuilderPDF(data) {
  const doc  = new jsPDF({ unit: 'mm', format: 'a4' });
  const W    = 210;
  const M    = 18;
  const CW   = W - M * 2;
  let y      = 0;

  const COLORS = {
    bg:      [15, 15, 26],
    card:    [22, 22, 42],
    white:   [255, 255, 255],
    light:   [226, 232, 240],
    muted:   [100, 116, 139],
    border:  [42, 42, 74],
    blue:    [59, 130, 246],
    purple:  [139, 92, 246],
    cyan:    [6, 182, 212],
    emerald: [16, 185, 129],
    amber:   [245, 158, 11],
  };

  const setFont = (size, style = 'normal', rgb = COLORS.light) => {
    doc.setFontSize(size); doc.setFont('helvetica', style); doc.setTextColor(...rgb);
  };
  const setFill  = (rgb) => doc.setFillColor(...rgb);
  const setDraw  = (rgb) => doc.setDrawColor(...rgb);
  const wrap     = (text, w) => doc.splitTextToSize(String(text).replace(/\*\*/g, ''), w);
  const checkBreak = (h) => {
    if (y + h > 280) { doc.addPage(); setFill(COLORS.bg); doc.rect(0, 0, W, 297, 'F'); y = M; }
  };

  // ── Dark background ─────────────────────────────────────────────
  setFill(COLORS.bg);
  doc.rect(0, 0, W, 297, 'F');

  // ── Gradient header ─────────────────────────────────────────────
  for (let i = 0; i < W; i++) {
    const t = i / W;
    doc.setFillColor(
      Math.round(59 + t * (139 - 59)),
      Math.round(130 + t * (92 - 130)),
      246
    );
    doc.rect(i, 0, 1, 36, 'F');
  }

  y = 10;
  setFont(18, 'bold', COLORS.white);
  doc.text(data.contacts.name, M, y);
  y += 6;

  setFont(7.5, 'normal', [210, 220, 255]);
  const contactLine = [data.contacts.email, data.contacts.phone, data.contacts.linkedin, data.contacts.github, data.contacts.location].filter(Boolean).join('  ·  ');
  doc.text(contactLine, M, y, { maxWidth: CW });
  y += 5;
  setFont(7, 'normal', [180, 195, 255]);
  doc.text(`${data.role}  ·  ${data.level.label}`, M, y);
  y = 44;

  const sectionHeader = (title, iconChar, color = COLORS.blue) => {
    checkBreak(14);
    setFill(color);
    doc.rect(M, y, 2.5, 7, 'F');
    setFont(9.5, 'bold', COLORS.white);
    doc.text(`${iconChar}  ${title.toUpperCase()}`, M + 5, y + 5.5);
    y += 11;
    setDraw(COLORS.border);
    doc.setLineWidth(0.2);
    doc.line(M, y, M + CW, y);
    y += 4;
  };

  // ── Summary ─────────────────────────────────────────────────────
  sectionHeader('Professional Summary', '◈', COLORS.blue);
  const summaryLines = wrap(data.summary, CW);
  checkBreak(summaryLines.length * 4.5 + 4);
  setFont(7.5, 'normal', COLORS.light);
  doc.text(summaryLines, M, y);
  y += summaryLines.length * 4.5 + 4;

  // ── Skills ──────────────────────────────────────────────────────
  if (Object.keys(data.skills).length > 0) {
    sectionHeader('Technical Skills', '◆', COLORS.purple);
    for (const [cat, terms] of Object.entries(data.skills)) {
      checkBreak(8);
      setFont(7.5, 'bold', COLORS.muted);
      doc.text(`${cat}:`, M, y);
      setFont(7.5, 'normal', COLORS.light);
      doc.text(terms.join('  ·  '), M + 32, y, { maxWidth: CW - 32 });
      y += 5.5;
    }
    y += 2;
  }

  // ── Experience ──────────────────────────────────────────────────
  sectionHeader('Professional Experience', '◉', COLORS.cyan);
  for (const exp of data.experience) {
    checkBreak(14);
    setFont(9, 'bold', COLORS.white);
    doc.text(exp.title, M, y);
    setFont(7.5, 'normal', COLORS.muted);
    doc.text(exp.duration, M + CW, y, { align: 'right' });
    y += 4.5;
    setFont(7.5, 'bold', COLORS.blue);
    doc.text(exp.company, M, y);
    y += 5;

    for (const bullet of exp.bullets) {
      const plain = bullet.replace(/\*\*/g, '');
      const lines = wrap(`▸  ${plain}`, CW - 4);
      checkBreak(lines.length * 4.2 + 1);
      setFont(7, 'normal', COLORS.light);
      doc.text(lines, M + 2, y);
      y += lines.length * 4.2 + 1;
    }
    y += 4;
  }

  // ── Education ───────────────────────────────────────────────────
  sectionHeader('Education', '◎', COLORS.emerald);
  checkBreak(14);
  setFont(8.5, 'bold', COLORS.white);
  doc.text(data.education.degree, M, y);
  setFont(7.5, 'normal', COLORS.muted);
  doc.text(data.education.year, M + CW, y, { align: 'right' });
  y += 4.5;
  setFont(7.5, 'normal', COLORS.light);
  doc.text(data.education.university, M, y);
  if (data.education.gpa) { doc.text(`GPA: ${data.education.gpa}`, M + CW, y, { align: 'right' }); }
  y += 7;

  // ── Certifications ───────────────────────────────────────────────
  if (data.certifications.length > 0) {
    sectionHeader('Certifications', '✦', COLORS.amber);
    for (const cert of data.certifications) {
      checkBreak(6);
      setFont(7.5, 'normal', COLORS.light);
      doc.text(`✦  ${cert}`, M + 2, y);
      y += 5;
    }
    y += 2;
  }

  // ── Projects ────────────────────────────────────────────────────
  if (data.projects.length > 0) {
    sectionHeader('Projects', '◈', [239, 68, 68]);
    for (const proj of data.projects) {
      checkBreak(14);
      setFont(8.5, 'bold', COLORS.white);
      doc.text(proj.name, M, y);
      y += 4;
      setFont(7, 'normal', COLORS.muted);
      doc.text(proj.tech, M, y);
      y += 4.5;
      for (const b of proj.bullets) {
        const lines = wrap(`▸  ${b.replace(/\*\*/g, '')}`, CW - 4);
        checkBreak(lines.length * 4.2);
        setFont(7, 'normal', COLORS.light);
        doc.text(lines, M + 2, y);
        y += lines.length * 4.2 + 1;
      }
      y += 3;
    }
  }

  // ── Footer ──────────────────────────────────────────────────────
  const pages = doc.internal.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    setFill(COLORS.card);
    doc.rect(0, 287, W, 10, 'F');
    setFont(6.5, 'normal', COLORS.muted);
    doc.text('Generated by ATS Resume Optimizer', M, 293);
    doc.text(`Page ${p} of ${pages}`, W - M, 293, { align: 'right' });
  }

  doc.save(`Resume_${data.contacts.name.replace(/\s+/g,'_')}_${Date.now()}.pdf`);
}
