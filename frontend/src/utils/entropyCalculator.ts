export interface EntropyAnalysis {
  bits: number;
  poolSize: number;
  hasLower: boolean;
  hasUpper: boolean;
  hasDigit: boolean;
  hasSymbol: boolean;
  shannonEntropy: number;
  effectiveEntropy: number;
  classification: string;
  classificationColor: string;
}

export function calculateEntropy(password: string): number {
  if (!password) return 0;
  return analyzeEntropy(password).effectiveEntropy;
}

export function analyzeEntropy(password: string): EntropyAnalysis {
  if (!password) {
    return {
      bits: 0,
      poolSize: 0,
      hasLower: false,
      hasUpper: false,
      hasDigit: false,
      hasSymbol: false,
      shannonEntropy: 0,
      effectiveEntropy: 0,
      classification: 'None',
      classificationColor: '#64748b',
    };
  }

  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);

  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasDigit) poolSize += 10;
  if (hasSymbol) poolSize += 32;

  const baseBits = poolSize > 0 ? password.length * Math.log2(poolSize) : 0;

  // Shannon entropy for actual randomness measurement
  const freq: Record<string, number> = {};
  for (const c of password) freq[c] = (freq[c] || 0) + 1;
  const shannonEntropy = Object.values(freq).reduce((sum, f) => {
    const p = f / password.length;
    return sum - p * Math.log2(p);
  }, 0) * password.length;

  // Penalize repetition and reduce-uniqueness patterns
  const uniqueRatio = new Set(password.split('')).size / password.length;
  const repetitionFactor = 0.6 + 0.4 * uniqueRatio;

  // Penalize common patterns (sequential, keyboard walks)
  const sequentialPenalty = detectSequentialPenalty(password);

  const effectiveEntropy = Math.max(
    0,
    Math.round((baseBits * repetitionFactor * sequentialPenalty) * 10) / 10
  );

  const { classification, classificationColor } = classifyEntropy(effectiveEntropy);

  return {
    bits: Math.round(baseBits * 10) / 10,
    poolSize,
    hasLower,
    hasUpper,
    hasDigit,
    hasSymbol,
    shannonEntropy: Math.round(shannonEntropy * 10) / 10,
    effectiveEntropy,
    classification,
    classificationColor,
  };
}

function detectSequentialPenalty(password: string): number {
  let penalty = 1.0;
  const lower = password.toLowerCase();
  for (let i = 0; i < lower.length - 2; i++) {
    const a = lower.charCodeAt(i);
    const b = lower.charCodeAt(i + 1);
    const c = lower.charCodeAt(i + 2);
    if (b === a + 1 && c === b + 1) penalty *= 0.95;
    if (b === a - 1 && c === b - 1) penalty *= 0.95;
  }
  return Math.max(0.5, penalty);
}

function classifyEntropy(bits: number): { classification: string; classificationColor: string } {
  if (bits < 28) return { classification: 'Very Weak', classificationColor: '#ef4444' };
  if (bits < 36) return { classification: 'Weak', classificationColor: '#f97316' };
  if (bits < 60) return { classification: 'Reasonable', classificationColor: '#eab308' };
  if (bits < 80) return { classification: 'Strong', classificationColor: '#10b981' };
  if (bits < 128) return { classification: 'Very Strong', classificationColor: '#00d4ff' };
  return { classification: 'Extreme', classificationColor: '#8b5cf6' };
}
