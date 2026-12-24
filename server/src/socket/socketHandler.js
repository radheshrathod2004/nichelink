const User = require('../models/User');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const { verifyToken } = require('../utils/generateToken');

// Track online users: userId -> Set of socketIds
const onlineUsers = new Map();

const setupSocket = (io) => {
  // Authenticate every socket handshake via JWT
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        (socket.handshake.headers?.authorization || '').replace('Bearer ', '');

      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = verifyToken(token);
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.user = user;
      next();
    } catch (_err) {
      next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();

    // Join personal room for instant message delivery & notifications
    socket.join(`user:${userId}`);

    // Track online status
    if (!onlineUsers.has(userId)) {
      onlineUsers.set(userId, new Set());
    }
    onlineUsers.get(userId).add(socket.id);
    io.emit('online_users', Array.from(onlineUsers.keys()));

    // Optional explicit conversation rooms
    socket.on('join_conversation', (conversationId) => {
      if (conversationId) socket.join(`conv:${conversationId}`);
    });

    socket.on('leave_conversation', (conversationId) => {
      if (conversationId) socket.leave(`conv:${conversationId}`);
    });

    // Real-time direct message sending with server-side Pro check
    socket.on('send_message', async ({ recipientId, text }, callback) => {
      try {
        const freshUser = await User.findById(userId);
        if (!freshUser || !freshUser.hasProAccess()) {
          if (callback) {
            callback({
              error: 'Sending direct messages requires NicheLink Pro.',
              code: 'PRO_REQUIRED',
            });
          }
          return;
        }

        if (!recipientId || !text?.trim()) {
          if (callback) callback({ error: 'Recipient and message text are required.' });
          return;
        }
        if (recipientId === userId) {
          if (callback) callback({ error: 'Cannot send a message to yourself.' });
          return;
        }
        const recipient = await User.findById(recipientId).select('_id');
        if (!recipient) {
          if (callback) callback({ error: 'Recipient not found.' });
          return;
        }

        let conversation = await Conversation.findOne({
          participants: { $all: [userId, recipientId], $size: 2 },
        });

        if (!conversation) {
          conversation = await Conversation.create({
            participants: [userId, recipientId],
          });
        }

        const message = await Message.create({
          conversation: conversation._id,
          sender: userId,
          recipient: recipientId,
          text: text.trim().slice(0, 2000),
        });

        conversation.lastMessage = message._id;
        conversation.updatedAt = new Date();
        await conversation.save();

        const populated = await Message.findById(message._id)
          .populate('sender', 'name avatar role')
          .lean();

        const payload = {
          conversationId: conversation._id.toString(),
          message: populated,
        };

        // Emit instantly to both participants
        io.to(`user:${recipientId}`).to(`user:${userId}`).emit('new_message', payload);

        if (callback) callback({ ok: true, ...payload });
      } catch (err) {
        console.error('Socket send_message error:', err.message);
        if (callback) callback({ error: 'Failed to send message.' });
      }
    });

    // Typing indicators
    socket.on('typing', ({ conversationId, recipientId }) => {
      if (recipientId) {
        io.to(`user:${recipientId}`).emit('user_typing', { conversationId, userId });
      }
    });

    socket.on('stop_typing', ({ conversationId, recipientId }) => {
      if (recipientId) {
        io.to(`user:${recipientId}`).emit('user_stop_typing', { conversationId, userId });
      }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      const sockets = onlineUsers.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          onlineUsers.delete(userId);
        }
      }
      io.emit('online_users', Array.from(onlineUsers.keys()));
    });
  });
};

module.exports = setupSocket;
