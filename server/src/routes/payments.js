import { Router } from 'express';
import multer from 'multer';
import prisma from '../config/prisma.js';
import { RECEIPTS_BUCKET, supabase } from '../config/supabase.js';
import { requireRole, verifyToken } from '../middleware/auth.js';
import { sanitizeUser } from './auth.js';
import { sendPaymentStatusEmail } from '../config/mailer.js';
import {
  firstError,
  normalizePlan,
  validateNonEmptyText,
  validateOptionalUrl,
  validateReferenceNumber,
} from '../utils/validators.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

// GET /api/payments
router.get('/', verifyToken, requireRole('MEMBER', 'STAFF', 'ADMIN', 'OWNER'), async (req, res) => {
  try {
    const where = req.user.role === 'MEMBER' ? { userId: req.user.id } : {};
    const payments = await prisma.payment.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
    const formatted = payments.map((p) => ({
      ...p,
      dateSubmitted: p.dateSubmitted.toISOString().split('T')[0],
      verifiedAt: p.verifiedAt ? p.verifiedAt.toISOString().split('T')[0] : null,
    }));
    res.json({ payments: formatted });
  } catch (err) {
    console.error('Get payments error:', err);
    res.status(500).json({ error: 'Failed to load payments.' });
  }
});

// POST /api/payments (supports multipart file upload to Supabase Storage OR receiptUrl string)
router.post('/', verifyToken, requireRole('MEMBER'), upload.single('receipt'), async (req, res) => {
  try {
    const { plan, method, referenceNumber, receiptUrl: bodyReceiptUrl } = req.body;
    const validationError = firstError(
      validateReferenceNumber(referenceNumber),
      !req.file && bodyReceiptUrl
        ? validateOptionalUrl(bodyReceiptUrl, 'Receipt URL', { allowDataImage: true })
        : null
    );
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const settings = await prisma.systemSetting.findUnique({ where: { id: 1 } });
    const chosenPlan = normalizePlan(plan);
    const amount =
      chosenPlan === 'Yearly'
        ? (settings?.yearlyFee ?? 15000)
        : chosenPlan === 'Quarterly'
          ? (settings?.quarterlyFee ?? 4000)
          : (settings?.monthlyFee ?? 1500);

    let finalReceiptUrl = bodyReceiptUrl?.trim() || null;

    if (req.file && supabase) {
      const ext = req.file.originalname.split('.').pop() || 'png';
      const filePath = `${req.user.id}/${Date.now()}.${ext}`;
      const { error: uploadErr } = await supabase.storage
        .from(RECEIPTS_BUCKET)
        .upload(filePath, req.file.buffer, {
          contentType: req.file.mimetype,
          upsert: false,
        });

      if (uploadErr) {
        console.error('Supabase upload error:', uploadErr);
        return res.status(500).json({ error: 'Failed to upload receipt image to storage.' });
      }

      const { data: pub } = supabase.storage.from(RECEIPTS_BUCKET).getPublicUrl(filePath);
      finalReceiptUrl = pub?.publicUrl || finalReceiptUrl;
    }

    const payment = await prisma.payment.create({
      data: {
        userId: req.user.id,
        memberName: req.user.name,
        plan: chosenPlan,
        amount,
        method: method === 'Maya' ? 'Maya' : 'GCash',
        referenceNumber: referenceNumber.trim(),
        receiptUrl: finalReceiptUrl,
        status: 'PENDING',
      },
    });

    res.status(201).json({
      payment: {
        ...payment,
        dateSubmitted: payment.dateSubmitted.toISOString().split('T')[0],
      },
    });
  } catch (err) {
    console.error('Submit payment error:', err);
    res.status(500).json({ error: 'Failed to submit payment.' });
  }
});

// PATCH /api/payments/:id/verify — Staff or Admin approves/rejects (with stacked renewal days)
router.patch('/:id/verify', verifyToken, requireRole('STAFF', 'ADMIN'), async (req, res) => {
  try {
    const { decision, rejectionReason } = req.body; // 'VERIFIED' | 'REJECTED'
    if (decision !== 'VERIFIED' && decision !== 'REJECTED') {
      return res.status(400).json({ error: 'Invalid verification decision.' });
    }

    if (decision === 'REJECTED') {
      const reasonErr = validateNonEmptyText(rejectionReason, 'Rejection reason', { min: 3, max: 300 });
      if (reasonErr) {
        return res.status(400).json({ error: reasonErr });
      }
    }

    const trimmedReason = decision === 'REJECTED' ? rejectionReason.trim() : null;
    const payment = await prisma.payment.findUnique({ where: { id: req.params.id } });
    if (!payment || payment.status !== 'PENDING') {
      return res.status(404).json({ error: 'Pending payment not found.' });
    }

    const result = await prisma.$transaction(async (tx) => {
      const updatedPayment = await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: decision,
          verifiedAt: new Date(),
          verifiedBy: `${req.user.name} (${req.user.role})`,
          rejectionReason: trimmedReason,
        },
      });

      let updatedMember = null;
      if (decision === 'VERIFIED') {
        const member = await tx.user.findUnique({ where: { id: payment.userId } });
        const daysToAdd = payment.plan === 'Yearly' ? 365 : payment.plan === 'Quarterly' ? 90 : 30;
        const now = new Date();
        const hasRemaining =
          member?.status === 'ACTIVE' && member?.membershipEnd && member.membershipEnd > now;
        const baseDate = hasRemaining ? new Date(member.membershipEnd) : now;
        baseDate.setDate(baseDate.getDate() + daysToAdd);

        updatedMember = await tx.user.update({
          where: { id: payment.userId },
          data: {
            status: 'ACTIVE',
            plan: payment.plan,
            membershipEnd: baseDate,
          },
        });

        await tx.notification.create({
          data: {
            userId: payment.userId,
            title: 'Payment Verified',
            message: `Your ${payment.plan} payment (${payment.referenceNumber}) was approved. Membership active until ${baseDate.toISOString().split('T')[0]}.`,
          },
        });
      } else {
        await tx.notification.create({
          data: {
            userId: payment.userId,
            title: 'Payment Rejected',
            message: `Your payment (${payment.referenceNumber}) was rejected. Reason: ${trimmedReason}`,
          },
        });
      }

      return { updatedPayment, updatedMember };
    });

    const targetMember =
      result.updatedMember || (await prisma.user.findUnique({ where: { id: payment.userId } }));
    if (targetMember?.email) {
      sendPaymentStatusEmail({
        to: targetMember.email,
        name: targetMember.name,
        decision,
        plan: payment.plan,
        amount: payment.amount,
        referenceNumber: payment.referenceNumber,
        rejectionReason: trimmedReason,
        membershipEnd: targetMember.membershipEnd
          ? targetMember.membershipEnd.toISOString().split('T')[0]
          : null,
      }).catch(() => {});
    }

    res.json({
      payment: {
        ...result.updatedPayment,
        dateSubmitted: result.updatedPayment.dateSubmitted.toISOString().split('T')[0],
        verifiedAt: result.updatedPayment.verifiedAt?.toISOString().split('T')[0] || null,
      },
      member: result.updatedMember ? sanitizeUser(result.updatedMember) : null,
    });
  } catch (err) {
    console.error('Verify payment error:', err);
    res.status(500).json({ error: 'Failed to verify payment.' });
  }
});

export default router;
