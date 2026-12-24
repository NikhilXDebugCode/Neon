import {
  checkAccessCode,
  verifySpeechSignature,
  validateTextLength,
  readJsonBody,
  sendJson,
  fetchWithTimeout,
} from './_lib/security.js';
import { pcmToWavBuffer } from './_lib/wav.js';

const SPEAK_STYLE = 'warm, friendly, patient';
const RETRY_TRANSIENT_DELAY_MS = 350;
const MAX_INLINE_429_RETRY_MS = 4000;
const REQUEST_TIMEOUT_MS = 20000;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function logSpeakEvent({ status, errorType, durationMs, mimeType = '' }) {
  // Never log speech text, signatures, access codes, or API keys
  const extra = mimeType ? ` mimeType=${mimeType}` : '';
  console.log(`[api/speak] status=${status} errorType=${errorType} durationMs=${durationMs}${extra}`);
}

function parseRetryDelayMs(response, errBody) {
  const retryAfterHeader = response.headers?.get?.('retry-after');
  if (retryAfterHeader) {
    const asSec = Number(retryAfterHeader);
    if (Number.isFinite(asSec) && asSec >= 0) return Math.round(asSec * 1000);
  }
  const details = errBody?.error?.details;
  if (Array.isArray(details)) {
    const info = details.find((d) => String(d?.['@type'] || '').includes('RetryInfo'));
    const match = String(info?.retryDelay || '').match(/^(\d+(?:\.\d+)?)s$/i);
    if (match) return Math.round(Number(match[1]) * 1000);
  }
  return null;
}

function isDailyQuotaExhausted(errBody) {
  const msg = String(errBody?.error?.message || '');
  if (/per\s*day|daily\s*quota|rpd|requests_per_day/i.test(msg)) return true;
  const details = errBody?.error?.details;
  if (Array.isArray(details)) {
    return details.some((d) =>
      String(d?.['@type'] || '').includes('QuotaFailure') &&
      Array.isArray(d?.violations) &&
      d.violations.some((v) => /per\s*day|daily|rpd/i.test(`${v.quotaId || ''} ${v.quotaMetric || ''} ${v.description || ''}`))
    );
  }
  return false;
}

