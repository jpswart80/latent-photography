import * as migration_20261224_204711_initial from './20261224_204711_initial';

export const migrations = [
  {
    up: migration_20261224_204711_initial.up,
    down: migration_20261224_204711_initial.down,
    name: '20261224_204711_initial'
  },
];
