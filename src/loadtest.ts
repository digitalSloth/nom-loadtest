import { Address } from 'znn-typescript-sdk';
import type { KeyPair } from 'znn-typescript-sdk';
import chalk from 'chalk';
import ora from 'ora';
import { sendTransaction, type SendResult } from './sender.js';

export interface LoadTestOptions {
  rate: number;          // transactions per second
  duration?: number;     // seconds to run (omit if using total)
  total?: number;        // total transactions to send (omit if using duration)
}

export interface LoadTestResults {
  sent: number;
  confirmed: number;
  failed: number;
  elapsedMs: number;
  latencies: number[];
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const index = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, index)];
}

function formatMs(ms: number): string {
  if (ms < 1000) return `${ms.toFixed(0)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

export function printResults(results: LoadTestResults): void {
  const sorted = [...results.latencies].sort((a, b) => a - b);
  const avg = sorted.length > 0
    ? sorted.reduce((a, b) => a + b, 0) / sorted.length
    : 0;
  const min = sorted[0] ?? 0;
  const max = sorted[sorted.length - 1] ?? 0;
  const p50 = percentile(sorted, 50);
  const p95 = percentile(sorted, 95);
  const p99 = percentile(sorted, 99);
  const elapsedSec = results.elapsedMs / 1000;
  const throughput = elapsedSec > 0 ? results.confirmed / elapsedSec : 0;
  const failRate = results.sent > 0
    ? ((results.failed / results.sent) * 100).toFixed(1)
    : '0.0';

  console.log('');
  console.log(chalk.bold('=== Load Test Results ==='));
  console.log(`  Duration:        ${formatMs(results.elapsedMs)}`);
  console.log(`  Sent:            ${results.sent}`);
  console.log(`  Confirmed:       ${chalk.green(String(results.confirmed))}`);
  console.log(`  Failed:          ${results.failed > 0 ? chalk.red(String(results.failed)) : '0'}`);
  console.log(`  Failure rate:    ${failRate}%`);
  console.log(`  Throughput:      ${throughput.toFixed(2)} tx/sec`);
  console.log('');
  console.log(chalk.bold('  Latency:'));
  console.log(`    Avg:           ${formatMs(avg)}`);
  console.log(`    Min:           ${formatMs(min)}`);
  console.log(`    Max:           ${formatMs(max)}`);
  console.log(`    p50:           ${formatMs(p50)}`);
  console.log(`    p95:           ${formatMs(p95)}`);
  console.log(`    p99:           ${formatMs(p99)}`);
  console.log('');
}

export async function runLoadTest(
  sender: KeyPair,
  recipientAddress: Address,
  opts: LoadTestOptions,
): Promise<LoadTestResults> {
  const results: LoadTestResults = {
    sent: 0,
    confirmed: 0,
    failed: 0,
    elapsedMs: 0,
    latencies: [],
  };

  const intervalMs = 1000 / opts.rate;
  const hasTotal = opts.total != null;
  const endTime = hasTotal ? Infinity : Date.now() + (opts.duration ?? 60) * 1000;

  let stopped = false;
  const spinner = ora('Load test running...').start();

  // Graceful shutdown on Ctrl+C
  const shutdown = () => {
    if (!stopped) {
      stopped = true;
      spinner.warn(chalk.yellow('Interrupted — collecting pending results...'));
    }
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  const testStart = performance.now();

  // Schedule transactions at the configured rate
  const schedule = () => {
    if (stopped) return;
    if (hasTotal && results.sent >= opts.total!) return;
    if (!hasTotal && Date.now() >= endTime) {
      stopped = true;
      return;
    }

    // Send transaction (fire and forget — don't await, to maintain rate)
    results.sent++;
    const currentSent = results.sent;

    sendTransaction(sender, recipientAddress).then((result: SendResult) => {
      if (result.success) {
        results.confirmed++;
        results.latencies.push(result.latencyMs);
      } else {
        results.failed++;
        results.latencies.push(result.latencyMs);
      }

      // Update spinner text periodically
      if (currentSent % 10 === 0 || currentSent === 1) {
        spinner.text = `Sent: ${results.sent} | Confirmed: ${results.confirmed} | Failed: ${results.failed}`;
      }
    });

    // Schedule next transaction
    setTimeout(schedule, intervalMs);
  };

  schedule();

  // Wait until test is complete
  await new Promise<void>((resolve) => {
    const check = () => {
      if (stopped) return resolve();
      if (hasTotal && results.sent >= opts.total!) {
        // Wait a bit for remaining confirmations
        setTimeout(() => {
          stopped = true;
          resolve();
        }, 5000);
        return;
      }
      if (!hasTotal && Date.now() >= endTime) {
        // Wait a bit for remaining confirmations
        setTimeout(() => {
          stopped = true;
          resolve();
        }, 5000);
        return;
      }
      setTimeout(check, 500);
    };
    check();
  });

  results.elapsedMs = performance.now() - testStart;

  // Clean up signal handlers
  process.off('SIGINT', shutdown);
  process.off('SIGTERM', shutdown);

  spinner.succeed(chalk.green('Load test complete'));

  return results;
}
