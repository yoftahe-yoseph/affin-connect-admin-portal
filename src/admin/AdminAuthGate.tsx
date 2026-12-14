import React, { useState } from 'react';
import {
  AlertTriangle,
  Eye,
  KeyRound,
  Loader2,
  LogOut,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { BRAND_ASSETS } from '../data/seedData';
import { ThemeToggleButton } from '../components/ThemeToggleButton';

export const AdminAuthGate: React.FC<{
  onEnterLocalPreview: () => void;
}> = ({ onEnterLocalPreview }) => {
  const {
    firebaseUser,
    userProfile,
    signInWithGoogle,
    signInWithEmailPassword,
    signOutUser,
    authError,
    clearAuthError,
  } = useMarketplace();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    clearAuthError();
    setLocalError(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAuthError();
    setLocalError(null);
    if (!email.trim() || !password) {
      setLocalError('Enter your administrator email and password.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await signInWithEmailPassword({
        emailOrPhone: email.trim(),
        password,
        rememberMe: true,
      });
      if (!res.ok) {
        setLocalError(res.error || 'Could not sign in.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const isNonAdminSignedIn = Boolean(firebaseUser);

  return (
    <div className="min-h-dvh bg-[#F3F6F4] dark:bg-[#031719] text-[#0E2421] dark:text-[#F5FAFA] flex flex-col">
      <header className="w-full border-b border-[#D2E0DC] dark:border-[#14443F] bg-[#FCFDFC] dark:bg-[#062022] px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={BRAND_ASSETS.logo}
            alt="Affin Connect"
            className="w-10 h-10 rounded-xl object-cover border border-[#0F4C44]/25 dark:border-[#00D68F]/35"
          />
          <div className="min-w-0">
            <div className="text-sm font-display font-extrabold tracking-tight text-[#0F4C44] dark:text-[#F5FAFA] truncate">
              Affin Connect
            </div>
            <div className="text-[11px] font-medium text-[#46635E] dark:text-[#A9C0BD] truncate">
              Web Admin Control System
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <ThemeToggleButton variant="button" />
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-[960px] grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Governance Overview Panel */}
          <section className="lg:col-span-6 rounded-3xl bg-gradient-to-br from-[#0F4C44] via-[#0A3A35] to-[#052322] text-[#F5FAFA] p-8 flex flex-col justify-between border border-[#14443F] shadow-xl">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#6EE7B7]">
                <ShieldCheck className="w-4 h-4" />
                <span>Centralized Governance Console</span>
              </div>
              <h1 className="text-3xl font-display font-extrabold tracking-tight leading-tight">
                Control every merchant, mobile policy, and dispute from one web console.
              </h1>
              <p className="text-sm text-[#CDE5DF] leading-relaxed">
                This dedicated web administration platform governs the Affin Connect marketplace and synchronizes live rules directly to the Flutter Android &amp; iOS mobile applications.
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="rounded-2xl bg-white/8 border border-white/12 p-3.5">
                  <div className="text-xs font-bold text-[#6EE7B7]">11 Control Modules</div>
                  <div className="text-[11px] text-[#CDE5DF] mt-1">
                    Shops, KYC, Coffee Catalog, Orders, Chat Mediation, RBAC &amp; Audit Logs
                  </div>
                </div>
                <div className="rounded-2xl bg-white/8 border border-white/12 p-3.5">
                  <div className="text-xs font-bold text-[#6EE7B7]">Flutter Mobile Sync</div>
                  <div className="text-[11px] text-[#CDE5DF] mt-1">
                    Live maintenance banners, checkout kill-switch &amp; delivery fees
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-white/12 flex items-center gap-3 text-xs text-[#A9C0BD]">
              <Smartphone className="w-4 h-4 text-[#6EE7B7] shrink-0" />
              <span>
                Customer &amp; Seller experience runs natively in Flutter (<code className="font-mono text-white">/mobile</code>) with zero admin tools embedded.
              </span>
            </div>
          </section>

          {/* Right Admin Authentication Card */}
          <section className="lg:col-span-6 rounded-3xl bg-[#FCFDFC] dark:bg-[#092825] border border-[#D2E0DC] dark:border-[#14443F] p-8 shadow-sm flex flex-col justify-between">
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-display font-bold text-[#0E2421] dark:text-[#F5FAFA]">
                  Administrator Sign-In
                </h2>
                <p className="text-xs text-[#46635E] dark:text-[#A9C0BD] mt-1">
                  Sign in with an authorized Affin Connect admin account to enforce live Firestore changes.
                </p>
              </div>

              {isNonAdminSignedIn && (
                <div className="rounded-2xl bg-[#FFFBEB] dark:bg-[#F59E0B]/10 border border-[#FDE68A] dark:border-[#F59E0B]/30 p-4 space-y-3">
                  <div className="flex items-start gap-2.5 text-xs text-[#92400E] dark:text-[#FCD34D]">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706] dark:text-[#F59E0B]" />
                    <div>
                      <div className="font-bold">Admin Clearance Required</div>
                      <p className="mt-0.5 leading-relaxed">
                        Signed in as <span className="font-semibold">{firebaseUser?.email || firebaseUser?.phoneNumber}</span> (role:{' '}
                        <span className="font-mono uppercase">{userProfile?.role || 'customer'}</span>). This account does not have administrator permissions.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void signOutUser()}
                    className="w-full min-h-[40px] rounded-xl border border-[#D97706]/40 text-xs font-semibold text-[#92400E] dark:text-[#FCD34D] hover:bg-[#FEF3C7] dark:hover:bg-[#F59E0B]/15 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out &amp; Switch Account</span>
                  </button>
                </div>
              )}

              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleGoogleSignIn()}
                className="w-full min-h-[46px] px-4 rounded-xl bg-[#0F4C44] hover:bg-[#047857] dark:bg-[#00D68F] dark:hover:bg-[#00B87A] text-[#FCFDFC] dark:text-[#031719] text-sm font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                <span>Continue with Google Admin Account</span>
              </button>

              <div className="flex items-center gap-3 text-[11px] text-[#46635E] dark:text-[#A9C0BD]">
                <div className="flex-1 h-px bg-[#D2E0DC] dark:bg-[#14443F]" />
                <span>or sign in with email</span>
                <div className="flex-1 h-px bg-[#D2E0DC] dark:bg-[#14443F]" />
              </div>

              <form onSubmit={handleEmailSubmit} className="space-y-3">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-semibold text-[#0E2421] dark:text-[#F5FAFA] mb-1"
                  >
                    Admin Email
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@affinconnect.com"
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F4] dark:bg-[#041D1F] border border-[#D2E0DC] dark:border-[#14443F] text-sm text-[#0E2421] dark:text-[#F5FAFA] focus:outline-none focus:ring-2 focus:ring-[#0F4C44]/30 dark:focus:ring-[#00D68F]/30"
                  />
                </div>
                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold text-[#0E2421] dark:text-[#F5FAFA] mb-1"
                  >
                    Password
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F4] dark:bg-[#041D1F] border border-[#D2E0DC] dark:border-[#14443F] text-sm text-[#0E2421] dark:text-[#F5FAFA] focus:outline-none focus:ring-2 focus:ring-[#0F4C44]/30 dark:focus:ring-[#00D68F]/30"
                  />
                </div>

                {(localError || authError) && (
                  <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {localError || authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[44px] rounded-xl border border-[#0F4C44] dark:border-[#00D68F] text-[#0F4C44] dark:text-[#00D68F] hover:bg-[#E5F2EE] dark:hover:bg-[#00D68F]/10 text-xs font-bold transition-colors disabled:opacity-60"
                >
                  Sign In with Email &amp; Password
                </button>
              </form>
            </div>

            <div className="pt-5 mt-5 border-t border-[#D2E0DC] dark:border-[#14443F] space-y-2.5">
              <button
                type="button"
                onClick={onEnterLocalPreview}
                className="w-full min-h-[42px] px-4 rounded-xl bg-[#F3F6F4] dark:bg-[#041D1F] hover:bg-[#E5F2EE] dark:hover:bg-[#0D3431] border border-[#D2E0DC] dark:border-[#14443F] text-xs font-semibold text-[#0E2421] dark:text-[#F5FAFA] flex items-center justify-center gap-2 transition-colors"
              >
                <Eye className="w-4 h-4 text-[#047857] dark:text-[#00D68F]" />
                <span>Open Local Control Preview</span>
              </button>
              <div className="text-center">
                <a
                  href="/?mode=marketplace"
                  className="text-[11px] font-semibold text-[#46635E] dark:text-[#A9C0BD] hover:text-[#0F4C44] dark:hover:text-[#00D68F] underline underline-offset-2"
                >
                  Open Mobile Marketplace Web Preview (Customer &amp; Seller Only)
                </a>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
