# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# DevStash 

A developer knowledge hub for snippets, commands, prompts , notes, files, images, links and custom types.

## Context Files
Read the following to get the full context of the project:


-@context/project-overview.md
-@context/coding-standards.md
-@context/ai-interaction.md
-@context/current-feature.md
## Commands

- `npm run dev` — dev server (http://localhost:3000)
- `npm run build` / `npm start` — production build / serve
- `npm run lint` — ESLint (flat config in `eslint.config.mjs`)
- `npm test` — Vitest, single run (`npm run test:watch` for watch mode)

Tests cover server actions and utilities only, not components. Test files sit next to the source as `*.test.ts` (see `context/coding-standards.md`).

## Next.js version caveat

`AGENTS.md` warns that this Next.js (16.x) has breaking changes from what you may know. Read the relevant guide in `node_modules/next/dist/docs/` (start at `index.md`) before writing Next.js code. `next dev` rewrites the `AGENTS.md` block, so don't bother removing it.

