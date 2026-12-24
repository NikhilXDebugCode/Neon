import { create, all } from 'mathjs';

// Create a strictly restricted mathjs instance (no arbitrary code/unit/import/eval access)
const math = create(all, {});
const limitedEvaluate = math.evaluate;

const BLOCKED_SYMBOLS = [
  'import',
  'createUnit',
  'evaluate',
  'parse',
  'simplify',
  'derivative',
  'resolve',
  'compile',
  'help',
  'range',
  'matrix',
  'sparse',
  'map',
  'forEach',
  'filter',
  'zeros',
  'ones',
  'identity',
];

const overrides = {};
for (const name of BLOCKED_SYMBOLS) {
  overrides[name] = () => {
    throw new Error(`Function "${name}" is disabled in restricted math verifier`);
  };
}
math.import(overrides, { override: true });

export function normalizeMathExpr(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/[−–—]/g, '-')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/π/g, 'pi')
    .replace(/√\s*\(([^)]+)\)/g, 'sqrt($1)')
    .replace(/√\s*(\d+(?:\.\d+)?)/g, 'sqrt($1)')
    .replace(/,/g, '')
    .replace(/₹/g, '')
    .replace(/\s+of\s+/gi, ' * ')
    .replace(/(\d+(?:\.\d+)?)\s*%/g, '($1/100)')
    .replace(/(\d)([a-zA-Z(])/g, '$1*$2')
    .replace(/\)(\d|[a-zA-Z(])/g, ')*$1')
    .trim();
}

