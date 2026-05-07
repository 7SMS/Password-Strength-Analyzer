import type { GeneratorOptions } from '../types';

const CHARS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{}|;:,.<>?',
  ambiguous: 'il1Lo0O',
};

const WORDLIST = [
  'alpine','amber','anchor','anvil','arrow','atlas','aurora','azure',
  'badge','beacon','blade','blaze','bloom','bolt','brave','bridge',
  'canyon','carbon','castle','cipher','cobalt','comet','coral','crown',
  'delta','depth','dagger','dawn','drift','dynasty','echo','eclipse',
  'ember','envoy','epic','ergo','falcon','fiber','flare','flux','forge',
  'frost','gamma','ghost','glacier','glitch','grand','grove','harbor',
  'hawk','helix','helm','hydra','impact','infra','ionic','jade','jaguar',
  'karma','kelp','kernel','knight','laser','latch','launch','lever',
  'lumen','lunar','lynx','magnet','maple','matrix','maze','meld','mesh',
  'nexus','night','nimble','noble','nova','nymph','oasis','obsidian',
  'onyx','opal','orbit','osmium','oxide','panel','peak','photon','pixel',
  'pivot','plasma','plinth','polar','prism','pulsar','quantum','quartz',
  'query','raven','realm','relay','relic','rivet','robot','rouge',
  'route','ruby','sage','sapphire','scalar','scope','scout','seraph',
  'shadow','sigma','slate','solar','spark','sphinx','spire','static',
  'steel','storm','stripe','swift','synth','talon','terra','theta',
  'thorn','titan','torch','trace','triad','ultra','umbra','valor',
  'vault','vector','vertex','vortex','warden','wave','whirl','xenon',
  'yield','zeal','zenith','zero','zephyr','zinc',
];

const PRONOUNCEABLE_CONSONANTS = ['b','c','d','f','g','h','j','k','l','m','n','p','r','s','t','v','w','x','z','bl','br','cl','cr','dr','fl','fr','gl','gr','pl','pr','sl','sm','sn','sp','st','str','sw','tr','wh'];
const PRONOUNCEABLE_VOWELS = ['a','e','i','o','u','ai','au','ea','ee','ia','io','oa','oo','ou'];

function cryptoRandom(max: number): number {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return arr[0] % max;
}

function cryptoChoice<T>(arr: T[]): T {
  return arr[cryptoRandom(arr.length)];
}

export function generatePassword(opts: GeneratorOptions): string {
  switch (opts.mode) {
    case 'passphrase': return generatePassphrase(opts);
    case 'pronounceable': return generatePronounceable(opts);
    default: return generateRandom(opts);
  }
}

function generateRandom(opts: GeneratorOptions): string {
  let charset = '';
  if (opts.includeLowercase) charset += CHARS.lower;
  if (opts.includeUppercase) charset += CHARS.upper;
  if (opts.includeNumbers) charset += CHARS.digits;
  if (opts.includeSymbols) charset += CHARS.symbols;
  if (opts.excludeAmbiguous) {
    charset = charset.split('').filter(c => !CHARS.ambiguous.includes(c)).join('');
  }
  if (!charset) charset = CHARS.lower + CHARS.upper;

  const requiredChars: string[] = [];
  if (opts.includeLowercase) requiredChars.push(cryptoChoice([...CHARS.lower]));
  if (opts.includeUppercase) requiredChars.push(cryptoChoice([...CHARS.upper]));
  if (opts.includeNumbers) requiredChars.push(cryptoChoice([...CHARS.digits]));
  if (opts.includeSymbols) requiredChars.push(cryptoChoice([...CHARS.symbols]));

  const remaining = opts.length - requiredChars.length;
  const randomChars = Array.from({ length: Math.max(0, remaining) }, () =>
    charset[cryptoRandom(charset.length)]
  );

  const all = [...requiredChars, ...randomChars];
  for (let i = all.length - 1; i > 0; i--) {
    const j = cryptoRandom(i + 1);
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all.join('');
}

function generatePassphrase(opts: GeneratorOptions): string {
  const wordCount = Math.max(3, Math.min(8, Math.floor(opts.length / 5)));
  const separator = opts.includeSymbols ? cryptoChoice(['-', '_', '.', '!', '@']) : '-';
  const words = Array.from({ length: wordCount }, () => {
    let word = cryptoChoice(WORDLIST);
    if (opts.includeUppercase) {
      word = word.charAt(0).toUpperCase() + word.slice(1);
    }
    return word;
  });
  if (opts.includeNumbers) {
    const pos = cryptoRandom(words.length + 1);
    words.splice(pos, 0, String(cryptoRandom(9999) + 1).padStart(2, '0'));
  }
  return words.join(separator);
}

function generatePronounceable(opts: GeneratorOptions): string {
  let result = '';
  while (result.length < opts.length) {
    const consonant = cryptoChoice(PRONOUNCEABLE_CONSONANTS);
    const vowel = cryptoChoice(PRONOUNCEABLE_VOWELS);
    result += consonant + vowel;
  }
  result = result.slice(0, opts.length);
  if (opts.includeUppercase) {
    const pos = cryptoRandom(result.length);
    result = result.slice(0, pos) + result[pos].toUpperCase() + result.slice(pos + 1);
  }
  if (opts.includeNumbers) {
    const pos = cryptoRandom(result.length);
    result = result.slice(0, pos) + String(cryptoRandom(10)) + result.slice(pos + 1);
  }
  if (opts.includeSymbols) {
    const sym = CHARS.symbols[cryptoRandom(CHARS.symbols.length)];
    const pos = result.length - 1;
    result = result.slice(0, pos) + sym + result.slice(pos + 1);
  }
  return result;
}

export function calculatePasswordStrength(password: string): number {
  let score = 0;
  if (password.length >= 8) score += 10;
  if (password.length >= 12) score += 10;
  if (password.length >= 16) score += 10;
  if (password.length >= 20) score += 10;
  if (/[a-z]/.test(password)) score += 10;
  if (/[A-Z]/.test(password)) score += 15;
  if (/[0-9]/.test(password)) score += 15;
  if (/[^a-zA-Z0-9]/.test(password)) score += 20;
  return Math.min(100, score);
}
