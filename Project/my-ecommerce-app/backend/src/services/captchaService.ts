import crypto from 'node:crypto';

const captchaStore = new Map<string, { answer: number; expiresAt: number }>();

export function generateCaptchaChallenge(): { token: string; question: string } {
  const first = crypto.randomInt(0, 10);
  const second = crypto.randomInt(0, 10);
  const answer = first + second;
  const token = crypto.randomBytes(18).toString('hex');

  captchaStore.set(token, { answer, expiresAt: Date.now() + 5 * 60 * 1000 });

  return {
    token,
    question: `${first} + ${second} = ?`,
  };
}

export function verifyCaptcha(token: string | undefined, providedAnswer: string | undefined): boolean {
  if (!token || !providedAnswer) {
    return false;
  }

  const record = captchaStore.get(token);
  if (!record) {
    return false;
  }

  if (record.expiresAt < Date.now()) {
    captchaStore.delete(token);
    return false;
  }

  const isVerified = Number(providedAnswer) === record.answer;
  if (isVerified) {
    captchaStore.delete(token);
  }

  return isVerified;
}
