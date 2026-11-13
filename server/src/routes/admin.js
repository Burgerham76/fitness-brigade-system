import { Router } from 'express';
import prisma from '../config/prisma.js';
import { requireRole, verifyToken } from '../middleware/auth.js';

const router = Router();

// --- EQUIPMENT ---
router.get('/equipment', verifyToken, async (_req, res) => {
  try {
    const equipment = await prisma.equipment.findMany({ orderBy: { code: 'asc' } });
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
    if (!name?.trim()) return res.status(400).json({ error: 'Equipment name is required.' });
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
    await prisma.equipment.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete equipment.' });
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

    const updated = await prisma.systemSetting.update({
      where: { id: 1 },
      data: {
        ...(monthlyFee !== undefined ? { monthlyFee: Number(monthlyFee) } : {}),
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
      where: { OR: [{ userId: req.user.id }, { userId: null }], read: false },
      data: { read: true },
    });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark notifications read.' });
  }
});

export default router;
