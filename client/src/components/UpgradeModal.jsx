import { useNavigate } from 'react-router-dom';
import { Crown, Check, X, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PRO_PERKS = [
  'Publish rich-text posts & upload images across all Tribes',
  'Join nested comment discussions and reply threads',
  'Unlimited real-time 1-on-1 direct messages (Socket.io)',
  'Access Pro-exclusive Tribes like Founders Inner Circle',
  'Post and apply on the Project Match collaboration board',
];

export default function UpgradeModal() {
  const { upgradeModal, closeUpgradeModal } = useAuth();
  const navigate = useNavigate();

  if (!upgradeModal.open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4"
      onClick={closeUpgradeModal}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white relative">
          <button
            onClick={closeUpgradeModal}
            className="absolute top-4 right-4 text-white/80 hover:text-white rounded-lg p-1"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-xs font-semibold mb-3">
            <Crown className="w-3.5 h-3.5 text-amber-300" />
            NicheLink Pro
          </div>
          <h3 className="text-2xl font-bold tracking-tight">Unlock full community access</h3>
          {upgradeModal.reason && (
            <p className="text-sm text-indigo-100 mt-1.5 leading-relaxed">{upgradeModal.reason}</p>
          )}
        </div>

        <div className="p-6">
          <ul className="space-y-3 mb-6">
            {PRO_PERKS.map((perk) => (
              <li key={perk} className="flex items-start gap-2.5 text-sm text-slate-700">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </span>
                <span>{perk}</span>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                closeUpgradeModal();
                navigate('/pricing');
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-4 rounded-xl transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              Upgrade to Pro — $19/mo
            </button>
            <button
              onClick={closeUpgradeModal}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-stone-100"
            >
              Later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
