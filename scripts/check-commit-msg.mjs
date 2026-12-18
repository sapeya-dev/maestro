#!/usr/bin/env node
/**
 * Validates commit subjects against Maestro's convention: `type,scope: message`.
 *
 * Usage:
 *   node scripts/check-commit-msg.mjs <commit-msg-file>
 *   node scripts/check-commit-msg.mjs --msg "feat,button: add loading state (#12)"
 *   node scripts/check-commit-msg.mjs --range origin/master..HEAD
 *   node scripts/check-commit-msg.mjs                     (checks HEAD)
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const ALLOWED_TYPES = ['feat', 'fix', 'chore', 'docs', 'refactor', 'test', 'perf', 'style', 'ci', 'build', 'revert'];

const MAX_HEADER_LENGTH = 140;
const HEADER_PATTERN = new RegExp(`^(${ALLOWED_TYPES.join('|')}),([a-z0-9-]+): (.+)$`);

/**
 * Validates a single commit subject line.
 * @param {string} subject
 * @returns {string | null} Error message if invalid, or null if valid.
 */
export function validateCommitSubject(subject) {
  const header = subject.trim();
  if (!header) {
    return 'Commit message subject cannot be empty.';
  }
  if (/^(Merge |Revert |fixup! |squash! )/.test(header)) {
    return null;
  }
  if (header.length > MAX_HEADER_LENGTH) {
    return `Commit header exceeds ${MAX_HEADER_LENGTH} characters (${header.length}): "${header}"`;
  }
  if (!HEADER_PATTERN.test(header)) {
    return [
      `Invalid commit header: "${header}"`,
      'Expected format: type,scope: short imperative summary',
      `Allowed types: ${ALLOWED_TYPES.join(', ')}`,
      'Scope: lowercase alphanumeric and hyphens (e.g. feat,form: add error summary (#40))',
    ].join('\n');
  }
  return null;
}

function readSubjectsFromArgs(argv) {
  if (argv[0] === '--msg') {
    return [argv[1] ?? ''];
  }
  if (argv[0] === '--range') {
    const range = argv[1] || 'HEAD~1..HEAD';
    const out = execFileSync('git', ['log', '--format=%s', range], { encoding: 'utf8' });
    return out.split('\n').filter(Boolean);
  }
  if (argv[0] && !argv[0].startsWith('-')) {
    const raw = readFileSync(argv[0], 'utf8');
    const firstLine = raw
      .split('\n')
      .map((line) => line.trim())
      .find((line) => line.length > 0 && !line.startsWith('#'));
    return [firstLine ?? ''];
  }
  const headSubject = execFileSync('git', ['log', '-1', '--format=%s'], { encoding: 'utf8' }).trim();
  return [headSubject];
}

const subjects = readSubjectsFromArgs(process.argv.slice(2));
const errors = subjects.map((subject) => validateCommitSubject(subject)).filter((err) => err !== null);

if (errors.length > 0) {
  console.error(errors.join('\n\n'));
  process.exit(1);
}

console.log(`Commit message check passed (${subjects.length} commit${subjects.length === 1 ? '' : 's'}).`);
