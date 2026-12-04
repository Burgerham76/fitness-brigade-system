const NAME_REGEX = /^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ\s'.-]{1,79}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REF_REGEX = /^[A-Za-z0-9][A-Za-z0-9\-_.\s]{3,49}$/;

export function validatePersonName(value, fieldLabel = 'Name', { required = true } = {}) {
  const s = String(value ?? '').trim();
  if (!s) return required ? `${fieldLabel} is required.` : null;
  if (!NAME_REGEX.test(s)) {
    return `${fieldLabel} must be 2–80 characters and contain letters only (spaces, hyphens, apostrophes, and periods allowed).`;
  }
  return null;
}

export function validatePhone(value, fieldLabel = 'Phone number', { required = false } = {}) {
  const s = String(value ?? '').trim();
  if (!s) return required ? `${fieldLabel} is required.` : null;
  if (/[^\d\s+\-()]/.test(s)) {
    return `${fieldLabel} must contain numbers only (e.g. 0917-882-9412 or +639178829412).`;
  }
  const compact = s.replace(/[\s\-()]/g, '');
  if (compact.startsWith('09') && !/^09\d{9}$/.test(compact)) {
    return `${fieldLabel} must be a valid 11-digit mobile number (e.g. 0917-882-9412).`;
  }
  if (compact.startsWith('+63') && !/^\+639\d{9}$/.test(compact)) {
    return `${fieldLabel} must be a valid PH mobile number (e.g. +639178829412).`;
  }
  if (!/^\+?\d{10,15}$/.test(compact)) {
    return `${fieldLabel} must be 10–15 digits (e.g. 0917-882-9412).`;
  }
  return null;
}

export function validateEmail(value, { required = true } = {}) {
  const s = String(value ?? '').trim().toLowerCase();
  if (!s) return required ? 'Email address is required.' : null;
  if (s.length > 254 || !EMAIL_REGEX.test(s)) {
    return 'Please enter a valid email address.';
  }
  return null;
}

export function validatePassword(value, fieldLabel = 'Password') {
  if (typeof value !== 'string' || value.length < 6) {
    return `${fieldLabel} must be at least 6 characters.`;
  }
  if (value.length > 128) {
    return `${fieldLabel} must be 128 characters or fewer.`;
  }
  return null;
}

export function validateReferenceNumber(value) {
  const s = String(value ?? '').trim();
  if (!s) return 'Transaction reference number is required.';
  if (!REF_REGEX.test(s)) {
    return 'Reference number must be 4–50 letters or digits (dashes and dots allowed).';
  }
  return null;
}

export function validateOptionalUrl(value, fieldLabel = 'URL', { allowDataImage = false } = {}) {
  const s = String(value ?? '').trim();
  if (!s) return null;
  if (allowDataImage && /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(s)) {
    return null;
  }
  try {
    const parsed = new URL(s);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return `${fieldLabel} must start with http:// or https://.`;
    }
    return null;
  } catch {
    return `${fieldLabel} must be a valid URL (e.g. https://...).`;
  }
}

export function validateNumberRange(value, fieldLabel, { min, max, integer = false, required = true } = {}) {
  if (value === '' || value === null || value === undefined) {
    return required ? `${fieldLabel} is required.` : null;
  }
  const n = Number(value);
  if (!Number.isFinite(n)) return `${fieldLabel} must be a valid number.`;
  if (integer && !Number.isInteger(n)) return `${fieldLabel} must be a whole number.`;
  if (min !== undefined && n < min) return `${fieldLabel} must be at least ${min}.`;
  if (max !== undefined && n > max) return `${fieldLabel} must be at most ${max}.`;
  return null;
}

export function validateNonEmptyText(value, fieldLabel, { min = 2, max = 100, required = true } = {}) {
  const s = String(value ?? '').trim();
  if (!s) return required ? `${fieldLabel} is required.` : null;
  if (s.length < min || s.length > max) {
    return `${fieldLabel} must be ${min}–${max} characters.`;
  }
  return null;
}

export function firstError(...errors) {
  return errors.find(Boolean) || null;
}
