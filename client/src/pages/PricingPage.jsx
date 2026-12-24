import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Check, Crown, Sparkles, ShieldCheck, Info } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function PricingPage() {
  const { isAuthenticated, isPro, isAdmin, role, saveSession } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (searchParams.get('canceled') === 'true') {
      showToast('Checkout canceled — no charge was made.', 'info');
    }
  }, [searchParams, showToast]);

  useEffect(() => {
    if (!isAuthenticated) return;
    api
      .get('/subscriptions/status')
      .then(({ data }) => setStatus(data))
      .catch(() => {});
  }, [isAuthenticated]);

  const handleUpgrade = async () => {
    if (!isAuthenticated) {
      navigate('/register');
      return;
    }
    setBusy(true);
    try {
      const { data } = await api.post('/subscriptions/create-checkout-session');
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not start checkout', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Downgrade your account back to the Free tier?')) return;
    setBusy(true);
    try {
      const { data } = await api.post('/subscriptions/cancel');
      saveSession(data.token, data.user);
      showToast('Subscription canceled. You are now on FreeMember.', 'info');
    } catch (err) {
      showToast(err.response?.data?.message || 'Cancellation failed', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-3">
          <Sparkles className="w-3.5 h-3.5" /> Tiered Subscriptions
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Invest in your remote network
        </h1>
        <p className="text-slate-600 mt-2.5">
          Start free with read-only access to public boards. Upgrade to Pro to publish, chat in real
          time, join exclusive Tribes, and unlock Project Match.
        </p>

        {status?.stripeMode === 'local_sandbox_simulator' && (
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
            <Info className="w-4 h-4 shrink-0" />
            Running in <strong>built-in sandbox mode</strong> — click Upgrade to test the full flow
            without Stripe keys. Add <code>STRIPE_SECRET_KEY</code> to switch to live Stripe Sandbox.
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-7 items-stretch">
        {/* Free Card */}
        <div className="bg-white border border-stone-200 rounded-2xl p-8 shadow-soft flex flex-col">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">FreeMember</h2>
            {role === 'FreeMember' && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-stone-100 text-slate-700">
                Current Plan
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500 mt-1">Read-only access to public Tribes.</p>
          <p className="mt-6 text-4xl font-extrabold text-slate-900">
            $0 <span className="text-base font-medium text-slate-500">/ month</span>
          </p>

          <ul className="mt-7 space-y-3 text-sm text-slate-600 flex-1">
            <li className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-emerald-600" /> Browse & read public Tribes
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-emerald-600" /> View rich-text articles & comment threads
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-emerald-600" /> Bookmark and like favorite discussions
            </li>
          </ul>

          {isAuthenticated && role === 'ProMember' ? (
            <button
              onClick={handleCancel}
              disabled={busy}
              className="mt-8 w-full py-2.5 px-4 rounded-xl border border-stone-300 hover:bg-stone-50 text-sm font-semibold text-slate-700"
            >
              Switch to Free Tier
            </button>
          ) : (
            <div className="mt-8 text-center py-2.5 text-sm font-medium text-slate-400">
              {isAuthenticated ? 'Active baseline tier' : 'Included on signup'}
            </div>
          )}
        </div>

        {/* Pro Card */}
        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-8 shadow-xl border border-indigo-700/60 flex flex-col">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-xs font-semibold">
              <Crown className="w-3.5 h-3.5" /> ProMember
            </div>
            {(role === 'ProMember' || isAdmin) && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300">
                {isAdmin ? 'Admin Full Access' : 'Active Plan'}
              </span>
            )}
          </div>
          <p className="text-sm text-slate-300 mt-3">
            Full publishing, real-time messaging & collaboration tools.
          </p>
          <p className="mt-5 text-4xl font-extrabold">
            ${status?.proPriceUsd || 19}{' '}
            <span className="text-base font-medium text-slate-300">/ month</span>
          </p>

          <ul className="mt-7 space-y-3 text-sm text-slate-200 flex-1">
            <li className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-amber-300" /> Create rich-text posts & upload images
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-amber-300" /> Reply in nested comment discussions
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-amber-300" /> Unlimited real-time Socket.io DMs
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-amber-300" /> Join exclusive Pro-only Tribes
            </li>
            <li className="flex items-center gap-2.5">
              <Check className="w-4 h-4 text-amber-300" /> Post & apply on Project Match board
            </li>
          </ul>

          {isPro ? (
            <button
              disabled
              className="mt-8 w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-sm font-semibold"
            >
              <ShieldCheck className="w-4 h-4" />
              {isAdmin ? 'Included with Admin Role' : 'You are a Pro Member'}
            </button>
          ) : (
            <button
              onClick={handleUpgrade}
              disabled={busy}
              className="mt-8 w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              {busy ? 'Redirecting to checkout...' : 'Upgrade to Pro'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
