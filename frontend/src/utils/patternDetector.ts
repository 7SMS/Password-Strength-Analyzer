import type { DetectedPattern } from '../types';

const COMMON_PASSWORDS = new Set([
  'password', 'password1', 'password123', '123456', '12345678', '1234567890',
  'qwerty', 'qwerty123', 'qwertyuiop', 'abc123', 'abcdef', 'letmein',
  'monkey', 'dragon', 'master', 'sunshine', 'princess', 'welcome',
  'shadow', 'superman', 'michael', 'football', 'baseball', 'iloveyou',
  'trustno1', '111111', '222222', '696969', 'batman', 'passw0rd',
  'hello123', 'starwars', 'mustang', 'access', 'hello', 'login',
  'admin', 'root', 'test', 'user', 'guest', 'demo', 'default',
  'changeme', 'secret', 'pass', 'passpass', 'pass1234',
]);

const KEYBOARD_ROWS = [
  'qwertyuiop',
  'asdfghjkl',
  'zxcvbnm',
  '1234567890',
  'qwertyuiopasdfghjklzxcvbnm',
];

const DICTIONARY_WORDS = [
  'password', 'secure', 'login', 'admin', 'user', 'access', 'master',
  'dragon', 'monkey', 'shadow', 'welcome', 'hello', 'world', 'computer',
  'internet', 'security', 'system', 'server', 'network', 'database',
  'summer', 'winter', 'spring', 'autumn', 'january', 'february', 'march',
  'april', 'may', 'june', 'july', 'august', 'september', 'october',
  'november', 'december', 'monday', 'tuesday', 'wednesday', 'thursday',
  'friday', 'saturday', 'sunday', 'love', 'life', 'home', 'work',
  'play', 'game', 'star', 'sun', 'moon', 'fire', 'water', 'earth',
];

const LEET_MAP: Record<string, string> = {
  '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's',
  '7': 't', '8': 'b', '@': 'a', '$': 's', '!': 'i', '+': 't',
};

export function detectPatterns(password: string): DetectedPattern[] {
  if (!password) return [];

  const patterns: DetectedPattern[] = [];
  const lower = password.toLowerCase();

  checkCommonPassword(lower, patterns);
  checkKeyboardWalks(lower, patterns);
  checkSequentialChars(lower, patterns);
  checkRepeatedChars(password, patterns);
  checkDatePatterns(password, patterns);
  checkLeetSubstitutions(lower, patterns);
  checkDictionaryWords(lower, patterns);
  checkRepeatedPatterns(lower, patterns);
  checkNumberSequences(password, patterns);

  return patterns;
}

function checkCommonPassword(lower: string, patterns: DetectedPattern[]) {
  if (COMMON_PASSWORDS.has(lower)) {
    patterns.push({
      type: 'common_password',
      description: 'This exact password appears in common password databases',
      severity: 'critical',
    });
  }
}

function checkKeyboardWalks(lower: string, patterns: DetectedPattern[]) {
  for (const row of KEYBOARD_ROWS) {
    for (let len = 4; len <= row.length; len++) {
      for (let i = 0; i <= row.length - len; i++) {
        const seq = row.slice(i, i + len);
        const seqRev = seq.split('').reverse().join('');
        const idx = lower.indexOf(seq);
        const idxRev = lower.indexOf(seqRev);
        if (idx !== -1) {
          patterns.push({
            type: 'keyboard_walk',
            description: `Keyboard pattern detected: "${seq}"`,
            severity: len >= 6 ? 'critical' : len >= 5 ? 'high' : 'medium',
            indices: Array.from({ length: len }, (_, k) => idx + k),
            match: seq,
          });
          return;
        }
        if (idxRev !== -1) {
          patterns.push({
            type: 'keyboard_walk',
            description: `Keyboard pattern detected: "${seqRev}"`,
            severity: len >= 6 ? 'critical' : len >= 5 ? 'high' : 'medium',
            indices: Array.from({ length: len }, (_, k) => idxRev + k),
            match: seqRev,
          });
          return;
        }
      }
    }
  }
}

function checkSequentialChars(lower: string, patterns: DetectedPattern[]) {
  let seqStart = 0;
  let seqLen = 1;
  let ascending = true;

  for (let i = 1; i < lower.length; i++) {
    const diff = lower.charCodeAt(i) - lower.charCodeAt(i - 1);
    if (diff === 1 || diff === -1) {
      if (seqLen === 1) ascending = diff === 1;
      if ((ascending && diff === 1) || (!ascending && diff === -1)) {
        seqLen++;
      } else {
        if (seqLen >= 3) {
          patterns.push({
            type: 'sequential_chars',
            description: `Sequential characters detected: "${lower.slice(seqStart, seqStart + seqLen)}"`,
            severity: seqLen >= 5 ? 'high' : 'medium',
            indices: Array.from({ length: seqLen }, (_, k) => seqStart + k),
          });
        }
        seqStart = i - 1;
        seqLen = 2;
        ascending = diff === 1;
      }
    } else {
      if (seqLen >= 3) {
        patterns.push({
          type: 'sequential_chars',
          description: `Sequential characters detected: "${lower.slice(seqStart, seqStart + seqLen)}"`,
          severity: seqLen >= 5 ? 'high' : 'medium',
          indices: Array.from({ length: seqLen }, (_, k) => seqStart + k),
        });
      }
      seqStart = i;
      seqLen = 1;
    }
  }
  if (seqLen >= 3) {
    patterns.push({
      type: 'sequential_chars',
      description: `Sequential characters detected: "${lower.slice(seqStart, seqStart + seqLen)}"`,
      severity: seqLen >= 5 ? 'high' : 'medium',
      indices: Array.from({ length: seqLen }, (_, k) => seqStart + k),
    });
  }
}

