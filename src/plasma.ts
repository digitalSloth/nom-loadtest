import { Zenon } from 'znn-typescript-sdk';
import type { KeyPair } from 'znn-typescript-sdk';
import chalk from 'chalk';

export interface PlasmaVariables {
  MaxBasePlasmaInMomentum: number;
  FusedPlasmaTarget: number;
  PowPlasmaTarget: number;
  MaxPriceChangePercent: number;
  PriceChangeDenominator: number;
}

export async function getPlasmaConfig(): Promise<PlasmaVariables> {
  const zenon = Zenon.getInstance();
  const vars = await zenon.embedded.plasma.getVariables();
  return {
    MaxBasePlasmaInMomentum: vars.maxBasePlasmaInMomentum,
    FusedPlasmaTarget: vars.fusedPlasmaTarget,
    PowPlasmaTarget: vars.powPlasmaTarget,
    MaxPriceChangePercent: vars.maxPriceChangePercent,
    PriceChangeDenominator: vars.priceChangeDenominator,
  };
}

export function printPlasmaConfig(vars: PlasmaVariables): void {
  console.log(chalk.bold('Dynamic Plasma Configuration'));
  console.log(`  maxBasePlasmaInMomentum:  ${chalk.cyan(String(vars.MaxBasePlasmaInMomentum))}`);
  console.log(`  fusedPlasmaTarget:       ${chalk.cyan(String(vars.FusedPlasmaTarget))}`);
  console.log(`  powPlasmaTarget:         ${chalk.cyan(String(vars.PowPlasmaTarget))}`);
  console.log(`  maxPriceChangePercent:   ${chalk.cyan(String(vars.MaxPriceChangePercent))}`);
  console.log(`  priceChangeDenominator:  ${chalk.cyan(String(vars.PriceChangeDenominator))}`);
  console.log('');
}

export async function setPlasmaConfig(
  sender: KeyPair,
  config: PlasmaVariables,
): Promise<void> {
  const zenon = Zenon.getInstance();

  const block = zenon.embedded.plasma.setVariables(
    config.MaxBasePlasmaInMomentum,
    config.FusedPlasmaTarget,
    config.PowPlasmaTarget,
    config.MaxPriceChangePercent,
    config.PriceChangeDenominator,
  );

  const result = await zenon.send(block, sender);
  console.log(chalk.green(`Plasma config updated — tx: ${result.hash?.toString()}`));
}
