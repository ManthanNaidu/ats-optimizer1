import { tokenize, extractNgrams, computeFrequency, PROFESSIONAL_TERMS } from './textProcessor';

/**
 * Core ATS analysis engine — v3.
 *
 * Keyword qualification rules:
 *  - Unigram:  must be in PROFESSIONAL_TERMS  OR appear ≥ 3x in JD
 *  - Bigram:   must contain ≥1 PROFESSIONAL_TERM AND appear ≥ 1x
 *  - Bigrams always absorb constituent unigrams (deduplication)
 *
 * Scoring: TF-weighted — bigrams worth 2.5× unigrams
 *
 * @param {string} resumeText
 * @param {string} jobDescText
 * @returns {AnalysisResult}
 */
export function analyzeATS(resumeText, jobDescText) {
  if (!resumeText?.trim() || !jobDescText?.trim()) {
    throw new Error('Both resume and job description are required.');
  }

  // ── JD keyword extraction ───────────────────────────────────────
  const jdTokens = tokenize(jobDescText);
  const jdNgrams  = extractNgrams(jdTokens);
  const jdFreq    = computeFrequency(jdNgrams);

  // ── Resume keyword extraction ───────────────────────────────────
  const resumeTokens = tokenize(resumeText);
  const resumeNgrams  = extractNgrams(resumeTokens);
  const resumeSet     = new Set(resumeNgrams);

  // ── Filter to meaningful JD keywords ───────────────────────────
  const qualifiedKeywords = [...jdFreq.entries()].filter(([kw, freq]) => {
    const isBigram = kw.includes(' ');
    if (isBigram) {
      // Bigram already passed the professional-term gate in extractNgrams
      return freq >= 1;
    }
    // Unigram: must be a known professional term OR repeated 3+ times
    return PROFESSIONAL_TERMS.has(kw) || freq >= 3;
  }).map(([kw]) => kw);

  // ── Deduplicate — bigrams absorb their parts ────────────────────
  const jdKeywords = deduplicateKeywords(qualifiedKeywords);

  // ── Score and classify ──────────────────────────────────────────
  const matched = [];
  const missing = [];
  let totalWeight   = 0;
  let matchedWeight = 0;

  for (const keyword of jdKeywords) {
    const freq   = jdFreq.get(keyword) || 1;
    const isBigram = keyword.includes(' ');
    const weight = isBigram ? freq * 2.5 : freq;
    totalWeight += weight;

    if (resumeSet.has(keyword)) {
      matched.push({ keyword, freq, weight });
      matchedWeight += weight;
    } else {
      missing.push({ keyword, freq, weight });
    }
  }

  matched.sort((a, b) => b.weight - a.weight);
  missing.sort((a, b) => b.weight - a.weight);

  const score = totalWeight > 0
    ? Math.min(Math.round((matchedWeight / totalWeight) * 100), 100)
    : 0;

  const suggestions = generateDynamicSuggestions({
    resumeText, jobDescText, missing, matched, score, jdKeywords, jdFreq,
  });

  return {
    score,
    matched: matched.map((m) => m.keyword),
    missing: missing.map((m) => m.keyword),
    totalJdKeywords: jdKeywords.length,
    suggestions,
    analyzedAt: new Date().toISOString(),
  };
}

function deduplicateKeywords(keywords) {
  const bigrams  = keywords.filter((k) => k.includes(' '));
  const unigrams = keywords.filter((k) => !k.includes(' '));
  const covered  = new Set(bigrams.flatMap((b) => b.split(' ')));
  return [...bigrams, ...unigrams.filter((u) => !covered.has(u))];
}

// ─────────────────────────────────────────────────────────────────
// Dynamic Suggestions
// ─────────────────────────────────────────────────────────────────

