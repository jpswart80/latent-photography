import * as migration_20261224_204711_initial from './20261224_204711_initial';
import * as migration_20261225_184005_storage_fields from './20261225_184005_storage_fields';

export const migrations = [
  {
    up: migration_20261224_204711_initial.up,
    down: migration_20261224_204711_initial.down,
    name: '20261224_204711_initial',
  },
  {
    up: migration_20261225_184005_storage_fields.up,
    down: migration_20261225_184005_storage_fields.down,
    name: '20261225_184005_storage_fields'
  },
];
