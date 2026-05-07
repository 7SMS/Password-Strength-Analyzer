import type { PasswordAnalysis, BreachResult } from '../types';

export function exportSecurityReport(analysis: PasswordAnalysis, breach: BreachResult): void {
  const now = new Date();
  const dateStr = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);

  const lines: string[] = [
    '╔══════════════════════════════════════════════════════════╗',
    '║        CIPHERGUARD — PASSWORD SECURITY REPORT           ║',
    '╚══════════════════════════════════════════════════════════╝',
    '',
    `Generated: ${now.toUTCString()}`,
    `Platform:  CipherGuard v1.0.0 — Developed by 7SM`,
    '',
    '──────────────────────────────────────────────────────────',
    '  OVERALL ASSESSMENT',
    '──────────────────────────────────────────────────────────',
    `  Security Level  : ${analysis.strength}`,
    `  Overall Score   : ${analysis.score} / 100`,
    `  Entropy         : ${analysis.entropy.toFixed(1)} bits`,
    `  Password Length : ${analysis.characterStats.total} characters`,
    '',
    '──────────────────────────────────────────────────────────',
    '  CATEGORY SCORES',
    '──────────────────────────────────────────────────────────',
    `  Complexity      : ${analysis.categories.complexity}/100`,
    `  Entropy         : ${analysis.categories.entropy}/100`,
    `  Predictability  : ${analysis.categories.predictability}/100`,
    `  Exposure Risk   : ${analysis.categories.exposureRisk}/100`,
    `  Length          : ${analysis.categories.length}/100`,
    `  Uniqueness      : ${analysis.categories.uniqueness}/100`,
    '',
    '──────────────────────────────────────────────────────────',
    '  CHARACTER STATISTICS',
    '──────────────────────────────────────────────────────────',
    `  Total chars     : ${analysis.characterStats.total}`,
    `  Lowercase       : ${analysis.characterStats.lowercase}`,
    `  Uppercase       : ${analysis.characterStats.uppercase}`,
    `  Digits          : ${analysis.characterStats.digits}`,
    `  Symbols         : ${analysis.characterStats.symbols}`,
    `  Unique chars    : ${analysis.characterStats.unique}`,
    '',
    '──────────────────────────────────────────────────────────',
    '  CRACK TIME ESTIMATES',
    '──────────────────────────────────────────────────────────',
    `  Online (throttled)  : ${analysis.crackTimes.onlineThrottled.value}`,
    `  Online (fast)       : ${analysis.crackTimes.onlineUnthrottled.value}`,
    `  Offline (bcrypt)    : ${analysis.crackTimes.offlineSlow.value}`,
    `  Offline (MD5)       : ${analysis.crackTimes.offlineFast.value}`,
    `  GPU Cluster         : ${analysis.crackTimes.gpuCluster.value}`,
    `  Quantum (future)    : ${analysis.crackTimes.quantum.value}`,
    '',
    '──────────────────────────────────────────────────────────',
    '  DETECTED VULNERABILITIES',
    '──────────────────────────────────────────────────────────',
  ];

  if (analysis.patterns.length === 0) {
    lines.push('  ✓ No critical vulnerabilities detected');
  } else {
    analysis.patterns.forEach(p => {
      lines.push(`  [${p.severity.toUpperCase().padEnd(8)}] ${p.description}`);
    });
  }

  lines.push('');
  lines.push('──────────────────────────────────────────────────────────');
  lines.push('  BREACH DETECTION');
  lines.push('──────────────────────────────────────────────────────────');

  if (!breach.checked) {
    lines.push('  Not checked — run breach detection in the app');
  } else if (breach.error) {
    lines.push(`  Error: ${breach.error}`);
  } else if (breach.found) {
    lines.push(`  ⚠ COMPROMISED — Found ${breach.count.toLocaleString()} times in breach databases`);
    lines.push('  ACTION REQUIRED: Change this password immediately');
  } else {
    lines.push('  ✓ Not found in Have I Been Pwned database');
  }

  lines.push('');
  lines.push('──────────────────────────────────────────────────────────');
  lines.push('  RECOMMENDATIONS');
  lines.push('──────────────────────────────────────────────────────────');

  analysis.suggestions.forEach((s, i) => {
    lines.push(`  ${i + 1}. ${s}`);
  });

  lines.push('');
  lines.push('──────────────────────────────────────────────────────────');
  lines.push('  PRIVACY NOTICE');
  lines.push('──────────────────────────────────────────────────────────');
  lines.push('  This report was generated locally. The password itself');
  lines.push('  was never transmitted or stored by CipherGuard.');
  lines.push('  Breach detection used k-anonymity (HIBP range API).');
  lines.push('');
  lines.push('  CipherGuard — Developed by 7SM');
  lines.push('╚══════════════════════════════════════════════════════════╝');

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cipherguard-report-${dateStr}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
