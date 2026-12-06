import { Router } from 'express';
import prisma from '../config/prisma.js';
import { requireRole, verifyToken } from '../middleware/auth.js';
import {
  firstError,
  validateNonEmptyText,
  validateNumberRange,
  validateOptionalUrl,
  validatePhone,
} from '../utils/validators.js';

const ALLOWED_EQUIPMENT_STATUSES = ['Operational', 'Maintenance Required', 'Out of Order'];

const router = Router();

// --- EQUIPMENT ---
router.get('/equipment', verifyToken, async (req, res) => {
  try {
    const includeArchived =
      req.query.includeArchived === 'true' && ['ADMIN', 'OWNER'].includes(req.user.role);
    const equipment = await prisma.equipment.findMany({
      where: includeArchived ? {} : { isDeleted: false },
      orderBy: { code: 'asc' },
    });
    res.json({
      equipment: equipment.map((e) => ({
        ...e,
        lastInspected: e.lastInspected.toISOString().split('T')[0],
      })),
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load equipment.' });
  }
});

router.post('/equipment', verifyToken, requireRole('ADMIN', 'OWNER'), async (req, res) => {
  try {
    const { name, category, quantity, status, notes } = req.body;
    const validationError = firstError(
      validateNonEmptyText(name, 'Equipment name', { min: 2, max: 100 }),
      quantity !== undefined ? validateNumberRange(quantity, 'Quantity', { min: 1, max: 500, integer: true }) : null,
      status !== undefined && !ALLOWED_EQUIPMENT_STATUSES.includes(status) ? 'Invalid equipment status.' : null
    );
    if (validationError) return res.status(400).json({ error: validationError });
    const code = 'EQ-' + Math.floor(100 + Math.random() * 900);
    const created = await prisma.equipment.create({
      data: {
        code,
        name: name.trim(),
        category: category || 'Cardio',
        quantity: Number(quantity) || 1,
        status: status || 'Operational',
        notes: notes?.trim() || '',
      },
    });
    res.status(201).json({
      item: { ...created, lastInspected: created.lastInspected.toISOString().split('T')[0] },
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add equipment.' });
  }
});

router.patch('/equipment/:id', verifyToken, requireRole('ADMIN', 'OWNER'), async (req, res) => {
  try {
    const { name, category, quantity, status, notes } = req.body;
    const validationError = firstError(
      name !== undefined ? validateNonEmptyText(name, 'Equipment name', { min: 2, max: 100 }) : null,
      quantity !== undefined ? validateNumberRange(quantity, 'Quantity', { min: 1, max: 500, integer: true }) : null,
      status !== undefined && !ALLOWED_EQUIPMENT_STATUSES.includes(status) ? 'Invalid equipment status.' : null
    );
    if (validationError) return res.status(400).json({ error: validationError });
    const existing = await prisma.equipment.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.isDeleted) {
      return res.status(404).json({ error: 'Equipment item not found.' });
    }
    const updated = await prisma.equipment.update({
      where: { id: req.params.id },
      data: {
        ...(name !== undefined ? { name: name.trim() } : {}),
        ...(category !== undefined ? { category } : {}),
        ...(quantity !== undefined ? { quantity: Number(quantity) || 1 } : {}),
        ...(status !== undefined ? { status } : {}),
        ...(notes !== undefined ? { notes: notes.trim() } : {}),
        lastInspected: new Date(),
      },
    });
    res.json({
      item: { ...updated, lastInspected: updated.lastInspected.toISOString().split('T')[0] },
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update equipment.' });
  }
});

router.delete('/equipment/:id', verifyToken, requireRole('ADMIN', 'OWNER'), async (req, res) => {
  try {
    const existing = await prisma.equipment.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.isDeleted) {
      return res.status(404).json({ error: 'Equipment item not found.' });
    }
    await prisma.equipment.update({
      where: { id: req.params.id },
      data: { isDeleted: true, deletedAt: new Date() },
    });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to archive equipment.' });
  }
});

router.patch('/equipment/:id/restore', verifyToken, requireRole('ADMIN', 'OWNER'), async (req, res) => {
  try {
    const existing = await prisma.equipment.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({ error: 'Equipment item not found.' });
    }
    const restored = await prisma.equipment.update({
      where: { id: req.params.id },
      data: { isDeleted: false, deletedAt: null },
    });
    res.json({
      item: { ...restored, lastInspected: restored.lastInspected.toISOString().split('T')[0] },
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to restore equipment.' });
  }
});

// --- SYSTEM SETTINGS ---
router.get('/settings', verifyToken, async (_req, res) => {
  try {
    const settings = await prisma.systemSetting.findUnique({ where: { id: 1 } });
    res.json({ settings });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load settings.' });
  }
});

router.put('/settings', verifyToken, requireRole('ADMIN'), async (req, res) => {
  try {
    const {
      monthlyFee,
      quarterlyFee,
      yearlyFee,
      dayPassFee,
      gcashName,
      gcashNumber,
      mayaNumber,
      qrCodeUrl,
      promoTitle,
      promoDescription,
      promoDiscountPercent,
      promoBannerUrl,
    } = req.body;

    const validationError = firstError(
      monthlyFee !== undefined ? validateNumberRange(monthlyFee, 'Monthly fee', { min: 1, max: 1000000 }) : null,
      quarterlyFee !== undefined ? validateNumberRange(quarterlyFee, 'Quarterly fee', { min: 1, max: 1000000 }) : null,
      yearlyFee !== undefined ? validateNumberRange(yearlyFee, 'Yearly fee', { min: 1, max: 1000000 }) : null,
      dayPassFee !== undefined ? validateNumberRange(dayPassFee, 'Day pass fee', { min: 1, max: 1000000 }) : null,
      promoDiscountPercent !== undefined
        ? validateNumberRange(promoDiscountPercent, 'Promo discount', { min: 0, max: 90 })
        : null,
      gcashNumber !== undefined ? validatePhone(gcashNumber, 'GCash number', { required: true }) : null,
      mayaNumber !== undefined ? validatePhone(mayaNumber, 'Maya number', { required: true }) : null,
      qrCodeUrl !== undefined ? validateOptionalUrl(qrCodeUrl, 'QR code URL', { allowDataImage: true }) : null,
      promoBannerUrl !== undefined ? validateOptionalUrl(promoBannerUrl, 'Promo banner URL', { allowDataImage: true }) : null
    );
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const updated = await prisma.systemSetting.update({
      where: { id: 1 },
      data: {
        ...(monthlyFee !== undefined ? { monthlyFee: Number(monthlyFee) } : {}),
        ...(quarterlyFee !== undefined ? { quarterlyFee: Number(quarterlyFee) } : {}),
        ...(yearlyFee !== undefined ? { yearlyFee: Number(yearlyFee) } : {}),
        ...(dayPassFee !== undefined ? { dayPassFee: Number(dayPassFee) } : {}),
        ...(gcashName !== undefined ? { gcashName } : {}),
        ...(gcashNumber !== undefined ? { gcashNumber } : {}),
        ...(mayaNumber !== undefined ? { mayaNumber } : {}),
        ...(qrCodeUrl !== undefined ? { qrCodeUrl } : {}),
        ...(promoTitle !== undefined ? { promoTitle } : {}),
        ...(promoDescription !== undefined ? { promoDescription } : {}),
        ...(promoDiscountPercent !== undefined ? { promoDiscountPercent: Number(promoDiscountPercent) } : {}),
        ...(promoBannerUrl !== undefined ? { promoBannerUrl } : {}),
      },
    });
    res.json({ settings: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save settings.' });
  }
});

// --- NOTIFICATIONS ---
router.get('/notifications', verifyToken, async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { OR: [{ userId: req.user.id }, { userId: null }] },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    res.json({ notifications });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load notifications.' });
  }
});

router.patch('/notifications/read-all', verifyToken, async (req, res) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user.id, read: false },
      data: { read: true },
    });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark notifications read.' });
  }
});

export default router;
