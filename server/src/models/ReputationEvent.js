const mongoose = require('mongoose');

const reputationEventSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    points: {
      type: Number,
      required: true,
    },
    action: {
      type: String,
      enum: [
        'POST_CREATED',
        'COMMENT_CREATED',
        'POST_LIKED',
        'COMMENT_LIKED',
        'ROADMAP_STEP_COMPLETED',
        'PROJECT_POSTED',
      ],
      required: true,
    },
    description: {
      type: String,
      required: true,
      maxlength: 160,
    },
  },
  { timestamps: true }
);

reputationEventSchema.index({ createdAt: -1, user: 1 });
reputationEventSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('ReputationEvent', reputationEventSchema);
