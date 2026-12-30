#!/usr/bin/env node

/** Verify that command-line scripts use text that renders reliably in Windows terminals. */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIRS_TO_SCAN = ['scripts', 'backend', 'electron'];
const EXCLUDED_DIRS = new Set(['node_modules', 'prisma-client', '__tests__', 'coverage', 'temp', 'certs']);
const CODE_EXTENSIONS = new Set(['.js', '.cjs', '.mjs', '.ps1', '.vbs']);
const EMOJI_REGEX = /[\p{Extended_Pictographic}\u2600-\u27BF]/gu;
const EXCLUDED = new Set([path.resolve(__filename)]);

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

let scannedFiles = 0;
const findings = [];

for (const relativeDirectory of DIRS_TO_SCAN) {
  for (const filePath of collectFiles(path.join(ROOT, relativeDirectory))) {
    if (EXCLUDED.has(path.resolve(filePath))) continue;
    scannedFiles += 1;
    const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);

    lines.forEach((line, index) => {
      const matches = Array.from(line.matchAll(EMOJI_REGEX), ([character]) =>
        Array.from(character).map((part) => `U+${part.codePointAt(0).toString(16).toUpperCase()}`).join('+')
      );
      if (matches.length > 0) {
        findings.push({
          file: path.relative(ROOT, filePath),
          line: index + 1,
          codePoints: matches.join(', '),
          preview: line.replace(EMOJI_REGEX, '[SYMBOL]').trim().slice(0, 100),
        });
      }
    });
  }
}

if (findings.length > 0) {
  console.error(`[FAIL] Se encontraron simbolos pictograficos en ${findings.length} lineas:`);
  findings.forEach((finding) => {
    console.error(`${finding.file}:${finding.line} ${finding.codePoints} ${finding.preview}`);
  });
  process.exitCode = 1;
} else {
  console.log(`[OK] Sin pictogramas en ${scannedFiles} scripts de consola.`);
}
