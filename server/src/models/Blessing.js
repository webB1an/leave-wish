import mongoose from 'mongoose';

const blessingSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
    maxlength: 50,
    trim: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  ip: {
    type: String,
    default: '',
  },
  approved: {
    type: Boolean,
    default: true,
  },
  moderationReason: {
    type: String,
    default: '',
  },
});

// Index for faster queries
blessingSchema.index({ timestamp: -1 });
blessingSchema.index({ approved: 1 });

export const Blessing = mongoose.model('Blessing', blessingSchema);
