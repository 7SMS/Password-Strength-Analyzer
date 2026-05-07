import zxcvbn from 'zxcvbn';
import type { PasswordAnalysis, CharacterStats, CategoryScores } from '../types';
import { getStrengthConfig } from '../types';
import { analyzeEntropy } from './entropyCalculator';
import { detectPatterns } from './patternDetector';
import { estimateCrackTimes } from './crackTimeEstimator';

export function analyzePassword(password: string): PasswordAnalysis {
  if (!password) return getEmptyAnalysis();

  const zx = zxcvbn(password);
  const entropyData = analyzeEntropy(password);
  const patterns = detectPatterns(password);
  const crackTimes = estimateCrackTimes(entropyData.effectiveEntropy);
  const characterStats = getCharacterStats(password);
  const categories = calculateCategories(password, entropyData.effectiveEntropy, patterns, characterStats, zx);
  const score = calculateOverallScore(categories, zx);
  const strength = getStrengthConfig(score).level;
  const suggestions = generateSuggestions(password, patterns, categories, characterStats);

  return {
    score,
    strength,
    entropy: entropyData.effectiveEntropy,
    crackTimes,
    categories,
    patterns,
    suggestions,
    characterStats,
    isEmpty: false,
  };
}

function getEmptyAnalysis(): PasswordAnalysis {
  return {
    score: 0,
    strength: 'Critical',
    entropy: 0,
    crackTimes: estimateCrackTimes(0),
    categories: { complexity: 0, entropy: 0, predictability: 0, exposureRisk: 0, length: 0, uniqueness: 0 },
    patterns: [],
    suggestions: [],
    characterStats: { total: 0, lowercase: 0, uppercase: 0, digits: 0, symbols: 0, spaces: 0, unique: 0, repeated: 0 },
    isEmpty: true,
  };
}

export function getCharacterStats(password: string): CharacterStats {
  const chars = password.split('');
  const freq: Record<string, number> = {};
  for (const c of chars) freq[c] = (freq[c] || 0) + 1;

  return {
    total: password.length,
    lowercase: (password.match(/[a-z]/g) || []).length,
    uppercase: (password.match(/[A-Z]/g) || []).length,
    digits: (password.match(/[0-9]/g) || []).length,
    symbols: (password.match(/[^a-zA-Z0-9\s]/g) || []).length,
    spaces: (password.match(/\s/g) || []).length,
    unique: Object.keys(freq).length,
    repeated: chars.filter(c => freq[c] > 1).length,
  };
}

function calculateCategories(
  password: string,
  entropy: number,
  patterns: ReturnType<typeof detectPatterns>,
  stats: CharacterStats,
  zx: ReturnType<typeof zxcvbn>
): CategoryScores {
  // Length: 0–100 based on 6–24+ chars
  const lengthScore = Math.min(100, Math.round(
    password.length <= 6 ? (password.length / 6) * 30 :
    password.length <= 12 ? 30 + ((password.length - 6) / 6) * 40 :
    password.length <= 20 ? 70 + ((password.length - 12) / 8) * 25 :
    95 + Math.min(5, (password.length - 20))
  ));

  // Complexity: character type diversity
  const typeCount = [stats.lowercase > 0, stats.uppercase > 0, stats.digits > 0, stats.symbols > 0].filter(Boolean).length;
  const complexityScore = Math.round((typeCount / 4) * 85 + (typeCount === 4 ? 15 : 0));

  // Entropy: 0–100 scaled to 0–100 bits
  const entropyScore = Math.min(100, Math.round((entropy / 90) * 100));

  // Predictability: penalize detected patterns
  const severityWeights = { critical: 40, high: 25, medium: 15, low: 5 };
  const patternPenalty = patterns.reduce((sum, p) => sum + severityWeights[p.severity], 0);
  const predictabilityScore = Math.max(0, 100 - patternPenalty);

  // Uniqueness: ratio of unique chars
  const uniquenessScore = stats.total > 0 ? Math.round((stats.unique / stats.total) * 100) : 0;

  // Exposure risk: based on zxcvbn score (0–4) mapped to 0–100
  const exposureRisk = Math.round((zx.score / 4) * 100);

  return {
    length: lengthScore,
    complexity: complexityScore,
    entropy: entropyScore,
    predictability: predictabilityScore,
    uniqueness: uniquenessScore,
    exposureRisk,
  };
}

function calculateOverallScore(categories: CategoryScores, zx: ReturnType<typeof zxcvbn>): number {
  const weighted =
    categories.entropy * 0.25 +
    categories.complexity * 0.20 +
    categories.length * 0.20 +
    categories.predictability * 0.20 +
    categories.uniqueness * 0.10 +
    categories.exposureRisk * 0.05;

  // zxcvbn acts as a sanity floor/ceiling
  const zxFloor = zx.score * 20;
  return Math.round(Math.max(zxFloor * 0.3, weighted * 0.7 + zxFloor * 0.3));
}

function generateSuggestions(
  password: string,
  patterns: ReturnType<typeof detectPatterns>,
  categories: CategoryScores,
  stats: CharacterStats
): string[] {
  const tips: string[] = [];

  if (stats.total < 12) tips.push('Increase length to at least 12 characters for meaningful security');
  if (stats.total < 8) tips.push('Your password is critically short — aim for 16+ characters');
  if (stats.uppercase === 0) tips.push('Add uppercase letters to increase character pool size');
  if (stats.symbols === 0) tips.push('Include symbols (!@#$%^&*) to dramatically increase complexity');
  if (stats.digits === 0) tips.push('Mix in numbers to widen the character set');
  if (categories.uniqueness < 60) tips.push('Avoid repeating characters — use more unique characters');
  if (patterns.some(p => p.type === 'keyboard_walk')) tips.push('Remove keyboard sequences like "qwerty" or "asdf"');
  if (patterns.some(p => p.type === 'sequential_chars')) tips.push('Avoid sequential patterns like "abcd" or "1234"');
  if (patterns.some(p => p.type === 'common_password')) tips.push('This is a known compromised password — never use it');
  if (patterns.some(p => p.type === 'dictionary_word')) tips.push('Remove common dictionary words — they\'re trivially guessable');
  if (patterns.some(p => p.type === 'date_pattern')) tips.push('Avoid dates — birthdays and years are targeted first');
  if (patterns.some(p => p.type === 'leet_substitution')) tips.push('Simple leet-speak (@ for a, 3 for e) is well-known to attackers');
  if (categories.entropy < 50) tips.push('Consider using a passphrase: 4+ random words are both memorable and secure');
  if (stats.repeated > stats.total * 0.4) tips.push('Too many repeated characters reduce effective entropy significantly');

  if (tips.length === 0) {
    tips.push('Excellent password! Store it in a password manager for safe keeping');
    tips.push('Enable two-factor authentication wherever possible for defense in depth');
    tips.push('Use a unique password for every account to prevent credential stuffing');
  }

  return tips.slice(0, 6);
}
