const express = require('express');
const User = require('../models/User');
const Community = require('../models/Community');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Message = require('../models/Message');
const Project = require('../models/Project');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All admin routes require Admin role
router.use(protect, authorize('Admin'));

// GET /api/admin/stats
router.get('/stats', async (_req, res, next) => {
  try {
    const [
      totalUsers,
      proUsers,
      totalCommunities,
      totalPosts,
      totalComments,
      totalMessages,
      totalProjects,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'ProMember' }),
      Community.countDocuments(),
      Post.countDocuments(),
      Comment.countDocuments(),
      Message.countDocuments(),
      Project.countDocuments(),
    ]);

    res.json({
      stats: {
        totalUsers,
        proUsers,
        totalCommunities,
        totalPosts,
        totalComments,
        totalMessages,
        totalProjects,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/users
router.get('/users', async (_req, res, next) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/users/:id/role
router.put('/users/:id/role', async (req, res, next) => {
  try {
    const { role } = req.body;
    const allowedRoles = ['FreeMember', 'ProMember', 'Admin'];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ message: 'Invalid role specified.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    user.role = role;
    user.subscriptionStatus = role === 'ProMember' ? 'active' : role === 'Admin' ? 'active' : 'free';
    await user.save();

    res.json({ user: user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
