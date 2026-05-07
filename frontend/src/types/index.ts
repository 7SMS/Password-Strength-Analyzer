export type StrengthLevel = 'Critical' | 'Weak' | 'Fair' | 'Good' | 'Strong' | 'Fortress';

export interface PasswordAnalysis {
  score: number;
  strength: StrengthLevel;
  entropy: number;
  crackTimes: CrackTimeEstimates;
  categories: CategoryScores;
  patterns: DetectedPattern[];
  suggestions: string[];
  characterStats: CharacterStats;
  isEmpty: boolean;
}

export interface CrackTimeEstimate {
  label: string;
  value: string;
  seconds: number;
  icon: string;
  description: string;
}

export interface CrackTimeEstimates {
  onlineThrottled: CrackTimeEstimate;
  onlineUnthrottled: CrackTimeEstimate;
  offlineSlow: CrackTimeEstimate;
  offlineFast: CrackTimeEstimate;
  gpuCluster: CrackTimeEstimate;
  quantum: CrackTimeEstimate;
}

export interface CategoryScores {
  complexity: number;
  entropy: number;
  predictability: number;
  exposureRisk: number;
  length: number;
  uniqueness: number;
}

export interface DetectedPattern {
  type: PatternType;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  indices?: number[];
  match?: string;
}

export type PatternType =
  | 'keyboard_walk'
  | 'sequential_chars'
  | 'repeated_chars'
  | 'common_password'
  | 'date_pattern'
  | 'leet_substitution'
  | 'dictionary_word'
  | 'repeated_pattern'
  | 'number_sequence';

export interface CharacterStats {
  total: number;
  lowercase: number;
  uppercase: number;
  digits: number;
  symbols: number;
  spaces: number;
  unique: number;
  repeated: number;
}

export interface BreachResult {
  found: boolean;
  count: number;
  error?: string;
  loading: boolean;
  checked: boolean;
}

export interface GeneratorOptions {
  length: number;
  includeUppercase: boolean;
  includeLowercase: boolean;
  includeNumbers: boolean;
  includeSymbols: boolean;
  excludeAmbiguous: boolean;
  mode: 'random' | 'passphrase' | 'pronounceable';
}

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  section: string;
}

export interface StrengthConfig {
  level: StrengthLevel;
  color: string;
  textColor: string;
  bgColor: string;
  glowColor: string;
  borderColor: string;
  minScore: number;
  description: string;
}

export const STRENGTH_CONFIGS: Record<StrengthLevel, StrengthConfig> = {
  Critical: {
    level: 'Critical',
    color: '#ef4444',
    textColor: 'text-rose-400',
    bgColor: 'bg-rose-500/10',
    glowColor: 'shadow-glow-rose',
    borderColor: 'border-rose-500/30',
    minScore: 0,
    description: 'Critically vulnerable — change immediately',
  },
  Weak: {
    level: 'Weak',
    color: '#f97316',
    textColor: 'text-orange-400',
    bgColor: 'bg-orange-500/10',
    glowColor: 'shadow-[0_0_25px_rgba(249,115,22,0.3)]',
    borderColor: 'border-orange-500/30',
    minScore: 20,
    description: 'Weak protection — easily cracked',
  },
  Fair: {
    level: 'Fair',
    color: '#eab308',
    textColor: 'text-yellow-400',
    bgColor: 'bg-yellow-500/10',
    glowColor: 'shadow-[0_0_25px_rgba(234,179,8,0.3)]',
    borderColor: 'border-yellow-500/30',
    minScore: 40,
    description: 'Moderate security — improvements needed',
  },
  Good: {
    level: 'Good',
    color: '#84cc16',
    textColor: 'text-lime-400',
    bgColor: 'bg-lime-500/10',
    glowColor: 'shadow-[0_0_25px_rgba(132,204,22,0.3)]',
    borderColor: 'border-lime-500/30',
    minScore: 60,
    description: 'Good security — above average protection',
  },
  Strong: {
    level: 'Strong',
    color: '#10b981',
    textColor: 'text-emerald-400',
    bgColor: 'bg-emerald-500/10',
    glowColor: 'shadow-glow-emerald',
    borderColor: 'border-emerald-500/30',
    minScore: 76,
    description: 'Strong security — well protected',
  },
  Fortress: {
    level: 'Fortress',
    color: '#00d4ff',
    textColor: 'text-cyan-400',
    bgColor: 'bg-cyan-400/10',
    glowColor: 'shadow-glow-cyan',
    borderColor: 'border-cyan-400/30',
    minScore: 91,
    description: 'Maximum security — near impossible to crack',
  },
};

export function getStrengthConfig(score: number): StrengthConfig {
  if (score >= 91) return STRENGTH_CONFIGS.Fortress;
  if (score >= 76) return STRENGTH_CONFIGS.Strong;
  if (score >= 60) return STRENGTH_CONFIGS.Good;
  if (score >= 40) return STRENGTH_CONFIGS.Fair;
  if (score >= 20) return STRENGTH_CONFIGS.Weak;
  return STRENGTH_CONFIGS.Critical;
}
