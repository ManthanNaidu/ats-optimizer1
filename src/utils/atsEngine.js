import { tokenize, extractNgrams, computeFrequency } from './textProcessor';

/**
 * Core ATS analysis engine.
 * Compares a resume against a job description and produces a structured report.
 *
 * Algorithm:
 *  1. Tokenize both texts and extract n-grams (1-gram + 2-gram)
 *  2. Compute keyword frequency in the JD (importance weighting)
 *  3. Find matched and missing keywords
 *  4. Score = (weighted matched keywords) / (total weighted JD keywords) * 100
 *  5. Generate contextual improvement suggestions
 *
 * @param {string} resumeText
 * @param {string} jobDescText
 * @returns {AnalysisResult}
 */
export function analyzeATS(resumeText, jobDescText) {
  if (!resumeText?.trim() || !jobDescText?.trim()) {
    throw new Error('Both resume and job description are required.');
  }

  // --- Step 1: Extract keywords from JD ---
  const jdTokens = tokenize(jobDescText);
  const jdNgrams = extractNgrams(jdTokens);
  const jdFrequency = computeFrequency(jdNgrams);

  // --- Step 2: Extract keywords from resume ---
  const resumeTokens = tokenize(resumeText);
  const resumeNgrams = extractNgrams(resumeTokens);
  const resumeSet = new Set(resumeNgrams);

  // --- Step 3: Filter JD keywords to meaningful, deduplicated set ---
  // Only keep unique keywords; prefer bigrams over constituent unigrams
  const jdKeywords = deduplicateKeywords([...jdFrequency.keys()]);

  // --- Step 4: Classify as matched / missing ---
  const matched = [];
  const missing = [];
  let totalWeight = 0;
  let matchedWeight = 0;

  for (const keyword of jdKeywords) {
    const freq = jdFrequency.get(keyword) || 1;
    const weight = keyword.includes(' ') ? freq * 2 : freq; // bigrams worth more
    totalWeight += weight;

    if (resumeSet.has(keyword)) {
      matched.push({ keyword, frequency: freq, weight });
      matchedWeight += weight;
    } else {
      missing.push({ keyword, frequency: freq, weight });
    }
  }

  // --- Step 5: Compute ATS score ---
  const score = totalWeight > 0 ? Math.round((matchedWeight / totalWeight) * 100) : 0;

  // Sort by frequency descending
  matched.sort((a, b) => b.weight - a.weight);
  missing.sort((a, b) => b.weight - a.weight);

  // --- Step 6: Generate suggestions ---
  const suggestions = generateSuggestions(resumeText, jobDescText, missing, score);

  return {
    score: Math.min(score, 100),
    matched: matched.map((m) => m.keyword),
    missing: missing.map((m) => m.keyword),
    totalJdKeywords: jdKeywords.length,
    suggestions,
    analyzedAt: new Date().toISOString(),
  };
}

/**
 * Deduplicates keywords by removing unigrams that are subsumed by a bigram.
 * E.g., if "machine learning" exists, we drop "machine" and "learning".
 * @param {string[]} keywords
 * @returns {string[]}
 */
function deduplicateKeywords(keywords) {
  const bigrams = keywords.filter((k) => k.includes(' '));
  const unigrams = keywords.filter((k) => !k.includes(' '));

  // Words already covered by a bigram
  const coveredWords = new Set(bigrams.flatMap((b) => b.split(' ')));

  const filteredUnigrams = unigrams.filter((u) => !coveredWords.has(u));
  return [...bigrams, ...filteredUnigrams];
}

/**
 * Generates actionable improvement suggestions based on gap analysis.
 * @param {string} resumeText
 * @param {string} jobDescText
 * @param {Array<{keyword: string, frequency: number}>} missingKeywords
 * @param {number} score
 * @returns {string[]}
 */
function generateSuggestions(resumeText, jobDescText, missingKeywords, score) {
  const suggestions = [];
  const resumeLower = resumeText.toLowerCase();
  const jobLower = jobDescText.toLowerCase();

  // --- Keyword gap suggestions ---
  const topMissing = missingKeywords.slice(0, 5).map((m) => m.keyword);
  if (topMissing.length > 0) {
    suggestions.push(
      `Add these high-priority missing keywords to your resume: **${topMissing.join(', ')}**.`
    );
  }

  // --- Quantification check ---
  const hasNumbers = /\d+/.test(resumeText);
  if (!hasNumbers) {
    suggestions.push(
      'Quantify your achievements with numbers (e.g., "Increased sales by 35%", "Managed a team of 8 engineers").'
    );
  }

  // --- Action verbs check ---
  const actionVerbs = ['led','built','developed','designed','managed','delivered','improved','optimized','created','launched','scaled','reduced','increased','streamlined'];
  const hasActionVerbs = actionVerbs.some((v) => resumeLower.includes(v));
  if (!hasActionVerbs) {
    suggestions.push(
      'Start bullet points with strong action verbs like "Led", "Built", "Developed", "Delivered", or "Optimized".'
    );
  }

  // --- Bullet point structure ---
  const bulletCount = (resumeText.match(/[•\-\*]/g) || []).length;
  if (bulletCount < 5) {
    suggestions.push(
      'Use bullet points (•) to list achievements and responsibilities — ATS systems parse them more effectively.'
    );
  }

  // --- Contact info check ---
  const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(resumeText);
  if (!hasEmail) {
    suggestions.push(
      'Ensure your resume includes a professional email address for ATS parsing and recruiter contact.'
    );
  }

  // --- Skills section check ---
  const hasSkillsSection = /skills|expertise|competencies|technologies/i.test(resumeText);
  if (!hasSkillsSection) {
    suggestions.push(
      'Add a dedicated "Skills" or "Technical Skills" section — ATS systems look for this explicitly.'
    );
  }

  // --- LinkedIn / GitHub URLs ---
  const hasLinkedIn = /linkedin\.com/i.test(resumeText);
  if (!hasLinkedIn) {
    suggestions.push(
      'Include your LinkedIn profile URL to increase credibility and give recruiters a richer profile.'
    );
  }

  // --- Score-based general advice ---
  if (score < 40) {
    suggestions.push(
      'Your resume needs significant tailoring. Consider rewriting your summary and experience sections to mirror the job description language.'
    );
  } else if (score < 60) {
    suggestions.push(
      'Tailor your professional summary to directly reflect the role\'s key requirements and the employer\'s language.'
    );
  } else if (score < 80) {
    suggestions.push(
      'You\'re close! Sprinkle in a few more exact phrases from the job description to push above the 80% threshold.'
    );
  }

  // --- Formatting advice ---
  const hasTables = /\|.+\|/.test(resumeText);
  if (hasTables) {
    suggestions.push(
      'Avoid tables and columns in your resume — most ATS systems cannot parse multi-column layouts correctly.'
    );
  }

  // --- Length check ---
  const wordCount = resumeText.trim().split(/\s+/).length;
  if (wordCount < 200) {
    suggestions.push(
      'Your resume appears too short. Aim for at least 400–600 words to give the ATS enough content to evaluate.'
    );
  } else if (wordCount > 1200) {
    suggestions.push(
      'Your resume may be too long. Keep it concise (1–2 pages / ~600–900 words) unless you have 10+ years of experience.'
    );
  }

  // --- Education check ---
  const hasEducation = /education|university|college|bachelor|master|degree|phd/i.test(resumeText);
  if (!hasEducation) {
    suggestions.push(
      'Include an "Education" section — ATS systems often filter by degree requirements stated in job descriptions.'
    );
  }

  return suggestions.slice(0, 8); // Cap at 8 suggestions
}
