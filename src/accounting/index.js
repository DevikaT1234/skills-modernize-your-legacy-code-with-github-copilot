'use strict';

const readline = require('node:readline');

const INITIAL_BALANCE_CENTS = 100_000;
const MAX_AMOUNT_CENTS = 99_999_999;

function formatBalance(cents) {
  const whole = Math.floor(cents / 100).toString().padStart(6, '0');
  const fraction = (cents % 100).toString().padStart(2, '0');
  return `${whole}.${fraction}`;
}

function parseAmount(value) {
  const match = /^(\d{1,6})(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!match) {
    return null;
  }

  const whole = Number(match[1]);
  const fraction = Number((match[2] ?? '').padEnd(2, '0'));
  const cents = whole * 100 + fraction;
  return cents <= MAX_AMOUNT_CENTS ? cents : null;
}

async function main() {
  const terminal = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: process.stdin.isTTY,
  });
  const lines = terminal[Symbol.asyncIterator]();
  let balanceCents = INITIAL_BALANCE_CENTS;
  let shouldExit = false;

  async function prompt(message) {
    process.stdout.write(message);
    const result = await lines.next();
    return result.done ? null : result.value;
  }

  try {
    while (!shouldExit) {
      console.log('--------------------------------');
      console.log('Account Management System');
      console.log('1. View Balance');
      console.log('2. Credit Account');
      console.log('3. Debit Account');
      console.log('4. Exit');
      console.log('--------------------------------');

      const choice = await prompt('Enter your choice (1-4): ');
      if (choice === null) {
        break;
      }

      switch (choice.trim()) {
        case '1':
          console.log(`Current balance: ${formatBalance(balanceCents)}`);
          break;
        case '2':
        case '3': {
          const isCredit = choice.trim() === '2';
          const amountInput = await prompt(
            `Enter ${isCredit ? 'credit' : 'debit'} amount: `,
          );
          if (amountInput === null) {
            shouldExit = true;
            break;
          }

          const amountCents = parseAmount(amountInput);
          if (amountCents === null) {
            console.log(
              'Invalid amount. Enter a non-negative amount with up to 6 digits and 2 decimal places.',
            );
            break;
          }

          if (isCredit) {
            if (balanceCents + amountCents > MAX_AMOUNT_CENTS) {
              console.log('Credit would exceed the maximum supported balance.');
              break;
            }

            balanceCents += amountCents;
            console.log(`Amount credited. New balance: ${formatBalance(balanceCents)}`);
          } else if (balanceCents >= amountCents) {
            balanceCents -= amountCents;
            console.log(`Amount debited. New balance: ${formatBalance(balanceCents)}`);
          } else {
            console.log('Insufficient funds for this debit.');
          }
          break;
        }
        case '4':
          shouldExit = true;
          break;
        default:
          console.log('Invalid choice, please select 1-4.');
      }
    }

    console.log('Exiting the program. Goodbye!');
  } finally {
    terminal.close();
  }
}

main();
