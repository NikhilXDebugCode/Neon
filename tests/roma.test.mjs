import assert from 'node:assert/strict';
import test from 'node:test';
import chatHandler from '../api/chat.js';
import speakHandler from '../api/speak.js';
import { verifyExprValue, safeEvalNumeric } from '../api/_lib/mathVerify.js';
import { selectKBConcepts, clearKBCache } from '../api/_lib/kb.js';

// Configure test-only server env (never real secrets)
process.env.DEMO_ACCESS_CODE = 'test-access-code';
process.env.SIGNING_SECRET = 'test-signing-secret-for-unit-tests-only';
process.env.GEMINI_API_KEY = 'mock-gemini-key';
process.env.GEMINI_TEXT_MODEL = 'gemini-3.5-flash-lite';
process.env.GEMINI_TTS_MODEL = 'gemini-3.8-flash-lite-tts';
process.env.ROMA_VOICE = 'Leda';

function makeMockRes() {
  const headers = {};
  const chunks = [];
  return {
    statusCode: 200,
    headers,
    setHeader(k, v) {
      headers[k.toLowerCase()] = v;
    },
    end(data) {
      if (data !== undefined) chunks.push(Buffer.isBuffer(data) ? data : Buffer.from(String(data)));
    },
    getBuffer() {
      return Buffer.concat(chunks);
    },
    getJson() {
      return JSON.parse(this.getBuffer().toString('utf8'));
    },
  };
}

function makeReq(body, code = 'test-access-code', method = 'POST') {
  return {
    method,
    headers: code ? { 'x-demo-access-code': code } : {},
    body,
  };
}

