require('dotenv').config();
const app = require('./app');
const { ensureDatabaseReady } = require('./config/db');

const PORT = Number(process.env.PORT || 4000);

async function startServer() {
  await ensureDatabaseReady();
  app.listen(PORT, () => {
    console.log(`========================================================`);
    console.log(`  SkinMatch Backend API running at http://localhost:${PORT}`);
    console.log(`  LINE Callback: ${process.env.LINE_CALLBACK_URL || `http://localhost:${PORT}/api/auth/line/callback`}`);
    console.log(`========================================================`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = app;
