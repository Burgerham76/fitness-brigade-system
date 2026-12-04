import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import prisma from './config/prisma.js';
import authRoutes from './routes/auth.js';
import attendanceRoutes from './routes/attendance.js';
import paymentRoutes from './routes/payments.js';
import userRoutes from './routes/users.js';
import coachingRoutes from './routes/coaching.js';
import adminRoutes from './routes/admin.js';
import ownerRoutes from './routes/owner.js';
import workoutRoutes from './routes/workouts.js';

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 5000;

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again in 15 minutes.' },
});

const aiWorkoutLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'AI workout generation rate limit reached. Please wait a few minutes.' },
});

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));

app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true, db: 'connected' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/settings/public', async (_req, res) => {
  try {
    const settings = await prisma.systemSetting.findUnique({ where: { id: 1 } });
    res.json({ settings });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load public settings.' });
  }
});

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/google', authLimiter);
app.use('/api/auth/forgot-password', authLimiter);
app.use('/api/auth/reset-password', authLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/users', userRoutes);
app.use('/api/coaching', coachingRoutes);
app.use('/api/owner', ownerRoutes);
app.use('/api/workouts/generate', aiWorkoutLimiter);
app.use('/api/workouts', workoutRoutes);
app.use('/api', adminRoutes);

app.listen(PORT, () => {
  console.log(`Fitness Brigade API running on http://localhost:${PORT}`);
});
