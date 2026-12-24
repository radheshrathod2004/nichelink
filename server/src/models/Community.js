const mongoose = require('mongoose');

const communitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Community name is required'],
      unique: true,
      trim: true,
      maxlength: 60,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: 400,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Engineering',
        'Design',
        'Writing',
        'Lifestyle',
        'Business',
        'DevOps',
        'Marketing',
        'General',
      ],
      default: 'General',
    },
    accentColor: {
      type: String,
      default: '#4f46e5',
    },
    icon: {
      type: String,
      default: 'compass',
    },
    isProOnly: {
      type: Boolean,
      default: false,
    },
    rules: {
      type: [String],
      default: [
        'Share practical, experience-backed insights.',
        'Be respectful and constructive in feedback.',
        'No spam, unsolicited DMs, or low-effort self-promotion.',
      ],
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    postCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Auto-generate URL slug from name
communitySchema.pre('validate', function (next) {
  if (this.name && (!this.slug || this.isModified('name'))) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  next();
});

module.exports = mongoose.model('Community', communitySchema);
