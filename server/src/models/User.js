const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['Guest', 'FreeMember', 'ProMember', 'Admin'],
      default: 'FreeMember',
    },
    headline: {
      type: String,
      default: 'Remote Professional',
      maxlength: 120,
      trim: true,
    },
    bio: {
      type: String,
      default: '',
      maxlength: 500,
    },
    location: {
      type: String,
      default: 'Remote · Worldwide',
      maxlength: 80,
    },
    skills: {
      type: [String],
      default: [],
    },
    sector: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SectorPortal',
      default: null,
    },
    avatar: {
      type: String,
      default: '',
    },
    subscriptionStatus: {
      type: String,
      enum: ['free', 'active', 'canceled'],
      default: 'free',
    },
    stripeCustomerId: {
      type: String,
      default: null,
    },
    stripeSubscriptionId: {
      type: String,
      default: null,
    },
    joinedCommunities: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Community',
      },
    ],
    savedPosts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Post',
      },
    ],
    reputationPoints: {
      type: Number,
      default: 0,
      min: 0,
    },
    badges: {
      type: [String],
      default: [],
    },
    contributionStats: {
      postsCreated: { type: Number, default: 0 },
      commentsCreated: { type: Number, default: 0 },
      helpfulLikesReceived: { type: Number, default: 0 },
      roadmapStepsDone: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare plain password with stored hash
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Convenience helper for Pro privileges
userSchema.methods.hasProAccess = function () {
  return (
    this.role === 'Admin' ||
    (this.role === 'ProMember' && this.subscriptionStatus !== 'canceled')
  );
};

// Remove sensitive fields from JSON responses
userSchema.methods.toSafeJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
