/**
 * English stopwords to filter out during keyword extraction.
 * These are high-frequency words that carry little semantic meaning.
 */
export const STOPWORDS = new Set([
  'a','an','the','and','or','but','in','on','at','to','for','of','with',
  'by','from','up','about','into','through','during','before','after',
  'above','below','between','out','off','over','under','again','then',
  'once','here','there','when','where','why','how','all','both','each',
  'few','more','most','other','some','such','no','nor','not','only','own',
  'same','so','than','too','very','s','t','can','will','just','don',
  'should','now','d','ll','m','o','re','ve','y','ain','aren','couldn',
  'didn','doesn','hadn','hasn','haven','isn','ma','mightn','mustn','needn',
  'shan','shouldn','wasn','weren','won','wouldn','be','been','being','have',
  'has','had','having','do','does','did','doing','would','could','should',
  'may','might','shall','must','am','is','are','was','were','it','its',
  'i','me','my','myself','we','our','ours','ourselves','you','your','yours',
  'yourself','he','him','his','himself','she','her','hers','herself','they',
  'them','their','theirs','themselves','what','which','who','whom','this',
  'that','these','those','if','as','while','although','because','since',
  'unless','until','whether','per','via','ie','eg','etc','vs','e','g',
  'use','used','using','work','working','make','making','help','helping',
  'get','getting','set','setting','new','good','great','strong','well',
  'highly','key','able','also','any','across','within','without',
]);

/** Minimum keyword length to consider */
export const MIN_KEYWORD_LENGTH = 3;

/** Score thresholds for UI color coding */
export const SCORE_THRESHOLDS = {
  EXCELLENT: 80,
  GOOD: 60,
  FAIR: 40,
  POOR: 0,
};

export const SCORE_LABELS = {
  EXCELLENT: 'Excellent',
  GOOD: 'Good',
  FAIR: 'Fair',
  POOR: 'Poor',
};

export const SCORE_COLORS = {
  EXCELLENT: { ring: '#10B981', text: 'text-emerald-400', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
  GOOD:      { ring: '#3B82F6', text: 'text-blue-400',    badge: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
  FAIR:      { ring: '#F59E0B', text: 'text-amber-400',   badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  POOR:      { ring: '#EF4444', text: 'text-red-400',     badge: 'bg-red-500/20 text-red-300 border-red-500/30' },
};

export const LOCAL_STORAGE_KEYS = {
  RESUME: 'ats_resume_text',
  JOB_DESC: 'ats_job_description',
};
