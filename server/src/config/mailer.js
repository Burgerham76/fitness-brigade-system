import nodemailer from 'nodemailer';

let cachedTransporter = null;
let loggedDisabled = false;

const cleanEnv = (v) => String(v || '').trim().replace(/^['"]|['"]$/g, '').trim();

export function isMailerConfigured() {
  const hasBrevo = Boolean(
    cleanEnv(process.env.BREVO_API_KEY) &&
      (cleanEnv(process.env.BREVO_SENDER_EMAIL) || cleanEnv(process.env.SMTP_USER))
  );
  const hasSmtp = Boolean(cleanEnv(process.env.SMTP_USER) && cleanEnv(process.env.SMTP_PASS));
  return hasBrevo || hasSmtp;
}

function buildTransporter(host, port, user, pass) {
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
  });
}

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
    const host = process.env.SMTP_HOST || 'smtp.gmail.com';
    cachedTransporter = buildTransporter(host, port, user, pass);
  }
  return cachedTransporter;
}

async function sendViaBrevo({ to, subject, html, text }) {
  const apiKey = cleanEnv(process.env.BREVO_API_KEY);
  const senderEmail = cleanEnv(process.env.BREVO_SENDER_EMAIL) || cleanEnv(process.env.SMTP_USER);
  const senderName = cleanEnv(process.env.BREVO_SENDER_NAME) || 'Fitness Brigade';
  if (!apiKey || !senderEmail) return null;

  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: to }],
        subject,
        htmlContent: html,
        textContent: text,
      }),
      signal: AbortSignal.timeout(10000),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = data.message || `Brevo HTTP ${res.status}`;
      console.error(`[Mailer] Brevo error (${res.status}):`, msg);
      return { sent: false, error: `Brevo (${res.status}): ${msg}` };
    }
    return { sent: true, provider: 'brevo', messageId: data.messageId || null };
  } catch (err) {
    console.error('[Mailer] Brevo request error:', err.message);
    return { sent: false, error: `Brevo network error: ${err.message}` };
  }
}

async function sendMail({ to, subject, html, text }) {
  if (!to) return { sent: false, skipped: true };

  if (cleanEnv(process.env.BREVO_API_KEY)) {
    const brevoRes = await sendViaBrevo({ to, subject, html, text });
    if (brevoRes) return brevoRes;
  }

  const transporter = getTransporter();
  if (!transporter) return { sent: false, skipped: true };

  const from = process.env.SMTP_FROM || `Fitness Brigade <${process.env.SMTP_USER}>`;
  try {
    const info = await transporter.sendMail({ from, to, subject, html, text });
    return { sent: true, provider: 'smtp', messageId: info.messageId };
  } catch (err) {
    const host = process.env.SMTP_HOST || 'smtp.gmail.com';
    const port = Number(process.env.SMTP_PORT || 587);
    if (host.includes('gmail.com') && port === 587) {
      try {
        const fallback = buildTransporter(host, 465, process.env.SMTP_USER.trim(), process.env.SMTP_PASS.trim());
        const info = await fallback.sendMail({ from, to, subject, html, text });
        return { sent: true, provider: 'smtp-465', messageId: info.messageId };
      } catch (fallbackErr) {
        console.error('[Mailer] Send error (465 fallback):', fallbackErr.message);
        return { sent: false, error: fallbackErr.message };
      }
    }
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

export function sendPaymentStatusEmail({
  to,
  name,
  decision,
  plan,
  amount,
  referenceNumber,
  membershipEnd,
  rejectionReason,
}) {
  const approved = decision === 'VERIFIED';
  const subject = approved
    ? `Payment Verified — ${plan} Membership Active`
    : `Payment Submission Rejected (${referenceNumber})`;

  const reasonLine = rejectionReason ? `\nReason: ${rejectionReason}` : '';
  const text = approved
    ? `Hi ${name},\n\nYour ${plan} payment (₱${amount}, Ref: ${referenceNumber}) has been VERIFIED.\nYour membership is now ACTIVE until ${membershipEnd}.\n\n— Fitness Brigade Gym Management`
    : `Hi ${name},\n\nYour ${plan} payment submission (Ref: ${referenceNumber}) could not be verified and was marked REJECTED.${reasonLine}\nPlease upload a clear receipt screenshot and valid reference number under Pay Online.\n\n— Fitness Brigade Gym Management`;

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
        </p>
        ${rejectionReason ? `<p style="background:#fef2f2;border:1px solid #fecaca;padding:10px 12px;border-radius:8px;color:#991b1b;font-size:13px"><strong>Reason:</strong> ${rejectionReason}</p>` : ''}
        <p style="color:#52525b;font-size:13px">Please re-submit a clear receipt screenshot and valid reference number in the Payments tab.</p>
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
