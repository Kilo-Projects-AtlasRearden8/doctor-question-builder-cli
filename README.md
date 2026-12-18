# Doctor Question Builder

A tiny command-line tool that helps patients build a prioritized list of questions to bring to a doctor's appointment. Covers symptoms, medicines, side effects, and follow-ups. Education only - this tool never provides medical advice.

Built and published by Asdale Dynamics, LLC (Dylan Asdale, registered nurse turned AI author, Indiana). Learn more at dylanasdale.github.io.

## Usage

Install (no dependencies - runs on plain Node.js):

```bash
npm install
```

Build your question list interactively:

```bash
node cli.js add
```

Add a single question without prompts:

```bash
node cli.js add --category medicines --text "Is dizziness a side effect of this new medicine?" --priority high
```

Print your prioritized question list to bring to the appointment:

```bash
node cli.js list
```

Clear all saved questions:

```bash
node cli.js clear
```

Remove one saved question by id:

```bash
node cli.js remove --id 1
```

All data stays on your own machine in `~/.doctor-question-builder/questions.json`. Set `DOCTOR_QUESTIONS_FILE` to store it elsewhere (useful for testing).

## Categories

- symptoms
- medicines
- side-effects
- follow-ups

## Priorities

- high
- medium
- low

## Tests

```bash
npm test
```

Runs with `node --test`, no network required.

## Education only, never medical advice

This tool helps you organize questions for your care team. It does not diagnose, recommend treatments, or replace a doctor, nurse, pharmacist, or other qualified clinician. Always talk to your care team about diagnoses, medicines, and treatment.

## License

MIT License. Copyright (c) 2026 Asdale Dynamics, LLC. Credit: Asdale Dynamics, LLC.
