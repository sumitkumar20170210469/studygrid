import React, { useEffect, useState } from 'react';
import { signInWithRedirect, signOut } from 'firebase/auth';
import { AlertCircle, Lock, ShieldCheck, Smartphone, X } from 'lucide-react';
import { UIStrings } from '../data/translations';
import {
  auth,
  googleProvider,
  isAuthorizedAdminUser,
  signInAdminWithGoogle,
} from '../firebase';

interface AdminLoginModalProps {
  ui: UIStrings;
  open: boolean;
  initialError?: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const UNAUTHORIZED_ADMIN_ERROR = 'Access Denied: Unauthorized Email';

export async function verifyFirebaseAdminUser(): Promise<{
  ok: boolean;
  email?: string;
  reason?: string;
}> {
  const user = auth.currentUser;
  if (!user) {
    return { ok: false, reason: 'Not signed in.' };
  }
  if (!user.emailVerified) {
    return { ok: false, email: user.email ?? undefined, reason: UNAUTHORIZED_ADMIN_ERROR };
  }
  if (isAuthorizedAdminUser(user)) {
    return { ok: true, email: user.email ?? undefined };
  }
  return {
    ok: false,
    email: user.email ?? undefined,
    reason: UNAUTHORIZED_ADMIN_ERROR,
  };
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  ui,
  open,
  initialError = '',
  onClose,
  onSuccess,
}) => {
  const [error, setError] = useState(initialError);
  const [googleBusy, setGoogleBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setError(initialError || '');
      setGoogleBusy(false);
    }
  }, [open, initialError]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleGoogleAdminSignIn = async () => {
    if (googleBusy) return;
    setError('');
    setGoogleBusy(true);
    try {
      const result = await signInAdminWithGoogle();
      if (result.mode === 'redirect') {
        return;
      }
      const user = result.credential.user;
      if (isAuthorizedAdminUser(user)) {
        onSuccess();
        return;
      }
      await signOut(auth).catch(() => undefined);
      setError(UNAUTHORIZED_ADMIN_ERROR);
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setError('Google sign-in was cancelled. Tap "Sign in with Google" to try again.');
      } else if (code === 'auth/network-request-failed') {
        setError('Network error while connecting to Google Sign-In. Please check your connection.');
      } else {
        setError('Google sign-in failed. If your mobile browser blocked the popup, use Mobile Redirect below.');
      }
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleMobileRedirectSignIn = async () => {
    if (googleBusy) return;
    setError('');
    setGoogleBusy(true);
    try {
      await signInWithRedirect(auth, googleProvider);
    } catch {
      setGoogleBusy(false);
      setError('Unable to start Google redirect sign-in. Please try again.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-login-title"
      onClick={onClose}
    >
      <div
        className="my-auto w-full max-w-md max-h-[90dvh] flex flex-col rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0E182D] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#102A56] dark:bg-[#2563EB] text-white flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" />
            </span>
            <div>
              <h2
                id="admin-login-title"
                className="font-display font-bold text-base text-[#102A56] dark:text-white"
              >
                {ui.modals.adminLoginTitle}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {ui.modals.adminLoginSub}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={ui.modals.close}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto">
          <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/60 p-4 space-y-3">
            <div className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold text-[#102A56] dark:text-white">
                  Google Sign-In Required for Admin Access
                </p>
                <p>Only the authorized admin can sign in.</p>
              </div>
            </div>

            <button
              type="button"
              disabled={googleBusy}
              onClick={() => {
                void handleGoogleAdminSignIn();
              }}
              className="w-full h-11 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60 cursor-pointer shadow-xs"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#ffffff"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z"
                />
              </svg>
              <span>{googleBusy ? 'Signing in with Google...' : 'Sign in with Google'}</span>
            </button>

            <button
              type="button"
              disabled={googleBusy}
              onClick={() => {
                void handleMobileRedirectSignIn();
              }}
              className="w-full h-9 px-3 rounded-lg bg-white dark:bg-[#0B1324] border border-slate-300 dark:border-slate-700 hover:border-[#2563EB] text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Smartphone className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Mobile Browser? Use Google Redirect Sign-In</span>
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-lg px-3.5 py-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {ui.modals.adminCancel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
