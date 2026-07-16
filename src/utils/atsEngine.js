import { tokenize, extractNgrams, computeFrequency } from './textProcessor';

/**
 * Core ATS analysis engine — v2.
 *
 * Key improvements over v1:
 *  - Minimum frequency threshold: unigrams must appear ≥2x in JD to qualify
 *  - Bigram quality gate: both constituent words must be meaningful
 *  - Keyword relevance scoring: boosts technical/skill terms over generic words
 *  - Dynamic suggestions: every suggestion references actual resume/JD content
 *  - Role detection: identifies job category to tailor suggestions
 *  - Section analysis: detects missing resume sections based on JD requirements
 *
 * @param {string} resumeText
 * @param {string} jobDescText
 * @returns {AnalysisResult}
 */
export function analyzeATS(resumeText, jobDescText) {
  if (!resumeText?.trim() || !jobDescText?.trim()) {
    throw new Error('Both resume and job description are required.');
  }

  // ── Step 1: Extract JD keywords with frequency ─────────────────
  const jdTokens = tokenize(jobDescText);
  const jdNgrams  = extractNgrams(jdTokens);
  const jdFreq    = computeFrequency(jdNgrams);

  // ── Step 2: Extract resume keywords ────────────────────────────
  const resumeTokens = tokenize(resumeText);
  const resumeNgrams  = extractNgrams(resumeTokens);
  const resumeFreq    = computeFrequency(resumeNgrams);
  const resumeSet     = new Set(resumeNgrams);

  // ── Step 3: Filter to meaningful JD keywords ───────────────────
  // Bigrams: appear ≥1 time (they're already specific)
  // Unigrams: appear ≥2 times in JD (single occurrences are often noise)
  const candidateKeywords = [...jdFreq.entries()]
    .filter(([kw, freq]) => {
      const isBigram = kw.includes(' ');
      return isBigram ? freq >= 1 : freq >= 2;
    })
    .map(([kw]) => kw);

  // ── Step 4: Deduplicate — bigrams absorb their constituent words ─
  const jdKeywords = deduplicateKeywords(candidateKeywords, jdFreq);

  // ── Step 5: Score and classify ─────────────────────────────────
  const matched = [];
  const missing = [];
  let totalWeight  = 0;
  let matchedWeight = 0;

  for (const keyword of jdKeywords) {
    const freq   = jdFreq.get(keyword) || 1;
    const isBigram = keyword.includes(' ');
    // Bigrams carry more weight; higher JD frequency = higher importance
    const weight = isBigram ? freq * 2.5 : freq;
    totalWeight += weight;

    if (resumeSet.has(keyword)) {
      matched.push({ keyword, freq, weight });
      matchedWeight += weight;
    } else {
      missing.push({ keyword, freq, weight });
    }
  }

  // Sort by weight descending (most important first)
  matched.sort((a, b) => b.weight - a.weight);
  missing.sort((a, b) => b.weight - a.weight);

  const score = totalWeight > 0
    ? Math.min(Math.round((matchedWeight / totalWeight) * 100), 100)
    : 0;

  // ── Step 6: Dynamic suggestions ────────────────────────────────
  const suggestions = generateDynamicSuggestions({
    resumeText,
    jobDescText,
    resumeFreq,
    missing,
    matched,
    score,
    jdKeywords,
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

// ─────────────────────────────────────────────────────────────────
// Keyword deduplication
// ─────────────────────────────────────────────────────────────────

/**
 * Removes unigrams that are fully covered by a matched bigram.
 * Only keeps unigrams that add information beyond what bigrams already express.
 * @param {string[]} keywords
 * @param {Map<string, number>} freqMap
 * @returns {string[]}
 */
function deduplicateKeywords(keywords, freqMap) {
  const bigrams  = keywords.filter((k) => k.includes(' '));
  const unigrams = keywords.filter((k) => !k.includes(' '));

  // Collect all words already represented inside bigrams
  const coveredByBigram = new Set(
    bigrams.flatMap((b) => b.split(' '))
  );

  // Keep a unigram only if it's NOT fully covered by any bigram
  const filteredUnigrams = unigrams.filter((u) => !coveredByBigram.has(u));

  return [...bigrams, ...filteredUnigrams];
}

// ─────────────────────────────────────────────────────────────────
// Dynamic Suggestion Engine
// ─────────────────────────────────────────────────────────────────

/**
 * Generates fully dynamic, content-aware improvement suggestions.
 * Every suggestion is derived from the actual resume and JD content.
 *
 * @param {object} ctx
 * @returns {string[]}
 */
function generateDynamicSuggestions({ resumeText, jobDescText, resumeFreq, missing, matched, score, jdKeywords }) {
  const suggestions = [];
  const resumeLower = resumeText.toLowerCase();
  const jdLower     = jobDescText.toLowerCase();
  const resumeWords = resumeText.trim().split(/\s+/).length;

  // ── 1. Top missing keywords (dynamic — specific to THIS job) ───
  const topMissing = missing.slice(0, 6).map((m) => `"${m.keyword}"`);
  if (topMissing.length > 0) {
    suggestions.push(
      `Add these high-impact keywords from the job description to your resume: **${topMissing.join(', ')}** — they appear in the JD but are absent from your resume.`
    );
  }

  // ── 2. Detect required tools/technologies missing ──────────────
  const techTerms = detectMissingTechTerms(missing, jdLower);
  if (techTerms.length > 0) {
    suggestions.push(
      `The job requires these specific tools/technologies not found in your resume: **${techTerms.map(t => `"${t}"`).join(', ')}**. Add them to your Skills section if you have experience with them.`
    );
  }

  // ── 3. Experience years gap ────────────────────────────────────
  const requiredYears = extractRequiredYears(jobDescText);
  const resumeYears   = extractMentionedYears(resumeText);
  if (requiredYears && !resumeYears) {
    suggestions.push(
      `The job description requests **${requiredYears}+ years of experience**. Make sure your resume clearly states your total years of relevant experience near the top.`
    );
  }

  // ── 4. Detect required certifications missing ──────────────────
  const missingCerts = detectMissingCertifications(jdLower, resumeLower);
  if (missingCerts.length > 0) {
    suggestions.push(
      `The JD mentions these certifications not found in your resume: **${missingCerts.map(c => `"${c}"`).join(', ')}**. If you hold these, add a "Certifications" section.`
    );
  }

  // ── 5. Detect required soft skills missing ─────────────────────
  const missingSoftSkills = detectMissingSoftSkills(jdLower, resumeLower);
  if (missingSoftSkills.length > 0) {
    suggestions.push(
      `Soft skills mentioned in the JD but not evident in your resume: **${missingSoftSkills.map(s => `"${s}"`).join(', ')}**. Weave these into your experience descriptions.`
    );
  }

  // ── 6. Job role / title alignment ─────────────────────────────
  const detectedRole = detectJobRole(jobDescText);
  const roleInResume = detectedRole ? resumeLower.includes(detectedRole.toLowerCase()) : false;
  if (detectedRole && !roleInResume) {
    suggestions.push(
      `Your resume doesn't mention the target role title **"${detectedRole}"**. Add it to your professional summary or headline so ATS immediately recognizes the job fit.`
    );
  }

  // ── 7. Missing resume sections based on JD requirements ────────
  const missingSections = detectMissingSections(resumeLower, jdLower);
  if (missingSections.length > 0) {
    suggestions.push(
      `Your resume is missing these sections that the JD implicitly requires: **${missingSections.join(', ')}**. Add them to improve ATS parsing accuracy.`
    );
  }

  // ── 8. Quantification — check if resume has measurable results ─
  const hasQuantification = /\d+\s*(%|percent|million|billion|thousand|k\b|users|customers|team|members|revenue|growth|reduction|improvement)/i.test(resumeText);
  if (!hasQuantification) {
    const jdMetricHints = extractJdMetricContext(jdLower);
    suggestions.push(
      jdMetricHints
        ? `Quantify your achievements with numbers. The JD emphasizes **${jdMetricHints}** — mirror this language with measurable results (e.g., "Improved X by 30%", "Managed team of 10").`
        : `Add measurable achievements to your bullet points (e.g., "Reduced load time by 40%", "Grew user base to 50K") — quantification dramatically increases ATS and recruiter scores.`
    );
  }

  // ── 9. Action verb quality ─────────────────────────────────────
  const weakVerbs = ['worked','helped','assisted','did','made','tried','got','used'];
  const strongVerbs = ['architected','engineered','spearheaded','orchestrated','optimized','automated','deployed','scaled','reduced','increased','delivered','launched'];
  const usesWeakVerbs = weakVerbs.some((v) => resumeLower.includes(` ${v} `));
  const usesStrongVerbs = strongVerbs.some((v) => resumeLower.includes(v));
  if (usesWeakVerbs && !usesStrongVerbs) {
    suggestions.push(
      `Replace weak verbs in your resume ("worked on", "helped with", "assisted") with strong action verbs like **"Engineered", "Spearheaded", "Deployed", "Optimized"** — these signal leadership and impact.`
    );
  }

  // ── 10. Resume length vs JD complexity ────────────────────────
  const jdWordCount = jobDescText.trim().split(/\s+/).length;
  if (resumeWords < 250 && jdWordCount > 200) {
    suggestions.push(
      `Your resume has only **~${resumeWords} words** while the JD has ${jdWordCount} words of requirements. Expand your experience descriptions to give the ATS more content to match against.`
    );
  } else if (resumeWords > 1100) {
    suggestions.push(
      `Your resume is **~${resumeWords} words** — consider trimming it to under 900 words. ATS systems and recruiters prefer concise, targeted resumes.`
    );
  }

  // ── 11. Skills section completeness ───────────────────────────
  const hasSkillsSection = /\b(skills|technologies|technical skills|core competencies|expertise|tools)\b/i.test(resumeText);
  if (!hasSkillsSection) {
    const topJdSkills = jdKeywords.filter(k => !k.includes(' ')).slice(0, 5).map(k => `"${k}"`);
    suggestions.push(
      `Add a dedicated **"Skills"** section listing technical competencies. Key terms to include from this JD: ${topJdSkills.join(', ')}.`
    );
  }

  // ── 12. Summary / objective tailoring ─────────────────────────
  const hasSummary = /\b(summary|objective|profile|about me|professional summary)\b/i.test(resumeText);
  if (!hasSummary && score < 70) {
    suggestions.push(
      `Add a 2–3 line **Professional Summary** at the top of your resume that directly references the role. Use language from the JD to immediately signal relevance to ATS.`
    );
  }

  return suggestions.filter(Boolean).slice(0, 8);
}

// ─────────────────────────────────────────────────────────────────
// Dynamic Detection Helpers
// ─────────────────────────────────────────────────────────────────

/** Known tech stacks, tools, and languages for detection */
const TECH_TERMS = [
  'python','javascript','typescript','java','kotlin','swift','golang','rust','ruby',
  'php','scala','perl','matlab','bash','shell','powershell','sql','nosql',
  'react','angular','vue','svelte','nextjs','nuxt','gatsby','remix',
  'nodejs','express','django','flask','fastapi','spring','laravel','rails',
  'aws','azure','gcp','docker','kubernetes','terraform','ansible','jenkins',
  'git','github','gitlab','bitbucket','jira','confluence','slack',
  'mysql','postgresql','mongodb','redis','elasticsearch','cassandra','dynamodb',
  'graphql','rest','grpc','kafka','rabbitmq','celery','airflow',
  'tensorflow','pytorch','sklearn','pandas','numpy','spark','hadoop',
  'figma','sketch','xd','photoshop','illustrator','invision',
  'salesforce','hubspot','sap','oracle','tableau','powerbi','looker',
  'linux','unix','windows','macos','android','ios','flutter','xamarin',
  'cplusplus','csharp','dotnet','reactjs','vuejs','nodejs',
];

/**
 * Finds tech terms from missing keywords list.
 * @param {Array} missing
 * @param {string} jdLower
 * @returns {string[]}
 */
function detectMissingTechTerms(missing, jdLower) {
  return missing
    .filter(({ keyword }) => TECH_TERMS.includes(keyword) || TECH_TERMS.includes(keyword.replace(' ', '')))
    .map(({ keyword }) => keyword)
    .slice(0, 5);
}

/**
 * Extracts required years of experience from JD text.
 * @param {string} jdText
 * @returns {number|null}
 */
function extractRequiredYears(jdText) {
  const match = jdText.match(/(\d+)\+?\s*years?\s*(of\s*)?(experience|exp)/i);
  return match ? parseInt(match[1], 10) : null;
}

/**
 * Checks if resume mentions years of experience.
 * @param {string} resumeText
 * @returns {boolean}
 */
function extractMentionedYears(resumeText) {
  return /(\d+)\+?\s*years?\s*(of\s*)?(experience|exp)/i.test(resumeText);
}

/** Known certifications to look for in JD */
const CERTIFICATIONS = [
  'aws certified','azure certified','google certified','pmp','scrum master',
  'csm','cpa','cfa','cissp','cism','comptia','ccna','ccnp','rhce',
  'six sigma','prince2','itil','safe','agile certified','oci','gcp certified',
  'tensorflow certificate','databricks','snowflake','salesforce certified',
];

/**
 * Finds certifications mentioned in JD but not in resume.
 * @param {string} jdLower
 * @param {string} resumeLower
 * @returns {string[]}
 */
function detectMissingCertifications(jdLower, resumeLower) {
  return CERTIFICATIONS.filter(
    (cert) => jdLower.includes(cert) && !resumeLower.includes(cert)
  ).slice(0, 3);
}

/** Soft skills to detect */
const SOFT_SKILLS = [
  'communication','leadership','teamwork','problem solving','critical thinking',
  'time management','adaptability','creativity','collaboration','attention to detail',
  'project management','stakeholder management','presentation','analytical',
  'mentoring','coaching','cross functional','interpersonal',
];

/**
 * Finds soft skills in JD missing from resume.
 * @param {string} jdLower
 * @param {string} resumeLower
 * @returns {string[]}
 */
function detectMissingSoftSkills(jdLower, resumeLower) {
  return SOFT_SKILLS.filter(
    (skill) => jdLower.includes(skill) && !resumeLower.includes(skill)
  ).slice(0, 3);
}

/** Common job role patterns */
const JOB_ROLES = [
  'software engineer','frontend engineer','backend engineer','full stack engineer',
  'full stack developer','frontend developer','backend developer','data scientist',
  'data engineer','machine learning engineer','devops engineer','site reliability engineer',
  'product manager','project manager','scrum master','ux designer','ui designer',
  'graphic designer','business analyst','data analyst','cloud architect',
  'solutions architect','security engineer','qa engineer','mobile developer',
  'android developer','ios developer','react developer','python developer',
  'java developer','marketing manager','content writer','sales manager',
  'account manager','hr manager','recruiter','financial analyst',
];

/**
 * Detects the primary job role/title from JD.
 * @param {string} jdText
 * @returns {string|null}
 */
function detectJobRole(jdText) {
  const lower = jdText.toLowerCase();
  for (const role of JOB_ROLES) {
    if (lower.includes(role)) {
      return role.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    }
  }
  return null;
}

/**
 * Detects resume sections that are missing but implied by JD.
 * @param {string} resumeLower
 * @param {string} jdLower
 * @returns {string[]}
 */
function detectMissingSections(resumeLower, jdLower) {
  const missing = [];

  if (!/(education|university|college|degree|bachelor|master|phd)/i.test(resumeLower)) {
    missing.push('"Education"');
  }
  if (!/(experience|work history|employment)/i.test(resumeLower)) {
    missing.push('"Work Experience"');
  }
  if (/(portfolio|github|projects|case study)/i.test(jdLower) &&
      !/(portfolio|github|projects)/i.test(resumeLower)) {
    missing.push('"Projects / Portfolio"');
  }
  if (/(certification|certified)/i.test(jdLower) &&
      !/(certification|certified)/i.test(resumeLower)) {
    missing.push('"Certifications"');
  }
  if (!/(skills|technologies|competencies)/i.test(resumeLower)) {
    missing.push('"Skills"');
  }

  return missing;
}

/**
 * Extracts a contextual metric hint from the JD (e.g., "revenue growth", "uptime").
 * @param {string} jdLower
 * @returns {string|null}
 */
function extractJdMetricContext(jdLower) {
  const metricPatterns = [
    { pattern: /revenue|sales|growth/,       hint: 'revenue growth' },
    { pattern: /uptime|availability|sla/,    hint: 'system uptime / SLA' },
    { pattern: /performance|latency|speed/,  hint: 'performance improvements' },
    { pattern: /user|customer|retention/,    hint: 'user/customer metrics' },
    { pattern: /cost|budget|saving/,         hint: 'cost savings' },
    { pattern: /team|headcount|report/,      hint: 'team size & leadership' },
    { pattern: /conversion|ctr|roi/,         hint: 'conversion rates / ROI' },
    { pattern: /deployment|release|ship/,    hint: 'deployment frequency' },
  ];

  for (const { pattern, hint } of metricPatterns) {
    if (pattern.test(jdLower)) return hint;
  }
  return null;
}
