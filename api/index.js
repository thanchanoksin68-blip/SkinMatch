const app = require('../backend/src/app');
const { ensureDatabaseReady } = require('../backend/src/config/db');

module.exports = async (req, res) => {
  try {
    await ensureDatabaseReady();
    return app(req, res);
  } catch (err) {
    console.error('[Vercel API Init Error]', err);
    return res.status(500).json({
      error: 'ไม่สามารถเชื่อมต่อฐานข้อมูลได้ กรุณาตรวจสอบ Environment Variables (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, DB_SSL)',
      detail: err.message
    });
  }
};
