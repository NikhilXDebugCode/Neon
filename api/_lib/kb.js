import fs from 'node:fs';
import path from 'node:path';

let cachedChapters = null;

function resolveContentDir() {
  const candidates = [
    path.resolve(process.cwd(), 'content'),
    path.resolve(new URL('../../content', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')),
  ];
  return candidates.find((p) => fs.existsSync(p)) || candidates[0];
}

export function loadVerifiedKB({ includeFixtures = false } = {}) {
  if (cachedChapters && !includeFixtures) return cachedChapters;
  const dir = resolveContentDir();
  const chapters = [];

  if (!fs.existsSync(dir)) return chapters;

  for (const folder of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!folder.isDirectory()) continue;
    const subDir = path.join(dir, folder.name);
    for (const file of fs.readdirSync(subDir, { withFileTypes: true })) {
      if (!file.isFile() || !file.name.endsWith('.json')) continue;
      // Always exclude test fixtures from production runtime
      if (!includeFixtures && file.name.startsWith('_test-')) continue;
      try {
        const parsed = JSON.parse(fs.readFileSync(path.join(subDir, file.name), 'utf8'));
        if (!includeFixtures && (parsed.isTestFixture === true || parsed.status !== 'verified')) {
          continue;
        }
        if (parsed?.chapter?.id && Array.isArray(parsed.chapter.concepts)) {
          chapters.push(parsed);
        }
      } catch {
        // skip unreadable/malformed files
      }
    }
  }

  if (!includeFixtures) cachedChapters = chapters;
  return chapters;
}

export function clearKBCache() {
  cachedChapters = null;
}

/**
 * Selects the best matching verified chapter for a given class + question.
 * Returns at most 2 concepts to keep Gemini grounded and concise.
 */
export function selectKBConcepts(question, classId, { maxConcepts = 2, includeFixtures = false } = {}) {
  const q = String(question || '').toLowerCase();
  const chapters = loadVerifiedKB({ includeFixtures }).filter((c) => c.class === Number(classId));

  let best = null;
  let bestScore = 0;

  for (const entry of chapters) {
    let score = 0;
    const titleWords = String(entry.chapter.title || '').toLowerCase().split(/\W+/).filter((w) => w.length >= 4);
    for (const w of titleWords) {
      if (q.includes(w)) score += 2;
    }
    for (const kw of entry.chapter.keywords || []) {
      const k = String(kw).toLowerCase();
      if (k && q.includes(k)) score += 3;
    }
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }

  if (!best || bestScore === 0) {
    return { matched: false, chapterTitle: null, chapterId: null, concepts: [] };
  }

  return {
    matched: true,
    chapterId: best.chapter.id,
    chapterTitle: best.chapter.title,
    board: best.board,
    syllabusYear: best.syllabusYear,
    concepts: best.chapter.concepts.slice(0, maxConcepts),
  };
}
