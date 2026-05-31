// Blueprint has browser-side hashing for offline security.
// NOTE: This is not cryptographically secure for real-world threat models.

export function passwordStrength(p: string) {
  let score = 0;
  p = String(p || '');
  if (p.length >= 8) score++;
  if (/[A-Z]/.test(p)) score++;
  if (/[0-9]/.test(p)) score++;
  if (/[^A-Za-z0-9]/.test(p)) score++;
  return score;
}

export function oldHashPassword(p: string) {
  p = String(p || '');
  let h = 2166136261;
  for (let i = 0; i < p.length; i++) {
    h ^= p.charCodeAt(i);
    h +=
      (h << 1) +
      (h << 4) +
      (h << 7) +
      (h << 8) +
      (h << 24);
  }
  // tslint:disable-next-line:no-bitwise
  return 'HASH_' + (h >>> 0).toString(16);
}

export function hashPassword(p: string) {
  p = String(p || '');
  const salt = 'ERP_SECURE_V36_LOCAL_SALT';
  p = salt + '::' + p;

  let h1 = 2166136261;
  let h2 = 5381;

  for (let i = 0; i < p.length; i++) {
    const c = p.charCodeAt(i);
    h1 ^= c;
    h1 += (h1 << 1) + (h1 << 4) + (h1 << 7) + (h1 << 8) + (h1 << 24);
    h2 = (h2 << 5) + h2 + c;
  }

  // tslint:disable-next-line:no-bitwise
  return 'HASH2_' + ((h1 >>> 0).toString(16)) + (h2 >>> 0).toString(16);
}

