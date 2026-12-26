import type { MultiplierRange, SetupConfig } from './types/game.js';

export function multipliersForRounds(config: SetupConfig, count: number): number[] {
  const ranges = config.roundMultiplierRanges ?? rangesFromMultipliers(config.roundMultipliers);
  const multipliers: number[] = [];
  for (const {through, multiplier} of ranges) {
    const end = Math.min(count, through ?? count);
    while (multipliers.length < end) multipliers.push(multiplier);
  }
  return multipliers;
}
export function configuredRoundCount(config: SetupConfig, available: number): number {
  return Math.min(config.roundCount ?? config.roundMultipliers?.length ?? 0, available);
}

export function rangesFromMultipliers(multipliers: number[]): MultiplierRange[] {
  const ranges: MultiplierRange[] = [];
  for (let index = 0; index < multipliers.length; index++) {
    const multiplier = multipliers[index];
    if (index === multipliers.length - 1) ranges.push({through:null, multiplier});
    else if (multiplier !== multipliers[index + 1]) ranges.push({through:index + 1, multiplier});
  }
  return ranges;
}
