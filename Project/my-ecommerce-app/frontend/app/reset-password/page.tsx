'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getCaptchaChallenge, resetPassword } from '@/lib/auth';
import { useLanguage } from '@/lib/language';

type CaptchaData = {
  token: string;
  question: string;
};

export default function ResetPasswordPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [captcha, setCaptcha] = useState<CaptchaData | null>(null);
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [emailError, setEmailError] = useState('');
  const [resetCodeError, setResetCodeError] = useState('');
  const [newPasswordError, setNewPasswordError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const incomingEmail = params.get('email');
    if (incomingEmail) {
      setEmail(incomingEmail);
    }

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
    const nextResetCodeError = !resetCode.trim() ? 'Reset code is required.' : resetCode.trim().length < 4 ? 'Reset code is too short.' : '';
    const nextNewPasswordError = !newPassword ? 'New password is required.' : newPassword.length < 6 ? 'Password must be at least 6 characters.' : '';
    setEmailError(nextEmailError);
    setResetCodeError(nextResetCodeError);
    setNewPasswordError(nextNewPasswordError);

    if (nextEmailError || nextResetCodeError || nextNewPasswordError) {
      return;
    }

    if (!captcha) {
      setError('Security check is still loading. Please wait a moment.');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await resetPassword(email, resetCode, newPassword, captcha.token, captchaAnswer);

      setSuccess(result.message ?? 'Password updated successfully.');
      setTimeout(() => {
        router.push('/login');
      }, 1500);
    } catch (error: any) {
      const backendMessage = error?.response?.data?.message || error?.response?.data?.error;
      setError(backendMessage || 'Unable to reset your password. Please check the reset code and try again.');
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
        <h1 className="mt-3 text-3xl font-bold text-slate-900">{t('resetPasswordTitle')}</h1>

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
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 focus:border-slate-500 focus:outline-none"
            />
            {emailError ? <p className="text-xs text-red-600">{emailError}</p> : null}
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-700">{t('resetCode')} *</span>
            <input
              type="text"
              value={resetCode}
              onChange={(event) => {
                setResetCode(event.target.value);
                setResetCodeError(!event.target.value.trim() ? 'Reset code is required.' : event.target.value.trim().length < 4 ? 'Reset code is too short.' : '');
              }}
              placeholder="Enter 6-digit code"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 focus:border-slate-500 focus:outline-none"
            />
            {resetCodeError ? <p className="text-xs text-red-600">{resetCodeError}</p> : null}
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-700">{t('newPassword')} *</span>
            <input
              type="password"
              value={newPassword}
              onChange={(event) => {
                setNewPassword(event.target.value);
                setNewPasswordError(!event.target.value ? 'New password is required.' : event.target.value.length < 6 ? 'Password must be at least 6 characters.' : '');
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 focus:border-slate-500 focus:outline-none"
            />
            {newPasswordError ? <p className="text-xs text-red-600">{newPasswordError}</p> : null}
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

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-slate-900 px-4 py-3 font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {isSubmitting ? t('updatingPassword') : t('resetPasswordTitle')}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          <Link href="/login" className="font-medium text-sky-600 hover:text-sky-700">{t('backToLogin')}</Link>
        </p>
      </div>
    </main>
  );
}
