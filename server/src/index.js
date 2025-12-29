import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import helmet from 'helmet';
import cors from 'cors';

import { connectDB } from './config/db.js';
import { createBlessingRoutes } from './routes/blessings.js';
import statsRoutes from './routes/stats.js';
import { apiLimiter } from './middleware/rateLimiter.js';

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 3002;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

// 允许的跨域域名列表
const allowedOrigins = [
  CLIENT_ORIGIN,
  'http://localhost:5173',
  'http://localhost:3000',
  'https://blessing.wdbzk.com',
  'http://blessing.wdbzk.com',
  'https://server-blessing.wdbzk.com', // dashboard 页面
  'http://server-blessing.wdbzk.com',
];

// Socket.io setup
const io = new Server(httpServer, {
  cors: {
    origin: (origin, callback) => {
      // 允许没有 origin 的请求（小程序、curl、Postman等）
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST'],
    credentials: true,
  },
  // 增加超时配置
  pingTimeout: 60000,
  pingInterval: 25000,
});

// Middleware
app.use(helmet({
  contentSecurityPolicy: false,
}));
app.use(cors({
  origin: function (origin, callback) {
    // 允许无origin的请求（如curl、Postman）
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));
app.use(express.json());
app.use(apiLimiter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/blessings', createBlessingRoutes(io));
app.use('/api/stats', statsRoutes);

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected:', socket.id);
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'SERVER_ERROR',
    message: '服务器内部错误',
  });
});

// Start server
async function start() {
  // Connect to database
  await connectDB();

  // Start HTTP server
  httpServer.listen(PORT, () => {
    console.log(`
🚀 New Year Blessing Server is running!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📡 Server:    http://localhost:${PORT}
🌐 Client:    ${CLIENT_ORIGIN}
📊 Health:    http://localhost:${PORT}/health
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `);
  });
}

start().catch((error) => {
  console.error('Failed to start server:', error);
});
