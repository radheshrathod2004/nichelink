const mongoose = require('mongoose');

const roadmapStepSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 140,
  },
  description: {
    type: String,
    required: true,
    maxlength: 400,
  },
  phase: {
    type: String,
    default: 'Foundations',
    maxlength: 60,
  },
  duration: {
    type: String,
    default: '1 week',
    maxlength: 40,
  },
  resourceTitle: {
    type: String,
    default: '',
    maxlength: 100,
  },
  resourceUrl: {
    type: String,
    default: '',
    maxlength: 300,
  },
});

const roadmapSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Roadmap title is required'],
      unique: true,
      trim: true,
      maxlength: 120,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      maxlength: 500,
    },
    sector: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SectorPortal',
      default: null,
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    estimatedWeeks: {
      type: Number,
      default: 6,
      min: 1,
      max: 52,
    },
    accentColor: {
      type: String,
      default: '#4f46e5',
    },
    steps: {
      type: [roadmapStepSchema],
      default: [],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

roadmapSchema.pre('validate', function (next) {
  if (this.title && (!this.slug || this.isModified('title'))) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  next();
});

module.exports = mongoose.model('Roadmap', roadmapSchema);
