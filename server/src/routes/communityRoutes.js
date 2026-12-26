const express = require('express');
const mongoose = require('mongoose');
const Community = require('../models/Community');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const User = require('../models/User');
const { protect, optionalAuth, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/communities
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { search, category, tier, sector } = req.query;
    const filter = {};
    if (category && category !== 'All') filter.category = category;
    if (sector && mongoose.Types.ObjectId.isValid(sector)) filter.sector = sector;
    if (tier === 'free') filter.isProOnly = false;
    if (tier === 'pro') filter.isProOnly = true;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }

    const communities = await Community.find(filter)
      .populate('createdBy', 'name avatar role')
      .populate('sector', 'name slug accentColor')
      .sort({ postCount: -1, createdAt: -1 })
      .lean();

    const userId = req.user?._id?.toString();
    const enriched = communities.map((c) => ({
      ...c,
      memberCount: c.members?.length || 0,
      isMember: userId ? c.members?.some((m) => m.toString() === userId) : false,
    }));

    res.json({ communities: enriched });
  } catch (err) {
    next(err);
  }
});

// GET /api/communities/:idOrSlug
router.get('/:idOrSlug', optionalAuth, async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const query = mongoose.Types.ObjectId.isValid(idOrSlug)
      ? { _id: idOrSlug }
      : { slug: idOrSlug.toLowerCase() };

    const community = await Community.findOne(query)
      .populate('createdBy', 'name avatar headline role')
      .populate('members', 'name avatar headline role')
      .lean();

    if (!community) {
      return res.status(404).json({ message: 'Community not found.' });
    }

    const userId = req.user?._id?.toString();
    res.json({
      community: {
        ...community,
        memberCount: community.members?.length || 0,
        isMember: userId ? community.members?.some((m) => m._id.toString() === userId) : false,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/communities (Admin only)
router.post('/', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const { name, description, category, sector, isProOnly, accentColor, icon, rules } = req.body;
    if (!name || !description) {
      return res.status(400).json({ message: 'Name and description are required.' });
    }

    const community = await Community.create({
      name: name.trim(),
      description: description.trim(),
      category: category || 'General',
      sector: sector || null,
      isProOnly: Boolean(isProOnly),
      accentColor: accentColor || '#4f46e5',
      icon: icon || 'compass',
      rules: Array.isArray(rules)
        ? rules.filter(Boolean)
        : typeof rules === 'string' && rules.trim()
          ? rules.split('\n').map((r) => r.trim()).filter(Boolean)
          : undefined,
      members: [req.user._id],
      createdBy: req.user._id,
    });

    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { joinedCommunities: community._id },
    });

    res.status(201).json({
      community: { ...community.toObject(), memberCount: 1, isMember: true },
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/communities/:id (Admin only)
router.put('/:id', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const { name, description, category, isProOnly, accentColor, icon, rules } = req.body;
    const community = await Community.findById(req.params.id);
    if (!community) {
      return res.status(404).json({ message: 'Community not found.' });
    }

    if (name !== undefined) community.name = name.trim();
    if (description !== undefined) community.description = description.trim();
    if (category !== undefined) community.category = category;
    if (isProOnly !== undefined) community.isProOnly = Boolean(isProOnly);
    if (accentColor !== undefined) community.accentColor = accentColor;
    if (icon !== undefined) community.icon = icon;
    if (rules !== undefined) {
      community.rules = Array.isArray(rules)
        ? rules.filter(Boolean)
        : String(rules).split('\n').map((r) => r.trim()).filter(Boolean);
    }

    await community.save();
    res.json({
      community: { ...community.toObject(), memberCount: community.members.length },
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/communities/:id (Admin only)
router.delete('/:id', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const community = await Community.findById(req.params.id);
    if (!community) {
      return res.status(404).json({ message: 'Community not found.' });
    }

    const posts = await Post.find({ community: community._id }).select('_id');
    const postIds = posts.map((p) => p._id);

    await Comment.deleteMany({ post: { $in: postIds } });
    await Post.deleteMany({ community: community._id });
    await User.updateMany(
      { joinedCommunities: community._id },
      { $pull: { joinedCommunities: community._id } }
    );
    await community.deleteOne();

    res.json({ message: 'Community deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

// POST /api/communities/:id/join
router.post('/:id/join', protect, async (req, res, next) => {
  try {
    const community = await Community.findById(req.params.id);
    if (!community) {
      return res.status(404).json({ message: 'Community not found.' });
    }

    // Pro-only Tribe gate
    if (community.isProOnly && !req.user.hasProAccess()) {
      return res.status(403).json({
        message: 'Joining Pro-exclusive Tribes requires an active NicheLink Pro membership.',
        code: 'PRO_REQUIRED',
      });
    }

    await Community.findByIdAndUpdate(community._id, {
      $addToSet: { members: req.user._id },
    });
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { joinedCommunities: community._id },
    });

    const updated = await Community.findById(community._id);
    res.json({
      message: `Joined ${community.name}.`,
      memberCount: updated.members.length,
      isMember: true,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/communities/:id/leave
router.post('/:id/leave', protect, async (req, res, next) => {
  try {
    const community = await Community.findById(req.params.id);
    if (!community) {
      return res.status(404).json({ message: 'Community not found.' });
    }

    await Community.findByIdAndUpdate(community._id, {
      $pull: { members: req.user._id },
    });
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { joinedCommunities: community._id },
    });

    const updated = await Community.findById(community._id);
    res.json({
      message: `Left ${community.name}.`,
      memberCount: updated.members.length,
      isMember: false,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
