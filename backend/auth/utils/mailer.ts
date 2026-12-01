import nodemailer, { Transporter } from 'nodemailer';

let transporter: Transporter | null = null;

/**
 * Generic SMTP via EMAIL_HOST / EMAIL_PORT (e.g. Brevo smtp-relay.brevo.com:2525), or a nodemailer
 * well-known service via EMAIL_SERVICE (e.g. gmail) when no host is given.
 * Render blocks outbound ports 25/465/587, so use 2525 there.
 */
function getTransporter(): Transporter {
  if (!transporter) {
    const { EMAIL_HOST, EMAIL_PORT, EMAIL_SERVICE, EMAIL_USER, EMAIL_PASS } = process.env;
    if (!EMAIL_USER || !EMAIL_PASS) {
      throw new Error('EMAIL_USER and EMAIL_PASS must be configured to send emails.');
    }
    const port = Number(EMAIL_PORT) || 587;
    const base = EMAIL_HOST
      ? { host: EMAIL_HOST, port, secure: port === 465 }
      : { service: EMAIL_SERVICE || 'gmail' };
    transporter = nodemailer.createTransport({
      ...base,
      auth: { user: EMAIL_USER, pass: EMAIL_PASS },
      // Fail fast instead of hanging the request when SMTP is unreachable
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });
  }
  return transporter;
}

export async function sendOtpEmail(
  to: string,
  name: string,
  otp: string,
  ttlMinutes: number,
  purpose: 'verify' | 'reset' = 'verify'
): Promise<void> {
  const reset = purpose === 'reset';
  const subject = reset ? 'Your EcoLinkr password reset code' : 'Your EcoLinkr verification code';
  const intro = reset ? 'Use this code to reset your password:' : 'Use this code to verify your email address:';
  const outro = reset
    ? 'If you did not request a password reset, you can ignore this email — your password will not change.'
    : 'If you did not create an account, you can ignore this email.';
  const safeName = name.replace(/[<>&"']/g, '');
  const text = `Hi ${safeName},\n\n${intro} ${otp}\n\nIt expires in ${ttlMinutes} minutes. ${outro}`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto">
      <h2 style="color:#15803d">EcoLinkr</h2>
      <p>Hi ${safeName},</p>
      <p>${intro}</p>
      <p style="font-size:32px;letter-spacing:8px;font-weight:bold;margin:24px 0">${otp}</p>
      <p>It expires in ${ttlMinutes} minutes. ${outro}</p>
    </div>`;

  await deliver({ to, subject, text, html });
}

async function deliver(mail: { to: string; subject: string; text: string; html: string }): Promise<void> {
  // With a relay like Brevo, EMAIL_USER is a relay login, not an address: set EMAIL_FROM to a verified sender.
  const from = process.env.EMAIL_FROM || process.env.EMAIL_USER;
  await getTransporter().sendMail({ from: `"EcoLinkr" <${from}>`, ...mail });
}
