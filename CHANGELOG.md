# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Diagram priority: the `SKILL.md` description tells agents to prefer this skill over other diagram or charting skills, ASCII art, hand-written SVG and plotting code, and now names charts (XY, pie, quadrant, radar, sankey) explicitly.
- Claude Code `UserPromptSubmit` hook (`hooks/diagram-priority.mjs`, wired through `hooks/claude-code.json` in `.claude-plugin/plugin.json`) that points diagram and chart requests, in English and Russian, to `mermaid:mermaid`. Broad words (chart, plot, graph, схема, график, architecture, pipeline) count only next to a drawing or making verb, so code talk such as "graph traversal" or "схема БД" stays quiet. It sits outside `hooks/hooks.json` because Cursor and Gemini CLI read that path with their own hook formats.
- Diagram type priorities: `skills/mermaid/priorities.json` gives each type a level from `-1` (never: use the closest allowed type unless the user insists) through `0` (maybe, also the default) to `4` (preferred). `SKILL.md` applies them when choosing a type, `mermaid-tool.mjs priorities` prints them, `validate` reports a `-1` type as a `PRIORITY_NEVER` warning (`--priorities <file>` reads another file), and the Claude Code hook adds levels 4, 3 and -1 to its note.
- `mermaid-tool.mjs live-url <file|->` prints a Mermaid Live Editor link (`https://mermaid.live/edit#pako:…`, or `--view`) built locally from a `.mmd` file, a Markdown block (`--block N`) or stdin; `SKILL.md` gives diagrams in chat both as a code block and as this link, since copying from a terminal can break the paste.
- `validate-repo.mjs` checks `priorities.json` (levels from -1 to 4, keys matching reference files) and that the Claude Code hooks file parses and that every script it runs exists; tests cover the hook's matching and output.

### Fixed

- `mermaid-tool.mjs` keeps the resolved Mermaid entry path in a per-user cache (`$XDG_CACHE_HOME/mermaid-skill/`, `~/.cache/mermaid-skill/`, `%LOCALAPPDATA%\mermaid-skill\`, file mode 0600) instead of a fixed name in the shared temp dir, and ignores a cache file not owned by the current user, writable by others or a symlink: another local user could plant a path there and get their code imported.
- The `npx` fallback downloads the pinned `mermaid@13.0.0` instead of any `mermaid@13`, so a new release is never pulled in silently.

### Changed

- `SKILL.md`: diagrams given in chat for copying get no YAML frontmatter (a lost line break after `---` breaks Mermaid Live Editor); the title goes inside the diagram where the type allows it, or into the message text.
- `SKILL.md` calls the script as `node <skill-dir>/scripts/mermaid-tool.mjs`: the working directory is the user's project, not the skill, and documents the Mermaid loading order with a warning about untrusted repositories.
- Repository, homepage, install commands and marketplace owners point to the fork `sanekmihailow/mermaid-skill`; WH-2099 stays the author.

## [2.0.0] - 2026-12-17

### Breaking Changes

- Moved the canonical skill directory from `.claude/skills/mermaid/` to `skills/mermaid/` to conform to the open AAIF [Agent Skills](https://agentskills.io/specification) layout, `npx skills`, and multi-CLI plugin conventions.
- Removed non-standard frontmatter keys from `SKILL.md` (`allowed-tools`, nested `argument-hint`) so the skill validates cleanly across all AAIF clients, Claude.ai, and the Skills API.
- Updated reference documentation from Mermaid v11/v12 to **Mermaid v13.0.0** (replacing deprecated `config-directives.md`, `config-layouts.md`, and `config-tidy-tree.md` with the v13 config/plugin/label/CLI/migration guides).

### Added

- **Multi-CLI Native Plugin & Marketplace Distribution** (all sharing `skills/mermaid/` as a single source of truth):
  - **Open Agent Plugins 1.0** (`plugin.json` at root, strict closed schema `agent-plugins.org/schemas/1.0.0/plugin.schema.json`) + portable icons (`assets/icon.png` 512×512 and `assets/icon.svg`).
  - **Google Antigravity (`agy`)**: `.antigravity-plugin/plugin.json` with `displayName`, `logo`, `category`, and `suggestedPrompts`.
  - **OpenAI Codex CLI & ChatGPT**: `.codex-plugin/plugin.json` (with UI `interface` metadata & `defaultPrompt`) and `.agents/plugins/marketplace.json`.
  - **Claude Code**: `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json`.
  - **GitHub Copilot CLI & VS Code**: `.github/plugin/marketplace.json` paired with root `plugin.json`.
  - **Cursor**: `.cursor-plugin/plugin.json` and `.cursor-plugin/marketplace.json`.
  - **Gemini CLI**: `gemini-extension.json`.
- **Zero-browser Mermaid v13 CLI (`skills/mermaid/scripts/mermaid-tool.mjs`)**:
  - `validate`: validates `.mmd`/`.mermaid` files, Markdown ` ```mermaid ` blocks, directories, or stdin with exact Markdown line-number remapping, `--strict` warning checks, and `--json` output.
  - `render`: renders deterministic SVG (`--format svg`, `--static-colors`, `--theme`) and terminal Unicode/ASCII previews (`--format ascii`, `--charset`, `--width`) without Puppeteer or Chromium.
  - `extract` & `types`: extract fenced Mermaid blocks from Markdown and list local reference files.
- **11 new Mermaid v13 diagram types & 2 cross-diagram extensions** indexed in `SKILL.md` (34 diagram types total):
  - `agentflow`, `json` (JSON & YAML), `usecase`, `swimlanes`, `treeView`, `venn`, `ishikawa`, `cynefin`, `wardley`, `railroad`, `eventmodeling`, plus `embedded-diagrams` and `grid-layout`.
- **Documentation normalizer (`scripts/sync-docs.mjs`)**: pulls Mermaid v13 docs from `packages/docs/`, strips VitePress frontmatter/containers/anchors, normalizes `mermaid-example` fences to `mermaid`, and rewrites relative links.
- **Multi-CLI repository validator (`scripts/validate-repo.mjs`)**, native `node:test` test suite (`tests/mermaid-tool.test.mjs`), and GitHub Actions CI workflow (`.github/workflows/ci.yml`).

### Changed

- Rewrote `skills/mermaid/SKILL.md` with an optimized trigger description, concise 34-type selection catalog, Mermaid v13 breaking-change gotchas, common parser pitfalls, and a validation-first workflow.
- Upgraded `.github/workflows/sync-mermaid-docs.yml` for Mermaid v13's `packages/docs/` layout and switched from direct `main` commits to automated Pull Requests with validation reporting.
- Rewrote `README.md` with dual installation matrices for native CLI plugins and `npx skills`.

## [1.0.0] - 2026-01-23

- Initial Claude Code skill under `.claude/skills/mermaid/` supporting 23 Mermaid diagram types with weekly GitHub Actions doc sync.
