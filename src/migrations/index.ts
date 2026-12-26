import * as migration_20261224_204711_initial from './20261224_204711_initial';
import * as migration_20261225_184005_storage_fields from './20261225_184005_storage_fields';
import * as migration_20261225_195609_photo_usage from './20261225_195609_photo_usage';
import * as migration_20261226_094613_drafts from './20261226_094613_drafts';
import * as migration_20261226_100500_seed_versions from './20261226_100500_seed_versions';

export const migrations = [
  {
    up: migration_20261224_204711_initial.up,
    down: migration_20261224_204711_initial.down,
    name: '20261224_204711_initial',
  },
  {
    up: migration_20261225_184005_storage_fields.up,
    down: migration_20261225_184005_storage_fields.down,
    name: '20261225_184005_storage_fields',
  },
  {
    up: migration_20261225_195609_photo_usage.up,
    down: migration_20261225_195609_photo_usage.down,
    name: '20261225_195609_photo_usage',
  },
  {
    up: migration_20261226_094613_drafts.up,
    down: migration_20261226_094613_drafts.down,
    name: '20261226_094613_drafts',
  },
  {
    up: migration_20261226_100500_seed_versions.up,
    down: migration_20261226_100500_seed_versions.down,
    name: '20261226_100500_seed_versions',
  },
];
