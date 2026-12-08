import nodemailer from 'nodemailer';

export async function sendPasswordResetEmail({
  to,
  name,
  resetCode,
}: {
  to: string;
  name: string;
  resetCode: string;
}): Promise<{ previewUrl: string | null }> {
  try {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT ?? '587');
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    const transporter = host && user && pass
      ? nodemailer.createTransport({
          host,
          port,
          secure: port === 465,
          auth: { user, pass },
        })
      : await nodemailer.createTestAccount().then((account) => nodemailer.createTransport({
          host: 'smtp.ethereal.email',
          port: 587,
          secure: false,
          auth: {
            user: account.user,
            pass: account.pass,
          },
        }));

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM ?? 'ShopSphere <no-reply@shopsphere.local>',
      to,
      subject: 'Your ShopSphere password reset code',
      text: `Hi ${name},\n\nYour password reset code is ${resetCode}. It expires in 15 minutes.\n\nIf you did not request this, please ignore this email.`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #0f172a;">
          <h2>Reset your password</h2>
          <p>Hi ${name},</p>
          <p>Your password reset code is:</p>
          <p style="font-size: 28px; font-weight: 700; letter-spacing: 0.22em; margin: 20px 0;">${resetCode}</p>
          <p>This code expires in 15 minutes.</p>
          <p>If you did not request this, you can ignore this email.</p>
        </div>
      `,
    });

    return {
      previewUrl: nodemailer.getTestMessageUrl(info) || null,
    };
  } catch (error) {
    console.warn('Password reset email could not be sent:', error);
    return { previewUrl: null };
  }
}

export async function sendProductRestockEmail({
  to,
  name,
  productName,
}: {
  to: string;
  name: string;
  productName: string;
}): Promise<{ previewUrl: string | null }> {
  try {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT ?? '587');
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    const transporter = host && user && pass
      ? nodemailer.createTransport({
          host,
          port,
          secure: port === 465,
          auth: { user, pass },
        })
      : await nodemailer.createTestAccount().then((account) => nodemailer.createTransport({
          host: 'smtp.ethereal.email',
          port: 587,
          secure: false,
          auth: {
            user: account.user,
            pass: account.pass,
          },
        }));

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM ?? 'ShopSphere <no-reply@shopsphere.local>',
      to,
      subject: `${productName} is back in stock`,
      text: `Hi ${name},\n\n${productName} is back in stock and available to order now.`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #0f172a;">
          <h2>Back in stock</h2>
          <p>Hi ${name},</p>
          <p>${productName} is back in stock and available to order now.</p>
          <p>Visit our store to shop before it sells out again.</p>
        </div>
      `,
    });

    return {
      previewUrl: nodemailer.getTestMessageUrl(info) || null,
    };
  } catch (error) {
    console.warn('Back-in-stock email could not be sent:', error);
    return { previewUrl: null };
  }
}
