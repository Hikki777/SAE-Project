#!/usr/bin/env node

/** Replace pictographs in command-line source with readable ASCII labels. */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TARGET_DIRS = ['scripts', 'backend', 'electron'];
const EXCLUDED_DIRS = new Set(['node_modules', 'prisma-client', '__tests__', 'coverage', 'temp', 'certs']);
const EXCLUDED = new Set([path.resolve(__filename)]);
const CODE_EXTENSIONS = new Set(['.js', '.cjs', '.mjs', '.ps1', '.vbs']);
const GRAPHEME_WITH_PICTOGRAPH = /[\p{Extended_Pictographic}\u2600-\u27BF]/u;

const CHAR_REPLACEMENTS = {
  '\u2500': '-',
  '\u2550': '=',
  '\u2551': '|',
  '\u2554': '+',
  '\u2557': '+',
  '\u255A': '+',
  '\u255D': '+',
  '\u2192': '->',
  '\u2022': '-',
  '\u25C7': '*',
};

function replacementFor(grapheme) {
  if (grapheme.includes('\u2705') || grapheme.includes('\u2713')) return '[OK]';
  if (grapheme.includes('\u274c') || grapheme.includes('\u2717')) return '[ERROR]';
  if (grapheme.includes('\u26a0')) return '[WARN]';
  return '[INFO]';
}

function collectFiles(directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (EXCLUDED_DIRS.has(entry.name)) return [];
      return collectFiles(fullPath);
    }
    if (entry.isFile() && CODE_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      return [fullPath];
    }
    return [];
  });
}

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
let changedFiles = 0;
let replacements = 0;

for (const relativeDirectory of TARGET_DIRS) {
  const directory = path.join(ROOT, relativeDirectory);
  for (const filePath of collectFiles(directory)) {
    if (EXCLUDED.has(path.resolve(filePath))) continue;

    const original = fs.readFileSync(filePath, 'utf8');
    let fileReplacements = 0;
    const updated = Array.from(segmenter.segment(original), ({ segment }) => {
      if (CHAR_REPLACEMENTS[segment]) {
        fileReplacements += 1;
        return CHAR_REPLACEMENTS[segment];
      }
      if (!GRAPHEME_WITH_PICTOGRAPH.test(segment)) return segment;
      fileReplacements += 1;
      return replacementFor(segment);
    }).join('');

    if (fileReplacements > 0) {
      fs.writeFileSync(filePath, updated, 'utf8');
      changedFiles += 1;
      replacements += fileReplacements;
      console.log(`[OK] ${path.relative(ROOT, filePath)}: ${fileReplacements} reemplazos`);
    }
  }
}

console.log(`[DONE] ${replacements} pictogramas reemplazados en ${changedFiles} archivos.`);