function checkRepeatedChars(password: string, patterns: DetectedPattern[]) {
  let repStart = 0;
  let repLen = 1;
  for (let i = 1; i < password.length; i++) {
    if (password[i] === password[i - 1]) {
      repLen++;
    } else {
      if (repLen >= 3) {
        patterns.push({
          type: 'repeated_chars',
          description: `Repeated characters: "${password[repStart].repeat(repLen)}"`,
          severity: repLen >= 5 ? 'high' : 'medium',
          indices: Array.from({ length: repLen }, (_, k) => repStart + k),
        });
      }
      repStart = i;
      repLen = 1;
    }
  }
  if (repLen >= 3) {
    patterns.push({
      type: 'repeated_chars',
      description: `Repeated characters: "${password[repStart].repeat(repLen)}"`,
      severity: repLen >= 5 ? 'high' : 'medium',
      indices: Array.from({ length: repLen }, (_, k) => repStart + k),
    });
  }
}

function checkDatePatterns(password: string, patterns: DetectedPattern[]) {
  const dateRegexes = [
    { re: /\b(19|20)\d{2}\b/, desc: 'Year pattern detected (e.g., 1990, 2024)' },
    { re: /\b\d{2}[\/\-\.]\d{2}[\/\-\.]\d{2,4}\b/, desc: 'Date pattern detected (dd/mm/yyyy)' },
    { re: /\b(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{2,4}\b/, desc: 'Date pattern detected (mmddyyyy)' },
    { re: /\b\d{4}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\b/, desc: 'Date pattern detected (yyyymmdd)' },
  ];
  for (const { re, desc } of dateRegexes) {
    if (re.test(password)) {
      patterns.push({ type: 'date_pattern', description: desc, severity: 'medium' });
      break;
    }
  }
}

function checkLeetSubstitutions(lower: string, patterns: DetectedPattern[]) {
  let transformed = lower;
  for (const [leet, normal] of Object.entries(LEET_MAP)) {
    transformed = transformed.split(leet).join(normal);
  }
  if (transformed !== lower) {
    for (const word of DICTIONARY_WORDS) {
      if (word.length >= 4 && transformed.includes(word)) {
        patterns.push({
          type: 'leet_substitution',
          description: `Leet-speak substitution detected for word: "${word}"`,
          severity: 'medium',
          match: word,
        });
        return;
      }
    }
  }
}

function checkDictionaryWords(lower: string, patterns: DetectedPattern[]) {
  for (const word of DICTIONARY_WORDS) {
    if (word.length >= 5 && lower.includes(word)) {
      const idx = lower.indexOf(word);
      patterns.push({
        type: 'dictionary_word',
        description: `Common word detected: "${word}"`,
        severity: word.length >= 7 ? 'high' : 'medium',
        indices: Array.from({ length: word.length }, (_, k) => idx + k),
        match: word,
      });
      return;
    }
  }
}

function checkRepeatedPatterns(lower: string, patterns: DetectedPattern[]) {
  for (let patLen = 2; patLen <= Math.floor(lower.length / 2); patLen++) {
    const pat = lower.slice(0, patLen);
    if (lower === pat.repeat(Math.floor(lower.length / patLen)) + pat.slice(0, lower.length % patLen)) {
      patterns.push({
        type: 'repeated_pattern',
        description: `Repeated pattern detected: "${pat}" × ${Math.ceil(lower.length / patLen)}`,
        severity: 'high',
        match: pat,
      });
      return;
    }
  }
}

function checkNumberSequences(password: string, patterns: DetectedPattern[]) {
  const digits = password.match(/\d+/g);
  if (digits) {
    for (const seq of digits) {
      if (seq.length >= 4) {
        const isAscending = [...seq].every((d, i) => i === 0 || parseInt(d) === parseInt(seq[i - 1]) + 1);
        const isDescending = [...seq].every((d, i) => i === 0 || parseInt(d) === parseInt(seq[i - 1]) - 1);
        const isAllSame = new Set(seq.split('')).size === 1;
        if (isAscending || isDescending) {
          patterns.push({
            type: 'number_sequence',
            description: `Sequential number pattern: "${seq}"`,
            severity: seq.length >= 6 ? 'high' : 'medium',
            match: seq,
          });
        } else if (isAllSame) {
          patterns.push({
            type: 'number_sequence',
            description: `Repeated digit pattern: "${seq}"`,
            severity: 'medium',
            match: seq,
          });
        }
      }
    }
  }
}
