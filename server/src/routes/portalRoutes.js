const express = require('express');
const mongoose = require('mongoose');
const SectorPortal = require('../models/SectorPortal');
const Community = require('../models/Community');
const Post = require('../models/Post');
const Project = require('../models/Project');
const User = require('../models/User');
const { protect, optionalAuth, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/portals — list all sector portals with live counts
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { group, search } = req.query;
    const filter = {};
    if (group && group !== 'All') filter.group = group;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { tagline: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { featuredTools: { $regex: search, $options: 'i' } },
      ];
    }

    const portals = await SectorPortal.find(filter).sort({ order: 1, name: 1 }).lean();

    const [communities, openProjects, userCounts] = await Promise.all([
      Community.find({ sector: { $ne: null } })
        .select('sector members postCount')
        .lean(),
      Project.aggregate([
        { $match: { sector: { $ne: null }, status: 'open' } },
        { $group: { _id: '$sector', count: { $sum: 1 } } },
      ]),
      User.aggregate([
        { $match: { sector: { $ne: null } } },
        { $group: { _id: '$sector', count: { $sum: 1 } } },
      ]),
    ]);

    const projectMap = new Map(openProjects.map((p) => [p._id.toString(), p.count]));
    const memberMap = new Map(userCounts.map((u) => [u._id.toString(), u.count]));

    const enriched = portals.map((portal) => {
      const pid = portal._id.toString();
      const linkedTribes = communities.filter((c) => c.sector?.toString() === pid);
      const tribeMemberSet = new Set();
      let postCount = 0;
      for (const t of linkedTribes) {
        postCount += t.postCount || 0;
        for (const m of t.members || []) tribeMemberSet.add(m.toString());
      }
      return {
        ...portal,
        tribeCount: linkedTribes.length,
        postCount,
        projectCount: projectMap.get(pid) || 0,
        memberCount: Math.max(memberMap.get(pid) || 0, tribeMemberSet.size),
      };
    });

    res.json({ portals: enriched });
  } catch (err) {
    next(err);
  }
});

// GET /api/portals/:idOrSlug — full working sector hub payload
router.get('/:idOrSlug', optionalAuth, async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const query = mongoose.Types.ObjectId.isValid(idOrSlug)
      ? { _id: idOrSlug }
      : { slug: idOrSlug.toLowerCase() };

    const portal = await SectorPortal.findOne(query).lean();
    if (!portal) {
      return res.status(404).json({ message: 'Sector portal not found.' });
    }

    const userId = req.user?._id?.toString();
    const hasPro = req.user ? req.user.hasProAccess() : false;

    const rawTribes = await Community.find({ sector: portal._id })
      .sort({ postCount: -1, createdAt: -1 })
      .lean();

    const tribes = rawTribes.map((t) => ({
      ...t,
      memberCount: t.members?.length || 0,
      isMember: userId ? t.members?.some((m) => m.toString() === userId) : false,
    }));

    // Exclude Pro-only Tribe posts when viewer lacks Pro access
    const accessibleTribeIds = tribes
      .filter((t) => !t.isProOnly || hasPro)
      .map((t) => t._id);

    const [rawPosts, rawProjects, directMembers] = await Promise.all([
      Post.find({ community: { $in: accessibleTribeIds } })
        .populate('author', 'name avatar headline role reputationPoints badges')
        .populate('community', 'name slug accentColor isProOnly category')
        .sort({ isPinned: -1, createdAt: -1 })
        .limit(12)
        .lean(),
      Project.find({ sector: portal._id })
        .populate('postedBy', 'name avatar headline role')
        .populate('community', 'name slug accentColor')
        .sort({ status: -1, createdAt: -1 })
        .lean(),
      User.find({ sector: portal._id })
        .select('name avatar headline location role skills')
        .sort({ role: -1, name: 1 })
        .limit(24)
        .lean(),
    ]);

    // Also include members participating in this sector's Tribes
    const tribeMemberIds = new Set(directMembers.map((m) => m._id.toString()));
    for (const t of rawTribes) {
      for (const mid of t.members || []) tribeMemberIds.add(mid.toString());
    }

    const members =
      directMembers.length >= 4
        ? directMembers
        : await User.find({ _id: { $in: Array.from(tribeMemberIds) } })
            .select('name avatar headline location role skills')
            .sort({ role: -1, name: 1 })
            .limit(24)
            .lean();

    const posts = rawPosts.map((p) => ({
      ...p,
      likeCount: p.likes?.length || 0,
      isLiked: userId ? p.likes?.some((l) => l.toString() === userId) : false,
    }));

    const projects = rawProjects.map((p) => ({
      ...p,
      applicantCount: p.applicants?.length || 0,
      hasApplied: userId
        ? p.applicants?.some((a) => a.user?.toString() === userId)
        : false,
      applicants: [],
    }));

    res.json({
      portal: {
        ...portal,
        tribeCount: tribes.length,
        postCount: tribes.reduce((sum, t) => sum + (t.postCount || 0), 0),
        openProjectCount: projects.filter((p) => p.status === 'open').length,
        memberCount: members.length,
      },
      tribes,
      posts,
      projects,
      members,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/portals (Admin only)
router.post('/', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const {
      name,
      group,
      tagline,
      description,
      accentColor,
      icon,
      avgRateRange,
      remoteDemand,
      highlights,
      featuredTools,
    } = req.body;

    if (!name || !tagline || !description) {
      return res
        .status(400)
        .json({ message: 'Name, tagline, and description are required.' });
    }

    const portal = await SectorPortal.create({
      name: name.trim(),
      group: group || 'Tech & Digital',
      tagline: tagline.trim(),
      description: description.trim(),
      accentColor: accentColor || '#4f46e5',
      icon: icon || 'briefcase',
      avgRateRange: avgRateRange || '$60–$120 / hr',
      remoteDemand: remoteDemand || 'High',
      highlights: Array.isArray(highlights) ? highlights.filter(Boolean) : [],
      featuredTools: Array.isArray(featuredTools) ? featuredTools.filter(Boolean) : [],
    });

    res.status(201).json({ portal });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/portals/:id (Admin only)
router.delete('/:id', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const portal = await SectorPortal.findById(req.params.id);
    if (!portal) {
      return res.status(404).json({ message: 'Sector portal not found.' });
    }
    await Community.updateMany({ sector: portal._id }, { $set: { sector: null } });
    await Project.updateMany({ sector: portal._id }, { $set: { sector: null } });
    await User.updateMany({ sector: portal._id }, { $set: { sector: null } });
    await portal.deleteOne();
    res.json({ message: 'Sector portal removed.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
