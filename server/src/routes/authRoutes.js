const express = require('express');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { generateToken } = require('../utils/generateToken');
const upload = require('../middleware/upload');
const { uploadImageBuffer } = require('../config/cloudinary');

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, headline, location } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with that email already exists.' });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: 'FreeMember',
      subscriptionStatus: 'free',
      headline: headline?.trim() || 'Remote Professional',
      location: location?.trim() || 'Remote · Worldwide',
    });

    const token = generateToken(user._id, user.role);
    res.status(201).json({ token, user: user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() })
      .select('+password')
      .populate('joinedCommunities', 'name slug icon accentColor isProOnly');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken(user._id, user.role);
    res.json({ token, user: user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/logout
router.post('/logout', (_req, res) => {
  res.json({ message: 'Logged out successfully.' });
});

// GET /api/auth/me
router.get('/me', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('joinedCommunities', 'name slug icon accentColor isProOnly category');
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

// PUT /api/auth/profile
router.put('/profile', protect, upload.single('avatar'), async (req, res, next) => {
  try {
    const { name, headline, bio, location, skills } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = String(name).trim().slice(0, 80);
    if (headline !== undefined) updates.headline = String(headline).trim().slice(0, 120);
    if (bio !== undefined) updates.bio = String(bio).trim().slice(0, 500);
    if (location !== undefined) updates.location = String(location).trim().slice(0, 80);
    if (skills !== undefined) {
      updates.skills = Array.isArray(skills)
        ? skills.map((s) => String(s).trim()).filter(Boolean).slice(0, 12)
        : String(skills)
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 12);
    }

    if (req.file) {
      updates.avatar = await uploadImageBuffer(req.file, req);
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    })
      .select('-password')
      .populate('joinedCommunities', 'name slug icon accentColor isProOnly category');

    res.json({ user });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/members - directory for starting direct messages
router.get('/members', protect, async (req, res, next) => {
  try {
    const search = (req.query.search || '').trim();
    const filter = { _id: { $ne: req.user._id } };
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { headline: { $regex: search, $options: 'i' } },
        { skills: { $regex: search, $options: 'i' } },
      ];
    }

    const members = await User.find(filter)
      .select('name email role headline location avatar skills')
      .sort({ role: -1, name: 1 })
      .limit(50);

    res.json({ members });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
