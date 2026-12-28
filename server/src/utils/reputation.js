const User = require('../models/User');
const ReputationEvent = require('../models/ReputationEvent');

const POINTS = {
  POST_CREATED: 10,
  COMMENT_CREATED: 5,
  POST_LIKED: 3,
  COMMENT_LIKED: 2,
  ROADMAP_STEP_COMPLETED: 5,
  PROJECT_POSTED: 8,
};

const BADGE_CATALOG = [
  {
    id: 'Beginner Contributor',
    name: 'Beginner Contributor',
    description: 'Earned your first 10 reputation points or published a contribution.',
    requirement: '10+ points',
    color: 'teal',
  },
  {
    id: 'Problem Solver',
    name: 'Problem Solver',
    description: 'Actively answered discussions with at least 3 replies or reached 25 points.',
    requirement: '3+ replies or 25+ points',
    color: 'indigo',
  },
  {
    id: 'Top Mentor',
    name: 'Top Mentor',
    description: 'Recognized for helpful insights with 5+ likes received or 60+ points.',
    requirement: '5+ likes received or 60+ points',
    color: 'violet',
  },
  {
    id: 'Community Leader',
    name: 'Community Leader',
    description: 'A pillar of NicheLink with 100+ points or consistent multi-sector impact.',
    requirement: '100+ points',
    color: 'amber',
  },
];

/**
 * Pure badge evaluation function — safe to unit-test without MongoDB.
 */
const evaluateBadges = ({ reputationPoints = 0, contributionStats = {}, role = 'FreeMember' }) => {
  const posts = contributionStats.postsCreated || 0;
  const comments = contributionStats.commentsCreated || 0;
  const likes = contributionStats.helpfulLikesReceived || 0;
  const badges = [];

  if (reputationPoints >= 10 || posts + comments >= 1) {
    badges.push('Beginner Contributor');
  }
  if (comments >= 3 || reputationPoints >= 25) {
    badges.push('Problem Solver');
  }
  if (likes >= 5 || reputationPoints >= 60) {
    badges.push('Top Mentor');
  }
  if (reputationPoints >= 100 || (posts >= 5 && likes >= 5) || role === 'Admin') {
    badges.push('Community Leader');
  }
  return badges;
};

/**
 * Award (or subtract on unlike/uncheck) reputation points, log a weekly event,
 * update contribution stats, and auto-unlock earned badges.
 */
const awardPoints = async ({
  userId,
  points,
  action,
  description,
  statField = null,
  statDelta = 1,
}) => {
  if (!userId || !points) return null;

  try {
    const user = await User.findById(userId);
    if (!user) return null;

    user.reputationPoints = Math.max(0, (user.reputationPoints || 0) + points);
    if (!user.contributionStats) {
      user.contributionStats = {
        postsCreated: 0,
        commentsCreated: 0,
        helpfulLikesReceived: 0,
        roadmapStepsDone: 0,
      };
    }
    if (statField && statField in user.contributionStats) {
      user.contributionStats[statField] = Math.max(
        0,
        (user.contributionStats[statField] || 0) + statDelta
      );
    }

    user.badges = evaluateBadges({
      reputationPoints: user.reputationPoints,
      contributionStats: user.contributionStats,
      role: user.role,
    });

    await user.save();

    await ReputationEvent.create({
      user: user._id,
      points,
      action,
      description: String(description || action).slice(0, 160),
    });

    return {
      reputationPoints: user.reputationPoints,
      badges: user.badges,
      contributionStats: user.contributionStats,
    };
  } catch (err) {
    console.error('Reputation update warning:', err.message);
    return null;
  }
};

module.exports = { POINTS, BADGE_CATALOG, evaluateBadges, awardPoints };
