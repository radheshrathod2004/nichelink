import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Compass,
  FileText,
  Briefcase,
  Users,
  Check,
  Crown,
  DollarSign,
  Clock,
  MessageCircle,
  CheckCircle2,
  Plus,
  X,
  Wrench,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import SectorIcon from '../components/SectorIcon';
import PostCard from '../components/PostCard';
import Avatar from '../components/Avatar';
import RoleBadge from '../components/RoleBadge';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCommunities } from '../context/CommunityContext';
import { useToast } from '../context/ToastContext';

const TABS = [
  { id: 'discussions', label: 'Discussions', icon: FileText },
  { id: 'tribes', label: 'Tribes', icon: Compass },
  { id: 'jobs', label: 'Jobs & Projects', icon: Briefcase },
  { id: 'members', label: 'Sector Peers', icon: Users },
];

export default function PortalDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isPro, canMessage, openUpgradeModal } = useAuth();
  const { joinCommunity, leaveCommunity } = useCommunities();
  const { showToast } = useToast();

  const [portal, setPortal] = useState(null);
  const [tribes, setTribes] = useState([]);
  const [posts, setPosts] = useState([]);
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('discussions');

  // Apply modal
  const [applyTarget, setApplyTarget] = useState(null);
  const [pitch, setPitch] = useState('');

  // Quick Post Job modal
  const [jobOpen, setJobOpen] = useState(false);
  const [jobForm, setJobForm] = useState({
    title: '',
    description: '',
    compensation: 'Paid · Flexible',
    commitment: 'Contract',
    skillsRequired: '',
  });

  const loadPortal = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/portals/${slug}`);
      setPortal(data.portal);
      setTribes(data.tribes || []);
      setPosts(data.posts || []);
      setProjects(data.projects || []);
      setMembers(data.members || []);
    } catch {
      setPortal(null);
      showToast('Sector portal not found.', 'error');
    } finally {
      setLoading(false);
    }
  }, [slug, showToast]);

  useEffect(() => {
    loadPortal();
  }, [loadPortal]);

  const handleToggleTribe = async (tribe) => {
    if (!isAuthenticated) {
      openUpgradeModal('Sign in to join Tribes inside this sector portal.');
      return;
    }
    try {
      if (tribe.isMember) {
        const res = await leaveCommunity(tribe._id);
        setTribes((prev) =>
          prev.map((t) =>
            t._id === tribe._id ? { ...t, isMember: false, memberCount: res.memberCount } : t
          )
        );
        showToast(`Left ${tribe.name}`, 'info');
      } else {
        const res = await joinCommunity(tribe._id);
        setTribes((prev) =>
          prev.map((t) =>
            t._id === tribe._id ? { ...t, isMember: true, memberCount: res.memberCount } : t
          )
        );
        showToast(`Joined ${tribe.name}!`, 'success');
      }
    } catch (err) {
      if (err.response?.data?.code === 'PRO_REQUIRED') {
        openUpgradeModal(err.response.data.message);
      } else {
        showToast(err.response?.data?.message || 'Action failed', 'error');
      }
    }
  };

  const handleLikePost = async (postId) => {
    if (!isAuthenticated) return showToast('Please sign in to like posts.', 'info');
    try {
      const { data } = await api.post(`/posts/${postId}/like`);
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId ? { ...p, likeCount: data.likeCount, isLiked: data.isLiked } : p
        )
      );
    } catch {
      showToast('Could not update like', 'error');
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
      showToast('Application submitted!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not apply', 'error');
    }
  };

  const handlePostSectorJob = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/projects', {
        ...jobForm,
        sectorId: portal._id,
        communityId: tribes[0]?._id || '',
      });
      setProjects((prev) => [data.project, ...prev]);
      setJobOpen(false);
      setJobForm({
        title: '',
        description: '',
        compensation: 'Paid · Flexible',
        commitment: 'Contract',
        skillsRequired: '',
      });
      showToast(`Posted in ${portal.name}!`, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not create listing', 'error');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-5">
        <div className="h-52 rounded-3xl bg-white border border-stone-200 animate-pulse" />
        <div className="h-80 rounded-2xl bg-white border border-stone-200 animate-pulse" />
      </div>
    );
  }

  if (!portal) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Sector portal not found</h1>
        <Link to="/portals" className="text-sm font-semibold text-indigo-600 mt-3 inline-block">
          ← Back to all Sector Portals
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <Link
        to="/portals"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-5"
      >
        <ArrowLeft className="w-4 h-4" /> All Sector Portals
      </Link>

      {/* Portal Hero */}
      <div className="bg-white border border-stone-200 rounded-3xl overflow-hidden shadow-soft mb-6">
        <div className="h-2.5" style={{ backgroundColor: portal.accentColor || '#4f46e5' }} />
        <div className="p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="flex items-start gap-4 max-w-2xl">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-sm shrink-0"
                style={{ backgroundColor: portal.accentColor || '#4f46e5' }}
              >
                <SectorIcon name={portal.icon} className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {portal.group}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <TrendingUp className="w-3 h-3" /> {portal.remoteDemand} Demand
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  {portal.name}
                </h1>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{portal.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 shrink-0">
              <div className="bg-stone-50 border border-stone-200/70 rounded-xl px-4 py-2.5 text-center">
                <p className="text-lg font-extrabold text-slate-900">{portal.tribeCount}</p>
                <p className="text-[11px] text-slate-500">Tribes</p>
              </div>
              <div className="bg-stone-50 border border-stone-200/70 rounded-xl px-4 py-2.5 text-center">
                <p className="text-lg font-extrabold text-slate-900">{portal.openProjectCount}</p>
                <p className="text-[11px] text-slate-500">Open Roles</p>
              </div>
              <div className="bg-stone-50 border border-stone-200/70 rounded-xl px-4 py-2.5 text-center">
                <p className="text-lg font-extrabold text-slate-900">{portal.memberCount}</p>
                <p className="text-[11px] text-slate-500">Peers</p>
              </div>
              <div className="bg-stone-50 border border-stone-200/70 rounded-xl px-4 py-2.5 text-center">
                <p className="text-xs font-extrabold text-slate-900 mt-1">{portal.avgRateRange}</p>
                <p className="text-[11px] text-slate-500">Avg. Rate</p>
              </div>
            </div>
          </div>

          {/* Highlights & Tools */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-6 pt-5 border-t border-stone-100">
            {portal.highlights?.length > 0 && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Inside this portal
                </p>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  {portal.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {portal.featuredTools?.length > 0 && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-2">
                  <Wrench className="w-3.5 h-3.5 text-indigo-600" /> Popular tools in {portal.name}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {portal.featuredTools.map((tool) => (
                    <span
                      key={tool}
                      className="px-2.5 py-1 rounded-lg bg-stone-100 border border-stone-200/70 text-xs font-medium text-slate-700"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex gap-1.5 overflow-x-auto bg-white border border-stone-200 rounded-xl p-1">
          {TABS.map((t) => {
            const Icon = t.icon;
            const count =
              t.id === 'discussions'
                ? posts.length
                : t.id === 'tribes'
                  ? tribes.length
                  : t.id === 'jobs'
                    ? projects.length
                    : members.length;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeTab === t.id
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-stone-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    activeTab === t.id ? 'bg-white/20 text-white' : 'bg-stone-100 text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <button
          onClick={() =>
            isPro
              ? setJobOpen(true)
              : openUpgradeModal(`Posting a role in ${portal.name} requires NicheLink Pro.`)
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          Post Role in {portal.name.split(' ')[0]}
          {!isPro && <Crown className="w-3.5 h-3.5 text-amber-300" />}
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'discussions' && (
        <div className="space-y-4">
          {posts.length === 0 ? (
            <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center">
              <p className="font-bold text-slate-900">No discussions yet in {portal.name}</p>
              <p className="text-sm text-slate-500 mt-1">
                Join one of the Tribes inside this portal to start the first thread!
              </p>
            </div>
          ) : (
            posts.map((p) => <PostCard key={p._id} post={p} onLike={handleLikePost} />)
          )}
        </div>
      )}

      {activeTab === 'tribes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {tribes.map((t) => (
            <div
              key={t._id}
              className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-soft flex flex-col"
            >
              <div className="h-1.5" style={{ backgroundColor: t.accentColor || '#4f46e5' }} />
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <Link to={`/tribes/${t.slug}`} className="font-bold text-slate-900 hover:text-indigo-700">
                    {t.name}
                  </Link>
                  {t.isProOnly && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                      <Crown className="w-3 h-3 text-amber-600" /> Pro
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-600 flex-1">{t.description}</p>
                <div className="flex items-center gap-4 text-xs text-slate-500 mt-4 mb-4">
                  <span>{t.memberCount} members</span>
                  <span>{t.postCount} posts</span>
                </div>
                <div className="flex gap-2 pt-3 border-t border-stone-100">
                  <Link
                    to={`/tribes/${t.slug}`}
                    className="flex-1 text-center py-2 rounded-xl border border-stone-200 hover:bg-stone-50 text-xs font-semibold text-slate-700"
                  >
                    Open Hub
                  </Link>
                  <button
                    onClick={() => handleToggleTribe(t)}
                    className={`flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-semibold ${
                      t.isMember
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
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
      )}

      {activeTab === 'jobs' && (
        <div className="space-y-4">
          {projects.length === 0 ? (
            <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center">
              <p className="font-bold text-slate-900">No open roles in {portal.name} yet</p>
              <p className="text-sm text-slate-500 mt-1">Post the first opportunity for this sector!</p>
            </div>
          ) : (
            projects.map((p) => {
              const isOwner = user?._id === p.postedBy?._id;
              return (
                <div
                  key={p._id}
                  className="bg-white border border-stone-200 rounded-2xl p-6 shadow-soft flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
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
                    <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{p.description}</p>
                    <div className="flex flex-wrap gap-4 text-xs text-slate-500 mt-3">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                        <DollarSign className="w-3.5 h-3.5 text-emerald-600" /> {p.compensation}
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
                          <span key={s} className="px-2 py-0.5 rounded-md bg-stone-100 text-slate-700 text-[11px] font-medium">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end gap-3 shrink-0">
                    <div className="flex items-center gap-2">
                      <Avatar src={p.postedBy?.avatar} name={p.postedBy?.name} size="sm" />
                      <span className="text-xs font-semibold text-slate-800">{p.postedBy?.name}</span>
                    </div>
                    {p.hasApplied ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Applied
                      </span>
                    ) : !isOwner && p.status === 'open' ? (
                      <button
                        onClick={() => {
                          if (!isAuthenticated || !isPro) {
                            openUpgradeModal('Applying to roles requires NicheLink Pro.');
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
              );
            })
          )}
        </div>
      )}

      {activeTab === 'members' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((m) => (
            <div
              key={m._id}
              className="bg-white border border-stone-200 rounded-2xl p-5 shadow-soft flex flex-col"
            >
              <div className="flex items-center gap-3 mb-3">
                <Avatar src={m.avatar} name={m.name} size="md" />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-sm text-slate-900 truncate">{m.name}</span>
                    <RoleBadge role={m.role} size="xs" />
                  </div>
                  <p className="text-xs text-slate-500 truncate">{m.location}</p>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed flex-1">{m.headline}</p>
              {m.skills?.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-3">
                  {m.skills.slice(0, 4).map((s) => (
                    <span key={s} className="px-2 py-0.5 rounded-md bg-stone-100 text-slate-600 text-[10px] font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              )}
              {user?._id !== m._id && (
                <button
                  onClick={() =>
                    canMessage
                      ? navigate(`/messages?to=${m._id}`)
                      : openUpgradeModal('Direct messaging requires NicheLink Pro.')
                  }
                  className="mt-4 w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> Message
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Apply Modal */}
      {applyTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setApplyTarget(null)}
        >
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold text-slate-900 mb-1">Apply to role</h3>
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

      {/* Quick Post Job Modal */}
      {jobOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setJobOpen(false)}
        >
          <div className="w-full max-w-lg bg-white rounded-2xl p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">Post role in {portal.name}</h2>
              <button onClick={() => setJobOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handlePostSectorJob} className="space-y-3.5">
              <input
                required
                value={jobForm.title}
                onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                placeholder="Role / project title..."
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm"
              />
              <textarea
                required
                rows={4}
                value={jobForm.description}
                onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                placeholder="Describe scope, deliverables, and ideal background..."
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  value={jobForm.compensation}
                  onChange={(e) => setJobForm({ ...jobForm, compensation: e.target.value })}
                  placeholder="$90 / hr or $2,000 fixed"
                  className="rounded-xl border border-stone-200 px-3.5 py-2 text-sm"
                />
                <select
                  value={jobForm.commitment}
                  onChange={(e) => setJobForm({ ...jobForm, commitment: e.target.value })}
                  className="rounded-xl border border-stone-200 px-3 py-2 text-sm bg-white"
                >
                  {['Contract', 'Part-Time', 'Full-Time', 'Async Collab'].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <input
                value={jobForm.skillsRequired}
                onChange={(e) => setJobForm({ ...jobForm, skillsRequired: e.target.value })}
                placeholder="Skills (comma separated)"
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setJobOpen(false)}
                  className="px-4 py-2 text-sm text-slate-600 hover:bg-stone-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
                >
                  Publish Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
