import { Link, useParams } from 'react-router-dom';
import { Crown, Sparkles, Compass } from 'lucide-react';
import { useCommunities } from '../context/CommunityContext';
import { useAuth } from '../context/AuthContext';

export default function AppLayout({ children, showSidebar = true }) {
  const { communities } = useCommunities();
  const { isPro } = useAuth();
  const { slug } = useParams();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <div className={showSidebar ? 'grid grid-cols-1 lg:grid-cols-[250px_1fr] gap-7' : ''}>
        {showSidebar && (
          <aside className="hidden lg:block space-y-5">
            <div className="sticky top-20 space-y-5">
              <div className="bg-white border border-stone-200/90 rounded-2xl p-4 shadow-soft">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Your Tribes
                  </span>
                  <Link
                    to="/tribes"
                    className="text-xs font-medium text-indigo-600 hover:underline"
                  >
                    Browse
                  </Link>
                </div>
                <div className="space-y-1">
                  <Link
                    to="/feed"
                    className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                      !slug
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-slate-700 hover:bg-stone-100'
                    }`}
                  >
                    <Compass className="w-4 h-4 shrink-0" />
                    <span className="truncate">All Discussions</span>
                  </Link>
                  {communities.map((c) => (
                    <Link
                      key={c._id}
                      to={`/tribes/${c.slug}`}
                      className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                        slug === c.slug
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'text-slate-700 hover:bg-stone-100'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: c.accentColor || '#4f46e5' }}
                        />
                        <span className="truncate">{c.name}</span>
                      </span>
                      {c.isProOnly && (
                        <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" title="Pro only" />
                      )}
                    </Link>
                  ))}
                </div>
              </div>

              {!isPro && (
                <div className="bg-gradient-to-br from-indigo-700 to-violet-600 rounded-2xl p-5 text-white shadow-card">
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/15 text-[11px] font-semibold mb-2.5">
                    <Sparkles className="w-3 h-3 text-amber-300" />
                    NicheLink Pro
                  </div>
                  <h4 className="font-bold text-base leading-snug">
                    Post, message & match with remote peers
                  </h4>
                  <p className="text-xs text-indigo-100 mt-1.5 leading-relaxed">
                    Unlock unlimited DMs, Pro-only Tribes, and the Project Match board.
                  </p>
                  <Link
                    to="/pricing"
                    className="mt-4 block w-full text-center bg-white text-indigo-700 hover:bg-indigo-50 font-semibold text-xs py-2 rounded-xl transition-colors"
                  >
                    Upgrade — $19/mo
                  </Link>
                </div>
              )}
            </div>
          </aside>
        )}

        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
