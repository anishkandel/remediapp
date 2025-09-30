// Basic, pragmatic validators for this app

// NZ numbers into E.164 (+64…)
export function normalizeNzPhone(input) {
  const raw = String(input || '').replace(/[^\d+]/g, '');
  if (!raw) return '';
  // If it starts with 0, replace leading 0 with +64; if already +64, drop any 0 after it
  let s = raw.startsWith('+') ? raw : raw.replace(/^0/, '+64');
  if (s.startsWith('+64')) {
    s = '+64' + s.replace(/^\+64/, '').replace(/^0+/, ''); // strip accidental 0 after +64
  }
  return s;
}

// rough but useful NZ phone check
export function isValidNzPhone(input) {
  const n = normalizeNzPhone(input);
  return /^\+64(2[0-9]\d{6,8}|[3-9]\d{7,8})$/.test(n);
}

export function isValidEmail(e) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e || '');
}

// “Strong enough for assignment”: ≥6 chars with a number & a letter
export function isStrongPassword(p) {
  return /^(?=.*[A-Za-z])(?=.*\d).{6,}$/.test(p || '');
}
