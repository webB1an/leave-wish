import { Router } from 'express';
import { Blessing } from '../models/Blessing.js';
import { moderateContent } from '../services/moderation.js';
import { blessingLimiter } from '../middleware/rateLimiter.js';

export function createBlessingRoutes(io) {
  const router = Router();

  // POST /api/blessings - Submit a new blessing
  router.post('/', blessingLimiter, async (req, res) => {
    try {
      const { text } = req.body;

      // Validate input
      if (!text || text.trim().length === 0) {
        return res.status(400).json({
          error: 'EMPTY_CONTENT',
          message: '请输入祝福内容',
        });
      }

      if (text.length > 20) {
        return res.status(400).json({
          error: 'TOO_LONG',
          message: '祝福内容不能超过20个字符',
        });
      }

      const trimmedText = text.trim();

      // AI moderation
      const { approved, reason } = await moderateContent(trimmedText);

      if (!approved) {
        return res.status(400).json({
          error: 'CONTENT_REJECTED',
          message: '您的祝福内容包含不当信息,请修改后重试',
          reason,
        });
      }

      // Save to database
      let blessing;
      try {
        blessing = new Blessing({
          text: trimmedText,
          ip: req.ip || req.connection?.remoteAddress || '',
          approved: true,
        });
        await blessing.save();
      } catch (dbError) {
        // If database save fails, create a temporary object for broadcasting
        console.error('Database save failed:', dbError.message);
        blessing = {
          _id: Date.now().toString(),
          text: trimmedText,
          timestamp: new Date(),
          approved: true,
        };
      }

      // Broadcast to all connected clients
      io.emit('new-blessing', {
        id: blessing._id,
        text: blessing.text,
        timestamp: blessing.timestamp,
      });

      res.json({
        success: true,
        blessing: {
          _id: blessing._id,
          text: blessing.text,
          timestamp: blessing.timestamp,
        },
      });
    } catch (error) {
      console.error('Error processing blessing:', error);
      res.status(500).json({
        error: 'SERVER_ERROR',
        message: '服务器错误,请稍后重试',
      });
    }
  });

  // GET /api/blessings - Get recent blessings
  router.get('/', async (req, res) => {
    try {
      let blessings = [];

      try {
        blessings = await Blessing
          .find({ approved: true })
          .sort({ timestamp: -1 })
          .limit(100)
          .select('text timestamp')
          .lean();
      } catch (dbError) {
        console.error('Database query failed:', dbError.message);
        // Return empty array if database is not available
      }

      res.json({ blessings });
    } catch (error) {
      console.error('Error fetching blessings:', error);
      res.status(500).json({
        error: 'SERVER_ERROR',
        message: '服务器错误',
      });
    }
  });

  return router;
}
