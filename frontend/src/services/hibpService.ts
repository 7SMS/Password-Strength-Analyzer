export interface HibpResult {
  found: boolean;
  count: number;
}

async function sha1(text: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-1', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
}

export async function checkBreachedPassword(password: string): Promise<HibpResult> {
  const hash = await sha1(password);
  const prefix = hash.slice(0, 5);
  const suffix = hash.slice(5);

  const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
    headers: { 'Add-Padding': 'true' },
  });

  if (!response.ok) {
    throw new Error(`HIBP API error: ${response.status}`);
  }

  const text = await response.text();
  const lines = text.split('\r\n');

  for (const line of lines) {
    const [lineSuffix, countStr] = line.split(':');
    if (lineSuffix && lineSuffix.trim() === suffix) {
      const count = parseInt(countStr, 10);
      return { found: true, count: isNaN(count) ? 1 : count };
    }
  }

  return { found: false, count: 0 };
}
