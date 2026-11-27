const { initDatabase, syncSqlDump } = require('../config/db');

async function main() {
  await initDatabase();
  await syncSqlDump();
  console.log('Synchronized SQL dump generated at backend/database/skincare_db.sql');
}

main();
