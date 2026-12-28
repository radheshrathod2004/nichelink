import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Map as MapIcon,
  Search,
  Clock,
  CheckCircle2,
  ArrowRight,
  Trophy,
  BookOpen,
  Target,
  Sparkles,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced'];

const LEVEL_BADGE = {
  Beginner: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Intermediate: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Advanced: 'bg-amber-50 text-amber-800 border-amber-200',
};

export default function RoadmapsPage() {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [roadmaps, setRoadmaps] = useState([]);
  const [summary, setSummary] = useState({
    enrolledCount: 0,
    completedRoadmaps: 0,
    totalCompletedSteps: 0,
    totalSteps: 0,
    overallPercent: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState('All');
  const [onlyActive, setOnlyActive] = useState(false);

  const fetchRoadmaps = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/roadmaps', {
        params: {
          level: level === 'All' ? undefined : level,
          search: search.trim() || undefined,
        },
      });
      setRoadmaps(data.roadmaps || []);
      if (data.summary) setSummary(data.summary);
    } catch {
      showToast('Failed to load learning roadmaps.', 'error');
    } finally {
      setLoading(false);
    }
  }, [level, search, showToast]);

  useEffect(() => {
    const t = setTimeout(fetchRoadmaps, 180);
    return () => clearTimeout(t);
  }, [fetchRoadmaps]);

  const visible = onlyActive
    ? roadmaps.filter((r) => r.completedCount > 0)
    : roadmaps;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Hero Banner with Personal Progress KPIs */}
      <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-violet-950 text-white rounded-3xl p-7 sm:p-10 mb-8 shadow-card relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(129,140,248,0.28),_transparent_60%)]" />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-7">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-indigo-200 text-xs font-semibold mb-4">
              <MapIcon className="w-3.5 h-3.5" />
              Learning Roadmaps & Progress Tracker
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Level up step by step with curated remote career paths.
            </h1>
            <p className="text-slate-300 mt-3 text-sm sm:text-base leading-relaxed">
              Follow structured milestones across Engineering, Design, Technical Writing,
              Marketing, Finance, and Remote Operations. Check off steps, keep personal study
              notes, and track your real progress.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 shrink-0 min-w-[260px]">
            <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-2xl px-4 py-3">
              <div className="flex items-center gap-1.5 text-indigo-200 text-[11px] font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                Steps Done
              </div>
              <p className="text-2xl font-extrabold mt-0.5">{summary.totalCompletedSteps}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-2xl px-4 py-3">
              <div className="flex items-center gap-1.5 text-indigo-200 text-[11px] font-medium">
                <BookOpen className="w-3.5 h-3.5 text-sky-300" />
                In Progress
              </div>
              <p className="text-2xl font-extrabold mt-0.5">{summary.enrolledCount}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-2xl px-4 py-3">
              <div className="flex items-center gap-1.5 text-indigo-200 text-[11px] font-medium">
                <Trophy className="w-3.5 h-3.5 text-amber-300" />
                Completed
              </div>
              <p className="text-2xl font-extrabold mt-0.5">{summary.completedRoadmaps}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-2xl px-4 py-3">
              <div className="flex items-center gap-1.5 text-indigo-200 text-[11px] font-medium">
                <Target className="w-3.5 h-3.5 text-violet-300" />
                Mastery
              </div>
              <p className="text-2xl font-extrabold mt-0.5">{summary.overallPercent}%</p>
            </div>
          </div>
        </div>

        {isAuthenticated ? (
          <div className="relative mt-6 pt-5 border-t border-white/10">
            <div className="flex items-center justify-between text-xs text-indigo-200 mb-2">
              <span className="font-medium">Overall learning progress</span>
              <span className="font-bold text-white">
                {summary.totalCompletedSteps} / {summary.totalSteps} milestones ({summary.overallPercent}%)
              </span>
            </div>
            <div className="w-full h-2.5 bg-white/15 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 via-indigo-400 to-violet-400 rounded-full transition-all duration-500"
                style={{ width: `${summary.overallPercent}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="relative mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-indigo-100 inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Sign in to save your milestone checkboxes and study notes across sessions!
            </p>
            <Link
              to="/login"
              className="px-4 py-1.5 rounded-xl bg-white text-indigo-900 font-semibold text-xs hover:bg-indigo-50 transition-colors"
            >
              Sign in to track →
            </Link>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 mb-7">
        <div className="relative md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search roadmaps or skills..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex gap-1 bg-white border border-stone-200 rounded-xl p-1">
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                onClick={() => setLevel(lvl)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  level === lvl
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-stone-100'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          {isAuthenticated && (
            <button
              onClick={() => setOnlyActive((v) => !v)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                onlyActive
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-stone-200 hover:bg-stone-100'
              }`}
            >
              {onlyActive ? 'Showing In Progress ✓' : 'My Active Tracks'}
            </button>
          )}
        </div>
      </div>

      {/* Roadmap Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-64 rounded-2xl bg-white border border-stone-200 animate-pulse" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-12 text-center">
          <h3 className="font-bold text-slate-900">No roadmaps match your filter</h3>
          <p className="text-sm text-slate-500 mt-1">
            Try switching level or clearing your active-track filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visible.map((r) => (
            <Link
              key={r._id}
              to={`/roadmaps/${r.slug}`}
              className="group bg-white border border-stone-200/90 hover:border-indigo-300 rounded-2xl overflow-hidden shadow-soft hover:shadow-card flex flex-col transition-all"
            >
              <div className="h-1.5" style={{ backgroundColor: r.accentColor || '#4f46e5' }} />
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                      LEVEL_BADGE[r.level] || LEVEL_BADGE.Beginner
                    }`}
                  >
                    {r.level}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="w-3.5 h-3.5" /> {r.estimatedWeeks} weeks
                  </span>
                </div>

                {r.sector && (
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {r.sector.name}
                  </p>
                )}
                <h2 className="text-lg font-bold text-slate-900 group-hover:text-indigo-700 transition-colors mt-0.5">
                  {r.title}
                </h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed flex-1">
                  {r.description}
                </p>

                {/* Progress bar */}
                <div className="mt-5 pt-4 border-t border-stone-100">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-500 font-medium">
                      {r.completedCount} / {r.totalSteps} milestones
                    </span>
                    <span
                      className={`font-bold ${
                        r.isCompleted ? 'text-emerald-600' : 'text-indigo-600'
                      }`}
                    >
                      {r.progressPercent}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${r.progressPercent}%`,
                        backgroundColor: r.isCompleted ? '#10b981' : r.accentColor || '#4f46e5',
                      }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between mt-4 pt-3 border-t border-stone-100 text-xs font-bold">
                  <span className={r.isCompleted ? 'text-emerald-600' : 'text-indigo-600'}>
                    {r.isCompleted ? (
                      <span className="inline-flex items-center gap-1">
                        <Trophy className="w-3.5 h-3.5" /> Completed
                      </span>
                    ) : r.completedCount > 0 ? (
                      'Continue Learning'
                    ) : (
                      'Start Roadmap'
                    )}
                  </span>
                  <ArrowRight className="w-4 h-4 text-indigo-600 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
