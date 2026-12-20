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

/**
 * Diagram requests, English and Russian, in three tiers so that code talk
 * ("graph traversal", "схема БД в миграции", "create a CI pipeline") stays quiet.
 * JS \b does not work for Cyrillic, so Russian words use explicit edges.
 */
const RU_START = '(?:^|[^а-яё])';
const RU_END = '(?![а-яё])';

/** Words that mean a diagram on their own. */
const UNAMBIGUOUS = [
  /\bmermaid\b|мермейд|мермэйд/i,
  /\bdiagrams?\b|диаграмм/i,
  /\bflow\s?charts?\b|блок-?схем/i,
  /\b(erds?|uml)\b/i,
  /\bmind\s?maps?\b|майнд-?карт|интеллект-?карт|ментальн[а-яё]*\s+карт/i,
  /\bgantt\b/i,
  new RegExp(`${RU_START}ганта?${RU_END}`, 'i'),
  /\b(swim\s?lanes?|sankey|treemap|venn|fishbone|ishikawa|wardley)\b/i,
];

/** Verbs of drawing: these combine with visual nouns and with subjects. */
const DRAW_VERB = String.raw`(?:\b(?:draw|sketch|visuali[sz]e|depict|illustrate)\b|${RU_START}(?:нарис|изобраз|визуализ|отрис|наброса))`;
/** Verbs of making: these combine with visual nouns only. */
const MAKE_VERB = String.raw`(?:\b(?:create|make|build|generate|render|add)\b|${RU_START}(?:постро|сдела|созда|сгенер|добав))`;

/** Nouns that are visual but also common in code talk. */
const VISUAL_NOUN = String.raw`(?:\b(?:charts?|plots?|schemes?|visuali[sz]ations?)\b|схем|график|гистограмм)`;
/** Things one draws, which on their own are usually code or ops talk. */
const SUBJECT_NOUN = String.raw`(?:\b(?:graphs?|architecture|workflows?|pipelines?|process(?:es)?|flows?|topology|lifecycle|state\s+machines?|kanban)\b|архитектур|процесс|поток|пайплайн|воркфлоу|топологи|жизненн[а-яё]*\s+цикл|связ)`;

/** A verb and a noun within one sentence, in either order. */
function near(verb, noun) {
  const gap = '[^.?!\\n]{0,50}?';
  return new RegExp(`${verb}${gap}${noun}|${noun}${gap}${verb}`, 'i');
}

const DIAGRAM_PATTERNS = [
  ...UNAMBIGUOUS,
  near(DRAW_VERB, `(?:${VISUAL_NOUN}|${SUBJECT_NOUN})`),
  near(MAKE_VERB, VISUAL_NOUN),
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
