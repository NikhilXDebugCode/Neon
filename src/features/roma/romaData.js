/**
 * NEON Universe — Roma AI Buddy Client Data & API Adapter
 * Zero secrets in client bundle. All AI calls go through /api/chat and /api/speak.
 */

export const ROMA_POSES = {
  idle: '/roma/idle.webp',
  listening: '/roma/listening.webp',
  thinking: '/roma/thinking.webp',
  talking: '/roma/talking.webp',
  celebrating: '/roma/celebrating.webp',
  encouraging: '/roma/encouraging.webp',
};

export function getRomaPoseSrc(state = 'idle') {
  return ROMA_POSES[state] || ROMA_POSES.idle;
}

export const ROMA_STATE_LABELS = {
  idle: 'Ready to help',
  listening: 'Roma is listening...',
  thinking: 'Thinking through steps...',
  talking: 'Roma is speaking',
  celebrating: 'Awesome job!',
  encouraging: 'You got this!',
};

export const ROMA_PROMPTS_BY_CLASS = {
  1: ['Count by 2s to 20', 'What shape is a ball?', '7 + 5'],
  2: ['14 - 6', 'How many minutes in an hour?', '10 + 5 + 2'],
  3: ['24 × 3', 'What is half of 24?', 'Perimeter of a square'],
  4: ['Add fractions 1/4 + 1/2', 'Area of a 6 × 4 rectangle', 'Convert 2 m to cm'],
  5: ['How to find LCM of 4 and 6', 'Acute vs obtuse angles', '72 ÷ 8'],
  6: ['Add negative numbers -5 + 8', 'What is a ratio like 2:3?', 'Solve x + 7 = 15'],
  7: ['Solve 3x - 5 = 16', 'Sum of angles in a triangle', 'Find 25% of 160'],
  8: ['What is Pythagoras theorem?', 'Simplify 2³ × 2²', 'Area of a trapezium'],
  9: ['Factorise x² + 5x + 6', 'Mean vs median explained', 'Zeroes of a linear polynomial'],
};

export function getSuggestedPrompts(classId) {
  return ROMA_PROMPTS_BY_CLASS[classId] || ROMA_PROMPTS_BY_CLASS[3];
}

const ACCESS_CODE_KEY = 'neon_roma_access_code';

export function readAccessCode() {
  try {
    return window.sessionStorage.getItem(ACCESS_CODE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveAccessCode(code) {
  try {
    const trimmed = String(code || '').trim();
    if (trimmed) window.sessionStorage.setItem(ACCESS_CODE_KEY, trimmed);
    else window.sessionStorage.removeItem(ACCESS_CODE_KEY);
  } catch {
    // ignore storage errors
  }
}

/**
 * Calls server-side POST /api/chat (never hits Gemini directly from client).
 */
export async function askRomaApi({
  question,
  classId,
  mode = 'lesson',
  stepContext = '',
  accessCode = '',
  signal,
}) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-demo-access-code': String(accessCode || '').trim(),
    },
    body: JSON.stringify({
      question,
      classId,
      mode,
      stepContext,
    }),
    signal,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const err = new Error(data?.error || 'Could not reach Roma right now. Please try again.');
    err.status = response.status;
    throw err;
  }

  return data;
}
