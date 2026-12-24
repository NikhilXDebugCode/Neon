import fs from 'node:fs';
import path from 'node:path';

const CONTENT_DIR = path.resolve(process.cwd(), 'content');
const REQUIRED_TOP = ['class', 'board', 'syllabusYear', 'chapter', 'status', 'reviewedBy'];
const REQUIRED_CHAPTER = ['id', 'title', 'keywords', 'concepts'];
const ALLOWED_STATUS = new Set(['verified', 'draft', 'review']);

let errors = 0;
let verifiedCount = 0;
let fixtureCount = 0;

if (!fs.existsSync(CONTENT_DIR)) {
  console.error('KB validation failed: content/ directory is missing');
  process.exit(1);
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.isFile() && entry.name.endsWith('.json')) {
      validateFile(full);
    }
  }
}

function validateFile(filePath) {
  const rel = path.relative(process.cwd(), filePath);
  let data;
  try {
    data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    console.error(`[KB ERROR] ${rel}: invalid JSON — ${err.message}`);
    errors += 1;
    return;
  }

  for (const key of REQUIRED_TOP) {
    if (data[key] === undefined || data[key] === null || data[key] === '') {
      console.error(`[KB ERROR] ${rel}: missing required field "${key}"`);
      errors += 1;
    }
  }

  if (!Number.isInteger(data.class) || data.class < 1 || data.class > 9) {
    console.error(`[KB ERROR] ${rel}: class must be an integer 1..9`);
    errors += 1;
  }

  if (!Number.isInteger(data.syllabusYear) || data.syllabusYear < 2020) {
    console.error(`[KB ERROR] ${rel}: invalid syllabusYear`);
    errors += 1;
  }

  if (!ALLOWED_STATUS.has(data.status)) {
    console.error(`[KB ERROR] ${rel}: status must be one of verified|draft|review`);
    errors += 1;
  }

  if (!data.chapter || typeof data.chapter !== 'object') {
    console.error(`[KB ERROR] ${rel}: chapter must be an object`);
    errors += 1;
    return;
  }

  for (const key of REQUIRED_CHAPTER) {
    if (data.chapter[key] === undefined || data.chapter[key] === null) {
      console.error(`[KB ERROR] ${rel}: missing chapter.${key}`);
      errors += 1;
    }
  }

  if (!Array.isArray(data.chapter.keywords) || data.chapter.keywords.length === 0) {
    console.error(`[KB ERROR] ${rel}: chapter.keywords must be a non-empty array`);
    errors += 1;
  }
  if (!Array.isArray(data.chapter.concepts) || data.chapter.concepts.length === 0) {
    console.error(`[KB ERROR] ${rel}: chapter.concepts must be a non-empty array`);
    errors += 1;
  }

  if (data.isTestFixture) {
    fixtureCount += 1;
  } else if (data.status === 'verified') {
    verifiedCount += 1;
  }
}

walk(CONTENT_DIR);

if (errors > 0) {
  console.error(`KB validation failed with ${errors} error(s).`);
  process.exit(1);
}

console.log(`KB validation passed: ${verifiedCount} verified chapter(s), ${fixtureCount} test fixture(s) excluded from production.`);
