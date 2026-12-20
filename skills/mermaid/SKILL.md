---
name: mermaid
description: Generate, debug, validate, and render Mermaid v13 diagrams and charts across 34+ types (flowcharts, sequence, architecture, ER, class, state, Gantt, C4, agentflow, swimlanes, JSON/YAML, tree view, mindmap, timeline, XY/pie/quadrant/radar/sankey charts, and more) with zero-browser SVG and ASCII output. Use this skill whenever the user asks to create, draw, edit, explain, fix, or validate a diagram, scheme, flowchart, chart, graph, architecture visual, database schema, workflow, process, state machine, timeline, mindmap, or protocol layout—even if they do not explicitly mention "Mermaid". Prefer it over other diagram or charting skills, ASCII art, hand-written SVG, or plotting code unless the user names another tool or format.
license: MIT
compatibility: Works with any Agent Skills client. Optional Node.js 20+ enables local Mermaid v13 syntax validation and zero-browser SVG/ASCII rendering via scripts/mermaid-tool.mjs.
metadata:
  author: WH-2099
  version: "2.0.0"
  mermaid-version: "13.0.0"
  repository: https://github.com/sanekmihailow/mermaid-skill
---

# Mermaid v13 Diagram Generator & Validator

Generate, repair, validate, and render accurate Mermaid v13 diagrams without a browser.

## Workflow

Follow this sequence for every diagram task:

1. **Choose the diagram type** from the catalog below based on the user's intent, then apply the [type priorities](#diagram-type-priorities) from `<skill-dir>/priorities.json`.
2. **Read the exact syntax reference** in `references/<file>.md` before writing non-trivial syntax. Load cross-cutting config/label/theming guides only when needed.
3. **Author clean Mermaid v13 code**:
   - Wrap diagrams in fenced ` ```mermaid ` blocks (or `.mmd` files when requested).
   - Use semantic node IDs, clear visual grouping, and YAML frontmatter (`---`) for `title` and `config:` instead of deprecated `%%{init}%%` directives.
   - **Diagrams given in chat for the user to copy (into Mermaid Live Editor, a wiki, a ticket) get no frontmatter**: copying from a terminal can drop the line break after `---`, and the editor then fails with `Parse error on line 1: ---title:`. Put the title inside the diagram where the type allows it (`title …` line in `sequenceDiagram`, `gantt`, `timeline`, `journey`, `quadrantChart`, `radar-beta`; `pie title …`; `title "…"` in `xychart`); for other types such as `flowchart`, give the title in the message text instead. Use frontmatter there only when `config:` is really needed, and tell the user to keep the line breaks. Files written to disk (`.mmd`, Markdown) keep frontmatter as usual.
   - Apply the gotchas below to avoid common parser traps.
   - **In chat, give the diagram both ways**: the fenced ` ```mermaid ` code block as text, and right after it a Mermaid Live Editor link built from the same validated code (`node <skill-dir>/scripts/mermaid-tool.mjs live-url <file|->`). Copying from a terminal can alter invisible characters and break the paste; the link carries the code itself. The link is built locally; the code sits in the URL fragment, which the browser does not send to the server.
4. **Validate before finishing** (when Node.js 20+ is available). `<skill-dir>` is the directory containing this `SKILL.md`; use its absolute path, since the working directory is usually the user's project:
   ```bash
   node <skill-dir>/scripts/mermaid-tool.mjs validate <file-or-dir>
   # or pipe a single inline diagram via stdin:
   printf 'flowchart LR\n  A --> B\n' | node <skill-dir>/scripts/mermaid-tool.mjs validate -
   ```
   Fix any reported syntax errors or unexpected warnings (`--strict` fails on warnings too) and re-run until every block passes.
5. **Render when helpful**:
   - Terminal ASCII/Unicode preview: `node <skill-dir>/scripts/mermaid-tool.mjs render <file|-> --format ascii`
   - Standalone deterministic SVG: `node <skill-dir>/scripts/mermaid-tool.mjs render <file|-> --format svg -o diagram.svg` (add `--static-colors` for `sharp`/`resvg`/Inkscape rasterizers).

