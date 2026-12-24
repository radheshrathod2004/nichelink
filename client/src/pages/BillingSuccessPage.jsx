import { useEffect, useState, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Crown, AlertCircle } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function BillingSuccessPage() {
  const [searchParams] = useSearchParams();
  const { saveSession } = useAuth();
  const [state, setState] = useState('verifying'); // verifying | success | error
  const [message, setMessage] = useState('');
  const verifiedRef = useRef(false);

  useEffect(() => {
    if (verifiedRef.current) return;
    verifiedRef.current = true;

    const sessionId = searchParams.get('session_id');
    if (!sessionId) {
      setState('error');
      setMessage('Missing checkout session identifier.');
      return;
    }

    api
      .post('/subscriptions/verify-session', { sessionId })
      .then(({ data }) => {
        saveSession(data.token, data.user);
        setState('success');
      })
      .catch((err) => {
        setState('error');
        setMessage(err.response?.data?.message || 'Could not verify payment session.');
      });
  }, [searchParams, saveSession]);

  return (
    <div className="max-w-lg mx-auto px-4 py-20">
      <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center shadow-card">
        {state === 'verifying' && (
          <>
            <div className="w-10 h-10 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <h1 className="text-xl font-bold text-slate-900">Confirming your Pro upgrade...</h1>
            <p className="text-sm text-slate-500 mt-1">Updating your membership privileges.</p>
          </>
        )}

        {state === 'success' && (
          <>
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold mb-2">
              <Crown className="w-3.5 h-3.5 text-amber-600" /> ProMember Activated
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">Welcome to NicheLink Pro!</h1>
            <p className="text-sm text-slate-600 mt-2">
              Posting, nested replies, real-time DMs, Pro-only Tribes, and Project Match are now
              unlocked on your account.
            </p>
            <div className="flex items-center justify-center gap-3 mt-6">
              <Link
                to="/feed"
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
              >
                Go to Feed
              </Link>
              <Link
                to="/messages"
                className="px-5 py-2.5 rounded-xl border border-stone-200 hover:bg-stone-50 text-slate-800 text-sm font-semibold"
              >
                Open Messages
              </Link>
            </div>
          </>
        )}

        {state === 'error' && (
          <>
            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">Verification failed</h1>
            <p className="text-sm text-slate-600 mt-2">{message}</p>
            <Link
              to="/pricing"
              className="mt-5 inline-block px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold"
            >
              Return to Pricing
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
