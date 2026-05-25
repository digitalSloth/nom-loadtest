#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { Address } from 'znn-typescript-sdk';
import { connect, disconnect } from './config.js';
import { deriveWallets } from './wallet.js';
import { runLoadTest, printResults } from './loadtest.js';
import { getPlasmaConfig, printPlasmaConfig, setPlasmaConfig, type PlasmaVariables } from './plasma.js';

const program = new Command();

program
  .name('zenon-loadtest')
  .description('Zenon Network load testing & dynamic plasma management tool')
  .version('1.0.0');

// ── Shared options helper ──
function addConnectionOpts(cmd: Command): Command {
  return cmd
    .option('--node <url>', 'Zenon node WebSocket URL', 'ws://localhost:35998')
    .option('--network-id <id>', 'Zenon network ID', '69')
    .option('--chain-id <id>', 'Zenon chain ID (defaults to network-id)', '')
    .option('--mnemonic <phrase>', 'BIP39 mnemonic for deriving wallet', '');
}

// ── loadtest subcommand ──
addConnectionOpts(
  program
    .command('loadtest')
    .description('Send high volumes of transactions to stress-test a node')
)
  .option('--rate <number>', 'Transactions per second', '10')
  .option('--duration <seconds>', 'Test duration in seconds (ignored if --total is set)', '60')
  .option('--total <number>', 'Total transactions to send (overrides --duration)', '')
  .option('--sender-index <number>', 'HD index for sender wallet', '0')
  .option('--recipient-index <number>', 'HD index for recipient wallet', '1')
  .action(async (opts) => {
    if (!opts.mnemonic) {
      console.error(chalk.red('Error: --mnemonic is required'));
      process.exit(1);
    }

    const rate = parseInt(opts.rate, 10);
    if (isNaN(rate) || rate < 1) {
      console.error(chalk.red('Error: --rate must be a positive integer'));
      process.exit(1);
    }

    const duration = opts.total ? undefined : parseInt(opts.duration, 10);
    const total = opts.total ? parseInt(opts.total, 10) : undefined;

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
      await connect({
        node: opts.node,
        networkId: parseInt(opts.networkId, 10),
        chainId: opts.chainId ? parseInt(opts.chainId, 10) : undefined,
      });

      console.log(chalk.green('Connected to node'));
      console.log('');

      const recipientAddr = Address.parse(wallets.recipientAddress);
      const results = await runLoadTest(wallets.sender, recipientAddr, {
        rate,
        duration,
        total,
      });

      printResults(results);
    } catch (err) {
      console.error(chalk.red(`Fatal error: ${err instanceof Error ? err.message : err}`));
      process.exit(1);
    } finally {
      disconnect();
    }
  });

// ── plasma get subcommand ──
addConnectionOpts(
  program
    .command('plasma-get')
    .description('Read the current dynamic plasma configuration from chain')
)
  .action(async (opts) => {
    try {
      await connect({
        node: opts.node,
        networkId: parseInt(opts.networkId, 10),
        chainId: opts.chainId ? parseInt(opts.chainId, 10) : undefined,
      });

      const vars = await getPlasmaConfig();
      printPlasmaConfig(vars);
    } catch (err) {
      console.error(chalk.red(`Fatal error: ${err instanceof Error ? err.message : err}`));
      process.exit(1);
    } finally {
      disconnect();
    }
  });

// ── plasma set subcommand ──
addConnectionOpts(
  program
    .command('plasma-set')
    .description('Update the dynamic plasma configuration on chain')
)
  .requiredOption('--max-base-plasma <number>', 'maxBasePlasmaInMomentum')
  .requiredOption('--fused-target <number>', 'fusedPlasmaTarget')
  .requiredOption('--pow-target <number>', 'powPlasmaTarget')
  .requiredOption('--max-price-change <number>', 'maxPriceChangePercent')
  .requiredOption('--price-denominator <number>', 'priceChangeDenominator')
  .option('--sender-index <number>', 'HD index for sender wallet (must be the governance address)', '0')
  .action(async (opts) => {
    if (!opts.mnemonic) {
      console.error(chalk.red('Error: --mnemonic is required (governance address mnemonic)'));
      process.exit(1);
    }

    const config: PlasmaVariables = {
      maxBasePlasmaInMomentum: parseInt(opts.maxBasePlasma, 10),
      fusedPlasmaTarget: parseInt(opts.fusedTarget, 10),
      powPlasmaTarget: parseInt(opts.powTarget, 10),
      maxPriceChangePercent: parseInt(opts.maxPriceChange, 10),
      priceChangeDenominator: parseInt(opts.priceDenominator, 10),
    };

    const wallets = deriveWallets(opts.mnemonic, parseInt(opts.senderIndex, 10), 0);

    console.log(chalk.bold('Setting Dynamic Plasma Config'));
    console.log(`  Sender:                  ${wallets.senderAddress}`);
    printPlasmaConfig(config);

    try {
      await connect({
        node: opts.node,
        networkId: parseInt(opts.networkId, 10),
        chainId: opts.chainId ? parseInt(opts.chainId, 10) : undefined,
      });

      console.log(chalk.green('Connected to node'));
      console.log('');

      await setPlasmaConfig(wallets.sender, config);
    } catch (err) {
      console.error(chalk.red(`Fatal error: ${err instanceof Error ? err.message : err}`));
      process.exit(1);
    } finally {
      disconnect();
    }
  });

program.parse();
