import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CLI = join(process.cwd(), 'cli.js');

async function tempPath() {
  const dir = await mkdtemp(join(tmpdir(), 'dqb-cli-test-'));
  return join(dir, 'questions.json');
}

function runCli(args, envPath) {
  return execFileSync('node', [CLI, ...args], {
    env: { ...process.env, DOCTOR_QUESTIONS_FILE: envPath },
    encoding: 'utf8'
  });
}

async function withTempFile(fn) {
  const path = await tempPath();
  try {
    return await fn(path);
  } finally {
    await rm(path, { force: true, recursive: true });
  }
}

test('list on empty data shows disclaimer and no-items message', async () => {
  await withTempFile(async (path) => {
    const out = runCli(['list'], path);
    assert.ok(out.includes('Education only - this tool does not provide medical advice.'));
    assert.ok(out.includes('No questions saved yet.'));
    assert.ok(out.includes('Run: node cli.js add'));
  });
});

test('add one question non-interactively then list shows it', async () => {
  await withTempFile(async (path) => {
    runCli(['add', '--category', 'medicines', '--text', 'Is dizziness a side effect of this new medicine?', '--priority', 'high'], path);
    const out = runCli(['list'], path);
    assert.ok(out.includes('HIGH PRIORITY'));
    assert.ok(out.includes('[Medicines] Is dizziness a side effect of this new medicine?'));
  });
});

test('list orders high priority before low priority', async () => {
  await withTempFile(async (path) => {
    runCli(['add', '--category', 'follow-ups', '--text', 'Book blood work.', '--priority', 'low'], path);
    runCli(['add', '--category', 'symptoms', '--text', 'Numb feet for two weeks.', '--priority', 'high'], path);
    const out = runCli(['list'], path);
    const high = out.indexOf('[Symptoms] Numb feet for two weeks.');
    const low = out.indexOf('[Follow Ups] Book blood work.');
    assert.ok(high >= 0);
    assert.ok(low >= 0);
    assert.ok(high < low);
  });
});

test('remove deletes a saved question by id', async () => {
  await withTempFile(async (path) => {
    runCli(['add', '--category', 'side-effects', '--text', 'Feel tired.', '--priority', 'low'], path);
    runCli(['remove', '--id', '1'], path);
    const out = runCli(['list'], path);
    assert.ok(out.includes('No questions saved yet.'));
    assert.ok(!out.includes('Feel tired.'));
  });
});

test('unknown command prints usage and exits non-zero', async () => {
  await withTempFile(async (path) => {
    assert.throws(() => runCli(['frobnicate'], path));
  });
});

test('interactive add builds a list from piped answers', async () => {
  await withTempFile(async (path) => {
    const input = 'symptoms\nNumb feet for two weeks.\nhigh\nmedicines\nNew blood pressure pill.\nmedium\n\n';
    const out = execFileSync('node', [CLI, 'add', '--interactive'], {
      env: { ...process.env, DOCTOR_QUESTIONS_FILE: path },
      encoding: 'utf8',
      input
    });
    assert.ok(out.includes('[Symptoms] Numb feet for two weeks.'));
    assert.ok(out.includes('[Medicines] New blood pressure pill.'));
    const listed = runCli(['list'], path);
    assert.ok(listed.includes('Numb feet for two weeks.'));
    assert.ok(listed.includes('New blood pressure pill.'));
  });
});

test('add without required args prints usage and exits non-zero', async () => {
  await withTempFile(async (path) => {
    assert.throws(() => runCli(['add'], path));
  });
});
