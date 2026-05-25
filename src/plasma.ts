import { Zenon } from 'znn-typescript-sdk';
import type { KeyPair } from 'znn-typescript-sdk';
import chalk from 'chalk';

export interface PlasmaVariables {
  maxBasePlasmaInMomentum: number;
  fusedPlasmaTarget: number;
  powPlasmaTarget: number;
  maxPriceChangePercent: number;
  priceChangeDenominator: number;
}

export async function getPlasmaConfig(): Promise<PlasmaVariables> {
  const zenon = Zenon.getInstance();
  const vars = await zenon.embedded.plasma.getVariables();
  return {
    maxBasePlasmaInMomentum: vars.maxBasePlasmaInMomentum,
    fusedPlasmaTarget: vars.fusedPlasmaTarget,
    powPlasmaTarget: vars.powPlasmaTarget,
    maxPriceChangePercent: vars.maxPriceChangePercent,
    priceChangeDenominator: vars.priceChangeDenominator,
  };
}

export function printPlasmaConfig(vars: PlasmaVariables): void {
  console.log(chalk.bold('Dynamic Plasma Configuration'));
  console.log(`  maxBasePlasmaInMomentum:  ${chalk.cyan(String(vars.maxBasePlasmaInMomentum))}`);
  console.log(`  fusedPlasmaTarget:       ${chalk.cyan(String(vars.fusedPlasmaTarget))}`);
  console.log(`  powPlasmaTarget:         ${chalk.cyan(String(vars.powPlasmaTarget))}`);
  console.log(`  maxPriceChangePercent:   ${chalk.cyan(String(vars.maxPriceChangePercent))}`);
  console.log(`  priceChangeDenominator:  ${chalk.cyan(String(vars.priceChangeDenominator))}`);
  console.log('');
}

export async function setPlasmaConfig(
  sender: KeyPair,
  config: PlasmaVariables,
): Promise<void> {
  const zenon = Zenon.getInstance();

  const block = zenon.embedded.plasma.setVariables(
    config.maxBasePlasmaInMomentum,
    config.fusedPlasmaTarget,
    config.powPlasmaTarget,
    config.maxPriceChangePercent,
    config.priceChangeDenominator,
  );

  const result = await zenon.send(block, sender);
  console.log(chalk.green(`Plasma config updated — tx: ${result.hash?.toString()}`));
}
