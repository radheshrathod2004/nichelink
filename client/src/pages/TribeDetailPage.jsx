import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Crown, Users, Check, PenSquare, Lock, ShieldCheck, X, Image as ImageIcon } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import PostCard from '../components/PostCard';
import RichTextEditor from '../components/RichTextEditor';
import Avatar from '../components/Avatar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCommunities } from '../context/CommunityContext';
import { useToast } from '../context/ToastContext';

export default function TribeDetailPage() {
  const { slug } = useParams();
  const { isAuthenticated, isPro, canPost, openUpgradeModal } = useAuth();
  const { joinCommunity, leaveCommunity, setActiveCommunity } = useCommunities();
  const { showToast } = useToast();

  const [tribe, setTribe] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lockedError, setLockedError] = useState(false);

  const [composerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadTribe = useCallback(async () => {
    setLoading(true);
    setLockedError(false);
    try {
      const { data: tData } = await api.get(`/communities/${slug}`);
      setTribe(tData.community);
      setActiveCommunity(tData.community);

      if (tData.community.isProOnly && !isPro) {
        setLockedError(true);
        setPosts([]);
      } else {
        const { data: pData } = await api.get('/posts', {
          params: { community: tData.community._id, limit: 30 },
        });
        setPosts(pData.posts || []);
      }
    } catch (err) {
      if (err.response?.data?.code === 'PRO_REQUIRED') {
        setLockedError(true);
      } else {
        showToast(err.response?.data?.message || 'Tribe not found', 'error');
      }
    } finally {
      setLoading(false);
    }
  }, [slug, isPro, setActiveCommunity, showToast]);

  useEffect(() => {
    loadTribe();
  }, [loadTribe]);

  const handleToggleJoin = async () => {
    if (!isAuthenticated) {
      openUpgradeModal('Sign in to join this Tribe.');
      return;
    }
    try {
      if (tribe.isMember) {
        const res = await leaveCommunity(tribe._id);
        setTribe((prev) => ({ ...prev, isMember: false, memberCount: res.memberCount }));
        showToast(`Left ${tribe.name}`, 'info');
      } else {
        const res = await joinCommunity(tribe._id);
        setTribe((prev) => ({ ...prev, isMember: true, memberCount: res.memberCount }));
        showToast(`Joined ${tribe.name}!`, 'success');
      }
    } catch (err) {
      if (err.response?.data?.code === 'PRO_REQUIRED') {
        openUpgradeModal(err.response.data.message);
      } else {
        showToast(err.response?.data?.message || 'Failed to update membership', 'error');
      }
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title', title.trim());
      fd.append('content', content);
      fd.append('communityId', tribe._id);
      fd.append('tags', tags);
      if (imageFile) fd.append('image', imageFile);

      const { data } = await api.post('/posts', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setPosts((prev) => [data.post, ...prev]);
      setComposerOpen(false);
      setTitle('');
      setContent('');
      setTags('');
      setImageFile(null);
      showToast('Post published in ' + tribe.name, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to publish', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (postId) => {
    if (!isAuthenticated) return showToast('Sign in to like posts.', 'info');
    try {
      const { data } = await api.post(`/posts/${postId}/like`);
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId ? { ...p, likeCount: data.likeCount, isLiked: data.isLiked } : p
        )
      );
    } catch {
      // ignore
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="h-44 rounded-2xl bg-white border border-stone-200 animate-pulse mb-5" />
        <div className="h-64 rounded-2xl bg-white border border-stone-200 animate-pulse" />
      </AppLayout>
    );
  }

  if (!tribe) {
    return (
      <AppLayout>
        <div className="bg-white border border-stone-200 rounded-2xl p-12 text-center">
          <h2 className="text-xl font-bold text-slate-900">Tribe not found</h2>
          <Link to="/tribes" className="text-sm font-semibold text-indigo-600 mt-3 inline-block">
            ← Back to all Tribes
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      {/* Banner */}
      <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-soft mb-6">
        <div className="h-3" style={{ backgroundColor: tribe.accentColor || '#4f46e5' }} />
        <div className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{tribe.name}</h1>
                {tribe.isProOnly && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                    <Crown className="w-3.5 h-3.5 text-amber-600" /> Pro Only
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
                {tribe.description}
              </p>
              <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 font-medium">
                  <Users className="w-3.5 h-3.5" /> {tribe.memberCount || 0} members
                </span>
                <span>{tribe.category}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                onClick={handleToggleJoin}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  tribe.isMember
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-white border border-stone-200 hover:bg-stone-50 text-slate-800'
                }`}
              >
                {tribe.isMember ? (
                  <>
                    <Check className="w-4 h-4" /> Joined
                  </>
                ) : (
                  'Join Tribe'
                )}
              </button>
              {!lockedError && (
                <button
                  onClick={() =>
                    canPost
                      ? setComposerOpen(true)
                      : openUpgradeModal('Upgrade to Pro to publish discussions in Tribes.')
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
                >
                  <PenSquare className="w-4 h-4" />
                  Post
                </button>
              )}
            </div>
          </div>

          {tribe.rules?.length > 0 && (
            <div className="mt-5 pt-4 border-t border-stone-100">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-2">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" /> Community guidelines
              </p>
              <ul className="grid sm:grid-cols-3 gap-2 text-xs text-slate-600">
                {tribe.rules.map((rule, i) => (
                  <li key={i} className="bg-stone-50 border border-stone-200/70 rounded-lg px-3 py-2">
                    {rule}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {tribe.members?.length > 0 && (
            <div className="mt-4 flex items-center gap-2">
              <div className="flex -space-x-2">
                {tribe.members.slice(0, 6).map((m) => (
                  <Avatar key={m._id} src={m.avatar} name={m.name} size="xs" />
                ))}
              </div>
              <span className="text-xs text-slate-500">
                Active members including {tribe.members[0]?.name}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Pro Lock Screen */}
      {lockedError ? (
        <div className="bg-white border border-amber-200 rounded-2xl p-10 text-center shadow-soft">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Pro-Exclusive Tribe</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto mt-2">
            Upgrade to <strong>NicheLink Pro</strong> to read confidential discussions, join{' '}
            {tribe.name}, and connect with founders and senior operators inside.
          </p>
          <Link
            to="/pricing"
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
          >
            <Crown className="w-4 h-4 text-amber-300" />
            Upgrade to Pro — $19/mo
          </Link>
        </div>
      ) : posts.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center">
          <h3 className="font-bold text-slate-900">No posts yet in {tribe.name}</h3>
          <p className="text-sm text-slate-500 mt-1">Kick off the first conversation!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((p) => (
            <PostCard key={p._id} post={p} onLike={handleLike} />
          ))}
        </div>
      )}

      {/* Composer Modal */}
      {composerOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setComposerOpen(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">Post in {tribe.name}</h2>
              <button onClick={() => setComposerOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreatePost} className="space-y-4">
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Post title..."
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm"
              />
              <RichTextEditor value={content} onChange={setContent} />
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="Tags (comma separated)"
                  className="rounded-xl border border-stone-200 px-3.5 py-2 text-sm"
                />
                <label className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-stone-300 text-sm text-slate-600 cursor-pointer">
                  <ImageIcon className="w-4 h-4 text-indigo-600" />
                  <span className="truncate">{imageFile ? imageFile.name : 'Cover image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  className="px-4 py-2 text-sm text-slate-600 hover:bg-stone-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
                >
                  {submitting ? 'Publishing...' : 'Publish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
