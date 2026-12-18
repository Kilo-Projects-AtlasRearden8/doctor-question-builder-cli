# STATUS

## What was built

Doctor Question Builder - a small, local-first command-line tool that helps patients build a prioritized list of questions to bring to a doctor's appointment. It covers four categories (symptoms, medicines, side effects, follow-ups), lets each item be ranked high/medium/low, and prints a clean, prioritized list organized by priority.

Scope: education only. The tool never provides medical advice, diagnoses, or treatment recommendations. Every run shows an education-only disclaimer telling the user to talk to their care team.

License: MIT. Copyright (c) 2026 Asdale Dynamics, LLC. Credited in README.md and LICENSE.

Files:
- cli.js - executable CLI entry point (shebang, `node cli.js`)
- lib/questions.js - core logic: load/save, add, remove, sort, render
- test/questions.test.js - unit tests for core logic (18 tests)
- test/cli.test.js - CLI tests via subprocess (7 tests)
- package.json - `npm test` runs `node --test`
- README.md - usage with copy-paste commands, credits Asdale Dynamics, LLC
- LICENSE - MIT with exact copyright line
- idea.md - step-0 product summary with VERDICT: BUILD
- .gitignore - node_modules

## How to run

```bash
npm install
node cli.js add                      # interactive: walk through categories
node cli.js list                     # print prioritized question list
node cli.js clear                    # remove all saved questions
node cli.js remove --id 1            # remove one saved question
node cli.js add --category medicines --text "Is dizziness a side effect?" --priority high  # non-interactive add
```

Data file: `~/.doctor-question-builder/questions.json` (all data stays on the local machine). Override with `DOCTOR_QUESTIONS_FILE`.

## Verification results

`npm test` (node --test), fully offline: 25 tests, 25 pass, 0 fail.

Tests cover: data path resolution, load/save round-trip, corrupt-file tolerance, category/priority/text validation, sorting by priority then category, rendering (disclaimer, sections, priority grouping, empty state), CLI add/list/remove/clear, unknown commands, missing args, and interactive add from piped stdin.

Manual smoke test confirmed: add four questions across categories and priorities, `list` prints them ordered high → medium → low with friendly category labels (Symptoms, Medicines, Side Effects, Follow Ups) and the education disclaimer, `remove --id` deletes an item, `list` then shows the empty state. Interactive mode works with piped stdin for CI/testing.

## Known gaps

- Interactive mode reads from a TTY when available; piped/batch stdin is supported (used by tests) but answers are not echoed.
- Single-user local JSON file; no sync, no cloud, no encryption at rest beyond filesystem permissions.
- Priority values are validated against high/medium/low; anything else defaults to medium.
- No GUI, no web component, no medical-content review integration.
- Not medical advice; users must confirm answers with their care team.