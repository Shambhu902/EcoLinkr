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
    });
  }
  return transporter;
}

export async function sendOtpEmail(to: string, name: string, otp: string, ttlMinutes: number): Promise<void> {
  const safeName = name.replace(/[<>&"']/g, '');
  await getTransporter().sendMail({
    from: `"EcoLinkr" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'Your EcoLinkr verification code',
    text: `Hi ${safeName},\n\nYour EcoLinkr verification code is ${otp}. It expires in ${ttlMinutes} minutes.\n\nIf you did not create an account, you can ignore this email.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto">
      <h2 style="color:#15803d">EcoLinkr</h2>
      <p>Hi ${safeName},</p>
      <p>Use this code to verify your email address:</p>
      <p style="font-size:32px;letter-spacing:8px;font-weight:bold;margin:24px 0">${otp}</p>
      <p>It expires in ${ttlMinutes} minutes. If you did not create an account, you can ignore this email.</p>
    </div>`,
  });
}
