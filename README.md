# Doctor Question Builder

A tiny, friendly command-line tool that helps you build a prioritized list of questions to bring to your doctor's appointment. It covers **symptoms, medicines, side effects, and follow-ups** — the four things patients most often forget to ask about.

> **Education only.** This tool never provides medical advice, diagnoses, or treatment recommendations. It's a notebook for your questions, nothing more. Always talk to your care team about your health.

Built and published by **Asdale Dynamics, LLC** (Dylan Asdale, registered nurse turned AI author, Indiana). Learn more at [dylanasdale.github.io](https://dylanasdale.github.io).

---

## Quick Start

```bash
# 1. Install (no dependencies — runs on plain Node.js)
npm install

# 2. Build your question list interactively
node cli.js add

# 3. Print your prioritized list to bring to the appointment
node cli.js list
```

---

## Usage

### Interactive mode (recommended)

```bash
node cli.js add
```

The tool will walk you through each category. Type your question, pick a priority (high/medium/low), and press Enter on an empty category when you're done.

### Add a single question from the command line

```bash
node cli.js add --category medicines --text "Is dizziness a side effect of this new medicine?" --priority high
node cli.js add --category symptoms --text "Numb feet for two weeks"
```

### See your list

```bash
node cli.js list
```

Output is grouped by priority (high → medium → low) with clear section headers, ready to print or screenshot.

### Other commands

```bash
node cli.js clear              # Remove all saved questions
node cli.js remove --id 1      # Remove one question by its ID
node cli.js --help             # Show help
```

---

## Your Data Stays With You

- All questions are saved locally to `~/.doctor-question-builder/questions.json`
- Nothing leaves your machine — no network calls, no accounts, no tracking
- Override the location with `DOCTOR_QUESTIONS_FILE=/path/to/file.json` (handy for testing)

---

## Categories & Priorities

| Category | What to put here |
|----------|------------------|
| **symptoms** | New or changing symptoms, pain, fatigue, etc. |
| **medicines** | Dosing questions, interactions, generic vs brand, etc. |
| **side-effects** | Anything you're experiencing that might be from a medicine |
| **follow-ups** | Lab orders, referrals, next-appointment timing, etc. |

**Priorities:** `high` (ask first), `medium`, `low` (if time allows). Default is `medium`.

---

## Example Output

```
========================================
  QUESTIONS FOR MY DOCTOR APPOINTMENT
========================================

Education only - this tool does not provide medical advice.
Talk to your care team about diagnoses, medicines, and treatment.

HIGH PRIORITY - ask these first
-------------------------------
1. [Symptoms] Numb feet for two weeks.
2. [Medicines] Is dizziness a side effect of this new medicine?

MEDIUM PRIORITY
---------------
1. [Follow-ups] Book blood work for next month.

LOW PRIORITY
------------
1. [Side Effects] Feel tired after the morning dose.

Bring this list to your appointment and ask your top items first.
```

---

## Tests

```bash
npm test
```

Runs 25 tests with `node --test` — completely offline, no network required. Tests cover data persistence, validation, sorting, rendering, and CLI commands.

---

## Education Only, Never Medical Advice

This tool helps you **organize questions** for your care team. It does **not** diagnose, recommend treatments, or replace a doctor, nurse, pharmacist, or other qualified clinician. Always talk to your care team about diagnoses, medicines, and treatment.

---

## License

MIT License. Copyright (c) 2026 Asdale Dynamics, LLC. Credit: Asdale Dynamics, LLC.

See [LICENSE](LICENSE) for the full text.