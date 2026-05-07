import type { CrackTimeEstimates } from '../types';

const SPEEDS = {
  onlineThrottled: 100,
  onlineUnthrottled: 10_000,
  offlineSlow: 10_000,
  offlineFast: 10_000_000_000,
  gpuCluster: 100_000_000_000,
  quantum: 1_000_000_000_000,
};

function formatTime(seconds: number): string {
  if (seconds < 0.001) return 'Instant';
  if (seconds < 1) return `${(seconds * 1000).toFixed(0)} milliseconds`;
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86_400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 2_592_000) return `${Math.round(seconds / 86_400)} days`;
  if (seconds < 31_536_000) return `${Math.round(seconds / 2_592_000)} months`;
  if (seconds < 315_360_000) return `${Math.round(seconds / 31_536_000)} years`;
  if (seconds < 3_153_600_000) return `${Math.round(seconds / 315_360_000)} decades`;
  if (seconds < 31_536_000_000) return `${(seconds / 3_153_600_000).toFixed(1)} centuries`;
  if (seconds < 31_536_000_000_000) return `${(seconds / 31_536_000_000).toFixed(1)} millennia`;
  return 'Heat death of universe';
}

export function estimateCrackTimes(entropy: number): CrackTimeEstimates {
  const combinations = Math.pow(2, entropy);
  const expected = combinations / 2;

  return {
    onlineThrottled: {
      label: 'Online (Throttled)',
      value: formatTime(expected / SPEEDS.onlineThrottled),
      seconds: expected / SPEEDS.onlineThrottled,
      icon: '🌐',
      description: '100 attempts/sec — typical login rate limiting',
    },
    onlineUnthrottled: {
      label: 'Online (Fast)',
      value: formatTime(expected / SPEEDS.onlineUnthrottled),
      seconds: expected / SPEEDS.onlineUnthrottled,
      icon: '⚡',
      description: '10K attempts/sec — unprotected online service',
    },
    offlineSlow: {
      label: 'Offline (bcrypt)',
      value: formatTime(expected / SPEEDS.offlineSlow),
      seconds: expected / SPEEDS.offlineSlow,
      icon: '🔐',
      description: '10K hashes/sec — bcrypt / Argon2 hash',
    },
    offlineFast: {
      label: 'Offline (MD5)',
      value: formatTime(expected / SPEEDS.offlineFast),
      seconds: expected / SPEEDS.offlineFast,
      icon: '💻',
      description: '10B hashes/sec — MD5 / SHA-1 hash',
    },
    gpuCluster: {
      label: 'GPU Cluster',
      value: formatTime(expected / SPEEDS.gpuCluster),
      seconds: expected / SPEEDS.gpuCluster,
      icon: '🖥️',
      description: '100B hashes/sec — dedicated GPU rig',
    },
    quantum: {
      label: 'Quantum (Future)',
      value: formatTime(expected / SPEEDS.quantum),
      seconds: expected / SPEEDS.quantum,
      icon: '⚛️',
      description: 'Grover\'s algorithm — theoretical quantum attack',
    },
  };
}