function generateDynamicSuggestions({ resumeText, jobDescText, missing, matched, score, jdKeywords, jdFreq }) {
  const suggestions = [];
  const resumeLower = resumeText.toLowerCase();
  const jdLower     = jobDescText.toLowerCase();
  const resumeWords = resumeText.trim().split(/\s+/).length;

  // 1. Top missing keywords (specific to this JD)
  const topMissing = missing.slice(0, 6).map((m) => `"${m.keyword}"`);
  if (topMissing.length > 0) {
    suggestions.push(
      `Add these high-impact missing keywords: **${topMissing.join(', ')}** — they appear in the JD but are absent from your resume.`
    );
  }

  // 2. Missing tech tools specifically
  const missingTech = missing
    .filter(({ keyword }) => PROFESSIONAL_TERMS.has(keyword) || PROFESSIONAL_TERMS.has(keyword.replace(' ', '')))
    .slice(0, 5).map(({ keyword }) => `"${keyword}"`);
  if (missingTech.length > 0) {
    suggestions.push(
      `Missing technical skills the employer requires: **${missingTech.join(', ')}**. If you have experience with these, add them to your Skills section immediately.`
    );
  }

  // 3. Required years not mentioned
  const reqYears = extractRequiredYears(jobDescText);
  if (reqYears && !/\d+\s*\+?\s*years?/i.test(resumeText)) {
    suggestions.push(
      `The job requires **${reqYears}+ years of experience**. State your total years of relevant experience explicitly near the top of your resume.`
    );
  }

  // 4. Missing certifications
  const missingCerts = detectMissingCertifications(jdLower, resumeLower);
  if (missingCerts.length > 0) {
    suggestions.push(
      `Certifications mentioned in JD but missing from your resume: **${missingCerts.map(c => `"${c}"`).join(', ')}**. Add a Certifications section if you hold these.`
    );
  }

  // 5. Job title not in resume
  const detectedRole = detectJobRole(jobDescText);
  if (detectedRole && !resumeLower.includes(detectedRole.toLowerCase())) {
    suggestions.push(
      `Your resume doesn't contain the target job title **"${detectedRole}"**. Add it to your headline or professional summary for instant ATS recognition.`
    );
  }

  // 6. Missing resume sections
  const missingSections = detectMissingSections(resumeLower, jdLower);
  if (missingSections.length > 0) {
    suggestions.push(
      `Your resume is missing these sections implied by the JD: **${missingSections.join(', ')}**. Add them to improve ATS parsing.`
    );
  }

  // 7. Quantification
  const hasMetrics = /\d+\s*(%|percent|million|billion|thousand|\bk\b|users|customers|revenue|growth|reduction|improvement|members|reports)/i.test(resumeText);
  if (!hasMetrics) {
    const metricHint = extractJdMetricHint(jdLower);
    suggestions.push(
      metricHint
        ? `Quantify achievements around **${metricHint}** — the JD signals these matter. E.g., "Improved X by 40%", "Managed $2M budget".`
        : `Add measurable results to bullet points. E.g., "Reduced API latency by 35%", "Grew DAU from 10K to 80K".`
    );
  }

  // 8. Weak action verbs
  const weakVerbs   = ['worked on','helped with','assisted with','was responsible','did the','tried to','got to'];
  const usesWeak    = weakVerbs.some((v) => resumeLower.includes(v));
  if (usesWeak) {
    suggestions.push(
      `Replace weak phrases ("worked on", "helped with") with strong action verbs: **"Engineered", "Architected", "Spearheaded", "Optimized", "Delivered"**.`
    );
  }

  // 9. Resume length vs JD depth
  if (resumeWords < 300 && jobDescText.trim().split(/\s+/).length > 150) {
    suggestions.push(
      `Your resume (~${resumeWords} words) is too thin for this ${jobDescText.trim().split(/\s+/).length}-word JD. Expand experience descriptions with more context and achievements.`
    );
  }

  // 10. Missing skills section
  if (!/\b(skills|technologies|technical skills|competencies|tools)\b/i.test(resumeText)) {
    const sampleSkills = [...matched].slice(0, 5).map(m => m.keyword).join(', ');
    suggestions.push(
      `Add a dedicated **"Technical Skills"** section. Start with the keywords you already match: **${sampleSkills}**.`
    );
  }

  return suggestions.filter(Boolean).slice(0, 8);
}

// ─────────────────────────────────────────────────────────────────
// Detection Helpers
// ─────────────────────────────────────────────────────────────────

const CERTIFICATIONS = [
  'aws certified','azure certified','google certified','gcp certified','pmp',
  'csm','scrum master','cpa','cfa','cissp','cism','comptia','ccna','ccnp',
  'six sigma','itil','safe','databricks certified','snowflake','oci certified',
  'tensorflow certificate','salesforce certified','prince2','rhce',
];

function detectMissingCertifications(jdLower, resumeLower) {
  return CERTIFICATIONS.filter(c => jdLower.includes(c) && !resumeLower.includes(c)).slice(0, 3);
}

const JOB_ROLES = [
  'software engineer','frontend engineer','backend engineer','full stack engineer',
  'full stack developer','frontend developer','backend developer','data scientist',
  'data engineer','ml engineer','machine learning engineer','devops engineer',
  'site reliability engineer','platform engineer','cloud architect','solutions architect',
  'product manager','project manager','scrum master','ux designer','ui designer',
  'business analyst','data analyst','security engineer','qa engineer',
  'mobile developer','android developer','ios developer','react developer',
  'python developer','java developer','marketing manager','content strategist',
  'growth engineer','ai engineer','llm engineer',
];

export function detectJobRole(jdText) {
  const lower = jdText.toLowerCase();
  for (const role of JOB_ROLES) {
    if (lower.includes(role)) {
      return role.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    }
  }
  return null;
}

function extractRequiredYears(jdText) {
  const m = jdText.match(/(\d+)\+?\s*(?:to\s*\d+\s*)?years?\s*(?:of\s*)?(?:relevant\s*)?experience/i);
  return m ? parseInt(m[1], 10) : null;
}

function detectMissingSections(resumeLower, jdLower) {
  const missing = [];
  if (!/(education|university|college|degree|bachelor|master|phd)/i.test(resumeLower)) missing.push('"Education"');
  if (!/(experience|employment|work history)/i.test(resumeLower)) missing.push('"Work Experience"');
  if (!/(skills|technologies|competencies)/i.test(resumeLower)) missing.push('"Skills"');
  if (/(portfolio|projects|github)/i.test(jdLower) && !/(portfolio|projects|github)/i.test(resumeLower)) missing.push('"Projects"');
  if (/(certification|certified)/i.test(jdLower) && !/(certification|certified)/i.test(resumeLower)) missing.push('"Certifications"');
  return missing;
}

const METRIC_HINTS = [
  [/revenue|sales|arr|mrr/, 'revenue & sales growth'],
  [/uptime|reliability|sla|latency/, 'system reliability / SLA'],
  [/performance|speed|optimization/, 'performance improvements'],
  [/user|customer|dau|mau|retention/, 'user growth & retention'],
  [/cost|budget|saving|efficiency/, 'cost reduction & efficiency'],
  [/deployment|release|velocity/, 'deployment velocity'],
  [/conversion|ctr|roi|roas/, 'conversion rates & ROI'],
  [/team|headcount|report|direct/, 'team leadership metrics'],
];

function extractJdMetricHint(jdLower) {
  for (const [pattern, hint] of METRIC_HINTS) {
    if (pattern.test(jdLower)) return hint;
  }
  return null;
}
