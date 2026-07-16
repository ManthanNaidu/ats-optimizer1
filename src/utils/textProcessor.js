import { STOPWORDS, MIN_KEYWORD_LENGTH } from './constants';

/**
 * Generic noise words that pass stopword filter but carry no skill value.
 * These are verbs, adjectives, and filler words that appear in any JD
 * but are meaningless as ATS keywords.
 */
const NOISE_WORDS = new Set([
  // Generic verbs
  'work','works','working','ensure','ensures','ensuring','provide','provides',
  'providing','support','supports','supporting','maintain','maintains','maintaining',
  'understand','understands','understanding','include','includes','including',
  'require','requires','required','requiring','prefer','preferred','prefers',
  'demonstrate','demonstrates','demonstrated','apply','applies','applying',
  'utilize','utilizes','utilizing','enable','enables','enabling','drive',
  'drives','driving','deliver','delivers','delivering','define','defines',
  'defining','follow','follows','following','meet','meets','meeting',
  'take','takes','taking','bring','brings','bringing','make','makes','making',
  'come','comes','coming','contribute','contributes','contributing','become',
  'becomes','becoming','identify','identifies','identifying','perform',
  'performs','performing','develop','develops','developing','create','creates',
  'creating','implement','implements','implementing','execute','executes',
  'executing','coordinate','coordinates','coordinating','communicate',
  'communicates','communicating','collaborate','collaborates','collaborating',
  'participate','participates','participating','engage','engages','engaging',
  'complete','completes','completing','focus','focuses','focusing','stay',
  'stays','staying','learn','learns','learning','grow','grows','growing',
  // Generic adjectives
  'strong','excellent','good','great','high','low','fast','quick','large',
  'small','complex','simple','key','critical','important','relevant','related',
  'various','multiple','different','similar','specific','general','overall',
  'current','new','existing','additional','significant','effective','efficient',
  'successful','responsible','comfortable','familiar','preferred','required',
  'dedicated','motivated','passionate','dynamic','innovative','collaborative',
  'proactive','detail','oriented','driven','fast','forward','thinking',
  // Generic nouns
  'role','position','job','opportunity','team','member','part','area','field',
  'environment','solution','problem','issue','task','project','process',
  'system','tool','platform','technology','experience','knowledge','skill',
  'ability','understanding','background','expertise','proficiency','capacity',
  'year','years','month','months','day','days','time','period','level',
  'type','kind','way','manner','approach','method','practice','standard',
  'requirement','qualification','candidate','applicant','individual','person',
  'company','organization','business','client','customer','stakeholder',
  'industry','sector','domain','market','product','service','result','outcome',
  'goal','objective','target','priority','direction','strategy','vision',
  'mission','value','benefit','advantage','opportunity','challenge','plus',
  'bonus','nice','must','should','will','able','need','needs',
]);

/**
 * Normalizes text: lowercase, preserve +/# for languages like C++/C#,
 * remove other punctuation, collapse whitespace.
 * @param {string} text
 * @returns {string}
 */
export function normalizeText(text) {
  return text
    .toLowerCase()
    // Preserve C++, C#, .NET
    .replace(/c\+\+/g, 'cplusplus')
    .replace(/c#/g, 'csharp')
    .replace(/\.net/g, 'dotnet')
    .replace(/node\.js/g, 'nodejs')
    .replace(/next\.js/g, 'nextjs')
    .replace(/react\.js/g, 'reactjs')
    .replace(/vue\.js/g, 'vuejs')
    // Remove non-alphanumeric except spaces
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Tokenizes text into meaningful words.
 * Filters: stopwords, noise words, short tokens, pure numbers.
 * @param {string} text
 * @returns {string[]}
 */
export function tokenize(text) {
  return normalizeText(text)
    .split(' ')
    .filter((word) => {
      if (word.length < MIN_KEYWORD_LENGTH) return false;
      if (STOPWORDS.has(word)) return false;
      if (NOISE_WORDS.has(word)) return false;
      if (/^\d+$/.test(word)) return false; // pure numbers
      return true;
    });
}

/**
 * Extracts high-quality bigrams from tokens.
 * A bigram is only kept if BOTH words are meaningful (not noise/stopwords).
 * This prevents garbage like "strong communication" or "good understanding".
 * @param {string[]} tokens
 * @returns {string[]}
 */
export function extractNgrams(tokens) {
  const unigrams = [...tokens];
  const bigrams = [];

  for (let i = 0; i < tokens.length - 1; i++) {
    const w1 = tokens[i];
    const w2 = tokens[i + 1];
    // Only create bigrams from two genuinely meaningful tokens
    if (w1.length >= MIN_KEYWORD_LENGTH && w2.length >= MIN_KEYWORD_LENGTH) {
      bigrams.push(`${w1} ${w2}`);
    }
  }

  return [...unigrams, ...bigrams];
}

/**
 * Computes term frequency map.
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
