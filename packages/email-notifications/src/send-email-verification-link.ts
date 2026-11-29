import { API_ROUTES, EMAIL_CONFIG } from '@repo/utils/constants';
import { config } from '@repo/utils/env';
import nodemailer from 'nodemailer';

/** Sends a token-based verification link through Gmail SMTP using the configured sender credentials. */
export const sendEmailVerificationLink = async (email: string, token: string): Promise<void> => {
  if (config.USER_EMAIL === undefined || config.USER_PASSWORD === undefined) {
    throw new Error('USER_EMAIL / USER_PASSWORD are not configured');
  }

  const transporter = nodemailer.createTransport({
    service: EMAIL_CONFIG.SERVICE,
    auth: {
      user: config.USER_EMAIL,
      pass: config.USER_PASSWORD,
    },
  });

  const verificationUrl = `${config.BACKEND_URL}${API_ROUTES.AUTH}/verify?token=${token}`;

  await transporter.sendMail({
    from: `"${EMAIL_CONFIG.SENDER_NAME}" <${config.USER_EMAIL}>`,
    to: email,
    subject: EMAIL_CONFIG.VERIFICATION_SUBJECT,
    text: `Your verification link is: ${verificationUrl}`,
    html: `<p>The verification link is:</p>
           <a href="${verificationUrl}">${verificationUrl}</a>`,
  });
};
