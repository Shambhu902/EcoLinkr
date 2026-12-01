import nodemailer, { Transporter } from 'nodemailer';

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (!transporter) {
    const { EMAIL_SERVICE, EMAIL_USER, EMAIL_PASS } = process.env;
    if (!EMAIL_USER || !EMAIL_PASS) {
      throw new Error('EMAIL_USER and EMAIL_PASS must be configured to send emails.');
    }
    transporter = nodemailer.createTransport({
      service: EMAIL_SERVICE || 'gmail',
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
  await getTransporter().sendMail({
    from: `"EcoLinkr" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    text: `Hi ${safeName},\n\n${intro} ${otp}\n\nIt expires in ${ttlMinutes} minutes. ${outro}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto">
      <h2 style="color:#15803d">EcoLinkr</h2>
      <p>Hi ${safeName},</p>
      <p>${intro}</p>
      <p style="font-size:32px;letter-spacing:8px;font-weight:bold;margin:24px 0">${otp}</p>
      <p>It expires in ${ttlMinutes} minutes. ${outro}</p>
    </div>`,
  });
}
