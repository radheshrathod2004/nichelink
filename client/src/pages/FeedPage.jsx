import { useState, useEffect, useCallback } from 'react';
import { PenSquare, Search, Image as ImageIcon, X, Crown } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import PostCard from '../components/PostCard';
import RichTextEditor from '../components/RichTextEditor';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCommunities } from '../context/CommunityContext';
import { useToast } from '../context/ToastContext';

export default function FeedPage() {
  const { isAuthenticated, canPost, openUpgradeModal } = useAuth();
  const { communities } = useCommunities();
  const { showToast } = useToast();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [scope, setScope] = useState('all'); // all | joined
  const [composerOpen, setComposerOpen] = useState(false);

  // Composer state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [communityId, setCommunityId] = useState('');
  const [tags, setTags] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      if (scope === 'saved') {
        const { data } = await api.get('/posts/saved/me');
        setPosts(data.posts || []);
      } else {
        const { data } = await api.get('/posts', {
          params: {
            search: search.trim() || undefined,
            sort,
            joinedOnly: scope === 'joined' ? 'true' : undefined,
            limit: 25,
          },
        });
        setPosts(data.posts || []);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load feed', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, sort, scope, showToast]);

  useEffect(() => {
    const t = setTimeout(fetchPosts, 200);
    return () => clearTimeout(t);
  }, [fetchPosts]);

  useEffect(() => {
    if (!communityId && communities.length > 0) {
      setCommunityId(communities[0]._id);
    }
  }, [communities, communityId]);

  const handleOpenComposer = () => {
    if (!isAuthenticated) {
      openUpgradeModal('Sign in and upgrade to Pro to publish posts in Tribes.');
      return;
    }
    if (!canPost) {
      openUpgradeModal('Publishing posts is a NicheLink Pro feature. Free members have read-only access.');
      return;
    }
    setComposerOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim() || !communityId) {
      showToast('Please fill in title, content, and choose a Tribe.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title', title.trim());
      fd.append('content', content);
      fd.append('communityId', communityId);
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
      setImagePreview('');
      showToast('Post published!', 'success');
    } catch (err) {
      if (err.response?.data?.code === 'PRO_REQUIRED') {
        openUpgradeModal(err.response.data.message);
      } else {
        showToast(err.response?.data?.message || 'Failed to publish post', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (postId) => {
    if (!isAuthenticated) {
      showToast('Please sign in to like posts.', 'info');
      return;
    }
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

  return (
    <AppLayout>
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Community Feed</h1>
          <p className="text-sm text-slate-500">
            High-signal threads from remote workers across your Tribes.
          </p>
        </div>
        <button
          onClick={handleOpenComposer}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm transition-colors"
        >
          <PenSquare className="w-4 h-4" />
          New Post
          {!canPost && <Crown className="w-3.5 h-3.5 text-amber-300" />}
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search discussions, tags, or topics..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>
        <div className="flex items-center gap-2 self-start flex-wrap">
          {isAuthenticated && (
            <div className="flex bg-white border border-stone-200 rounded-xl p-1">
              {[
                { id: 'all', label: 'All Tribes' },
                { id: 'joined', label: 'My Tribes' },
                { id: 'saved', label: 'Saved' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setScope(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    scope === tab.id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-stone-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
          <div className="flex bg-white border border-stone-200 rounded-xl p-1">
            {['newest', 'popular'].map((opt) => (
              <button
                key={opt}
                onClick={() => setSort(opt)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                  sort === opt ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-stone-100'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Feed list */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-white border border-stone-200 animate-pulse" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-12 text-center">
          <h3 className="font-bold text-slate-900">No discussions found</h3>
          <p className="text-sm text-slate-500 mt-1">
            Try clearing your search or start a fresh thread.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onLike={handleLike}
              onSaveChange={(id, isSaved) => {
                if (scope === 'saved' && !isSaved) {
                  setPosts((prev) => prev.filter((p) => p._id !== id));
                } else {
                  setPosts((prev) =>
                    prev.map((p) => (p._id === id ? { ...p, isSaved } : p))
                  );
                }
              }}
            />
          ))}
        </div>
      )}

      {/* Rich-text Composer Modal */}
      {composerOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setComposerOpen(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-stone-200 shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-slate-900">Publish a discussion</h2>
              <button
                onClick={() => setComposerOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tribe</label>
                <select
                  value={communityId}
                  onChange={(e) => setCommunityId(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  {communities.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} {c.isProOnly ? '(Pro Only)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Write a clear, compelling title..."
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Content</label>
                <RichTextEditor
                  value={content}
                  onChange={setContent}
                  placeholder="Share lessons, playbooks, or questions with your Tribe..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="react, async, saas"
                    className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Cover image (optional)
                  </label>
                  <label className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-stone-300 hover:border-indigo-400 text-sm text-slate-600 cursor-pointer">
                    <ImageIcon className="w-4 h-4 text-indigo-600" />
                    <span className="truncate">{imageFile ? imageFile.name : 'Choose image...'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {imagePreview && (
                <div className="relative rounded-xl overflow-hidden border border-stone-200">
                  <img src={imagePreview} alt="Preview" className="w-full max-h-48 object-cover" />
                  <button
                    type="button"
                    onClick={() => {
                      setImageFile(null);
                      setImagePreview('');
                    }}
                    className="absolute top-2 right-2 p-1 rounded-full bg-slate-900/70 text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-stone-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold"
                >
                  {submitting ? 'Publishing...' : 'Publish Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
