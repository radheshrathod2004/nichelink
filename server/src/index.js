require('dotenv').config();
const express = require('express');
const http = require('http');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { Server } = require('socket.io');

const connectDB = require('./config/db');
const { isCloudinaryConfigured } = require('./config/cloudinary');
const { isStripeConfigured } = require('./config/stripe');
const setupSocket = require('./socket/socketHandler');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const communityRoutes = require('./routes/communityRoutes');
const postRoutes = require('./routes/postRoutes');
const commentRoutes = require('./routes/commentRoutes');
const messageRoutes = require('./routes/messageRoutes');
const projectRoutes = require('./routes/projectRoutes');
const { router: subscriptionRoutes, webhookHandler } = require('./routes/subscriptionRoutes');
const adminRoutes = require('./routes/adminRoutes');
const docsRoutes = require('./routes/docsRoutes');
const portalRoutes = require('./routes/portalRoutes');
const roadmapRoutes = require('./routes/roadmapRoutes');
const reputationRoutes = require('./routes/reputationRoutes');

// Connect MongoDB
connectDB();

const app = express();
const server = http.createServer(app);

// CORS Origins
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''));

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
};

// Socket.io Setup
const io = new Server(server, {
  cors: corsOptions,
});
app.set('io', io);
setupSocket(io);

// Security & Logging Middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors(corsOptions));
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Stripe Webhook MUST receive raw body before express.json()
app.post(
  '/api/subscriptions/webhook',
  express.raw({ type: 'application/json' }),
  webhookHandler
);

app.use(express.json({ limit: '4mb' }));
app.use(express.urlencoded({ extended: true, limit: '4mb' }));

// Light rate limiting for API routes
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);

// Serve local uploaded images when Cloudinary isn't configured
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health & feature status endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'NicheLink API',
    timestamp: new Date().toISOString(),
    features: {
      stripeMode: isStripeConfigured ? 'stripe_sandbox' : 'local_sandbox_simulator',
      mediaStorage: isCloudinaryConfigured ? 'cloudinary' : 'local_uploads',
    },
  });
});

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/communities', communityRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/docs', docsRoutes);
app.use('/api/portals', portalRoutes);
app.use('/api/roadmaps', roadmapRoutes);
app.use('/api/reputation', reputationRoutes);

// 404 handler
app.use('/api/*', (_req, res) => {
  res.status(404).json({ message: 'API endpoint not found.' });
});

// Global error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`NicheLink server running on http://localhost:${PORT}`);
  console.log(
    `Payments: ${isStripeConfigured ? 'Stripe Sandbox' : 'Local Sandbox Simulator'} | Media: ${
      isCloudinaryConfigured ? 'Cloudinary' : 'Local /uploads'
    }`
  );
});