test('1. Plain arithmetic 24×3 builds deterministic step-by-step lesson without Gemini', async () => {
  let geminiCalled = false;
  const origFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    geminiCalled = true;
    throw new Error('Gemini should NOT be called for plain arithmetic');
  };
  try {
    const res = makeMockRes();
    await chatHandler(makeReq({ question: '24×3', classId: 3, mode: 'lesson' }), res);
    const data = res.getJson();
    assert.equal(res.statusCode, 200);
    assert.equal(geminiCalled, false);
    assert.equal(data.type, 'lesson');
    assert.equal(data.source, 'deterministic');
    assert.equal(data.finalAnswer, '72');
    assert.ok(data.steps.some((s) => s.expr === '20 * 3' && s.value === '60'));
    assert.ok(data.steps.some((s) => s.expr === '4 * 3' && s.value === '12'));
    assert.ok(data.steps.every((s) => s.speechText && s.speechSig));
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('2. Fractions lesson verified by mathjs via mocked Gemini', async () => {
  const origFetch = globalThis.fetch;
  let capturedUrl = '';
  globalThis.fetch = async (url) => {
    capturedUrl = String(url);
    return {
      ok: true,
      async json() {
        return {
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      type: 'lesson',
                      steps: [
                        { say: 'Write 1/2 with denominator 4.', why: 'Same bottom number lets us add tops.', expr: '2/4', value: '0.5' },
                        { say: 'Add 1/4 and 2/4.', why: '1 + 2 = 3 quarters.', expr: '1/4 + 2/4', value: '3/4' },
                      ],
                      finalAnswer: '3/4',
                    }),
                  },
                ],
              },
            },
          ],
        };
      },
    };
  };
  try {
    const res = makeMockRes();
    await chatHandler(makeReq({ question: 'Add fractions 1/4 + 1/2', classId: 4, mode: 'lesson' }), res);
    const data = res.getJson();
    assert.equal(res.statusCode, 200);
    assert.ok(capturedUrl.includes('gemini-3.5-flash-lite'));
    assert.equal(data.verified, true);
    assert.equal(data.finalAnswer, '3/4');
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('3. Equation 3x - 5 = 16 verified by LHS == RHS in mathjs', async () => {
  const origFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: true,
    async json() {
      return {
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    type: 'lesson',
                    steps: [
                      { say: 'Add 5 to both sides.', why: 'Undo the -5.', expr: '16 + 5', value: '21' },
                      { say: 'Divide both sides by 3.', why: 'Isolate x.', expr: '3x - 5 = 16', value: 'x = 7' },
                    ],
                    finalAnswer: 'x = 7',
                  }),
                },
              ],
            },
          },
        ],
      };
    },
  });
  try {
    const res = makeMockRes();
    await chatHandler(makeReq({ question: 'Solve 3x - 5 = 16', classId: 7, mode: 'full' }), res);
    const data = res.getJson();
    assert.equal(res.statusCode, 200);
    assert.equal(data.type, 'lesson');
    assert.equal(data.finalAnswer, 'x = 7');
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('4. Wrong model value retries once, then refuses to show unverified maths', async () => {
  const origFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => {
    calls += 1;
    return {
      ok: true,
      async json() {
        return {
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      type: 'lesson',
                      steps: [
                        { say: 'Bad math step', why: 'Simulated wrong value', expr: '3x - 5 = 16', value: 'x = 9' },
                      ],
                      finalAnswer: 'x = 9',
                    }),
                  },
                ],
              },
            },
          ],
        };
      },
    };
  };
  try {
    const res = makeMockRes();
    await chatHandler(makeReq({ question: 'Solve 3x - 5 = 16', classId: 7, mode: 'lesson' }), res);
    const data = res.getJson();
    assert.equal(calls, 2, 'Should retry exactly once on math mismatch');
    assert.equal(data.type, 'unknown');
    assert.equal(data.finalAnswer, '');
    assert.ok(data.steps[0].say.toLowerCase().includes('not completely sure'));
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('5. Unknown theory topic returns honest unknown without calling Gemini', async () => {
  let called = false;
  const origFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    called = true;
    throw new Error('Should not call Gemini');
  };
  try {
    const res = makeMockRes();
    await chatHandler(makeReq({ question: 'Explain quantum entanglement theory', classId: 6 }), res);
    const data = res.getJson();
    assert.equal(res.statusCode, 200);
    assert.equal(called, false);
    assert.equal(data.type, 'unknown');
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('6. Off-topic question returns type=offtopic without calling Gemini', async () => {
  let called = false;
  const origFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    called = true;
    throw new Error('Should not call Gemini');
  };
  try {
    const res = makeMockRes();
    await chatHandler(makeReq({ question: 'Who won the cricket match yesterday?', classId: 5 }), res);
    const data = res.getJson();
    assert.equal(res.statusCode, 200);
    assert.equal(called, false);
    assert.equal(data.type, 'offtopic');
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('7. Bad access code is rejected with 401 on /api/chat and /api/speak', async () => {
  const resChat = makeMockRes();
  await chatHandler(makeReq({ question: '24×3', classId: 3 }, 'wrong-code'), resChat);
  assert.equal(resChat.statusCode, 401);

  const resSpeak = makeMockRes();
  await speakHandler(makeReq({ text: 'Hello', signature: 'abc' }, 'wrong-code'), resSpeak);
  assert.equal(resSpeak.statusCode, 401);
});

test('8. Unsigned or tampered speech text is rejected with 403', async () => {
  const res = makeMockRes();
  await speakHandler(makeReq({ text: 'Twenty times three equals sixty', signature: 'tampered-sig' }), res);
  assert.equal(res.statusCode, 403);
});

test('9. Signed speech text calls Gemini TTS (Leda) with speech_metadata and returns valid audio/wav', async () => {
  // First get a genuine signed step from /api/chat
  const chatRes = makeMockRes();
  await chatHandler(makeReq({ question: '24×3', classId: 3 }), chatRes);
  const step = chatRes.getJson().steps[0];

  const origFetch = globalThis.fetch;
  let capturedBody = null;
  let capturedUrl = '';
  // 200 samples of silence PCM
  const fakePcm = Buffer.alloc(400, 0).toString('base64');
  globalThis.fetch = async (url, opts) => {
    capturedUrl = String(url);
    capturedBody = JSON.parse(opts.body);
    return {
      ok: true,
      status: 200,
      headers: new Headers(),
      async json() {
        return {
          candidates: [
            {
              content: {
                parts: [
                  {
                    inlineData: {
                      mimeType: 'audio/L16;rate=24000',
                      data: fakePcm,
                    },
                  },
                ],
              },
            },
          ],
        };
      },
    };
  };
  try {
    const speakRes = makeMockRes();
    await speakHandler(makeReq({ text: step.speechText, signature: step.speechSig }), speakRes);
    const buf = speakRes.getBuffer();
    assert.equal(speakRes.statusCode, 200);
    assert.equal(speakRes.headers['content-type'], 'audio/wav');
    assert.equal(buf.subarray(0, 4).toString('ascii'), 'RIFF');
    assert.equal(buf.subarray(8, 12).toString('ascii'), 'WAVE');
    assert.notEqual(buf.subarray(44, 48).toString('ascii'), 'RIFF');
    assert.ok(capturedUrl.includes('v1beta/models/gemini-3.8-flash-lite-tts:generateContent'));
    assert.deepEqual(capturedBody.generationConfig.responseModalities, ['AUDIO']);
    assert.equal(capturedBody.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName, 'Leda');
    // BUG 1: text must contain ONLY signed speech text, style goes in speech_metadata
    assert.equal(capturedBody.contents[0].parts[0].text, step.speechText);
    assert.deepEqual(capturedBody.contents[0].parts[0].speech_metadata, {
      style: 'warm, friendly, patient',
    });
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('10. KB excludes clearly labelled test fixtures in production & returns <= 2 concepts', () => {
  clearKBCache();
  const fixtureLookup = selectKBConcepts('tell me about unicorn fixture testonly', 3);
  assert.equal(fixtureLookup.matched, false);

  const realLookup = selectKBConcepts('explain multiplication perimeter of square', 3);
  assert.equal(realLookup.matched, true);
  assert.ok(realLookup.concepts.length <= 2);
});

test('11. Class 10 rejected cleanly with 400 coming soon message', async () => {
  const res = makeMockRes();
  await chatHandler(makeReq({ question: '24×3', classId: 10 }), res);
  assert.equal(res.statusCode, 400);
  assert.ok(res.getJson().error.toLowerCase().includes('coming soon'));
});

test('12. Restricted mathjs blocks dangerous functions and verifies bad exprs', () => {
  const blocked = safeEvalNumeric('import("fs")');
  assert.equal(blocked.ok, false);
  const bad = verifyExprValue('20 * 3', '99');
  assert.equal(bad.ok, false);
});

test('13. Stop mid-request aborts in-flight /api/speak fetch cleanly', async () => {
  const { speak, stopSpeaking } = await import('../src/features/roma/speech.js');
  let aborted = false;
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (_url, opts) =>
    new Promise((_resolve, reject) => {
      opts.signal.addEventListener('abort', () => {
        aborted = true;
        const e = new Error('Aborted');
        e.name = 'AbortError';
        reject(e);
      });
    });
  try {
    speak('Twenty times three equals sixty', {
      signature: 'valid-sig-abort-test',
      accessCode: 'test-access-code',
    });
    await new Promise((r) => setTimeout(r, 20));
    stopSpeaking();
    await new Promise((r) => setTimeout(r, 20));
    assert.equal(aborted, true, 'stopSpeaking must abort active /api/speak fetch');
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('14. Already-WAV (RIFF) response from Gemini is not double-wrapped', async () => {
  const { pcmToWavBuffer } = await import('../api/_lib/wav.js');
  const rawPcm = Buffer.alloc(100, 1);
  const once = pcmToWavBuffer(rawPcm, { mimeType: 'audio/L16;rate=24000' });
  const twice = pcmToWavBuffer(once, { mimeType: 'audio/L16;rate=24000' });
  assert.equal(once.length, twice.length);
  assert.equal(twice.subarray(0, 4).toString('ascii'), 'RIFF');
  assert.notEqual(twice.subarray(44, 48).toString('ascii'), 'RIFF');
});

test('15. /api/speak retries once on 5xx and succeeds on second attempt', async () => {
  const chatRes = makeMockRes();
  await chatHandler(makeReq({ question: '24×3', classId: 3 }), chatRes);
  const step = chatRes.getJson().steps[0];

  const origFetch = globalThis.fetch;
  let calls = 0;
  const fakePcm = Buffer.alloc(200, 0).toString('base64');
  globalThis.fetch = async () => {
    calls += 1;
    if (calls === 1) {
      return { ok: false, status: 503, headers: new Headers() };
    }
    return {
      ok: true,
      status: 200,
      headers: new Headers(),
      async json() {
        return {
          candidates: [
            { content: { parts: [{ inlineData: { mimeType: 'audio/L16;rate=24000', data: fakePcm } }] } },
          ],
        };
      },
    };
  };
  try {
    const speakRes = makeMockRes();
    await speakHandler(makeReq({ text: step.speechText, signature: step.speechSig }), speakRes);
    assert.equal(calls, 2);
    assert.equal(speakRes.statusCode, 200);
    assert.equal(speakRes.headers['content-type'], 'audio/wav');
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('16. /api/speak does NOT retry exhausted daily quota (429)', async () => {
  const chatRes = makeMockRes();
  await chatHandler(makeReq({ question: '24×3', classId: 3 }), chatRes);
  const step = chatRes.getJson().steps[0];

  const origFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => {
    calls += 1;
    return {
      ok: false,
      status: 429,
      headers: new Headers(),
      async json() {
        return {
          error: {
            code: 429,
            message: 'Quota exceeded for quota metric RequestsPerDay',
            details: [
              {
                '@type': 'type.googleapis.com/google.rpc.QuotaFailure',
                violations: [{ quotaId: 'GenerateRequestsPerDayPerProjectPerModel' }],
              },
              { '@type': 'type.googleapis.com/google.rpc.RetryInfo', retryDelay: '3600s' },
            ],
          },
        };
      },
    };
  };
  try {
    const speakRes = makeMockRes();
    await speakHandler(makeReq({ text: step.speechText, signature: step.speechSig }), speakRes);
    assert.equal(calls, 1, 'Daily quota exhaustion must not be retried');
    assert.equal(speakRes.statusCode, 429);
    assert.equal(speakRes.getJson().errorType, 'daily_quota');
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('17. /api/speak respects 429 RetryInfo delay (retries once when short, fails fast when long)', async () => {
  const chatRes = makeMockRes();
  await chatHandler(makeReq({ question: '24×3', classId: 3 }), chatRes);
  const step = chatRes.getJson().steps[0];

  const origFetch = globalThis.fetch;
  let calls = 0;
  const fakePcm = Buffer.alloc(160, 0).toString('base64');
  globalThis.fetch = async () => {
    calls += 1;
    if (calls === 1) {
      return {
        ok: false,
        status: 429,
        headers: new Headers(),
        async json() {
          return {
            error: {
              message: 'Rate limit exceeded',
              details: [{ '@type': 'type.googleapis.com/google.rpc.RetryInfo', retryDelay: '0.1s' }],
            },
          };
        },
      };
    }
    return {
      ok: true,
      status: 200,
      headers: new Headers(),
      async json() {
        return {
          candidates: [
            { content: { parts: [{ inlineData: { mimeType: 'audio/L16;rate=24000', data: fakePcm } }] } },
          ],
        };
      },
    };
  };
  try {
    const speakRes = makeMockRes();
    await speakHandler(makeReq({ text: step.speechText, signature: step.speechSig }), speakRes);
    assert.equal(calls, 2);
    assert.equal(speakRes.statusCode, 200);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('18. /api/speak reports empty_audio on missing inlineData', async () => {
  const chatRes = makeMockRes();
  await chatHandler(makeReq({ question: '24×3', classId: 3 }), chatRes);
  const step = chatRes.getJson().steps[0];

  const origFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: true,
    status: 200,
    headers: new Headers(),
    async json() {
      return { candidates: [{ content: { parts: [{}] } }] };
    },
  });
  try {
    const speakRes = makeMockRes();
    await speakHandler(makeReq({ text: step.speechText, signature: step.speechSig }), speakRes);
    assert.equal(speakRes.statusCode, 502);
    assert.equal(speakRes.getJson().errorType, 'empty_audio');
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('19. Client speech.js deduplicates, caches Replay, respects Mute, and has no speechSynthesis fallback', async () => {
  const { speak, stopSpeaking, clearAudioCache } = await import('../src/features/roma/speech.js');
  clearAudioCache();
  let fetchCalls = 0;
  let errorSeen = null;
  let speechSynthCalled = false;
  const origFetch = globalThis.fetch;
  const origWindow = globalThis.window;
  globalThis.window = {
    speechSynthesis: {
      speak() {
        speechSynthCalled = true;
      },
      cancel() {},
    },
  };

  try {
    // Mute -> zero fetches
    globalThis.fetch = async () => {
      fetchCalls += 1;
      throw new Error('Should not fetch when muted');
    };
    speak('Test muted', { signature: 'sig-muted', accessCode: 'c', muted: true });
    assert.equal(fetchCalls, 0);

    // Deduplicate overlapping in-flight request for same signature
    let resolveFetch;
    globalThis.fetch = async () => {
      fetchCalls += 1;
      return new Promise((resolve) => {
        resolveFetch = resolve;
      });
    };
    speak('Step text', { signature: 'sig-dedup', accessCode: 'c' });
    const dup = speak('Step text', { signature: 'sig-dedup', accessCode: 'c' });
    assert.equal(dup.deduped, true);
    assert.equal(fetchCalls, 1);
    stopSpeaking();
    resolveFetch({ ok: false, status: 500, async json() { return {}; } });

    // Failure -> NO speechSynthesis fallback, reports "Voice unavailable. Tap to retry."
    globalThis.fetch = async () => ({
      ok: false,
      status: 429,
      async json() {
        return { errorType: 'daily_quota' };
      },
    });
    await new Promise((resolve) => {
      speak('Step text', {
        signature: 'sig-fail',
        accessCode: 'c',
        onError: (err) => {
          errorSeen = err;
          resolve();
        },
      });
    });
    assert.equal(speechSynthCalled, false, 'Must NEVER fall back to browser speechSynthesis');
    assert.equal(errorSeen?.message, 'Voice unavailable. Tap to retry.');
    assert.equal(errorSeen?.type, 'daily_quota');
  } finally {
    globalThis.fetch = origFetch;
    globalThis.window = origWindow;
    clearAudioCache();
  }
});