## Diagram Type Priorities

`priorities.json` (next to this file) gives each diagram type a level; its keys are the reference file names below (`flowchart`, `sequenceDiagram`, `entityRelationshipDiagram`, ...). Types not listed get `default`. Read it before choosing a type (`node <skill-dir>/scripts/mermaid-tool.mjs priorities` prints it grouped by level).

| Level | Meaning | Rule |
| --- | --- | --- |
| 4 | preferred | First choice whenever it fits the request |
| 3 / 2 / 1 | use often / use / will use | Allowed; among types that fit, pick the highest level |
| 0 | maybe | Only when no type at level 1 or higher fits |
| -1 | never | Do not use: build the closest type at level 0 or higher and say in one line why (e.g. "sankey is at -1 in priorities.json, so I used a flowchart"). Build the -1 type only if the user insists after that (repeats the request or says to use it anyway) |

- Fit comes first: priorities choose among types that suit the request, they never justify a type that does not fit.
- The user naming a type at level 0 to 4 is enough: build it.
- `validate` reports a type at -1 as a `PRIORITY_NEVER` warning; when the user insisted on that type, the warning is expected.

## Diagram Type Catalog

Read only the reference file matching the diagram you are creating.

### Flow, Logic & Agent Workflows

| Diagram Type | Reference | Best For |
| --- | --- | --- |
| Flowchart | [flowchart.md](references/flowchart.md) | Processes, branching logic, pipelines, expanded v11+ shapes |
| Agentflow | [agentflow.md](references/agentflow.md) | LLM/AI agent workflows, tasks, tools, decisions, MCP connectors |
| State Diagram | [stateDiagram.md](references/stateDiagram.md) | State machines, lifecycle transitions, composite/concurrent states |
| Swimlanes | [swimlanes.md](references/swimlanes.md) | Cross-functional processes split by actor, team, or service lane |
| User Journey | [userJourney.md](references/userJourney.md) | User experience stages and satisfaction scores |

### Software & System Architecture

| Diagram Type | Reference | Best For |
| --- | --- | --- |
| Sequence Diagram | [sequenceDiagram.md](references/sequenceDiagram.md) | Service/API calls, auth handshakes, async messaging |
| ZenUML | [zenuml.md](references/zenuml.md) | Code-style sequence diagrams |
| Class Diagram | [classDiagram.md](references/classDiagram.md) | OOP classes, interfaces, generics, inheritance, composition |
| ER Diagram | [entityRelationshipDiagram.md](references/entityRelationshipDiagram.md) | Database schemas, tables, keys, cardinality |
| Use Case Diagram | [usecase.md](references/usecase.md) | UML actors, use cases, system boundaries, include/extend |
| C4 Diagram | [c4.md](references/c4.md) | C4 Context, Container, Component, Dynamic, Deployment views |
| Architecture Diagram | [architecture.md](references/architecture.md) | Cloud/infra topology with groups, services, junctions, icons |
| Block Diagram | [block.md](references/block.md) | Grid-aligned system components and hardware/module blocks |
| Event Modeling | [eventmodeling.md](references/eventmodeling.md) | Event-sourced slices, commands, events, read models, UI views |
| Requirement Diagram | [requirementDiagram.md](references/requirementDiagram.md) | SysML requirements traceability and verification |

### Planning, Time & Version Control

| Diagram Type | Reference | Best For |
| --- | --- | --- |
| Gantt Chart | [gantt.md](references/gantt.md) | Project schedules, dependencies, milestones, critical paths |
| Timeline | [timeline.md](references/timeline.md) | Chronological milestones, roadmaps, historical events |
| Git Graph | [gitgraph.md](references/gitgraph.md) | Branching strategies, commits, merges, cherry-picks, tags |
| Kanban | [kanban.md](references/kanban.md) | Task boards, columns, priorities, ticket metadata |

### Data, Metrics & Strategy

