import mongoose from 'mongoose';

const pageViewSchema = new mongoose.Schema({
  ip: {
    type: String,
    default: '',
  },
  userAgent: {
    type: String,
    default: '',
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

// Index for faster queries
pageViewSchema.index({ timestamp: -1 });
pageViewSchema.index({ ip: 1, timestamp: -1 });

export const PageView = mongoose.model('PageView', pageViewSchema);
