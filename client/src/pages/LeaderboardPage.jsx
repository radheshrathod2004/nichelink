import { useState, useEffect, useCallback } from 'react';
import { formatDistanceToNow } from 'date-fns';
import {
  Trophy,
  Star,
  Flame,
  Award,
  MessageSquare,
  FileText,
  Heart,
  Map as MapIcon,
  Briefcase,
  Sparkles,
} from 'lucide-react';
import Avatar from '../components/Avatar';
import RoleBadge from '../components/RoleBadge';
import BadgePill from '../components/BadgePill';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const ACTION_ROWS = [
  { key: 'POST_CREATED', label: 'Publish a helpful post', icon: FileText },
  { key: 'PROJECT_POSTED', label: 'Post a collaboration role', icon: Briefcase },
  { key: 'COMMENT_CREATED', label: 'Answer a question / reply', icon: MessageSquare },
  { key: 'ROADMAP_STEP_COMPLETED', label: 'Complete a roadmap step', icon: MapIcon },
  { key: 'POST_LIKED', label: 'Receive a post like', icon: Heart },
  { key: 'COMMENT_LIKED', label: 'Receive an answer upvote', icon: Star },
];

const PODIUM_STYLES = [
  'border-amber-300 bg-gradient-to-b from-amber-50/70 to-white dark:from-amber-950/30 dark:to-slate-900',
  'border-slate-300 bg-gradient-to-b from-slate-50 to-white dark:from-slate-800/40 dark:to-slate-900',
  'border-orange-300 bg-gradient-to-b from-orange-50/60 to-white dark:from-orange-950/25 dark:to-slate-900',
];

