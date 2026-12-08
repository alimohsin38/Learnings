'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getCaptchaChallenge, signupUser } from '@/lib/auth';
import { useLanguage } from '@/lib/language';

type CaptchaData = {
  token: string;
  question: string;
};

export default function SignupPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captcha, setCaptcha] = useState<CaptchaData | null>(null);
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [error, setError] = useState('');
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    void loadCaptcha();
  }, []);

  const loadCaptcha = async () => {
    try {
      const challenge = await getCaptchaChallenge();
      setCaptcha(challenge);
    } catch {
      setError('Unable to load security check. Please refresh the page.');
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    const nextNameError = !name.trim() ? 'Full name is required.' : name.trim().length < 2 ? 'Name must be at least 2 characters.' : '';
    const nextEmailError = !email.trim() ? 'Email is required.' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Enter a valid email address.' : '';
    const nextPasswordError = !password ? 'Password is required.' : password.length < 6 ? 'Password must be at least 6 characters.' : '';
    setNameError(nextNameError);
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);

    if (nextNameError || nextEmailError || nextPasswordError) {
      return;
    }

    if (!captcha) {
      setError('Security check is still loading.');
      return;
    }

    setIsSubmitting(true);

    try {
      const user = await signupUser(name, email, password, captcha.token, captchaAnswer);

      if (!user) {
        setError('Could not create the account. Please check the details and try again.');
        await loadCaptcha();
        setCaptchaAnswer('');
        return;
      }

      router.push('/landing');
    } catch {
      setError('Unable to create your account right now.');
      await loadCaptcha();
      setCaptchaAnswer('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-md px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-sky-600">{t('join')}</p>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">{t('createYourAccount')}</h1>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-700">{t('fullName')} *</span>
            <input
              type="text"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setNameError(!event.target.value.trim() ? 'Full name is required.' : event.target.value.trim().length < 2 ? 'Name must be at least 2 characters.' : '');
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 focus:border-slate-500 focus:outline-none"
            />
            {nameError ? <p className="text-xs text-red-600">{nameError}</p> : null}
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-700">{t('email')} *</span>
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
            <span className="text-sm font-medium text-slate-700">{t('password')} *</span>
            <input
              type="password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setPasswordError(!event.target.value ? 'Password is required.' : event.target.value.length < 6 ? 'Password must be at least 6 characters.' : '');
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 focus:border-slate-500 focus:outline-none"
            />
            {passwordError ? <p className="text-xs text-red-600">{passwordError}</p> : null}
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

          <button type="submit" disabled={isSubmitting} className="w-full rounded-full bg-slate-900 px-4 py-3 font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400">
            {isSubmitting ? t('creatingAccount') : t('createAccountButton')}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          {t('alreadyHaveAccount')} <Link href="/login" className="font-medium text-sky-600 hover:text-sky-700">{t('signInLink')}</Link>
        </p>
      </div>
    </main>
  );
}
