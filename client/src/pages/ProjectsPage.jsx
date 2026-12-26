import { useState, useEffect, useCallback } from 'react';
import { Briefcase, Plus, X, Crown, CheckCircle2, Clock, DollarSign, Users } from 'lucide-react';
import Avatar from '../components/Avatar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCommunities } from '../context/CommunityContext';
import { useToast } from '../context/ToastContext';

const CATEGORIES = [
  'All',
  'Engineering',
  'Data & AI',
  'Design',
  'Content & Writing',
  'Video & Media',
  'Growth & Marketing',
  'Sales & Partnerships',
  'Finance & Accounting',
  'Healthcare & Telehealth',
  'Education & EdTech',
  'Legal & Compliance',
  'HR & People Ops',
  'Operations',
  'Co-Founder / Equity',
  'Advisory',
];

export default function ProjectsPage() {
  const { user, isAuthenticated, isPro, isAdmin, openUpgradeModal } = useAuth();
  const { communities } = useCommunities();
  const { showToast } = useToast();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Engineering',
    compensation: 'Paid · Flexible',
    commitment: 'Contract',
    skillsRequired: '',
    communityId: '',
  });

  const [applyTarget, setApplyTarget] = useState(null);
  const [pitch, setPitch] = useState('');

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/projects', {
        params: { category: category === 'All' ? undefined : category },
      });
      setProjects(data.projects || []);
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/projects', form);
      setProjects((prev) => [data.project, ...prev]);
      setCreateOpen(false);
      setForm({
        title: '',
        description: '',
        category: 'Engineering',
        compensation: 'Paid · Flexible',
        commitment: 'Contract',
        skillsRequired: '',
        communityId: '',
      });
      showToast('Collaboration request published!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to publish', 'error');
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/projects/${applyTarget._id}/apply`, { message: pitch });
      setProjects((prev) =>
        prev.map((p) =>
          p._id === applyTarget._id
            ? { ...p, hasApplied: true, applicantCount: (p.applicantCount || 0) + 1 }
            : p
        )
      );
      setApplyTarget(null);
      setPitch('');
      showToast('Application sent!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not apply', 'error');
    }
  };

  const handleToggleStatus = async (project) => {
    const next = project.status === 'open' ? 'closed' : 'open';
    await api.put(`/projects/${project._id}`, { status: next });
    setProjects((prev) => prev.map((p) => (p._id === project._id ? { ...p, status: next } : p)));
    showToast(`Listing marked as ${next}.`, 'info');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
        <div>
          <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
            <Briefcase className="w-3.5 h-3.5" /> Project Match Board
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Remote Collaborations & Roles
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Pro members post paid contracts, audits, and co-builder opportunities.
          </p>
        </div>

        <button
          onClick={() =>
            isPro
              ? setCreateOpen(true)
              : openUpgradeModal('Posting on the Project Match board requires NicheLink Pro.')
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Post Request
          {!isPro && <Crown className="w-3.5 h-3.5 text-amber-300" />}
        </button>
      </div>

      {/* Category tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-2 mb-6">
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

      {/* Listings */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-44 bg-white border border-stone-200 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-12 text-center">
          <h3 className="font-bold text-slate-900">No collaboration requests in this category</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {projects.map((p) => {
            const isOwner = user?._id === p.postedBy?._id;
            return (
              <div
                key={p._id}
                className="bg-white border border-stone-200 rounded-2xl p-6 shadow-soft"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          p.status === 'open'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-stone-100 text-slate-500'
                        }`}
                      >
                        {p.status === 'open' ? 'Open' : 'Closed'}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-indigo-50 text-indigo-700">
                        {p.category}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900">{p.title}</h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{p.description}</p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-4">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                        <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                        {p.compensation}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {p.commitment}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" /> {p.applicantCount || 0} applicants
                      </span>
                    </div>

                    {p.skillsRequired?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {p.skillsRequired.map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded-md bg-stone-100 text-slate-700 text-[11px] font-medium"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end gap-3 shrink-0">
                    <div className="flex items-center gap-2">
                      <Avatar src={p.postedBy?.avatar} name={p.postedBy?.name} size="sm" />
                      <span className="text-xs font-semibold text-slate-800">
                        {p.postedBy?.name}
                      </span>
                    </div>

                    {isOwner || isAdmin ? (
                      <button
                        onClick={() => handleToggleStatus(p)}
                        className="px-3.5 py-2 rounded-xl border border-stone-200 hover:bg-stone-50 text-xs font-semibold text-slate-700"
                      >
                        Mark {p.status === 'open' ? 'Closed' : 'Open'}
                      </button>
                    ) : p.hasApplied ? (
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Applied
                      </span>
                    ) : p.status === 'open' ? (
                      <button
                        onClick={() => {
                          if (!isAuthenticated || !isPro) {
                            openUpgradeModal('Applying to Project Match opportunities requires NicheLink Pro.');
                            return;
                          }
                          setApplyTarget(p);
                        }}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                      >
                        Apply Now
                      </button>
                    ) : null}
                  </div>
                </div>

                {/* Visible to owner / admin */}
                {(isOwner || isAdmin) && p.applicants?.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-stone-100">
                    <p className="text-xs font-bold text-slate-700 mb-2">
                      Applicants ({p.applicants.length})
                    </p>
                    <div className="space-y-2">
                      {p.applicants.map((a, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2.5 bg-stone-50 border border-stone-200/70 rounded-xl p-3 text-xs"
                        >
                          <Avatar src={a.user?.avatar} name={a.user?.name} size="xs" />
                          <div>
                            <span className="font-semibold text-slate-900">{a.user?.name}</span>
                            <p className="text-slate-600 mt-0.5">{a.message || 'Interested in collaborating.'}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Create Request Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setCreateOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-2xl p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">Post a Collaboration Request</h2>
              <button onClick={() => setCreateOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3.5">
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Project title..."
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm"
              />
              <textarea
                required
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe scope, deliverables, and ideal collaborator..."
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="rounded-xl border border-stone-200 px-3 py-2 text-sm bg-white"
                >
                  {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <select
                  value={form.commitment}
                  onChange={(e) => setForm({ ...form, commitment: e.target.value })}
                  className="rounded-xl border border-stone-200 px-3 py-2 text-sm bg-white"
                >
                  {['Contract', 'Part-Time', 'Full-Time', 'Async Collab'].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  value={form.compensation}
                  onChange={(e) => setForm({ ...form, compensation: e.target.value })}
                  placeholder="$2,000 fixed / Equity"
                  className="rounded-xl border border-stone-200 px-3.5 py-2 text-sm"
                />
                <select
                  value={form.communityId}
                  onChange={(e) => setForm({ ...form, communityId: e.target.value })}
                  className="rounded-xl border border-stone-200 px-3 py-2 text-sm bg-white"
                >
                  <option value="">Any Tribe</option>
                  {communities.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <input
                value={form.skillsRequired}
                onChange={(e) => setForm({ ...form, skillsRequired: e.target.value })}
                placeholder="Skills (comma separated): React, Node.js, Figma"
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm"
              />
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
                  className="px-5 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
                >
                  Publish Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Apply Modal */}
      {applyTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setApplyTarget(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-bold text-slate-900 mb-1">Apply to collaborate</h3>
            <p className="text-xs text-slate-500 mb-4">{applyTarget.title}</p>
            <form onSubmit={handleApply} className="space-y-4">
              <textarea
                required
                rows={4}
                value={pitch}
                onChange={(e) => setPitch(e.target.value)}
                placeholder="Share a quick intro, relevant experience, and availability..."
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setApplyTarget(null)}
                  className="px-4 py-2 text-sm text-slate-600 hover:bg-stone-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
                >
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
