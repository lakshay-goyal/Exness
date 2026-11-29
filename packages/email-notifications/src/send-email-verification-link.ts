import { config } from '@repo/platform-config';
import nodemailer from 'nodemailer';

/** Sends a token-based verification link through Gmail SMTP using the configured sender credentials. */
export const sendEmailVerificationLink = async (email: string, token: string): Promise<void> => {
  if (config.USER_EMAIL === undefined || config.USER_PASSWORD === undefined) {
    throw new Error('USER_EMAIL / USER_PASSWORD are not configured');
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: config.USER_EMAIL,
      pass: config.USER_PASSWORD,
    },
  });

  const verificationUrl = `${config.BACKEND_URL}/api/v1/auth/verify?token=${token}`;

  await transporter.sendMail({
    from: `"Exness Contest" <${config.USER_EMAIL}>`,
    to: email,
    subject: 'Exness Contest Verification Link',
    text: `Your verification link is: ${verificationUrl}`,
    html: `<p>The verification link is:</p>
           <a href="${verificationUrl}">${verificationUrl}</a>`,
  });
};
