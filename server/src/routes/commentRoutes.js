const express = require('express');
const Comment = require('../models/Comment');
const Post = require('../models/Post');
const { protect, optionalAuth, requireProOrAdmin } = require('../middleware/auth');
const { POINTS, awardPoints } = require('../utils/reputation');

const router = express.Router();

// Helper to build a nested comment tree from flat list
const buildTree = (comments, userId) => {
  const map = new Map();
  const roots = [];

  for (const c of comments) {
    map.set(c._id.toString(), {
      ...c,
      likeCount: c.likes?.length || 0,
      isLiked: userId ? c.likes?.some((l) => l.toString() === userId) : false,
      replies: [],
    });
  }

  for (const c of comments) {
    const node = map.get(c._id.toString());
    if (c.parentComment && map.has(c.parentComment.toString())) {
      map.get(c.parentComment.toString()).replies.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
};

// Recursively collect descendant comment IDs for cascade deletion
const collectDescendants = async (commentId) => {
  const children = await Comment.find({ parentComment: commentId }).select('_id');
  let ids = [];
  for (const child of children) {
    ids.push(child._id);
    const sub = await collectDescendants(child._id);
    ids = ids.concat(sub);
  }
  return ids;
};

// GET /api/comments/post/:postId
router.get('/post/:postId', optionalAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.postId)
      .select('community')
      .populate('community', 'isProOnly');
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }
    if (post.community?.isProOnly && (!req.user || !req.user.hasProAccess())) {
      return res.status(403).json({
        message: 'Upgrade to Pro to view discussions inside Pro-exclusive Tribes.',
        code: 'PRO_REQUIRED',
      });
    }

    const comments = await Comment.find({ post: req.params.postId })
      .populate('author', 'name avatar headline role reputationPoints badges')
      .sort({ createdAt: 1 })
      .lean();

    const tree = buildTree(comments, req.user?._id?.toString());
    res.json({ comments: tree, total: comments.length });
  } catch (err) {
    next(err);
  }
});

// POST /api/comments (ProMember or Admin)
router.post('/', protect, requireProOrAdmin, async (req, res, next) => {
  try {
    const { postId, content, parentCommentId } = req.body;
    if (!postId || !content?.trim()) {
      return res.status(400).json({ message: 'Post ID and comment content are required.' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    if (parentCommentId) {
      const parent = await Comment.findOne({ _id: parentCommentId, post: postId });
      if (!parent) {
        return res.status(404).json({ message: 'Parent comment not found.' });
      }
    }

    const comment = await Comment.create({
      content: content.trim(),
      author: req.user._id,
      post: postId,
      parentComment: parentCommentId || null,
    });

    await Post.findByIdAndUpdate(postId, { $inc: { commentCount: 1 } });

    await awardPoints({
      userId: req.user._id,
      points: POINTS.COMMENT_CREATED,
      action: 'COMMENT_CREATED',
      description: parentCommentId
        ? `Answered a thread on "${post.title.slice(0, 50)}"`
        : `Commented on "${post.title.slice(0, 50)}"`,
      statField: 'commentsCreated',
      statDelta: 1,
    });

    const populated = await Comment.findById(comment._id)
      .populate('author', 'name avatar headline role reputationPoints badges')
      .lean();

    res.status(201).json({
      comment: { ...populated, likeCount: 0, isLiked: false, replies: [] },
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/comments/:id (Author or Admin)
router.put('/:id', protect, async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    if (comment.author.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'You can only edit your own comments.' });
    }

    if (!req.body.content?.trim()) {
      return res.status(400).json({ message: 'Comment cannot be empty.' });
    }

    comment.content = req.body.content.trim();
    await comment.save();

    const populated = await Comment.findById(comment._id)
      .populate('author', 'name avatar headline role')
      .lean();

    res.json({ comment: populated });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/comments/:id (Author or Admin)
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    if (comment.author.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'You can only delete your own comments.' });
    }

    const descendants = await collectDescendants(comment._id);
    const allIds = [comment._id, ...descendants];

    await Comment.deleteMany({ _id: { $in: allIds } });
    await Post.findByIdAndUpdate(comment.post, { $inc: { commentCount: -allIds.length } });

    res.json({ message: 'Comment deleted.', deletedCount: allIds.length });
  } catch (err) {
    next(err);
  }
});

// POST /api/comments/:id/like
router.post('/:id/like', protect, async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    const userId = req.user._id.toString();
    const idx = comment.likes.findIndex((id) => id.toString() === userId);
    const isNowLiked = idx === -1;
    if (isNowLiked) comment.likes.push(req.user._id);
    else comment.likes.splice(idx, 1);

    await comment.save();

    // Reward helpful answers (no self-like farming)
    if (comment.author.toString() !== userId) {
      await awardPoints({
        userId: comment.author,
        points: isNowLiked ? POINTS.COMMENT_LIKED : -POINTS.COMMENT_LIKED,
        action: 'COMMENT_LIKED',
        description: isNowLiked ? 'Helpful answer upvoted' : 'Upvote removed on answer',
        statField: 'helpfulLikesReceived',
        statDelta: isNowLiked ? 1 : -1,
      });
    }

    res.json({ likeCount: comment.likes.length, isLiked: isNowLiked });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
module.exports.buildTree = buildTree;