export default async function handler(req, res) {
  const startedAt = Date.now();
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed. Use POST.' });
  }

  const auth = checkAccessCode(req);
  if (!auth.ok) {
    logSpeakEvent({ status: auth.status, errorType: 'auth', durationMs: Date.now() - startedAt });
    return sendJson(res, auth.status, { error: auth.error });
  }

  const body = readJsonBody(req);
  if (!body) {
    return sendJson(res, 400, { error: 'Invalid JSON request body.' });
  }

  const textCheck = validateTextLength(body.text, { min: 1, max: 600, label: 'speech text' });
  if (!textCheck.ok) {
    return sendJson(res, textCheck.status, { error: textCheck.error });
  }

  const sigCheck = verifySpeechSignature(textCheck.value, body.signature);
  if (!sigCheck.ok) {
    logSpeakEvent({ status: sigCheck.status, errorType: 'signature', durationMs: Date.now() - startedAt });
    return sendJson(res, sigCheck.status, { error: sigCheck.error });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    logSpeakEvent({ status: 503, errorType: 'missing_key', durationMs: Date.now() - startedAt });
    return sendJson(res, 503, { error: 'Voice unavailable. Tap to retry.', errorType: 'missing_key' });
  }

  const ttsModel = process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-lite-tts';
  const voiceName = process.env.ROMA_VOICE || 'Leda';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(ttsModel)}:generateContent`;

  // BUG 1 fix: text contains ONLY the signed speech text; style lives in speech_metadata
  const payload = JSON.stringify({
    contents: [
      {
        parts: [
          {
            text: textCheck.value,
            speech_metadata: { style: SPEAK_STYLE },
          },
        ],
      },
    ],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: {
            voiceName,
          },
        },
      },
    },
  });

  let lastErrorType = 'unknown';
  let lastStatus = 502;
  let lastRetryAfterSec = null;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetchWithTimeout(
        url,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: payload,
        },
        REQUEST_TIMEOUT_MS
      );

      if (response.status === 429) {
        let errBody = null;
        try {
          errBody = await response.json();
        } catch {
          errBody = null;
        }
        const daily = isDailyQuotaExhausted(errBody);
        const retryMs = parseRetryDelayMs(response, errBody);
        lastStatus = 429;
        lastErrorType = daily ? 'daily_quota' : 'rate_limit';
        lastRetryAfterSec = retryMs !== null ? Math.ceil(retryMs / 1000) : null;

        logSpeakEvent({ status: 429, errorType: lastErrorType, durationMs: Date.now() - startedAt });

        if (daily || attempt === 1 || retryMs === null || retryMs > MAX_INLINE_429_RETRY_MS) {
          if (lastRetryAfterSec !== null) {
            res.setHeader('Retry-After', String(lastRetryAfterSec));
          }
          return sendJson(res, 429, {
            error: 'Voice unavailable. Tap to retry.',
            errorType: lastErrorType,
            retryAfterSeconds: lastRetryAfterSec,
          });
        }

        await sleep(Math.max(100, retryMs));
        continue;
      }

      if (response.status >= 500) {
        lastStatus = 502;
        lastErrorType = `upstream_${response.status}`;
        logSpeakEvent({ status: response.status, errorType: lastErrorType, durationMs: Date.now() - startedAt });
        if (attempt === 0) {
          await sleep(RETRY_TRANSIENT_DELAY_MS);
          continue;
        }
        return sendJson(res, 502, {
          error: 'Voice unavailable. Tap to retry.',
          errorType: lastErrorType,
        });
      }

      if (!response.ok) {
        lastStatus = 502;
        lastErrorType = `upstream_${response.status}`;
        logSpeakEvent({ status: response.status, errorType: lastErrorType, durationMs: Date.now() - startedAt });
        return sendJson(res, 502, {
          error: 'Voice unavailable. Tap to retry.',
          errorType: lastErrorType,
        });
      }

      const data = await response.json();
      const inline = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (!inline?.data) {
        logSpeakEvent({ status: 502, errorType: 'empty_audio', durationMs: Date.now() - startedAt });
        return sendJson(res, 502, {
          error: 'Voice unavailable. Tap to retry.',
          errorType: 'empty_audio',
        });
      }

      const rawAudio = Buffer.from(inline.data, 'base64');
      if (rawAudio.length === 0) {
        logSpeakEvent({ status: 502, errorType: 'empty_audio', durationMs: Date.now() - startedAt });
        return sendJson(res, 502, {
          error: 'Voice unavailable. Tap to retry.',
          errorType: 'empty_audio',
        });
      }

      const upstreamMime = inline.mimeType || 'audio/L16;rate=24000';
      const wavBuffer = pcmToWavBuffer(rawAudio, { mimeType: upstreamMime });

      logSpeakEvent({
        status: 200,
        errorType: 'none',
        durationMs: Date.now() - startedAt,
        mimeType: upstreamMime,
      });

      res.statusCode = 200;
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Content-Length', wavBuffer.length);
      res.setHeader('Cache-Control', 'private, max-age=3600');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.end(wavBuffer);
      return;
    } catch (err) {
      const isTimeout = err?.name === 'AbortError';
      lastStatus = 502;
      lastErrorType = isTimeout ? 'timeout' : 'network_error';
      logSpeakEvent({ status: 502, errorType: lastErrorType, durationMs: Date.now() - startedAt });
      if (attempt === 0) {
        await sleep(RETRY_TRANSIENT_DELAY_MS);
        continue;
      }
      return sendJson(res, 502, {
        error: 'Voice unavailable. Tap to retry.',
        errorType: lastErrorType,
      });
    }
  }

  return sendJson(res, lastStatus, {
    error: 'Voice unavailable. Tap to retry.',
    errorType: lastErrorType,
    retryAfterSeconds: lastRetryAfterSec,
  });
}
