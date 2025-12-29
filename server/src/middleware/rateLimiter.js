import rateLimit from 'express-rate-limit';

// Rate limiter for blessing submissions
// 5 requests per minute per IP
export const blessingLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5,
  message: {
    error: 'RATE_LIMIT',
    message: '发送太频繁,请稍后再试',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// General API rate limiter
// 100 requests per minute per IP
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: {
    error: 'RATE_LIMIT',
    message: '请求太频繁,请稍后再试',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