export default function LeaderboardPage() {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [period, setPeriod] = useState('weekly');
  const [leaderboard, setLeaderboard] = useState([]);
  const [me, setMe] = useState(null);
  const [myHistory, setMyHistory] = useState([]);
  const [pointRules, setPointRules] = useState({});
  const [badgeCatalog, setBadgeCatalog] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/reputation/leaderboard', { params: { period } });
      setLeaderboard(data.leaderboard || []);
      setMe(data.me || null);
      setPointRules(data.pointRules || {});
      setBadgeCatalog(data.badgeCatalog || []);

      if (isAuthenticated) {
        const meRes = await api.get('/reputation/me');
        setMyHistory(meRes.data.recentEvents || []);
      }
    } catch {
      showToast('Failed to load leaderboard.', 'error');
    } finally {
      setLoading(false);
    }
  }, [period, isAuthenticated, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeContributors = leaderboard.filter((u) => u.periodPoints > 0);
  const topThree = activeContributors.slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Hero Banner */}
      <div className="bg-gradient-to-br from-amber-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-7 sm:p-10 mb-8 shadow-card relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(251,191,36,0.25),_transparent_60%)]" />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-amber-200 text-xs font-semibold mb-4">
              <Trophy className="w-3.5 h-3.5" />
              Reputation & Contribution System
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Earn points, unlock badges & climb the weekly leaderboard.
            </h1>
            <p className="text-slate-300 mt-3 text-sm sm:text-base leading-relaxed">
              Every helpful answer, insightful post, upvote received, and roadmap milestone adds to
              your NicheLink reputation score.
            </p>
          </div>

          {me && (
            <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-5 min-w-[260px] shrink-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-200">
                Your Reputation
              </p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-4xl font-extrabold">{me.reputationPoints}</span>
                <span className="text-xs text-slate-300 font-medium">pts total</span>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-200 mt-2">
                <span className="inline-flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-amber-300" />
                  +{me.weeklyPoints} this week
                </span>
                <span className="font-semibold">Rank #{me.rank}</span>
              </div>
              {me.badges?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-white/10">
                  {me.badges.map((b) => (
                    <BadgePill key={b} badge={b} size="xs" />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Period Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex bg-white border border-stone-200 rounded-xl p-1">
          {[
            { id: 'weekly', label: 'Weekly Leaderboard', icon: Flame },
            { id: 'alltime', label: 'All-Time Score', icon: Trophy },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setPeriod(tab.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  period === tab.id
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-stone-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
        <span className="text-xs text-slate-500 font-medium">
          {period === 'weekly' ? 'Points earned in the last 7 days' : 'Cumulative lifetime score'}
        </span>
      </div>

      {/* Top 3 Podium */}
      {!loading && topThree.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-7">
          {topThree.map((u, idx) => (
            <div
              key={u._id}
              className={`border-2 rounded-2xl p-5 shadow-soft flex flex-col items-center text-center ${
                PODIUM_STYLES[idx] || PODIUM_STYLES[1]
              }`}
            >
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-slate-900 text-white mb-3">
                #{u.rank} {idx === 0 ? 'Leader' : idx === 1 ? 'Runner-Up' : '3rd Place'}
              </span>
              <Avatar src={u.avatar} name={u.name} size="lg" />
              <div className="flex items-center gap-1.5 mt-3">
                <h3 className="font-bold text-slate-900">{u.name}</h3>
                <RoleBadge role={u.role} size="xs" />
              </div>
              <p className="text-xs text-slate-500 truncate max-w-full mt-0.5">{u.headline}</p>
              <div className="mt-3 flex items-baseline gap-1">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500 self-center" />
                <span className="text-2xl font-extrabold text-slate-900">{u.periodPoints}</span>
                <span className="text-xs text-slate-500">
                  {period === 'weekly' ? 'pts / wk' : 'pts'}
                </span>
              </div>
              {u.badges?.length > 0 && (
                <div className="flex flex-wrap justify-center gap-1 mt-3">
                  {u.badges.slice(0, 2).map((b) => (
                    <BadgePill key={b} badge={b} size="xs" />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Main Grid: Table + Rules/Badges/History */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_330px] gap-6">
        {/* Rankings Table */}
        <div className="bg-white border border-stone-200 rounded-2xl shadow-soft overflow-hidden">
          <div className="px-5 py-4 border-b border-stone-100">
            <h2 className="font-bold text-slate-900">Community Rankings</h2>
          </div>
          {loading ? (
            <div className="p-8 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 bg-stone-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : activeContributors.length === 0 ? (
            <div className="p-10 text-center">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mx-auto mb-3">
                <Trophy className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900">No real points earned yet</h3>
              <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                Rankings start fresh at 0! Publish a post, answer a question, like a helpful reply,
                or complete a roadmap milestone to claim <strong>#1</strong>.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-stone-50 text-left text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Rank</th>
                    <th className="px-5 py-3">Member</th>
                    <th className="px-5 py-3 hidden sm:table-cell">Badges</th>
                    <th className="px-5 py-3 text-right">
                      {period === 'weekly' ? 'Weekly' : 'Total'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {activeContributors.map((u) => {
                    const isMe = me && u._id === me._id;
                    return (
                      <tr
                        key={u._id}
                        className={isMe ? 'bg-indigo-50/60' : 'hover:bg-stone-50/70'}
                      >
                        <td className="px-5 py-3.5 font-extrabold text-slate-700">#{u.rank}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3 min-w-0">
                            <Avatar src={u.avatar} name={u.name} size="sm" />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-semibold text-slate-900 truncate">
                                  {u.name}
                                  {isMe && (
                                    <span className="ml-1 text-[10px] font-bold text-indigo-600">
                                      (You)
                                    </span>
                                  )}
                                </span>
                                <RoleBadge role={u.role} size="xs" />
                              </div>
                              <p className="text-xs text-slate-500 truncate max-w-[240px]">
                                {u.contributionStats?.postsCreated || 0} posts ·{' '}
                                {u.contributionStats?.commentsCreated || 0} replies ·{' '}
                                {u.contributionStats?.helpfulLikesReceived || 0} likes
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 hidden sm:table-cell">
                          <div className="flex flex-wrap gap-1">
                            {u.badges?.length > 0 ? (
                              u.badges.slice(0, 2).map((b) => (
                                <BadgePill key={b} badge={b} size="xs" />
                              ))
                            ) : activeContributors.length === 0 ? (
            <div className="p-10 text-center">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mx-auto mb-3">
                <Trophy className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900">No real points earned yet</h3>
              <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                Rankings start fresh at 0! Publish a post, answer a question, like a helpful reply,
                or complete a roadmap milestone to claim <strong>#1</strong>.
              </p>
            </div>
          ) : (
                              <span className="text-xs text-slate-400">—</span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <span className="inline-flex items-center gap-1 font-extrabold text-slate-900">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                            {u.periodPoints}
                          </span>
                          {period === 'weekly' && (
                            <p className="text-[10px] text-slate-400">
                              {u.reputationPoints} total
                            </p>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Sidebar: Point Rules, Badges & Recent Events */}
        <aside className="space-y-5">
          {/* Earn Points */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-soft">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5 mb-3">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              How to Earn Points
            </h3>
            <ul className="space-y-2.5 text-xs">
              {ACTION_ROWS.map((row) => {
                const Icon = row.icon;
                return (
                  <li key={row.key} className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-slate-600">
                      <Icon className="w-3.5 h-3.5 text-slate-400" />
                      {row.label}
                    </span>
                    <span className="font-bold text-emerald-600 shrink-0">
                      +{pointRules[row.key] || 0} pts
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Badges Showcase */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-soft">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5 mb-3">
              <Award className="w-4 h-4 text-amber-500" />
              Contributor Badges
            </h3>
            <div className="space-y-3">
              {badgeCatalog.map((b) => {
                const unlocked = me?.badges?.includes(b.id);
                return (
                  <div
                    key={b.id}
                    className={`p-3 rounded-xl border ${
                      unlocked
                        ? 'bg-emerald-50/40 border-emerald-200'
                        : 'bg-stone-50 border-stone-200/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <BadgePill badge={b.id} size="xs" />
                      {unlocked && (
                        <span className="text-[10px] font-bold text-emerald-600">Unlocked</span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 leading-snug">{b.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Activity Log */}
          {isAuthenticated && myHistory.length > 0 && (
            <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-soft">
              <h3 className="font-bold text-sm text-slate-900 mb-3">Your Recent Activity</h3>
              <ul className="space-y-2.5 text-xs">
                {myHistory.slice(0, 6).map((ev) => (
                  <li key={ev._id} className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-slate-700 leading-snug truncate">{ev.description}</p>
                      <p className="text-[10px] text-slate-400">
                        {ev.createdAt
                          ? formatDistanceToNow(new Date(ev.createdAt), { addSuffix: true })
                          : ''}
                      </p>
                    </div>
                    <span
                      className={`font-bold shrink-0 ${
                        ev.points >= 0 ? 'text-emerald-600' : 'text-rose-500'
                      }`}
                    >
                      {ev.points >= 0 ? `+${ev.points}` : ev.points}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
