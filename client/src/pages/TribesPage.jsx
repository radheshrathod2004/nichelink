import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, FileText, Crown, Search, Plus, X, Check } from 'lucide-react';
import { useCommunities } from '../context/CommunityContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../api/axios';

const CATEGORIES = [
  'All',
  'Engineering',
  'Design',
  'Writing',
  'Media',
  'Marketing',
  'Sales',
  'Finance',
  'Healthcare',
  'Education',
  'Legal',
  'HR',
  'Operations',
  'Lifestyle',
  'Business',
  'DevOps',
  'Data & AI',
  'Cybersecurity',
  'General',
];

export default function TribesPage() {
  const { communities, fetchCommunities, joinCommunity, leaveCommunity } = useCommunities();
  const { isAuthenticated, isAdmin, openUpgradeModal } = useAuth();
  const { showToast } = useToast();

  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: 'Engineering',
    accentColor: '#4f46e5',
    isProOnly: false,
  });

  const filtered = communities.filter((c) => {
    const matchCat = category === 'All' || c.category === category;
    const matchSearch =
      !search.trim() ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleToggleJoin = async (tribe) => {
    if (!isAuthenticated) {
      openUpgradeModal('Sign in to join remote-work Tribes.');
      return;
    }
    try {
      if (tribe.isMember) {
        await leaveCommunity(tribe._id);
        showToast(`Left ${tribe.name}`, 'info');
      } else {
        await joinCommunity(tribe._id);
        showToast(`Welcome to ${tribe.name}!`, 'success');
      }
    } catch (err) {
      if (err.response?.data?.code === 'PRO_REQUIRED') {
        openUpgradeModal(err.response.data.message);
      } else {
        showToast(err.response?.data?.message || 'Action failed', 'error');
      }
    }
  };

  const handleCreateTribe = async (e) => {
    e.preventDefault();
    try {
      await api.post('/communities', form);
      showToast('New Tribe created!', 'success');
      setCreateOpen(false);
      setForm({
        name: '',
        description: '',
        category: 'Engineering',
        accentColor: '#4f46e5',
        isProOnly: false,
      });
      fetchCommunities();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create Tribe', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Discover Tribes</h1>
          <p className="text-sm text-slate-600 mt-1">
            Find your micro-community of remote specialists. Join public hubs or unlock Pro-only masterminds.
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            Create Tribe
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Tribes..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                category === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-stone-200 text-slate-600 hover:bg-stone-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((t) => (
          <div
            key={t._id}
            className="bg-white border border-stone-200/90 hover:border-indigo-200 rounded-2xl overflow-hidden shadow-soft flex flex-col transition-all"
          >
            <div className="h-2" style={{ backgroundColor: t.accentColor || '#4f46e5' }} />
            <div className="p-5 flex-1 flex flex-col">
              <div className="flex items-start justify-between gap-2 mb-3">
                <Link to={`/tribes/${t.slug}`} className="hover:text-indigo-700 transition-colors">
                  <h3 className="text-lg font-bold text-slate-900">{t.name}</h3>
                  <span className="text-xs font-medium text-slate-500">{t.category}</span>
                </Link>
                {t.isProOnly ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
                    <Crown className="w-3 h-3 text-amber-600" /> Pro Only
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-stone-100 text-slate-600 shrink-0">
                    Public
                  </span>
                )}
              </div>

              <p className="text-sm text-slate-600 leading-relaxed flex-1">{t.description}</p>

              <div className="flex items-center gap-4 text-xs text-slate-500 mt-4 mb-4">
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> {t.memberCount || 0} members
                </span>
                <span className="inline-flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" /> {t.postCount || 0} posts
                </span>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-stone-100">
                <Link
                  to={`/tribes/${t.slug}`}
                  className="flex-1 text-center py-2 px-3 rounded-xl border border-stone-200 hover:bg-stone-50 text-xs font-semibold text-slate-700 transition-colors"
                >
                  Open Hub
                </Link>
                <button
                  onClick={() => handleToggleJoin(t)}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition-colors ${
                    t.isMember
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                >
                  {t.isMember ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Joined
                    </>
                  ) : (
                    'Join Tribe'
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Admin Create Tribe Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setCreateOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl border border-stone-200 shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">Create new Tribe</h2>
              <button onClick={() => setCreateOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateTribe} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tribe Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. AI Engineers"
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm bg-white"
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Accent Color</label>
                  <input
                    type="color"
                    value={form.accentColor}
                    onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                    className="w-full h-9 rounded-xl border border-stone-200 cursor-pointer"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isProOnly}
                  onChange={(e) => setForm({ ...form, isProOnly: e.target.checked })}
                  className="rounded border-stone-300 text-indigo-600"
                />
                Pro-exclusive Tribe
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 text-sm text-slate-600 hover:bg-stone-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
                >
                  Create Tribe
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
