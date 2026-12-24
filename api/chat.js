import {
  checkAccessCode,
  validateClassId,
  validateTextLength,
  readJsonBody,
  sendJson,
  signSpeechText,
  fetchWithTimeout,
} from './_lib/security.js';
import {
  tryBuildPlainArithmeticLesson,
  verifyLessonPayload,
  buildStepSpeechText,
  toSpeechText,
} from './_lib/mathVerify.js';
import { selectKBConcepts } from './_lib/kb.js';

const OFFTOPIC_PATTERN = /\b(cricket|ipl|movie|song|actor|youtube|minecraft|fortnite|roblox|joke|recipe|pizza recipe|politics|president|weather|girlfriend|boyfriend|video game cheat)\b/i;
const MATH_SIGNAL_PATTERN = /[0-9+\-×*÷/=^²³%]|\b(math|maths|add|subtract|multiply|divide|sum|total|fraction|half|quarter|decimal|percent|ratio|proportion|lcm|hcf|factor|multiple|angle|triangle|circle|square|rectangle|perimeter|area|volume|equation|solve|algebra|polynomial|zeroes|factoris|mean|median|mode|integer|negative|exponent|power|pythagoras|trapezium|geometry|number|digit|rupee|clock|hour|minute|meter|metre|cm|kg|count|pattern|shape|sphere|cube)\b/i;

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    type: {
      type: 'STRING',
      enum: ['lesson', 'clarify', 'unknown', 'offtopic'],
    },
    steps: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          say: { type: 'STRING' },
          why: { type: 'STRING' },
          expr: { type: 'STRING' },
          value: { type: 'STRING' },
          check: {
            type: 'OBJECT',
            nullable: true,
            properties: {
              question: { type: 'STRING' },
              answer: { type: 'STRING' },
            },
            required: ['question', 'answer'],
          },
        },
        required: ['say', 'why', 'expr', 'value'],
      },
    },
    finalAnswer: { type: 'STRING' },
  },
  required: ['type', 'steps', 'finalAnswer'],
};

function attachSignedSpeech(lesson) {
  const steps = (lesson.steps || []).slice(0, 8).map((step, idx) => {
    const cleanStep = {
      say: String(step.say || '').trim(),
      why: String(step.why || '').trim(),
      expr: String(step.expr || '').trim(),
      value: step.value !== undefined && step.value !== null ? String(step.value).trim() : '',
    };
    if (step.check && step.check.question && step.check.answer !== undefined) {
      cleanStep.check = {
        question: String(step.check.question).trim(),
        answer: String(step.check.answer).trim(),
      };
    }
    const speechText = buildStepSpeechText(cleanStep);
    return {
      ...cleanStep,
      index: idx,
      speechText,
      speechSig: signSpeechText(speechText),
    };
  });

  // Enforce at most 2 check questions per lesson
  let checksSeen = 0;
  for (const s of steps) {
    if (s.check) {
      checksSeen += 1;
      if (checksSeen > 2) delete s.check;
    }
  }

  const finalText = lesson.finalAnswer ? `The final answer is ${toSpeechText(lesson.finalAnswer)}.` : '';
  return {
    type: lesson.type,
    steps,
    finalAnswer: String(lesson.finalAnswer || '').trim(),
    finalSpeechText: finalText,
    finalSpeechSig: finalText ? signSpeechText(finalText) : '',
    source: lesson.source || 'gemini',
  };
}

function buildSystemPrompt({ classId, mode, kbConcepts, retryErrors = null }) {
  const modeNote =
    mode === 'simpler'
      ? 'MODE: SIMPLER. Re-explain the step using even simpler everyday words and one very easy example (1–2 short steps).'
      : mode === 'full'
        ? 'MODE: FULL. Provide the complete clear step-by-step worked solution ending with the verified finalAnswer.'
        : 'MODE: LESSON. Teach patiently one small idea per step with at most 2 short check questions across the whole lesson.';

  const kbBlock = kbConcepts.length
    ? `GROUNDING (verified Class ${classId} syllabus concepts — max 2):\n- ${kbConcepts.join('\n- ')}`
    : 'GROUNDING: No verified chapter matched.';

  const retryBlock = retryErrors?.length
    ? `PREVIOUS ATTEMPT FAILED MATH VERIFICATION:\n- ${retryErrors.join('\n- ')}\nFix every numeric/expression mistake carefully so expr evaluates to value.`
    : '';

  return [
    `You are Roma, a warm, patient, friendly AI maths teacher for an Indian student in Class ${classId} (NCERT).`,
    'Use class-appropriate words, one idea per step, and include a relatable real-life example (marbles, laddoos, pizza slices, rupees) where helpful.',
    'Ask a clarifying question (type="clarify") ONLY if the student doubt is genuinely unclear or missing numbers.',
    'If the question is not about maths, return type="offtopic" with one friendly redirecting step.',
    'If the question asks about a syllabus/theory topic not covered by the verified grounding concepts, return type="unknown" and honestly say you are not sure yet.',
    'For every numeric calculation step, fill `expr` (e.g. "20*3" or "1/2 + 1/4" or "3*x - 5 = 16") and `value` (e.g. "60", "0.75", or "x = 7"). Leave expr and value as empty strings "" for non-calculation concept steps.',
    'Return at most 2 `check` objects per lesson.',
    modeNote,
    kbBlock,
    retryBlock,
    'Never output Markdown or text outside the JSON schema.',
  ]
    .filter(Boolean)
    .join('\n\n');
}

