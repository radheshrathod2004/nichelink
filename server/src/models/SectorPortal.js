const mongoose = require('mongoose');

const sectorPortalSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Sector portal name is required'],
      unique: true,
      trim: true,
      maxlength: 80,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    group: {
      type: String,
      enum: ['Tech & Digital', 'Creative & Media', 'Business & Services'],
      default: 'Tech & Digital',
    },
    tagline: {
      type: String,
      required: true,
      maxlength: 140,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      maxlength: 600,
    },
    accentColor: {
      type: String,
      default: '#4f46e5',
    },
    icon: {
      type: String,
      default: 'briefcase',
    },
    avgRateRange: {
      type: String,
      default: '$60–$120 / hr',
      maxlength: 60,
    },
    remoteDemand: {
      type: String,
      enum: ['Very High', 'High', 'Growing'],
      default: 'High',
    },
    highlights: {
      type: [String],
      default: [],
    },
    featuredTools: {
      type: [String],
      default: [],
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

sectorPortalSchema.pre('validate', function (next) {
  if (this.name && (!this.slug || this.isModified('name'))) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  next();
});

module.exports = mongoose.model('SectorPortal', sectorPortalSchema);
