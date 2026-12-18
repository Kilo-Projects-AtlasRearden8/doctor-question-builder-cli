import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const CATEGORIES = ['symptoms', 'medicines', 'side-effects', 'follow-ups'];
const PRIORITIES = ['high', 'medium', 'low'];
const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };
const MAX_TEXT_LENGTH = 200;

export { CATEGORIES, PRIORITIES };

export function dataPath(envPath) {
  return envPath || join(homedir(), '.doctor-question-builder', 'questions.json');
}

export function emptyData() {
  return { version: 1, items: [], updatedAt: null };
}

export function loadData(path) {
  if (!existsSync(path)) return emptyData();
  try {
    const raw = readFileSync(path, 'utf8');
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.items)) return emptyData();
    return data;
  } catch {
    return emptyData();
  }
}

export function saveData(path, data) {
  data.updatedAt = new Date().toISOString();
  const dir = join(path, '..');
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(path, JSON.stringify(data, null, 2), 'utf8');
  return data;
}

function nextId(data) {
  let max = 0;
  for (const item of data.items) if (Number(item.id) > max) max = Number(item.id);
  return max + 1;
}

export function addItem(data, { category, text, priority }) {
  if (!CATEGORIES.includes(category)) {
    throw new Error(`Invalid category: ${category}`);
  }
  const cleaned = String(text).trim();
  if (!cleaned) throw new Error('Question text must not be empty');
  if (cleaned.length > MAX_TEXT_LENGTH) {
    throw new Error(`Question text exceeds ${MAX_TEXT_LENGTH} characters`);
  }
  const prio = PRIORITIES.includes(priority) ? priority : 'medium';
  const item = {
    id: nextId(data),
    category,
    text: cleaned,
    priority: prio,
    createdAt: new Date().toISOString()
  };
  data.items.push(item);
  return item;
}

export function removeItem(data, id) {
  const index = data.items.findIndex((item) => Number(item.id) === Number(id));
  if (index === -1) return false;
  data.items.splice(index, 1);
  return true;
}

export function sortedItems(data) {
  return [...data.items].sort((a, b) => {
    const pa = PRIORITY_ORDER[a.priority] ?? 1;
    const pb = PRIORITY_ORDER[b.priority] ?? 1;
    if (pa !== pb) return pa - pb;
    const ca = CATEGORIES.indexOf(a.category);
    const cb = CATEGORIES.indexOf(b.category);
    if (ca !== cb) return ca - cb;
    return a.text.localeCompare(b.text);
  });
}

export function renderList(data) {
  const lines = [];
  lines.push('========================================');
  lines.push('  QUESTIONS FOR MY DOCTOR APPOINTMENT');
  lines.push('========================================');
  lines.push('');
  lines.push('Education only - this tool does not provide medical advice.');
  lines.push('Talk to your care team about diagnoses, medicines, and treatment.');
  lines.push('');

  const byPriority = { high: [], medium: [], low: [] };
  for (const item of sortedItems(data)) {
    byPriority[item.priority].push(item);
  }

  const sections = [
    { priority: 'high', title: 'HIGH PRIORITY - ask these first' },
    { priority: 'medium', title: 'MEDIUM PRIORITY' },
    { priority: 'low', title: 'LOW PRIORITY' }
  ];

  let any = false;
  for (const section of sections) {
    const items = byPriority[section.priority];
    if (items.length === 0) continue;
    any = true;
    lines.push(section.title);
    lines.push('-'.repeat(section.title.length));
    let n = 0;
    for (const item of items) {
      n += 1;
      const label = item.category
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      lines.push(`${n}. [${label}] ${item.text}`);
    }
    lines.push('');
  }

  if (!any) {
    lines.push('No questions saved yet. Run: node cli.js add');
    lines.push('');
  }

  lines.push('Bring this list to your appointment and ask your top items first.');
  lines.push('');
  return lines.join('\n');
}
