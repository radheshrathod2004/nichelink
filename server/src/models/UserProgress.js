const mongoose = require('mongoose');

const userProgressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    roadmap: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Roadmap',
      required: true,
    },
    completedSteps: [
      {
        type: mongoose.Schema.Types.ObjectId,
      },
    ],
    notes: {
      type: String,
      default: '',
      maxlength: 2000,
    },
    lastStudiedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

userProgressSchema.index({ user: 1, roadmap: 1 }, { unique: true });

module.exports = mongoose.model('UserProgress', userProgressSchema);
