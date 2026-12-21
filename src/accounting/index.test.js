'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { test } = require('node:test');

const applicationPath = path.join(__dirname, 'index.js');

function runApplication(input) {
  const result = spawnSync(process.execPath, [applicationPath], {
    encoding: 'utf8',
    input,
    timeout: 5_000,
  });

  assert.equal(result.error, undefined, result.error?.message);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  return result.stdout;
}

function countMenuDisplays(output) {
  return output.split('Account Management System').length - 1;
}

test('ACC-001 initializes the balance to 001000.00', () => {
  const output = runApplication('1\n4\n');

  assert.match(output, /Current balance: 001000\.00/);
});

test('ACC-002 displays balance and returns to the menu without changing it', () => {
  const output = runApplication('1\n4\n');

  assert.match(output, /Current balance: 001000\.00/);
  assert.ok(countMenuDisplays(output) >= 2);
});

test('ACC-003 credits the account and retains the updated balance', () => {
  const output = runApplication('2\n250.00\n1\n4\n');

  assert.match(output, /Amount credited\. New balance: 001250\.00/);
  assert.match(output, /Current balance: 001250\.00/);
});

test('ACC-004 debits an amount less than the balance', () => {
  const output = runApplication('3\n250.00\n1\n4\n');

  assert.match(output, /Amount debited\. New balance: 000750\.00/);
  assert.match(output, /Current balance: 000750\.00/);
});

test('ACC-005 allows a debit equal to the available balance', () => {
  const output = runApplication('3\n1000.00\n1\n4\n');

  assert.match(output, /Amount debited\. New balance: 000000\.00/);
  assert.match(output, /Current balance: 000000\.00/);
});

test('ACC-006 rejects a debit greater than the balance without changing it', () => {
  const output = runApplication('3\n1000.01\n1\n4\n');

  assert.match(output, /Insufficient funds for this debit\./);
  assert.match(output, /Current balance: 001000\.00/);
  assert.doesNotMatch(output, /Amount debited\./);
});

test('ACC-007 processes multiple operations against the latest balance', () => {
  const output = runApplication('2\n100.00\n3\n50.00\n1\n4\n');

  assert.match(output, /Amount credited\. New balance: 001100\.00/);
  assert.match(output, /Amount debited\. New balance: 001050\.00/);
  assert.match(output, /Current balance: 001050\.00/);
});

test('ACC-008 accepts a zero-value credit', () => {
  const output = runApplication('2\n0.00\n1\n4\n');

  assert.match(output, /Amount credited\. New balance: 001000\.00/);
  assert.match(output, /Current balance: 001000\.00/);
});

test('ACC-009 accepts a zero-value debit', () => {
  const output = runApplication('3\n0.00\n1\n4\n');

  assert.match(output, /Amount debited\. New balance: 001000\.00/);
  assert.match(output, /Current balance: 001000\.00/);
});

test('ACC-010 reports an invalid menu choice and displays the menu again', () => {
  const output = runApplication('5\n1\n4\n');

  assert.match(output, /Invalid choice, please select 1-4\./);
  assert.match(output, /Current balance: 001000\.00/);
  assert.ok(countMenuDisplays(output) >= 3);
});

test('ACC-011 exits and displays the goodbye message', () => {
  const output = runApplication('4\n');

  assert.match(output, /Exiting the program\. Goodbye!/);
});

test('ACC-012 resets the balance when a new process starts', () => {
  const firstProcess = runApplication('2\n250.00\n4\n');
  const secondProcess = runApplication('1\n4\n');

  assert.match(firstProcess, /Amount credited\. New balance: 001250\.00/);
  assert.match(secondProcess, /Current balance: 001000\.00/);
});
