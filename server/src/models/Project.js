const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: 140,
    },
    description: {
      type: String,
      required: [true, 'Project description is required'],
      maxlength: 2000,
    },
    category: {
      type: String,
      enum: [
        'Engineering',
        'Data & AI',
        'Design',
        'Content & Writing',
        'Video & Media',
        'Growth & Marketing',
        'Sales & Partnerships',
        'Finance & Accounting',
        'Healthcare & Telehealth',
        'Education & EdTech',
        'Legal & Compliance',
        'HR & People Ops',
        'Operations',
        'Co-Founder / Equity',
        'Advisory',
      ],
      default: 'Engineering',
    },
    sector: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SectorPortal',
      default: null,
    },
    compensation: {
      type: String,
      default: 'Paid · Flexible',
      maxlength: 80,
    },
    commitment: {
      type: String,
      enum: ['Part-Time', 'Contract', 'Full-Time', 'Async Collab'],
      default: 'Contract',
    },
    skillsRequired: {
      type: [String],
      default: [],
    },
    community: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Community',
      default: null,
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    applicants: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        message: {
          type: String,
          maxlength: 500,
          default: '',
        },
        appliedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open',
    },
  },
  { timestamps: true }
);

projectSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Project', projectSchema);
