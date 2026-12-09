import nodemailer from 'nodemailer';
import { HttpError } from './error-handler';

const host = process.env.SMTP_HOST;

// Demo mode: no email is sent and the API returns the code to the client.
// Only for demos and testing without access to an email service.
export const DEMO_MAIL = process.env.MAIL_DEMO === 'true';
const brevoKey = process.env.BREVO_API_KEY;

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

const DEFAULT_FROM = 'Multitasker <no-reply@localhost>';

const parseSender = (value: string): { name?: string; email: string } => {
  const match = value.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
  if (!match) return { email: value.trim() };
  return match[1] ? { name: match[1], email: match[2] } : { email: match[2] };
};

const textBody = (code: string): string => `Your code is ${code}. It expires in 10 minutes.`;

const htmlBody = (code: string): string =>
  `<p>Your code is</p><p style="font-size:28px;font-weight:700;letter-spacing:6px">${code}</p><p>It expires in 10 minutes.</p>`;

const sendViaBrevo = async (
  key: string,
  to: string,
  code: string,
  purpose: CodePurpose
): Promise<void> => {
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': key, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: parseSender(process.env.MAIL_FROM ?? DEFAULT_FROM),
      to: [{ email: to }],
      subject: SUBJECTS[purpose],
      textContent: textBody(code),
      htmlContent: htmlBody(code)
    }),
    signal: AbortSignal.timeout(15000)
  });

  if (!response.ok) {
    throw new Error(`Brevo responded ${response.status}: ${await response.text()}`);
  }
};

export const sendCodeEmail = async (
  to: string,
  code: string,
  purpose: CodePurpose
): Promise<void> => {
  if (DEMO_MAIL) {
    console.log(`[mail] Demo mode. ${SUBJECTS[purpose]} for ${to}: ${code}`);
    return;
  }

  if (!brevoKey && !transporter) {
    console.log(`[mail] Email is not configured. ${SUBJECTS[purpose]} for ${to}: ${code}`);
    return;
  }

  try {
    if (brevoKey) {
      await sendViaBrevo(brevoKey, to, code, purpose);
      return;
    }

    await transporter!.sendMail({
      from: process.env.MAIL_FROM ?? DEFAULT_FROM,
      to,
      subject: SUBJECTS[purpose],
      text: textBody(code),
      html: htmlBody(code)
    });
  } catch (error) {
    console.error(error);
    throw new HttpError(502, 'Could not send the email. Try again in a moment', 'MAIL_FAILED');
  }
};
