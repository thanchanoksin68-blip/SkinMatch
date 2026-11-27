require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const { initDatabase, getDbState } = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const memberRoutes = require('./routes/memberRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(
  cors({
    origin: [
      process.env.FRONTEND_URL || 'http://localhost:5173',
      'http://localhost:5173',
      'http://127.0.0.1:5173'
    ],
    credentials: true
  })
);
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// Health & System Info Endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    app: 'SkinMatch Backend API',
    status: 'ok',
    lineChannelConfigured: Boolean(process.env.LINE_CHANNEL_ID && process.env.LINE_CHANNEL_SECRET),
    lineChannelId: process.env.LINE_CHANNEL_ID || null,
    db: getDbState()
  });
});

// API Route Mounting
app.use('/api/auth', authRoutes);
app.use('/api', productRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/member', memberRoutes);
app.use('/api/admin', adminRoutes);

// Express 5 global error handler
app.use((err, _req, res, _next) => {
  console.error('[API Error]', err);
  res.status(err.status || 500).json({
    error: err.message || 'เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์'
  });
});

async function startServer() {
  await initDatabase();
  app.listen(PORT, () => {
    console.log(`========================================================`);
    console.log(`  SkinMatch Backend API running at http://localhost:${PORT}`);
    console.log(`  LINE Callback: ${process.env.LINE_CALLBACK_URL}`);
    console.log(`========================================================`);
  });
}

startServer();
