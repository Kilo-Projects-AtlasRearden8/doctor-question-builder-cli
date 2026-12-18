import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  dataPath,
  emptyData,
  loadData,
  saveData,
  addItem,
  removeItem,
  sortedItems,
  renderList,
  CATEGORIES,
  PRIORITIES
} from '../lib/questions.js';

async function tempPath() {
  const dir = await mkdtemp(join(tmpdir(), 'dqb-test-'));
  return join(dir, 'questions.json');
}

test('dataPath defaults to home directory file', () => {
  const p = dataPath();
  assert.ok(p.includes('.doctor-question-builder'));
  assert.ok(p.endsWith('questions.json'));
});

test('dataPath respects env override', () => {
  const p = dataPath('/custom/path.json');
  assert.strictEqual(p, '/custom/path.json');
});

test('emptyData has no items', () => {
  const data = emptyData();
  assert.deepEqual(data, { version: 1, items: [], updatedAt: null });
});

test('loadData returns empty data for missing file', async () => {
  const path = await tempPath();
  const data = loadData(path);
  assert.deepEqual(data.items, []);
  await rm(path, { force: true, recursive: true });
});

test('saveData and loadData round-trip', async () => {
  const path = await tempPath();
  const data = emptyData();
  addItem(data, { category: 'symptoms', text: 'Headache for three days.', priority: 'high' });
  saveData(path, data);
  const loaded = loadData(path);
  assert.strictEqual(loaded.items.length, 1);
  assert.strictEqual(loaded.items[0].text, 'Headache for three days.');
  assert.strictEqual(loaded.items[0].priority, 'high');
  assert.ok(loaded.updatedAt);
  await rm(path, { force: true, recursive: true });
});

test('loadData tolerates corrupt file', async () => {
  const path = await tempPath();
  await writeFile(path, '{ not valid json', 'utf8');
  const data = loadData(path);
  assert.deepEqual(data.items, []);
  await rm(path, { force: true, recursive: true });
});

test('addItem validates category', async () => {
  const path = await tempPath();
  const data = emptyData();
  assert.throws(
    () => addItem(data, { category: 'allergies', text: 'x', priority: 'medium' }),
    /Invalid category/
  );
  await rm(path, { force: true, recursive: true });
});

test('addItem rejects empty text', async () => {
  const data = emptyData();
  assert.throws(() => addItem(data, { category: 'medicines', text: '   ', priority: 'low' }), /must not be empty/);
});

test('addItem rejects overlong text', async () => {
  const data = emptyData();
  assert.throws(() => addItem(data, { category: 'follow-ups', text: 'a'.repeat(201), priority: 'low' }), /exceeds/);
});

test('addItem defaults priority to medium', () => {
  const data = emptyData();
  const item = addItem(data, { category: 'side-effects', text: 'Feel tired.', priority: '' });
  assert.strictEqual(item.priority, 'medium');
});

test('removeItem returns false for missing id', () => {
  const data = emptyData();
  assert.strictEqual(removeItem(data, 999), false);
});

test('removeItem removes and returns true', () => {
  const data = emptyData();
  addItem(data, { category: 'symptoms', text: 'One.', priority: 'low' });
  addItem(data, { category: 'medicines', text: 'Two.', priority: 'low' });
  assert.strictEqual(removeItem(data, 1), true);
  assert.strictEqual(data.items.length, 1);
  assert.strictEqual(data.items[0].text, 'Two.');
});

test('sortedItems orders high before medium before low', () => {
  const data = emptyData();
  addItem(data, { category: 'symptoms', text: 'Low item.', priority: 'low' });
  addItem(data, { category: 'symptoms', text: 'High item.', priority: 'high' });
  addItem(data, { category: 'symptoms', text: 'Medium item.', priority: 'medium' });
  const ordered = sortedItems(data).map((i) => i.text);
  assert.deepEqual(ordered, ['High item.', 'Medium item.', 'Low item.']);
});

test('sortedItems keeps input data unchanged', () => {
  const data = emptyData();
  addItem(data, { category: 'symptoms', text: 'A.', priority: 'low' });
  const before = data.items.map((i) => i.text);
  sortedItems(data);
  assert.deepEqual(data.items.map((i) => i.text), before);
});

test('renderList includes disclaimer and section headers', () => {
  const data = emptyData();
  const output = renderList(data);
  assert.ok(output.includes('Education only'));
  assert.ok(output.includes('not provide medical advice'));
  assert.ok(output.includes('No questions saved yet'));
});

test('renderList shows items grouped by priority', () => {
  const data = emptyData();
  addItem(data, { category: 'medicines', text: 'Side effect question.', priority: 'high' });
  addItem(data, { category: 'follow-ups', text: 'Book blood work.', priority: 'low' });
  const output = renderList(data);
  const highIndex = output.indexOf('HIGH PRIORITY');
  const lowIndex = output.indexOf('LOW PRIORITY');
  assert.ok(highIndex >= 0);
  assert.ok(lowIndex >= 0);
  assert.ok(highIndex < lowIndex);
  assert.ok(output.includes('[Medicines] Side effect question.'));
  assert.ok(output.includes('[Follow-ups] Book blood work.'));
});

test('CATEGORIES lists four expected categories', () => {
  assert.deepEqual(CATEGORIES, ['symptoms', 'medicines', 'side-effects', 'follow-ups']);
});

test('PRIORITIES lists three expected priorities', () => {
  assert.deepEqual(PRIORITIES, ['high', 'medium', 'low']);
});
