import { STOPWORDS, MIN_KEYWORD_LENGTH } from './constants';

/**
 * Normalizes text: lowercase, remove punctuation/special chars, collapse whitespace.
 * @param {string} text
 * @returns {string}
 */
export function normalizeText(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s+#]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Tokenizes normalized text into individual words, filtering stopwords and short tokens.
 * @param {string} text
 * @returns {string[]}
 */
export function tokenize(text) {
  return normalizeText(text)
    .split(' ')
    .filter((word) => word.length >= MIN_KEYWORD_LENGTH && !STOPWORDS.has(word));
}

/**
 * Extracts unigrams and bigrams from a token array.
 * Bigrams capture multi-word skills like "machine learning", "project management".
 * @param {string[]} tokens
 * @returns {string[]}
 */
export function extractNgrams(tokens) {
  const unigrams = [...tokens];
  const bigrams = [];

  for (let i = 0; i < tokens.length - 1; i++) {
    const bigram = `${tokens[i]} ${tokens[i + 1]}`;
    bigrams.push(bigram);
  }

  return [...unigrams, ...bigrams];
}

/**
 * Computes term frequency map for a list of tokens.
 * @param {string[]} tokens
 * @returns {Map<string, number>}
 */
export function computeFrequency(tokens) {
  const freq = new Map();
  for (const token of tokens) {
    freq.set(token, (freq.get(token) || 0) + 1);
  }
  return freq;
}