export function safeEvalNumeric(rawExpr, scope = {}) {
  const expr = normalizeMathExpr(rawExpr);
  if (!expr || expr.length > 160) {
    return { ok: false, error: 'Expression empty or too long' };
  }
  // Reject any suspicious syntax (assignments, semicolons, quotes, brackets, braces)
  if (/[;'"`{}\[\]$\\]|:=|\bconstructor\b|\bprototype\b|\b__proto__\b/i.test(expr)) {
    return { ok: false, error: 'Unsupported syntax in expression' };
  }
  try {
    const val = limitedEvaluate(expr, scope);
    if (typeof val === 'number' && Number.isFinite(val)) {
      return { ok: true, value: val };
    }
    if (typeof val === 'boolean') {
      return { ok: true, value: val ? 1 : 0, isBoolean: true, bool: val };
    }
    return { ok: false, error: 'Expression did not produce a finite number' };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export function parseExpectedValue(rawValue) {
  if (typeof rawValue === 'number' && Number.isFinite(rawValue)) {
    return { ok: true, value: rawValue };
  }
  if (typeof rawValue !== 'string') return { ok: false };
  const s = rawValue.trim();
  if (!s) return { ok: false };

  // Handle "x = 7" style answers by extracting RHS
  const eqMatch = s.match(/^[a-zA-Z]\s*=\s*(.+)$/);
  const candidate = eqMatch ? eqMatch[1] : s;

  // Strip harmless trailing units (e.g., "24 sq cm", "20 cm", "₹72", "90°")
  const stripped = candidate
    .replace(/^₹\s*/, '')
    .replace(/\s*(sq\.?\s*cm|sq\.?\s*m|cm²|m²|cm|mm|km|m|kg|g|ml|l|mins?|hours?|hrs?|degrees?|°|rupees?|rs\.?|units?)\.?$/i, '')
    .trim();

  return safeEvalNumeric(stripped);
}

export function valuesMatch(computed, expected, tolerance = 1e-2) {
  return Math.abs(computed - expected) <= tolerance * Math.max(1, Math.abs(expected));
}

/**
 * Verifies a single expression/value pair using restricted mathjs.
 * Supports:
 *   - Standard expressions: expr="20 * 3 + 4 * 3", value="72"
 *   - Equations with claimed solution: expr="3*x - 5 = 16", value="x = 7" (checks LHS == RHS!)
 *   - Identity/boolean equality: expr="1/2 + 1/4 = 3/4", value="3/4"
 */
export function verifyExprValue(expr, value) {
  if (!expr && !value) return { ok: true, skipped: true };
  if (!expr || value === undefined || value === null || String(value).trim() === '') {
    return { ok: true, skipped: true };
  }

  const exprStr = String(expr).trim();
  const valStr = String(value).trim();

  // Equation check: e.g. expr="3x - 5 = 16", value="x = 7"
  if (exprStr.includes('=') && !/[<>!]=/.test(exprStr)) {
    const parts = exprStr.split('=');
    if (parts.length !== 2) return { ok: false, reason: 'Malformed equation' };
    const [lhsRaw, rhsRaw] = parts;

    const varMatch = valStr.match(/^([a-zA-Z])\s*=\s*(.+)$/);
    if (varMatch) {
      const varName = varMatch[1];
      const varVal = parseExpectedValue(varMatch[2]);
      if (!varVal.ok) return { ok: false, reason: 'Could not parse variable value' };
      const lhs = safeEvalNumeric(lhsRaw, { [varName]: varVal.value });
      const rhs = safeEvalNumeric(rhsRaw, { [varName]: varVal.value });
      if (!lhs.ok || !rhs.ok) return { ok: false, reason: 'Could not evaluate equation sides' };
      return valuesMatch(lhs.value, rhs.value)
        ? { ok: true, computed: varVal.value }
        : { ok: false, reason: `LHS (${lhs.value}) != RHS (${rhs.value}) for ${varName}=${varVal.value}` };
    }

    // No variable assignment: verify LHS === RHS === value
    const lhs = safeEvalNumeric(lhsRaw);
    const rhs = safeEvalNumeric(rhsRaw);
    const expected = parseExpectedValue(valStr);
    if (!lhs.ok || !rhs.ok || !expected.ok) {
      return { ok: false, reason: 'Could not evaluate equation equality' };
    }
    return valuesMatch(lhs.value, rhs.value) && valuesMatch(lhs.value, expected.value)
      ? { ok: true, computed: lhs.value }
      : { ok: false, reason: `Equation mismatch: ${lhs.value} vs ${rhs.value} vs ${expected.value}` };
  }

  // Symbolic-only algebraic expression (contains variables without assignment) -> skip numeric check
  const norm = normalizeMathExpr(exprStr);
  const hasVar = /[a-zA-Z]/.test(norm.replace(/\b(sqrt|abs|round|floor|ceil|pi)\b/g, ''));
  if (hasVar) {
    return { ok: true, skipped: true, symbolic: true };
  }

  const computed = safeEvalNumeric(norm);
  const expected = parseExpectedValue(valStr);
  if (!computed.ok || !expected.ok) {
    return { ok: false, reason: `Unverifiable expr/value: ${exprStr} -> ${valStr}` };
  }
  return valuesMatch(computed.value, expected.value)
    ? { ok: true, computed: computed.value }
    : { ok: false, reason: `Expected ${computed.value}, got ${expected.value} for "${exprStr}"` };
}

/**
 * Verifies every step's expr/value AND finalAnswer against the original equation if present.
 */
export function verifyLessonPayload(lesson, originalQuestion = '') {
  if (!lesson || typeof lesson !== 'object') {
    return { ok: false, errors: ['Lesson response is not an object'] };
  }
  const errors = [];
  const allowedTypes = new Set(['lesson', 'clarify', 'unknown', 'offtopic']);
  if (!allowedTypes.has(lesson.type)) {
    errors.push(`Invalid lesson type: ${lesson.type}`);
  }
  if (!Array.isArray(lesson.steps)) {
    errors.push('steps must be an array');
    return { ok: false, errors };
  }

  let checkCount = 0;
  lesson.steps.forEach((step, idx) => {
    if (!step || typeof step.say !== 'string' || !step.say.trim()) {
      errors.push(`Step ${idx + 1} missing say`);
      return;
    }
    const res = verifyExprValue(step.expr, step.value);
    if (!res.ok) {
      errors.push(`Step ${idx + 1} math mismatch: ${res.reason}`);
    }
    if (step.check) {
      checkCount += 1;
      if (checkCount > 2) {
        errors.push('At most 2 check questions allowed per lesson');
      }
    }
  });

  // If the last step has an expr/value and lesson has a finalAnswer, verify consistency
  if (lesson.type === 'lesson' && lesson.finalAnswer) {
    const cleanedQ = originalQuestion
      .replace(/^(?:please\s+)?(?:solve|find|evaluate|check|calculate|simplify|for\s+what\s+[a-zA-Z]\s+does|if)\b[\s:,-]*(?:for\s+[a-zA-Z]\s*[:,-]?\s*)?/i, '')
      .trim();
    const eqFromQ = cleanedQ.match(/([-a-zA-Z0-9\s+*/×÷^().]+=\s*[-a-zA-Z0-9\s+*/×÷^().]+)/);
    if (eqFromQ && /[a-zA-Z]/.test(eqFromQ[1])) {
      const checkQ = verifyExprValue(eqFromQ[1].trim(), lesson.finalAnswer);
      if (!checkQ.ok) {
        errors.push(`finalAnswer fails original equation: ${checkQ.reason}`);
      }
    } else if (lesson.steps.length > 0) {
      const lastExprStep = [...lesson.steps].reverse().find((s) => s.expr && s.value !== undefined && String(s.value).trim() !== '');
      if (lastExprStep) {
        const lastComputed = verifyExprValue(lastExprStep.expr, lesson.finalAnswer);
        if (!lastComputed.ok && !String(lastExprStep.expr).includes('=')) {
          // Only fail if both parse numerically and disagree
          const c = safeEvalNumeric(lastExprStep.expr);
          const f = parseExpectedValue(lesson.finalAnswer);
          if (c.ok && f.ok && !valuesMatch(c.value, f.value)) {
            errors.push(`finalAnswer (${f.value}) != last verified step (${c.value})`);
          }
        }
      }
    }
  }

  return { ok: errors.length === 0, errors };
}

/**
 * Convert a verified math step into natural spoken English for TTS (symbols read as words).
 */
export function toSpeechText(text = '') {
  return String(text)
    .replace(/×/g, ' times ')
    .replace(/÷/g, ' divided by ')
    .replace(/−|–/g, ' minus ')
    .replace(/\s*\*\s*/g, ' times ')
    .replace(/\s*\+\s*/g, ' plus ')
    .replace(/\s*=\s*/g, ' equals ')
    .replace(/²/g, ' squared ')
    .replace(/³/g, ' cubed ')
    .replace(/(\d+)\s*\/\s*(\d+)/g, '$1 over $2')
    .replace(/₹\s*(\d+(?:\.\d+)?)/g, '$1 rupees')
    .replace(/(\d+(?:\.\d+)?)\s*%/g, '$1 percent')
    .replace(/°/g, ' degrees')
    .replace(/(\d)\s*-\s*(\d)/g, '$1 minus $2')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildStepSpeechText(step) {
  const parts = [step.say];
  if (step.why) parts.push(step.why);
  if (step.expr && step.value !== undefined && String(step.value).trim() !== '') {
    const cleanExpr = String(step.expr).trim();
    const cleanVal = String(step.value).trim();
    if (!cleanExpr.includes('=')) {
      parts.push(`${cleanExpr} = ${cleanVal}`);
    } else {
      parts.push(`${cleanExpr}, so ${cleanVal}`);
    }
  }
  return toSpeechText(parts.join('. '));
}

/**
 * Detects plain 2-number arithmetic (e.g. "24×3", "what is 156 + 48?", "84 ÷ 4")
 * and builds the complete verified step-by-step pedagogical lesson IN CODE
 * without calling Gemini.
 */
export function tryBuildPlainArithmeticLesson(rawQuestion, classId = 3, mode = 'lesson') {
  const q = String(rawQuestion || '').trim();
  // Match pure arithmetic: optional short prompt prefix + a op b + optional "?"
  const m = q.match(
    /^(?:what\s+is|solve|calculate|find|compute|help\s+me\s+(?:solve|calculate|with)|evaluate)?\s*(\d+(?:\.\d+)?)\s*([+\-×*÷/])\s*(\d+(?:\.\d+)?)\s*[=?]?\s*$/i
  );
  if (!m) return null;

  const a = Number(m[1]);
  const rawOp = m[2];
  const b = Number(m[3]);
  const op = rawOp === '×' ? '*' : rawOp === '÷' ? '/' : rawOp;

  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;

  if (op === '/' && b === 0) {
    return {
      type: 'lesson',
      source: 'deterministic',
      steps: [
        {
          say: `We cannot divide ${a} by 0.`,
          why: 'Division splits items into equal groups, and 0 groups means no place to share them.',
          expr: '',
          value: '',
        },
        {
          say: 'Try dividing by 1, 2, or another non-zero number!',
          why: 'Any number divided by 1 stays itself.',
          expr: `${a} / 1`,
          value: String(a),
        },
      ],
      finalAnswer: 'Undefined (cannot divide by 0)',
    };
  }

  // Multiplication with place-value decomposition (e.g. 24×3 -> 20×3 + 4×3 = 72)
  if (op === '*' && Number.isInteger(a) && Number.isInteger(b) && a >= 10 && a <= 999 && b >= 2 && b <= 99) {
    const product = limitedEvaluate(`${a} * ${b}`);
    const tens = Math.floor(a / 10) * 10;
    const ones = a % 10;

    if (mode === 'simpler') {
      const part1 = tens * b;
      const part2 = ones * b;
      return {
        type: 'lesson',
        source: 'deterministic',
        steps: [
          {
            say: `Think of ${a} as ${tens} plus ${ones}.`,
            why: 'Easy numbers make multiplying much faster!',
            expr: `${tens} + ${ones}`,
            value: String(a),
          },
          {
            say: `First multiply ${tens} × ${b} = ${part1}. Then ${ones} × ${b} = ${part2}.`,
            why: 'Add both small answers together.',
            expr: `${part1} + ${part2}`,
            value: String(product),
          },
        ],
        finalAnswer: String(product),
      };
    }

    if (ones === 0 || a < 10) {
      return {
        type: 'lesson',
        source: 'deterministic',
        steps: [
          {
            say: `Let's multiply ${a} × ${b}.`,
            why: `Picture ${b} equal groups with ${a} marbles in each group.`,
            expr: `${a} * ${b}`,
            value: String(product),
          },
        ],
        finalAnswer: String(product),
      };
    }

    const p1 = tens * b;
    const p2 = ones * b;
    const steps = [
      {
        say: `Let's break ${a} into tens and ones: ${tens} + ${ones}.`,
        why: 'Breaking a bigger number into friendly parts makes mental maths easy!',
        expr: `${tens} + ${ones}`,
        value: String(a),
      },
      {
        say: `Multiply the tens part by ${b}: ${tens} × ${b}.`,
        why: `Imagine ${b} trays with ${tens} laddoos on each tray.`,
        expr: `${tens} * ${b}`,
        value: String(p1),
      },
      {
        say: `Multiply the ones part by ${b}: ${ones} × ${b}.`,
        why: `Now add the remaining ${ones} laddoos on each of the ${b} trays.`,
        expr: `${ones} * ${b}`,
        value: String(p2),
        check: {
          question: `What is ${ones} × ${b}?`,
          answer: String(p2),
        },
      },
      {
        say: `Add both parts together: ${p1} + ${p2}.`,
        why: 'Combining the tens and ones gives the full total.',
        expr: `${p1} + ${p2}`,
        value: String(product),
        check: {
          question: `What is ${p1} + ${p2}?`,
          answer: String(product),
        },
      },
    ];
    return {
      type: 'lesson',
      source: 'deterministic',
      steps,
      finalAnswer: String(product),
    };
  }

  // General +, -, *, / verified step-by-step lesson
  const res = safeEvalNumeric(`${a} ${op} ${b}`);
  if (!res.ok) return null;
  const answer = Number.isInteger(res.value) ? String(res.value) : String(Number(res.value.toFixed(4)));
  const sym = op === '*' ? '×' : op === '/' ? '÷' : op === '-' ? '−' : '+';
  const word = op === '*' ? 'multiply' : op === '/' ? 'divide' : op === '-' ? 'subtract' : 'add';

  const steps = [];
  if (op === '+' && Number.isInteger(a) && Number.isInteger(b) && a >= 10 && b >= 10) {
    const bt = Math.floor(b / 10) * 10;
    const bo = b % 10;
    const mid = a + bt;
    steps.push(
      {
        say: `Let's split ${b} into ${bt} + ${bo}.`,
        why: 'Adding tens first keeps the calculation neat and easy.',
        expr: `${bt} + ${bo}`,
        value: String(b),
      },
      {
        say: `First add the tens: ${a} + ${bt}.`,
        why: 'Counting by tens jumps cleanly on a number line.',
        expr: `${a} + ${bt}`,
        value: String(mid),
      },
      {
        say: `Now add the ones: ${mid} + ${bo}.`,
        why: 'That gives our complete sum!',
        expr: `${mid} + ${bo}`,
        value: answer,
        check: { question: `What is ${mid} + ${bo}?`, answer },
      }
    );
  } else if (op === '-' && Number.isInteger(a) && Number.isInteger(b) && b >= 10) {
    const bt = Math.floor(b / 10) * 10;
    const bo = b % 10;
    const mid = a - bt;
    steps.push(
      {
        say: `Break ${b} into ${bt} + ${bo} so we subtract in two gentle hops.`,
        why: 'Hopping back by tens first avoids silly borrowing mistakes.',
        expr: `${bt} + ${bo}`,
        value: String(b),
      },
      {
        say: `First subtract the tens: ${a} − ${bt}.`,
        why: `Start at ${a} and jump back ${bt}.`,
        expr: `${a} - ${bt}`,
        value: String(mid),
      },
      {
        say: `Now subtract the remaining ${bo}: ${mid} − ${bo}.`,
        why: 'Let’s check how much is left.',
        expr: `${mid} - ${bo}`,
        value: answer,
        check: { question: `What is ${mid} − ${bo}?`, answer },
      }
    );
  } else {
    steps.push(
      {
        say: `Let's ${word} ${a} and ${b}: write ${a} ${sym} ${b}.`,
        why:
          op === '/'
            ? `Picture sharing ${a} chocolates equally among ${b} friends.`
            : op === '*'
              ? `Think of ${a} equal groups of ${b}.`
              : op === '-'
                ? `Start at ${a} and take away ${b}.`
                : `Start at ${a} and count forward ${b}.`,
        expr: `${a} ${op} ${b}`,
        value: answer,
      },
      {
        say: `Double-check your result carefully.`,
        why: `For Class ${classId}, checking with the opposite operation builds confidence!`,
        expr: `${a} ${op} ${b}`,
        value: answer,
        check: { question: `What do you get for ${a} ${sym} ${b}?`, answer },
      }
    );
  }

  return {
    type: 'lesson',
    source: 'deterministic',
    steps: mode === 'simpler' ? steps.slice(0, 2) : steps,
    finalAnswer: answer,
  };
}

export { math };
