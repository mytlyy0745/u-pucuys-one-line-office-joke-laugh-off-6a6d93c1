// Entry program for make.fun competition u-pucuys-one-line-office-joke-laugh-off-6a6d93c1.
// Reads entry.txt, enforces the competition's output gate, writes the text
// byte-identical to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt),
// reads the output back and exits non-zero unless the bytes match.
// Node 22+, standard library only, deterministic: no network, no randomness.
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

function fail(message) {
  console.error('gate failed: ' + message);
  process.exit(1);
}

// Improvement B: re-validate the full output gate immediately before writing,
// so no invalid bytes are ever written even if the earlier checks change.
// Fails fast with a specific message naming the violated rule.
function validateGateForWrite(bytes, text) {
  if (!Buffer.from(text, 'utf8').equals(bytes)) fail('entry is not valid UTF-8');
  if (text.trim().length === 0) fail('entry must not be only white space');
  const chars = [...text].length;
  if (chars < 1 || chars > 200) fail('entry must be 1 to 200 characters, got ' + chars);
  if (/[\r\n]/.test(text)) fail('entry must be a single line');
}

const root = dirname(fileURLToPath(import.meta.url));
const inputPath = join(root, 'entry.txt');
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const outPath = join(outDir, 'entry.txt');

const bytes = readFileSync(inputPath);
const text = bytes.toString('utf8');
if (text.trim().length === 0) fail('entry must not be only white space');
// Gate: 1 to 200 characters, a single line, not only white space.
const chars = [...text].length;
if (chars < 1 || chars > 200) fail('entry must be 1 to 200 characters, got ' + chars);
if (/[\r\n]/.test(text)) fail('entry must be a single line');

// Improvement A: verify the output file's parent directory exists (and is a
// directory) before writing, creating it if missing; fail fast otherwise.
const parentDir = dirname(outPath);
if (!existsSync(parentDir)) mkdirSync(parentDir, { recursive: true });
if (!statSync(parentDir).isDirectory()) fail('output parent is not a directory: ' + parentDir);

// Improvement B: final gate validation immediately before the write.
validateGateForWrite(bytes, text);

writeFileSync(outPath, bytes);
const written = readFileSync(outPath);
if (!written.equals(bytes)) {
  console.error('output mismatch: expected ' + bytes.length + ' bytes, got ' + written.length + ' bytes at ' + outPath);
  process.exit(1);
}
console.log('ok: wrote ' + written.length + ' bytes to ' + outPath);