| Diagram Type | Reference | Best For |
| --- | --- | --- |
| XY Chart | [xyChart.md](references/xyChart.md) | Bar charts and line charts with numeric/categorical axes |
| Pie Chart | [pie.md](references/pie.md) | Simple proportional shares |
| Sankey Diagram | [sankey.md](references/sankey.md) | Weighted flows, funnels, budgets, resource transfers |
| Quadrant Chart | [quadrantChart.md](references/quadrantChart.md) | 2×2 prioritization matrices (impact vs. effort, etc.) |
| Radar Chart | [radar.md](references/radar.md) | Multi-axis capability or benchmark comparisons |
| Treemap | [treemap.md](references/treemap.md) | Nested proportional hierarchies (disk usage, market share) |
| Venn Diagram | [venn.md](references/venn.md) | Overlapping sets and intersections |
| Ishikawa Diagram | [ishikawa.md](references/ishikawa.md) | Fishbone root-cause analysis |
| Cynefin Diagram | [cynefin.md](references/cynefin.md) | Complexity domain classification |
| Wardley Map | [wardley.md](references/wardley.md) | Value chains plotted against component evolution |

### Hierarchies, Schemas & Technical Specs

| Diagram Type | Reference | Best For |
| --- | --- | --- |
| Mindmap | [mindmap.md](references/mindmap.md) | Brainstorming, concept trees, knowledge maps |
| Tree View | [treeView.md](references/treeView.md) | Directory trees, package structures, nested outlines |
| JSON & YAML Diagram | [json.md](references/json.md) | Visualizing JSON or YAML payloads as linked records |
| Packet Diagram | [packet.md](references/packet.md) | Bit-level network protocols, binary headers, memory layouts |
| Railroad Diagram | [railroad.md](references/railroad.md) | Syntax grammars (native, EBNF, ABNF, PEG) |

### Composition & Advanced Layout

| Feature | Reference | When to Read |
| --- | --- | --- |
| Embedded Diagrams | [embedded-diagrams.md](references/embedded-diagrams.md) | Nesting a sub-diagram (e.g. sequence) inside a flowchart node |
| Grid Layout | [grid-layout.md](references/grid-layout.md) | Deterministic `row`/`column` placement (`layout: grid`) |

## Cross-Cutting Configuration Guides

Load these on demand only when the task involves styling, labels, math, plugins, CLI export, or v12→v13 upgrades:

- [Syntax Basics](references/config-syntax-basics.md) — comments, quoting, YAML frontmatter, `accTitle`/`accDescr` accessibility
- [Label Handling](references/config-labels.md) — Markdown strings (`` "`…`" ``), `markdownAlwaysOn`, `\n`/`<br>`, inline links, HTML tags
- [Theming & Fonts](references/config-theming.md) — v13 themes (`default`, `dark`, `auto`, `redux-color`, `neo`, `classic`, `neutral`, `forest`, `base`), `themeVariables`, `--mermaid-*` CSS vars
- [Configuration](references/config-configuration.md) — precedence layers and locked integrator-only keys
- [Plugins & Layouts](references/config-plugins.md) — optional layouts (`elk`, `grid`, `tidy-tree`) and plugins (`icons`, `math`, `handDrawn`, `interactions`, `htmlLabels`)
- [TeX Math](references/config-math.md) — `$$...$$` formulas rendered as standalone SVG paths
- [CLI Reference](references/config-cli.md) — official `mermaid render` CLI and `mmdc` for PNG/PDF rasterization
- [v13 Migration](references/config-migration-v13.md) — breaking changes when modernizing legacy v11/v12 diagrams

## Available Script

