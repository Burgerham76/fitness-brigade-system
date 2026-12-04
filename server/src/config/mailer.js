import nodemailer from 'nodemailer';

let cachedTransporter = null;
let loggedDisabled = false;

function getTransporter() {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!user || !pass) {
    if (!loggedDisabled) {
      loggedDisabled = true;
      console.log('[Mailer] SMTP_USER/SMTP_PASS not set — email delivery skipped safely.');
    }
    return null;
  }

  if (!cachedTransporter) {
    const port = Number(process.env.SMTP_PORT || 587);
    cachedTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port,
      secure: port === 465,
      auth: { user, pass },
    });
  }
  return cachedTransporter;
}

async function sendMail({ to, subject, html, text }) {
  if (!to) return { sent: false, skipped: true };
  const transporter = getTransporter();
  if (!transporter) return { sent: false, skipped: true };

  try {
    const from = process.env.SMTP_FROM || `Fitness Brigade <${process.env.SMTP_USER}>`;
    const info = await transporter.sendMail({ from, to, subject, html, text });
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error('[Mailer] Send error:', err.message);
    return { sent: false, error: err.message };
  }
}

export function sendWelcomeEmail({ to, name }) {
  return sendMail({
    to,
    subject: 'Welcome to Fitness Brigade — Complete Payment to Activate Your Pass',
    text: `Hi ${name},\n\nYour Fitness Brigade member account has been created (Status: PENDING).\nPlease log in and submit your GCash or Maya payment proof to activate your Digital Entry Pass.\n\n— Fitness Brigade Gym Management`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e4e4e7;border-radius:12px">
        <h2 style="margin:0 0 12px;color:#0A0A0A">Welcome to Fitness Brigade, ${name}!</h2>
        <p style="color:#52525b;font-size:14px;line-height:1.6">
          Your member profile is registered and currently <strong>PENDING</strong> activation.
          Sign in and upload your GCash or Maya receipt to unlock your Digital Member Pass, AI Workout Planner, and Coach Enrollment.
        </p>
        <p style="margin-top:20px;color:#71717a;font-size:12px">— Fitness Brigade Gym Management</p>
      </div>
    `,
  });
}

export function sendAccountCredentialsEmail({ to, name, role, tempPassword }) {
  return sendMail({
    to,
    subject: `Your Fitness Brigade ${role} Account Credentials`,
    text: `Hi ${name},\n\nAn administrator/staff member created your Fitness Brigade ${role} account.\nEmail: ${to}\nTemporary Password: ${tempPassword}\n\nPlease sign in and change your password under Profile Settings.\n\n— Fitness Brigade Gym Management`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e4e4e7;border-radius:12px">
        <h2 style="margin:0 0 12px;color:#0A0A0A">Your Fitness Brigade Account is Ready</h2>
        <p style="color:#52525b;font-size:14px;line-height:1.6">
          Hi ${name}, your <strong>${role}</strong> account has been created.
        </p>
        <div style="background:#f4f4f5;padding:12px 16px;border-radius:8px;margin:16px 0;font-size:14px">
          <div><strong>Email:</strong> ${to}</div>
          <div style="margin-top:6px"><strong>Temporary Password:</strong> <code>${tempPassword}</code></div>
        </div>
        <p style="color:#52525b;font-size:13px">
          Please sign in and update your password immediately under <strong>Profile Settings</strong>.
        </p>
      </div>
    `,
  });
}

export function sendPaymentStatusEmail({ to, name, decision, plan, amount, referenceNumber, membershipEnd }) {
  const approved = decision === 'VERIFIED';
  const subject = approved
    ? `Payment Verified — ${plan} Membership Active`
    : `Payment Submission Rejected (${referenceNumber})`;

  const text = approved
    ? `Hi ${name},\n\nYour ${plan} payment (₱${amount}, Ref: ${referenceNumber}) has been VERIFIED.\nYour membership is now ACTIVE until ${membershipEnd}.\n\n— Fitness Brigade Gym Management`
    : `Hi ${name},\n\nYour ${plan} payment submission (Ref: ${referenceNumber}) could not be verified and was marked REJECTED.\nPlease upload a clear receipt screenshot and valid reference number under Pay Online.\n\n— Fitness Brigade Gym Management`;

  const html = approved
    ? `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e4e4e7;border-radius:12px">
        <h2 style="margin:0 0 12px;color:#059669">Payment Verified & Membership Activated</h2>
        <p style="color:#52525b;font-size:14px;line-height:1.6">
          Hi ${name}, your <strong>${plan}</strong> payment of <strong>₱${Number(amount).toLocaleString()}</strong>
          (Ref: <code>${referenceNumber}</code>) has been verified.
        </p>
        <p style="color:#0A0A0A;font-size:14px"><strong>Valid Until:</strong> ${membershipEnd}</p>
        <p style="color:#52525b;font-size:13px">Your Digital Entry Pass, AI Workout Planner, and Coach Enrollment are now unlocked.</p>
      </div>
    `
    : `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e4e4e7;border-radius:12px">
        <h2 style="margin:0 0 12px;color:#CC0000">Payment Receipt Rejected</h2>
        <p style="color:#52525b;font-size:14px;line-height:1.6">
          Hi ${name}, your <strong>${plan}</strong> submission (Ref: <code>${referenceNumber}</code>) could not be verified.
          Please re-submit a clear receipt screenshot and valid reference number in the Payments tab.
        </p>
      </div>
    `;

  return sendMail({ to, subject, text, html });
}

export function sendPasswordResetEmail({ to, name, resetCode, expiresMinutes = 15 }) {
  return sendMail({
    to,
    subject: 'Fitness Brigade — Password Reset Code',
    text: `Hi ${name},\n\nYour password reset verification code is: ${resetCode}\nThis code expires in ${expiresMinutes} minutes.\n\nIf you did not request a password reset, you can safely ignore this email.\n\n— Fitness Brigade Gym Management`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e4e4e7;border-radius:12px">
        <h2 style="margin:0 0 12px;color:#0A0A0A">Password Reset Code</h2>
        <p style="color:#52525b;font-size:14px;line-height:1.6">
          Hi ${name}, enter this 6-digit verification code to reset your Fitness Brigade password:
        </p>
        <div style="background:#0A0A0A;color:#ffffff;font-size:24px;font-weight:bold;letter-spacing:6px;text-align:center;padding:14px;border-radius:8px;margin:16px 0">
          ${resetCode}
        </div>
        <p style="color:#71717a;font-size:12px">Expires in ${expiresMinutes} minutes. Ignore this message if you did not request a reset.</p>
      </div>
    `,
  });
}
