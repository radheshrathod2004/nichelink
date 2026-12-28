const express = require('express');
const User = require('../models/User');
const ReputationEvent = require('../models/ReputationEvent');
const { protect, optionalAuth } = require('../middleware/auth');
const { POINTS, BADGE_CATALOG } = require('../utils/reputation');

const router = express.Router();

// Helper: aggregate points earned in the last 7 days per user
const getWeeklyPointsMap = async () => {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const rows = await ReputationEvent.aggregate([
    { $match: { createdAt: { $gte: weekAgo } } },
    { $group: { _id: '$user', weeklyPoints: { $sum: '$points' } } },
  ]);
  return new Map(rows.map((r) => [r._id.toString(), Math.max(0, r.weeklyPoints)]));
};

// GET /api/reputation/leaderboard?period=weekly|alltime
router.get('/leaderboard', optionalAuth, async (req, res, next) => {
  try {
    const period = req.query.period === 'alltime' ? 'alltime' : 'weekly';
    const [users, weeklyMap] = await Promise.all([
      User.find()
        .select('name avatar headline location role reputationPoints badges contributionStats')
        .lean(),
      getWeeklyPointsMap(),
    ]);

    const ranked = users
      .map((u) => {
        const weeklyPoints = weeklyMap.get(u._id.toString()) || 0;
        return {
          ...u,
          reputationPoints: u.reputationPoints || 0,
          weeklyPoints,
          periodPoints: period === 'weekly' ? weeklyPoints : u.reputationPoints || 0,
          badges: u.badges || [],
          contributionStats: u.contributionStats || {
            postsCreated: 0,
            commentsCreated: 0,
            helpfulLikesReceived: 0,
            roadmapStepsDone: 0,
          },
        };
      })
      .sort((a, b) => {
        if (b.periodPoints !== a.periodPoints) return b.periodPoints - a.periodPoints;
        return b.reputationPoints - a.reputationPoints;
      })
      .map((u, idx) => ({ ...u, rank: idx + 1 }));

    const me = req.user
      ? ranked.find((u) => u._id.toString() === req.user._id.toString()) || null
      : null;

    // Only list users who have actually earned real points in the selected period
    const earned = ranked.filter((u) => u.periodPoints > 0);

    res.json({
      period,
      leaderboard: earned.slice(0, 25),
      me,
      pointRules: POINTS,
      badgeCatalog: BADGE_CATALOG,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/reputation/me — current user's score, badges & recent event history
router.get('/me', protect, async (req, res, next) => {
  try {
    const [user, weeklyMap, recentEvents] = await Promise.all([
      User.findById(req.user._id)
        .select('name avatar role reputationPoints badges contributionStats')
        .lean(),
      getWeeklyPointsMap(),
      ReputationEvent.find({ user: req.user._id })
        .sort({ createdAt: -1 })
        .limit(20)
        .lean(),
    ]);

    const weeklyPoints = weeklyMap.get(req.user._id.toString()) || 0;
    const allUsers = await User.countDocuments({
      reputationPoints: { $gt: user.reputationPoints || 0 },
    });

    res.json({
      reputationPoints: user.reputationPoints || 0,
      weeklyPoints,
      rank: allUsers + 1,
      badges: user.badges || [],
      contributionStats: user.contributionStats || {
        postsCreated: 0,
        commentsCreated: 0,
        helpfulLikesReceived: 0,
        roadmapStepsDone: 0,
      },
      recentEvents,
      pointRules: POINTS,
      badgeCatalog: BADGE_CATALOG,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
