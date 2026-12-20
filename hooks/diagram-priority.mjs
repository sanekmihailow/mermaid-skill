#!/usr/bin/env node
/**
 * Claude Code UserPromptSubmit hook: when a prompt asks for a diagram or a
 * chart, add a short note to the context telling Claude to use the
 * mermaid:mermaid skill ahead of ASCII art, hand-written SVG, plotting code
 * or other drawing tools.
 *
 * The hook never blocks a prompt: on any error it prints nothing and exits 0.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PRIORITIES_FILE = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'skills',
  'mermaid',
  'priorities.json',
);

/** Requests for diagrams and charts, English and Russian. */
const DIAGRAM_PATTERNS = [
  /\bmermaid\b|мермейд|мермэйд/i,
  /\bdiagrams?\b/i,
  /\bflow\s?charts?\b/i,
  /\bcharts?\b/i,
  /\bgraphs?\b/i,
  /\bplots?\b/i,
  /\berds?\b/i,
  /\buml\b/i,
  /\bstate\s+machines?\b/i,
  /\bmind\s?maps?\b/i,
  /\bgantt\b/i,
  /\bswim\s?lanes?\b/i,
  /\b(sankey|treemap|venn|fishbone|ishikawa|kanban|wardley)\b/i,
  /\b(draw|sketch|visuali[sz]e)\b[^.?!\n]{0,60}\b(architecture|workflow|pipeline|process|flow|schema|topology|lifecycle|data|metrics)\b/i,
  /диаграмм/i,
  /блок-?схем/i,
  /схем[аеуыо]/i,
  /график/i,
  /гистограмм/i,
  /майнд-?карт|ментальн\w*\s+карт|интеллект-?карт/i,
  /гант/i,
  /(нарисуй|изобрази|визуализируй|отобрази)[^.?!\n]{0,60}(архитектур|процесс|поток|пайплайн|воркфлоу|workflow|топологи|жизненн\w*\s+цикл|связ|данн|метрик)/i,
];

export const DIAGRAM_CONTEXT = [
  'Diagram priority (mermaid plugin): this request asks for a diagram or a chart.',
  'Use the mermaid:mermaid skill for it, ahead of other skills, ASCII art,',
  'hand-written SVG, plotting code or other drawing tools,',
  'unless the user names another tool or format.',
].join(' ');

/**
 * One line naming the preferred (levels 4 and 3) and forbidden (-1) diagram
 * types from priorities.json, or '' when none are set or the file is unreadable.
 */
export function prioritySummary(file = PRIORITIES_FILE) {
  let types;
  try {
    types = JSON.parse(fs.readFileSync(file, 'utf8')).types ?? {};
  } catch {
    return '';
  }
  const at = (level) => Object.keys(types).filter((key) => types[key] === level);
  const parts = [];
  if (at(4).length) parts.push(`preferred (4): ${at(4).join(', ')}`);
  if (at(3).length) parts.push(`used often (3): ${at(3).join(', ')}`);
  if (at(-1).length) {
    parts.push(`never (-1): ${at(-1).join(', ')}; use the closest allowed type and say why, unless the user insists`);
  }
  if (!parts.length) return '';
  return `Mermaid type priorities from priorities.json: ${parts.join('; ')}. Follow the priority rules in SKILL.md.`;
}

/** Returns the context to add for this prompt, or null when it is not a diagram request. */
export function diagramContextFor(prompt, prioritiesFile = PRIORITIES_FILE) {
  if (typeof prompt !== 'string' || !prompt.trim()) return null;
  if (!DIAGRAM_PATTERNS.some((re) => re.test(prompt))) return null;
  const summary = prioritySummary(prioritiesFile);
  return summary ? `${DIAGRAM_CONTEXT} ${summary}` : DIAGRAM_CONTEXT;
}

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8');
}

async function main() {
  try {
    const input = JSON.parse(await readStdin());
    const context = diagramContextFor(input?.prompt);
    if (!context) return;
    process.stdout.write(
      JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'UserPromptSubmit',
          additionalContext: context,
        },
      }),
    );
  } catch {
    // Never block or disturb the prompt.
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main();
}
