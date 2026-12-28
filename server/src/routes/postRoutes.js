const express = require('express');
const mongoose = require('mongoose');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Community = require('../models/Community');
const User = require('../models/User');
const { protect, optionalAuth, requireProOrAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { uploadImageBuffer } = require('../config/cloudinary');
const { cleanRichText, stripHtml } = require('../utils/sanitizeHtml');
const { POINTS, awardPoints } = require('../utils/reputation');

const router = express.Router();

// POST /api/posts/upload-image (inline Quill image upload)
router.post(
  '/upload-image',
  protect,
  requireProOrAdmin,
  upload.single('image'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No image file provided.' });
      }
      const url = await uploadImageBuffer(req.file, req);
      res.json({ url });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/posts
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { community, search, sort = 'newest', page = 1, limit = 12, joinedOnly } = req.query;
    const filter = {};

    if (community) {
      if (mongoose.Types.ObjectId.isValid(community)) {
        filter.community = community;
      } else {
        const commDoc = await Community.findOne({ slug: community.toLowerCase() }).select('_id isProOnly');
        if (!commDoc) return res.json({ posts: [], total: 0, page: 1, pages: 0 });
        filter.community = commDoc._id;
      }
    } else if (joinedOnly === 'true' && req.user) {
      filter.community = { $in: req.user.joinedCommunities || [] };
    }

    // Hide posts from Pro-only tribes if viewer lacks Pro access
    const hasPro = req.user ? req.user.hasProAccess() : false;
    if (!hasPro) {
      const proCommunities = await Community.find({ isProOnly: true }).select('_id');
      const proIds = proCommunities.map((c) => c._id.toString());
      if (
        filter.community &&
        !filter.community.$in &&
        !filter.community.$nin &&
        proIds.includes(filter.community.toString())
      ) {
        return res.status(403).json({
          message: 'Upgrade to Pro to view discussions inside Pro-exclusive Tribes.',
          code: 'PRO_REQUIRED',
        });
      }
      if (filter.community && filter.community.$in) {
        filter.community.$in = filter.community.$in.filter((id) => !proIds.includes(id.toString()));
      } else if (!filter.community && proIds.length > 0) {
        filter.community = { $nin: proCommunities.map((c) => c._id) };
      }
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { excerpt: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Math.max(1, Number(page)) - 1) * Math.min(50, Number(limit));
    const sortQuery =
      sort === 'popular'
        ? { isPinned: -1, commentCount: -1, createdAt: -1 }
        : { isPinned: -1, createdAt: -1 };

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .populate('author', 'name avatar headline role reputationPoints badges')
        .populate('community', 'name slug accentColor isProOnly category')
        .sort(sortQuery)
        .skip(skip)
        .limit(Math.min(50, Number(limit)))
        .lean(),
      Post.countDocuments(filter),
    ]);

    const userId = req.user?._id?.toString();
    const savedSet = new Set((req.user?.savedPosts || []).map((id) => id.toString()));
    const enriched = posts.map((p) => ({
      ...p,
      likeCount: p.likes?.length || 0,
      isLiked: userId ? p.likes?.some((l) => l.toString() === userId) : false,
      isSaved: savedSet.has(p._id.toString()),
    }));

    res.json({
      posts: enriched,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/posts/saved/me — list current user's bookmarked posts
router.get('/saved/me', protect, async (req, res, next) => {
  try {
    const savedIds = req.user.savedPosts || [];
    if (savedIds.length === 0) {
      return res.json({ posts: [] });
    }

    const filter = { _id: { $in: savedIds } };
    if (!req.user.hasProAccess()) {
      const proCommunities = await Community.find({ isProOnly: true }).select('_id');
      if (proCommunities.length > 0) {
        filter.community = { $nin: proCommunities.map((c) => c._id) };
      }
    }

    const posts = await Post.find(filter)
      .populate('author', 'name avatar headline role reputationPoints badges')
      .populate('community', 'name slug accentColor isProOnly category')
      .sort({ createdAt: -1 })
      .lean();

    const userId = req.user._id.toString();
    res.json({
      posts: posts.map((p) => ({
        ...p,
        likeCount: p.likes?.length || 0,
        isLiked: p.likes?.some((l) => l.toString() === userId) || false,
        isSaved: true,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/posts/:id
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'name avatar headline role bio location reputationPoints badges')
      .populate('community', 'name slug accentColor isProOnly category description')
      .lean();

    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    if (post.community?.isProOnly && (!req.user || !req.user.hasProAccess())) {
      return res.status(403).json({
        message: 'Upgrade to Pro to view posts inside Pro-exclusive Tribes.',
        code: 'PRO_REQUIRED',
      });
    }

    const userId = req.user?._id?.toString();
    const isSaved = (req.user?.savedPosts || []).some((sid) => sid.toString() === post._id.toString());
    res.json({
      post: {
        ...post,
        likeCount: post.likes?.length || 0,
        isLiked: userId ? post.likes?.some((l) => l.toString() === userId) : false,
        isSaved,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/posts (ProMember or Admin)
router.post(
  '/',
  protect,
  requireProOrAdmin,
  upload.single('image'),
  async (req, res, next) => {
    try {
      const { title, content, communityId, tags } = req.body;
      if (!title || !content || !communityId) {
        return res.status(400).json({ message: 'Title, content, and community are required.' });
      }

      const community = await Community.findById(communityId);
      if (!community) {
        return res.status(404).json({ message: 'Selected community does not exist.' });
      }

      const sanitized = cleanRichText(content);
      const imageUrl = req.file ? await uploadImageBuffer(req.file, req) : req.body.image || '';

      const parsedTags = Array.isArray(tags)
        ? tags
        : typeof tags === 'string'
          ? tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean)
          : [];

      const post = await Post.create({
        title: title.trim(),
        content: sanitized,
        excerpt: stripHtml(sanitized),
        image: imageUrl || '',
        author: req.user._id,
        community: community._id,
        tags: parsedTags.slice(0, 5),
      });

      await Community.findByIdAndUpdate(community._id, {
        $inc: { postCount: 1 },
        $addToSet: { members: req.user._id },
      });

      await awardPoints({
        userId: req.user._id,
        points: POINTS.POST_CREATED,
        action: 'POST_CREATED',
        description: `Published post "${post.title.slice(0, 60)}"`,
        statField: 'postsCreated',
        statDelta: 1,
      });

      const populated = await Post.findById(post._id)
        .populate('author', 'name avatar headline role reputationPoints badges')
        .populate('community', 'name slug accentColor isProOnly category')
        .lean();

      res.status(201).json({
        post: { ...populated, likeCount: 0, isLiked: false },
      });
    } catch (err) {
      next(err);
    }
  }
);

// PUT /api/posts/:id (Author or Admin)
router.put('/:id', protect, upload.single('image'), async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const isOwner = post.author.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'You can only edit your own posts.' });
    }

    const { title, content, tags, removeImage, isPinned } = req.body;
    if (title !== undefined) post.title = title.trim();
    if (content !== undefined) {
      post.content = cleanRichText(content);
      post.excerpt = stripHtml(post.content);
    }
    if (tags !== undefined) {
      post.tags = (Array.isArray(tags) ? tags : String(tags).split(','))
        .map((t) => String(t).trim().toLowerCase())
        .filter(Boolean)
        .slice(0, 5);
    }
    if (req.file) {
      post.image = await uploadImageBuffer(req.file, req);
    } else if (removeImage === 'true') {
      post.image = '';
    }
    if (isPinned !== undefined && req.user.role === 'Admin') {
      post.isPinned = Boolean(isPinned);
    }

    await post.save();
    const populated = await Post.findById(post._id)
      .populate('author', 'name avatar headline role')
      .populate('community', 'name slug accentColor isProOnly category')
      .lean();

    res.json({
      post: {
        ...populated,
        likeCount: populated.likes.length,
        isLiked: populated.likes.some((l) => l.toString() === req.user._id.toString()),
      },
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/posts/:id (Author or Admin)
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const isOwner = post.author.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'You can only delete your own posts.' });
    }

    await Comment.deleteMany({ post: post._id });
    await Community.findByIdAndUpdate(post.community, { $inc: { postCount: -1 } });
    await User.updateMany({ savedPosts: post._id }, { $pull: { savedPosts: post._id } });
    await post.deleteOne();

    res.json({ message: 'Post deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

// POST /api/posts/:id/like
router.post('/:id/like', protect, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const userId = req.user._id.toString();
    const idx = post.likes.findIndex((id) => id.toString() === userId);
    const isNowLiked = idx === -1;
    if (isNowLiked) {
      post.likes.push(req.user._id);
    } else {
      post.likes.splice(idx, 1);
    }
    await post.save();

    // Reward helpful post authors (no self-like farming)
    if (post.author.toString() !== userId) {
      await awardPoints({
        userId: post.author,
        points: isNowLiked ? POINTS.POST_LIKED : -POINTS.POST_LIKED,
        action: 'POST_LIKED',
        description: isNowLiked
          ? `Helpful like on "${post.title.slice(0, 50)}"`
          : `Like removed on "${post.title.slice(0, 50)}"`,
        statField: 'helpfulLikesReceived',
        statDelta: isNowLiked ? 1 : -1,
      });
    }

    res.json({
      likeCount: post.likes.length,
      isLiked: isNowLiked,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/posts/:id/save — toggle bookmark
router.post('/:id/save', protect, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).select('_id community').populate('community', 'isProOnly');
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }
    if (post.community?.isProOnly && !req.user.hasProAccess()) {
      return res.status(403).json({
        message: 'Upgrade to Pro to bookmark posts from Pro-exclusive Tribes.',
        code: 'PRO_REQUIRED',
      });
    }

    const user = await User.findById(req.user._id);
    const exists = (user.savedPosts || []).some((sid) => sid.toString() === post._id.toString());
    if (exists) {
      user.savedPosts = user.savedPosts.filter((sid) => sid.toString() !== post._id.toString());
    } else {
      user.savedPosts.push(post._id);
    }
    await user.save();

    res.json({ isSaved: !exists, savedCount: user.savedPosts.length });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
