#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { Address } from 'znn-typescript-sdk';
import { connect, disconnect } from './config.js';
import { deriveWallets } from './wallet.js';
import { runLoadTest, printResults } from './loadtest.js';

const program = new Command();

program
  .name('zenon-loadtest')
  .description('Zenon Network load testing tool — send high volumes of transactions to stress-test a node')
  .version('1.0.0')
  .option('--node <url>', 'Zenon node WebSocket URL', 'ws://localhost:35998')
  .option('--network-id <id>', 'Zenon network ID', '2')
  .option('--chain-id <id>', 'Zenon chain ID (defaults to network-id)', '')
  .option('--mnemonic <phrase>', 'BIP39 mnemonic for deriving wallets', '')
  .option('--rate <number>', 'Transactions per second', '10')
  .option('--duration <seconds>', 'Test duration in seconds (ignored if --total is set)', '60')
  .option('--total <number>', 'Total transactions to send (overrides --duration)', '')
  .option('--sender-index <number>', 'HD index for sender wallet', '0')
  .option('--recipient-index <number>', 'HD index for recipient wallet', '1')
  .action(async (opts) => {
    // Validate required options
    if (!opts.mnemonic) {
      console.error(chalk.red('Error: --mnemonic is required'));
      console.error('Provide a BIP39 mnemonic phrase to derive sender and recipient wallets.');
      console.error('Example: --mnemonic "word1 word2 word3 ... word12"');
      process.exit(1);
    }

    const rate = parseInt(opts.rate, 10);
    if (isNaN(rate) || rate < 1) {
      console.error(chalk.red('Error: --rate must be a positive integer'));
      process.exit(1);
    }

    const duration = opts.total ? undefined : parseInt(opts.duration, 10);
    const total = opts.total ? parseInt(opts.total, 10) : undefined;

    if (duration !== undefined && (isNaN(duration) || duration < 1)) {
      console.error(chalk.red('Error: --duration must be a positive integer'));
      process.exit(1);
    }
    if (total !== undefined && (isNaN(total) || total < 1)) {
      console.error(chalk.red('Error: --total must be a positive integer'));
      process.exit(1);
    }

    // Derive wallets
    const wallets = deriveWallets(
      opts.mnemonic,
      parseInt(opts.senderIndex, 10),
      parseInt(opts.recipientIndex, 10),
    );

    console.log(chalk.bold('Zenon Network Load Tester'));
    console.log(`  Node:            ${opts.node}`);
    console.log(`  Network ID:      ${opts.networkId}`);
    console.log(`  Sender:          ${wallets.senderAddress}`);
    console.log(`  Recipient:       ${wallets.recipientAddress}`);
    console.log(`  Rate:            ${rate} tx/sec`);
    if (total) {
      console.log(`  Total:           ${total} transactions`);
    } else {
      console.log(`  Duration:        ${duration ?? 60} seconds`);
    }
    console.log('');

    try {
      // Connect to the node
      await connect({
        node: opts.node,
        networkId: parseInt(opts.networkId, 10),
        chainId: opts.chainId ? parseInt(opts.chainId, 10) : undefined,
      });

      console.log(chalk.green('Connected to node'));
      console.log('');

      // Run the load test
      const recipientAddr = Address.parse(wallets.recipientAddress);
      const results = await runLoadTest(wallets.sender, recipientAddr, {
        rate,
        duration,
        total,
      });

      // Print final results
      printResults(results);
    } catch (err) {
      console.error(chalk.red(`Fatal error: ${err instanceof Error ? err.message : err}`));
      process.exit(1);
    } finally {
      disconnect();
    }
  });

program.parse();
