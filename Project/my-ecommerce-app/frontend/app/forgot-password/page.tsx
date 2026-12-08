'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getCaptchaChallenge, requestPasswordReset } from '@/lib/auth';
import { useLanguage } from '@/lib/language';

type CaptchaData = {
  token: string;
  question: string;
};

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [captcha, setCaptcha] = useState<CaptchaData | null>(null);
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    void loadCaptcha();
  }, []);

  const loadCaptcha = async () => {
    try {
      const challenge = await getCaptchaChallenge();
      setCaptcha(challenge);
    } catch {
      setError('Unable to load the security check. Please refresh the page.');
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    const nextEmailError = !email.trim() ? 'Email is required.' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Enter a valid email address.' : '';
    setEmailError(nextEmailError);

    if (nextEmailError) {
      return;
    }

    if (!captcha) {
      setError('Security check is still loading. Please wait a moment.');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await requestPasswordReset(email, captcha.token, captchaAnswer);
      if (result?.resetCode) {
        setResetCode(result.resetCode);
        setSuccess('A reset code has been sent to your email and is shown below for quick testing. Use it on the next page to set a new password.');
      } else {
        setSuccess('If this email is registered, a reset code has been sent to the inbox and a backup code is shown here for local testing.');
      }
      setCaptchaAnswer('');
      await loadCaptcha();
    } catch {
      setError('Unable to request a password reset. Please try again.');
      await loadCaptcha();
      setCaptchaAnswer('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-md px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-sky-600">{t('account')}</p>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">{t('forgotPasswordTitle')}</h1>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-700">{t('emailAddress')} *</span>
            <input
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setEmailError(!event.target.value.trim() ? 'Email is required.' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(event.target.value) ? 'Enter a valid email address.' : '');
              }}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 focus:border-slate-500 focus:outline-none"
            />
            {emailError ? <p className="text-xs text-red-600">{emailError}</p> : null}
          </label>

          {captcha ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">{t('securityCheck')}</p>
              <div className="mt-2 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-lg font-bold text-slate-800 shadow-sm">🤖</div>
                <div className="text-sm text-slate-700">{captcha.question}</div>
              </div>
              <input
                type="number"
                value={captchaAnswer}
                onChange={(event) => setCaptchaAnswer(event.target.value)}
                placeholder={t('typeAnswer')}
                className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 focus:border-slate-500 focus:outline-none"
              />
            </div>
          ) : null}

          {error ? <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
          {success ? <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{success}</p> : null}

          {resetCode ? (
            <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-sky-700">{t('resetCode')}</p>
              <p className="mt-2 text-2xl font-bold tracking-[0.22em] text-slate-900">{resetCode}</p>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-slate-900 px-4 py-3 font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {isSubmitting ? t('sendingCode') : t('sendResetCode')}
          </button>
        </form>

        <div className="mt-5 flex flex-col gap-2 text-center text-sm text-slate-600">
          <button
            type="button"
            onClick={() => router.push(`/reset-password?email=${encodeURIComponent(email)}`)}
            className="font-medium text-sky-600 hover:text-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!email}
          >
            {t('continueReset')}
          </button>
          <Link href="/login" className="font-medium text-slate-700 hover:text-slate-900">{t('backToLogin')}</Link>
        </div>
      </div>
    </main>
  );
}
