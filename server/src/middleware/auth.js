import jwt from 'jsonwebtoken';
import prisma from '../config/prisma.js';

const JWT_SECRET =
  process.env.JWT_SECRET ||
  (process.env.NODE_ENV === 'production'
    ? (() => {
        throw new Error('JWT_SECRET environment variable is required in production.');
      })()
    : 'dev_fallback_secret');

export function signToken(user) {
  return jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, {
    expiresIn: '7d',
  });
}

export async function syncMemberExpiry(user) {
  if (
    user?.role === 'MEMBER' &&
    user.status === 'ACTIVE' &&
    user.membershipEnd &&
    new Date(user.membershipEnd) < new Date()
  ) {
    return prisma.user.update({
      where: { id: user.id },
      data: { status: 'EXPIRED' },
    });
  }
  return user;
}

export async function verifyToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ error: 'Authentication token required.' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });

    if (!user || user.isDeleted) {
      return res.status(401).json({ error: 'Account no longer exists.' });
    }
    if (user.status === 'INACTIVE') {
      return res.status(403).json({ error: 'Account is deactivated. Contact System Admin.' });
    }

    const syncedUser = await syncMemberExpiry(user);
    req.user = syncedUser;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient role permissions.' });
    }
    next();
  };
}

export function requireActiveMember(req, res, next) {
  if (req.user?.role === 'MEMBER' && req.user?.status !== 'ACTIVE') {
    return res.status(403).json({ error: 'Active membership required to access this feature.' });
  }
  next();
}