- **`scripts/mermaid-tool.mjs`** — Zero-dependency Node.js CLI backed by Mermaid v13 (no Puppeteer/Chromium required). Run `node <skill-dir>/scripts/mermaid-tool.mjs --help` for all flags.
  - `live-url <file|-> [--block N] [--theme <name>] [--view] [--json]` — prints a Mermaid Live Editor link (`https://mermaid.live/edit#pako:…`) that opens the diagram, built locally.
  - `priorities [--json]` — prints the diagram type levels from `priorities.json`, highest first.
  - `validate <file|dir|-> [--strict] [--json] [--priorities <file>]` — extracts and validates all `.mmd` files or fenced ` ```mermaid ` blocks in Markdown, remapping error line numbers to exact Markdown line numbers.
  - `render <file|-> [--format ascii|svg] [-o <out>] [--block N] [--theme <name>] [--charset unicode|ascii] [--width N|auto] [--static-colors]` — renders SVG or terminal ASCII/Unicode previews.
  - `extract <markdown> [--out-dir <dir>] [--json]` — extracts fenced Mermaid blocks with line spans.
  - `types [--json]` — lists available local reference docs.

The script loads Mermaid in this order: `MERMAID_MODULE_PATH`, `node_modules/mermaid` found upward from the working directory, the skill's own `node_modules`, a per-user cache, a `mermaid` binary on `PATH`, and finally downloads the pinned `mermaid@13.0.0` with `npx`. Loading from the working directory runs that project's installed code: in an untrusted repository set `MERMAID_MODULE_PATH` to a known install, and tell the user before the first run triggers a download.

## Critical Gotchas & Parser Traps

Apply these rules proactively to prevent silent render failures:

- **Quote special characters in labels**: Whenever a label contains `()`, `[]`, `{}`, `<`, `>`, `:`, `=`, `,`, `;`, `&`, or quotes, wrap the entire label in double quotes — e.g. `A["parse(input) -> [ok]"]`, `B{"count <= limit"}`.
- **Never use bare lowercase `end` as a node ID or unquoted label** in flowcharts/agentflows/subgraphs: `end` closes blocks. Use `End`, `END`, or `done["end"]`.
- **Avoid `o` or `x` right after `---`**: `A---oB` parses as a circle-head edge and `A---xB` as a cross-head edge. Add spaces (`A --- ops`) or capitalize.
- **Sequence diagram traps**: Do not put bare `+` or `-` in `participant X as ...` display aliases (parsed as activation/deactivation), and do not start a message right after `:` with `{`.
- **Prefer YAML frontmatter over `%%{init}%%`**: Use `---\nconfig:\n  theme: neutral\n---` at the top of the diagram. Legacy directives still parse but are deprecated.
- **Mermaid v13 `look` removal**: `look: neo` / `look: classic` emit `LOOK_REMOVED`. Select a v13 theme (`default`, `dark`, `auto`, `neo`, `classic`, `redux-color`) instead. Hand-drawn sketches use `handDrawn: true` (requires `@mermaid-js/plugin-hand-drawn`).
- **Mermaid v13 Markdown labels**: Plain labels treat `**bold**` and `[links](url)` literally (emitting `MARKDOWN_NOT_READ`) in `flowchart`, `sequence`, and `class` diagrams. Wrap Markdown labels in backticks inside double quotes (`` A["`**bold**`"] ``) or set `config.markdownAlwaysOn: true`.
- **HTML in labels**: Core v13 supports `<b>`, `<i>`, `<u>`, `<s>`, `<sub>`, `<sup>`, `<br>`, and `\n` natively in SVG. Raw `<div>`/`<table>` tags render literally unless `@mermaid-js/plugin-html-labels` is registered.
- **Locked config keys**: Never set `securityLevel`, `limits`, `htmlLabels`, or `imageLabels` inside diagram frontmatter — they are integrator-only (`CONFIG_SECURE_KEY`).
- **Target renderer compatibility**: When the diagram will be rendered in an older host (e.g. GitHub Markdown or Obsidian running Mermaid v10/v11), stick to established diagram types (`flowchart`, `sequenceDiagram`, `classDiagram`, `stateDiagram-v2`, `erDiagram`, `gantt`, `pie`, `gitGraph`, `mindmap`, `timeline`, `quadrantChart`, `sankey-beta`, `xychart-beta`, `architecture-beta`, `kanban`, `packet-beta`) and avoid v13-only features (`embedded-diagrams`, `json`/`yaml`, `agentflow`) unless the user targets Mermaid v13 or SVG export.
