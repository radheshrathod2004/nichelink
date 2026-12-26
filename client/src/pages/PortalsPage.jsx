import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  Users,
  Briefcase,
  FileText,
  Compass,
  TrendingUp,
  LayoutGrid,
} from 'lucide-react';
import SectorIcon from '../components/SectorIcon';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';

const GROUPS = ['All', 'Tech & Digital', 'Creative & Media', 'Business & Services'];

const DEMAND_STYLES = {
  'Very High': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  High: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Growing: 'bg-amber-50 text-amber-700 border-amber-200',
};

export default function PortalsPage() {
  const { showToast } = useToast();
  const [portals, setPortals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [group, setGroup] = useState('All');
  const [search, setSearch] = useState('');

  const fetchPortals = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/portals', {
        params: {
          group: group === 'All' ? undefined : group,
          search: search.trim() || undefined,
        },
      });
      setPortals(data.portals || []);
    } catch {
      showToast('Failed to load sector portals.', 'error');
    } finally {
      setLoading(false);
    }
  }, [group, search, showToast]);

  useEffect(() => {
    const t = setTimeout(fetchPortals, 180);
    return () => clearTimeout(t);
  }, [fetchPortals]);

  const totalTribes = portals.reduce((s, p) => s + (p.tribeCount || 0), 0);
  const totalJobs = portals.reduce((s, p) => s + (p.projectCount || 0), 0);
  const totalPosts = portals.reduce((s, p) => s + (p.postCount || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header banner */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-7 sm:p-10 mb-8 shadow-card relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(99,102,241,0.32),_transparent_60%)]" />
        <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-indigo-200 text-xs font-semibold mb-4">
              <LayoutGrid className="w-3.5 h-3.5" />
              All-Sector Remote Work Portals
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Dedicated portals for every remote industry.
            </h1>
            <p className="text-slate-300 mt-3 text-sm sm:text-base leading-relaxed">
              Whether you work in software engineering, finance, healthcare, education, legal, HR,
              sales, or creative media — enter your sector portal to access tailored Tribes,
              discussions, open remote jobs, and peers ready to collaborate.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            {[
              { label: 'Portals', value: portals.length || 12 },
              { label: 'Tribes', value: totalTribes },
              { label: 'Open Roles', value: totalJobs },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-2xl px-4 py-3 text-center min-w-[84px]"
              >
                <p className="text-2xl font-extrabold">{stat.value}</p>
                <p className="text-[11px] text-indigo-200 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 mb-7">
        <div className="relative md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sectors or tools (e.g. Figma, Xero, HIPAA)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {GROUPS.map((g) => (
            <button
              key={g}
              onClick={() => setGroup(g)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                group === g
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-stone-200 text-slate-600 hover:bg-stone-100'
              }`}
            >
              {g === 'All' ? 'All Sectors' : g}
            </button>
          ))}
        </div>
      </div>

      {/* Portal Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-64 rounded-2xl bg-white border border-stone-200 animate-pulse" />
          ))}
        </div>
      ) : portals.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-12 text-center">
          <h3 className="font-bold text-slate-900">No sector portals match your search</h3>
          <p className="text-sm text-slate-500 mt-1">Try another keyword or clear your filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {portals.map((p) => (
            <Link
              key={p._id}
              to={`/portals/${p.slug}`}
              className="group bg-white border border-stone-200/90 hover:border-indigo-300 rounded-2xl overflow-hidden shadow-soft hover:shadow-card flex flex-col transition-all"
            >
              <div className="h-1.5" style={{ backgroundColor: p.accentColor || '#4f46e5' }} />
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0"
                    style={{ backgroundColor: p.accentColor || '#4f46e5' }}
                  >
                    <SectorIcon name={p.icon} className="w-5 h-5" />
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                      DEMAND_STYLES[p.remoteDemand] || DEMAND_STYLES.High
                    }`}
                  >
                    <TrendingUp className="w-3 h-3" />
                    {p.remoteDemand} Demand
                  </span>
                </div>

                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {p.group}
                </p>
                <h2 className="text-lg font-bold text-slate-900 group-hover:text-indigo-700 transition-colors mt-0.5">
                  {p.name}
                </h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed flex-1">
                  {p.tagline}
                </p>

                {/* Live portal stats */}
                <div className="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-stone-100 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <Compass className="w-3.5 h-3.5 text-slate-400" />
                    {p.tribeCount} Tribes
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium">
                    <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                    {p.projectCount} Jobs
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    {p.memberCount} Peers
                  </span>
                </div>

                <div className="flex items-center justify-between mt-4 pt-3 border-t border-stone-100">
                  <span className="text-xs font-semibold text-slate-700">
                    Typical: <span className="text-slate-900">{p.avgRateRange}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 group-hover:translate-x-0.5 transition-transform">
                    Enter Portal <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {!loading && totalPosts > 0 && (
        <p className="text-center text-xs text-slate-500 mt-8 inline-flex w-full justify-center items-center gap-1.5">
          <FileText className="w-3.5 h-3.5" />
          Live data aggregated across {portals.length} sector portals · {totalPosts} sector discussions
        </p>
      )}
    </div>
  );
}
