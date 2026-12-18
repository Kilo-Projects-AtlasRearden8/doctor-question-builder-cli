#!/usr/bin/env node
import { createInterface } from 'node:readline';
import { dataPath, loadData, saveData, addItem, removeItem, renderList, CATEGORIES, PRIORITIES } from './lib/questions.js';

const PATH_ENV = 'DOCTOR_QUESTIONS_FILE';
const DEFAULT_PRIORITY = 'medium';

function printHelp() {
  console.log(`
🩺  Doctor Question Builder — education only, never medical advice

Usage:
  node cli.js add                          Interactive: build your question list
  node cli.js add --category <cat> --text <text> [--priority high|medium|low]
                                             Add one question non-interactively
  node cli.js list                           Print your prioritized question list
  node cli.js clear                          Remove all saved questions
  node cli.js remove --id <number>           Remove one saved question

Categories: ${CATEGORIES.join(', ')}
Priorities: ${PRIORITIES.join(', ')}
Data file:    ${dataPath(process.env[PATH_ENV])}

Examples:
  node cli.js add --category medicines --text "Is dizziness a side effect of this new medicine?" --priority high
  node cli.js add --category symptoms --text "Numb feet for two weeks"
  node cli.js list
`);
}

async function readStdinLines() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8').split('\n');
}

async function runAddInteractive(path) {
  const tty = process.stdin.isTTY === true;
  const iface = tty ? createInterface({ input: process.stdin, output: process.stdout }) : null;
  const lines = tty ? null : await readStdinLines();
  let lineIndex = 0;
  const ask = tty
    ? (question) => new Promise((resolve) => iface.question(question + ' ', (answer) => resolve(answer.trim())))
    : async (question) => {
        process.stdout.write(question + ' ');
        const answer = lines[lineIndex++];
        return answer === undefined ? '' : answer.trim();
      };
  try {
    console.log('\n🩺  Doctor Question Builder');
    console.log('   Education only — not medical advice.\n');
    console.log('Add questions by category. Press Enter on an empty category when done.\n');
    const data = loadData(path);
    let added = 0;
    while (true) {
      const category = await ask(
        `Category [${CATEGORIES.join(', ')}] (blank to finish):`
      );
      if (!category) break;
      const text = await ask(`  Your ${category} question:`);
      if (!text) continue;
      const priority = await ask(
        `  Priority [${PRIORITIES.join(', ')}] (default: ${DEFAULT_PRIORITY}):`
      );
      const prio = PRIORITIES.includes(priority) ? priority : DEFAULT_PRIORITY;
      addItem(data, { category, text, priority: prio });
      added += 1;
      console.log(`  ✓ Added.`);
    }
    if (added === 0) {
      console.log('\nNo questions added.');
      return;
    }
    saveData(path, data);
    console.log(`\nSaved ${added} question(s) to ${path}\n`);
    console.log(renderList(data));
  } finally {
    if (iface) iface.close();
  }
}

async function runAddOne(argv, path) {
  const args = parseArgs(argv);
  if (args.help) { printHelp(); return 0; }
  if (!args.category || !args.text) {
    console.log('Error: --category and --text are required.');
    printHelp();
    return 1;
  }
  if (!CATEGORIES.includes(args.category)) {
    console.log(`Error: unknown category "${args.category}".`);
    return 1;
  }
  const data = loadData(path);
  addItem(data, { category: args.category, text: args.text, priority: args.priority });
  saveData(path, data);
  console.log(`Added: [${args.category}] ${args.text} (${args.priority})`);
  return 0;
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--help' || token === '-h') { args.help = true; continue; }
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) { args[key] = next; i += 1; }
      else args[key] = true;
    }
  }
  return args;
}

async function main() {
  const argv = process.argv.slice(2);
  const command = argv[0];
  const rest = argv.slice(1);
  const path = dataPath(process.env[PATH_ENV]);

  if (!command || command === '--help' || command === '-h') {
    printHelp();
    return 0;
  }

  switch (command) {
    case 'add':
      if (rest.includes('--interactive')) return runAddInteractive(path);
      if (rest.some((a) => a === '--category' || a === '--text')) return runAddOne(rest, path);
      console.log('Error: --category and --text are required, or use --interactive.');
      printHelp();
      return 1;
    case 'list': {
      const data = loadData(path);
      console.log(renderList(data));
      return 0;
    }
    case 'clear': {
      saveData(path, { ...loadData(path), items: [], updatedAt: new Date().toISOString() });
      console.log('Cleared all saved questions.');
      return 0;
    }
    case 'remove': {
      const args = parseArgs(rest);
      if (!args.id) { console.log('Error: --id is required.'); return 1; }
      const data = loadData(path);
      if (removeItem(data, args.id)) {
        saveData(path, data);
        console.log(`Removed question #${args.id}.`);
      } else {
        console.log(`No question found with id ${args.id}.`);
        return 1;
      }
      return 0;
    }
    default:
      console.log(`Unknown command: ${command}`);
      printHelp();
      return 1;
  }
}

main().then((code) => process.exit(code ?? 0)).catch((err) => {
  console.error('Error:', err.message);
  process.exit(1);
});
