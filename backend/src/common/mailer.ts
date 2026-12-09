import nodemailer from 'nodemailer';
import { HttpError } from './error-handler';

const host = process.env.SMTP_HOST;

const transporter = host
  ? nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined
    })
  : null;

export type CodePurpose = 'verify' | 'reset';

const SUBJECTS: Record<CodePurpose, string> = {
  verify: 'Your verification code',
  reset: 'Your password reset code'
};

export const sendCodeEmail = async (
  to: string,
  code: string,
  purpose: CodePurpose
): Promise<void> => {
  if (!transporter) {
    console.log(`[mail] SMTP is not configured. ${SUBJECTS[purpose]} for ${to}: ${code}`);
    return;
  }

  try {
    await transporter.sendMail({
      from: process.env.MAIL_FROM ?? 'Multitasker <no-reply@localhost>',
      to,
      subject: SUBJECTS[purpose],
      text: `Your code is ${code}. It expires in 10 minutes.`,
      html: `<p>Your code is</p><p style="font-size:28px;font-weight:700;letter-spacing:6px">${code}</p><p>It expires in 10 minutes.</p>`
    });
  } catch (error) {
    console.error(error);
    throw new HttpError(502, 'Could not send the email. Try again in a moment', 'MAIL_FAILED');
  }
};
