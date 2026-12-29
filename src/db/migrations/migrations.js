// This file is required for Expo/React Native SQLite migrations - https://orm.drizzle.team/quick-sqlite/expo

import journal from './meta/_journal.json';
import m0000 from './0000_omniscient_gideon.sql';
import m0001 from './0001_giant_scarlet_witch.sql';
import m0002 from './0002_wild_starfox.sql';
import m0003 from './0003_brainy_spencer_smythe.sql';

  export default {
    journal,
    migrations: {
      m0000,
m0001,
m0002,
m0003
    }
  }
  