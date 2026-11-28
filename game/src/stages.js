// Feathered Fugitive: the four stages of the escape. Each stage names its
// stretch of the run, its look, and which dangers it throws at the turkey. The
// run gets faster and busier as the turkey gets closer to the forest — and to
// freedom.

export const STAGES = [
  {
    name: 'FARMYARD',
    subtitle: 'The farmyard — fences, hay bales and mud',
    startMetres: 0,
    endMetres: 400,
    /** Obstacle kinds this stage spawns. */
    kinds: ['fence', 'hay', 'puddle', 'knifeLow'],
    sky: 'farm',
  },
  {
    name: 'BARN',
    subtitle: 'The barn — crates, pitchforks and sliding knives',
    startMetres: 400,
    endMetres: 800,
    kinds: ['crate', 'pitchfork', 'knifeLow', 'knifeHigh', 'hay'],
    sky: 'barn',
  },
  {
    name: 'KITCHEN',
    subtitle: 'The kitchen — ovens, carving knives and falling pots',
    startMetres: 800,
    endMetres: 1200,
    kinds: ['oven', 'knifeLow', 'knifeHigh', 'pot (falls from above)'],
    sky: 'kitchen',
  },
  {
    name: 'FOREST',
    subtitle: 'The forest — logs, low branches and falling leaves',
    startMetres: 1200,
    endMetres: 1500,
    kinds: ['log', 'branch', 'knifeLow', 'hay'],
    sky: 'forest',
  },
];

/** The stage the turkey is running through at `metres`. */
export function stageAt(metres) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (metres >= STAGES[i].startMetres) return i;
  }
  return 0;
}

/** How far through the current stage the turkey is, 0 to 1. */
export function stageProgress(metres) {
  const stage = STAGES[stageAt(metres)];
  const span = stage.endMetres - stage.startMetres;
  return Math.min(1, Math.max(0, (metres - stage.startMetres) / span));
}

/** The whole run's progress, 0 to 1, across all four stages. */
export function runProgress(metres) {
  return Math.min(1, Math.max(0, metres / 1500));
}
