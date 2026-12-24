import crypto from 'node:crypto';

export function getCorsHeaders(req) {
  return {
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
  };
}

export function safeEqualStrings(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function checkAccessCode(req) {
  const expected = process.env.DEMO_ACCESS_CODE;
  if (!expected) {
    return { ok: false, status: 500, error: 'Roma server is not configured with an access code yet.' };
  }
  const provided =
    (req.headers && (req.headers['x-demo-access-code'] || req.headers['X-Demo-Access-Code'])) ||
    '';
  if (!provided || !safeEqualStrings(String(provided).trim(), expected.trim())) {
    return { ok: false, status: 401, error: 'Please enter the valid demo access code to talk with Roma.' };
  }
  return { ok: true };
}

export function validateClassId(rawClass) {
  const cls = Number(rawClass);
  if (!Number.isInteger(cls) || cls < 1 || cls > 9) {
    return {
      ok: false,
      status: 400,
      error: cls === 10
        ? 'Class 10 with Roma is coming soon. Please pick Classes 1–9.'
        : 'Please pick a valid class between 1 and 9.',
    };
  }
  return { ok: true, value: cls };
}

export function validateTextLength(text, { min = 1, max = 300, label = 'question' } = {}) {
  if (typeof text !== 'string') {
    return { ok: false, status: 400, error: `Please enter a valid ${label}.` };
  }
  const trimmed = text.trim();
  if (trimmed.length < min) {
    return { ok: false, status: 400, error: `Please type a short ${label} first.` };
  }
  if (trimmed.length > max) {
    return {
      ok: false,
      status: 400,
      error: `That ${label} is a bit too long (max ${max} characters). Try shortening it!`,
    };
  }
  return { ok: true, value: trimmed };
}

export function signSpeechText(text) {
  const secret = process.env.SIGNING_SECRET;
  if (!secret) {
    throw new Error('SIGNING_SECRET is not configured');
  }
  return crypto
    .createHmac('sha256', secret)
    .update(String(text), 'utf8')
    .digest('hex');
}

export function verifySpeechSignature(text, signature) {
  const secret = process.env.SIGNING_SECRET;
  if (!secret) {
    return { ok: false, status: 500, error: 'Roma speech signing is not configured.' };
  }
  if (typeof text !== 'string' || typeof signature !== 'string' || !signature.trim()) {
    return { ok: false, status: 403, error: 'Only verified Roma steps can be spoken.' };
  }
  const expected = signSpeechText(text);
  if (!safeEqualStrings(expected, signature.trim())) {
    return { ok: false, status: 403, error: 'Speech signature could not be verified.' };
  }
  return { ok: true };
}

export function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  return null;
}

export function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export function fetchWithTimeout(url, options, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal }).finally(() =>
    clearTimeout(timer)
  );
}