async function callGeminiStructured({ apiKey, model, systemPrompt, userPrompt }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const response = await fetchWithTimeout(
    url,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
        },
      }),
    },
    18000
  );

  if (!response.ok) {
    throw new Error(`Gemini HTTP ${response.status}`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Empty response from Gemini');
  }

  return JSON.parse(rawText);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed. Use POST.' });
  }

  const auth = checkAccessCode(req);
  if (!auth.ok) {
    return sendJson(res, auth.status, { error: auth.error });
  }

  const body = readJsonBody(req);
  if (!body) {
    return sendJson(res, 400, { error: 'Invalid JSON request body.' });
  }

  const classCheck = validateClassId(body.classId);
  if (!classCheck.ok) {
    return sendJson(res, classCheck.status, { error: classCheck.error });
  }
  const classId = classCheck.value;

  const mode = ['lesson', 'simpler', 'full'].includes(body.mode) ? body.mode : 'lesson';

  const qCheck = validateTextLength(body.question, { min: 1, max: 320, label: 'question' });
  if (!qCheck.ok) {
    return sendJson(res, qCheck.status, { error: qCheck.error });
  }
  const question = qCheck.value;

  // Never log student questions!

  // 1. Plain arithmetic -> deterministic step-by-step lesson in code (ZERO Gemini call)
  const arithLesson = tryBuildPlainArithmeticLesson(question, classId, mode);
  if (arithLesson) {
    const verified = verifyLessonPayload(arithLesson, question);
    if (verified.ok) {
      return sendJson(res, 200, {
        ...attachSignedSpeech(arithLesson),
        verified: true,
        chapterTitle: 'Step-by-Step Arithmetic',
      });
    }
  }

  // 2. Clearly off-topic guard (fast, avoids wasting Gemini quota)
  if (OFFTOPIC_PATTERN.test(question) && !MATH_SIGNAL_PATTERN.test(question)) {
    return sendJson(res, 200, {
      ...attachSignedSpeech({
        type: 'offtopic',
        source: 'policy',
        steps: [
          {
            say: `Haha, that sounds fun! I'm Roma, your Class ${classId} maths buddy, so I can only help with maths doubts.`,
            why: 'Ask me about numbers, fractions, shapes, equations, or word problems!',
            expr: '',
            value: '',
          },
        ],
        finalAnswer: '',
      }),
      verified: true,
      chapterTitle: null,
    });
  }

  // 3. Look up verified KB concepts for class + keywords (max 2 concepts)
  const kb = selectKBConcepts(question, classId, { maxConcepts: 2 });
  const hasMathSymbols = /[0-9+\-×*÷/=]/.test(question);

  // If it's a theory/syllabus question with NO verified KB match and no concrete math expression -> honest "unknown"
  if (!kb.matched && !hasMathSymbols) {
    return sendJson(res, 200, {
      ...attachSignedSpeech({
        type: 'unknown',
        source: 'kb-guard',
        steps: [
          {
            say: `I'm not sure about that one yet because it isn't in my verified Class ${classId} maths notes.`,
            why: 'I only want to teach topics I have checked carefully. Try asking about a Class chapter topic or a maths calculation!',
            expr: '',
            value: '',
          },
        ],
        finalAnswer: '',
      }),
      verified: true,
      chapterTitle: null,
    });
  }

  // 4. Call Gemini with structured JSON schema + mathjs verification + 1 retry
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return sendJson(res, 503, {
      error: 'Roma AI is not configured on the server yet (missing API key).',
    });
  }

  const model = process.env.GEMINI_TEXT_MODEL || 'gemini-3.5-flash-lite';
  const stepContext = body.stepContext ? `\nStep to re-explain more simply: ${String(body.stepContext).slice(0, 200)}` : '';
  const userPrompt = `Class ${classId} student asks: ${question}${stepContext}`;

  let lastErrors = null;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const candidate = await callGeminiStructured({
        apiKey,
        model,
        systemPrompt: buildSystemPrompt({
          classId,
          mode,
          kbConcepts: kb.concepts,
          retryErrors: attempt === 1 ? lastErrors : null,
        }),
        userPrompt,
      });

      const check = verifyLessonPayload(candidate, question);
      if (check.ok) {
        return sendJson(res, 200, {
          ...attachSignedSpeech(candidate),
          verified: true,
          chapterTitle: kb.chapterTitle || null,
        });
      }
      lastErrors = check.errors;
    } catch (err) {
      if (attempt === 1 || err.name === 'AbortError') {
        return sendJson(res, 502, {
          error: err.name === 'AbortError'
            ? 'Roma took a little too long to think. Please try again!'
            : 'Roma is having trouble connecting right now. Please try again in a moment.',
        });
      }
    }
  }

  // Both attempts failed mathjs verification -> never show unverified maths!
  return sendJson(res, 200, {
    ...attachSignedSpeech({
      type: 'unknown',
      source: 'verify-fallback',
      steps: [
        {
          say: "I'm not completely sure about the calculation steps for that question, so I don't want to show a wrong answer.",
          why: 'Try writing the numbers and signs clearly (like 24 × 3 or 3x - 5 = 16), or ask your teacher to double-check!',
          expr: '',
          value: '',
        },
      ],
      finalAnswer: '',
    }),
    verified: true,
    chapterTitle: kb.chapterTitle || null,
  });
}
