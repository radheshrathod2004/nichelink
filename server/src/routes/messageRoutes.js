const express = require('express');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const User = require('../models/User');
const { protect, requireProOrAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/messages/conversations
router.get('/conversations', protect, async (req, res, next) => {
  try {
    const userId = req.user._id;
    const conversations = await Conversation.find({ participants: userId })
      .populate('participants', 'name avatar headline role')
      .populate({
        path: 'lastMessage',
        select: 'text sender recipient readAt createdAt',
      })
      .sort({ updatedAt: -1 })
      .lean();

    const unreadAgg = await Message.aggregate([
      { $match: { recipient: userId, readAt: null } },
      { $group: { _id: '$conversation', count: { $sum: 1 } } },
    ]);
    const unreadMap = new Map(unreadAgg.map((u) => [u._id.toString(), u.count]));

    const enriched = conversations.map((c) => {
      const peer = c.participants.find((p) => p._id.toString() !== userId.toString());
      return {
        ...c,
        peer: peer || null,
        unreadCount: unreadMap.get(c._id.toString()) || 0,
      };
    });

    const totalUnread = unreadAgg.reduce((sum, u) => sum + u.count, 0);
    res.json({ conversations: enriched, totalUnread });
  } catch (err) {
    next(err);
  }
});

// GET /api/messages/conversation/:userId - get or create conversation & load history
router.get('/conversation/:userId', protect, requireProOrAdmin, async (req, res, next) => {
  try {
    const targetId = req.params.userId;
    if (targetId === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot start a conversation with yourself.' });
    }

    const peer = await User.findById(targetId).select('name avatar headline role location');
    if (!peer) {
      return res.status(404).json({ message: 'Recipient not found.' });
    }

    let conversation = await Conversation.findOne({
      participants: { $all: [req.user._id, targetId], $size: 2 },
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [req.user._id, targetId],
      });
    }

    const messages = await Message.find({ conversation: conversation._id })
      .populate('sender', 'name avatar role')
      .sort({ createdAt: 1 })
      .limit(200)
      .lean();

    // Mark incoming messages as read
    await Message.updateMany(
      { conversation: conversation._id, recipient: req.user._id, readAt: null },
      { $set: { readAt: new Date() } }
    );

    res.json({ conversation, peer, messages });
  } catch (err) {
    next(err);
  }
});

// POST /api/messages (REST fallback + real-time emit)
router.post('/', protect, requireProOrAdmin, async (req, res, next) => {
  try {
    const { recipientId, text } = req.body;
    if (!recipientId || !text?.trim()) {
      return res.status(400).json({ message: 'Recipient and message text are required.' });
    }

    if (recipientId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot send a message to yourself.' });
    }

    const recipient = await User.findById(recipientId).select('_id');
    if (!recipient) {
      return res.status(404).json({ message: 'Recipient not found.' });
    }

    let conversation = await Conversation.findOne({
      participants: { $all: [req.user._id, recipientId], $size: 2 },
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [req.user._id, recipientId],
      });
    }

    const message = await Message.create({
      conversation: conversation._id,
      sender: req.user._id,
      recipient: recipientId,
      text: text.trim(),
    });

    conversation.lastMessage = message._id;
    conversation.updatedAt = new Date();
    await conversation.save();

    const populated = await Message.findById(message._id)
      .populate('sender', 'name avatar role')
      .lean();

    const io = req.app.get('io');
    if (io) {
      io.to(`user:${recipientId}`).to(`user:${req.user._id}`).emit('new_message', {
        conversationId: conversation._id.toString(),
        message: populated,
      });
    }

    res.status(201).json({ conversationId: conversation._id, message: populated });
  } catch (err) {
    next(err);
  }
});

// PUT /api/messages/read/:conversationId
router.put('/read/:conversationId', protect, requireProOrAdmin, async (req, res, next) => {
  try {
    await Message.updateMany(
      {
        conversation: req.params.conversationId,
        recipient: req.user._id,
        readAt: null,
      },
      { $set: { readAt: new Date() } }
    );
    res.json({ message: 'Marked as read.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
