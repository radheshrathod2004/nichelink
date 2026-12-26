import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import {
  ArrowLeft,
  Heart,
  MessageSquare,
  Trash2,
  Edit3,
  Crown,
  X,
  MessageCircle,
  Bookmark,
} from 'lucide-react';
import Avatar from '../components/Avatar';
import RoleBadge from '../components/RoleBadge';
import CommentThread from '../components/CommentThread';
import RichTextEditor from '../components/RichTextEditor';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function PostDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, canPost, canMessage, openUpgradeModal } = useAuth();
  const { showToast } = useToast();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [totalComments, setTotalComments] = useState(0);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  // Edit modal
  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [{ data: pData }, { data: cData }] = await Promise.all([
        api.get(`/posts/${id}`),
        api.get(`/comments/post/${id}`),
      ]);
      setPost(pData.post);
      setComments(cData.comments || []);
      setTotalComments(cData.total || 0);
    } catch (err) {
      if (err.response?.data?.code === 'PRO_REQUIRED') {
        openUpgradeModal(err.response.data.message);
      } else {
        showToast(err.response?.data?.message || 'Post not found', 'error');
      }
    } finally {
      setLoading(false);
    }
  }, [id, openUpgradeModal, showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleLikePost = async () => {
    if (!isAuthenticated) return showToast('Please sign in to like posts.', 'info');
    const { data } = await api.post(`/posts/${id}/like`);
    setPost((prev) => ({ ...prev, likeCount: data.likeCount, isLiked: data.isLiked }));
  };

  const handleSavePost = async () => {
    if (!isAuthenticated) return showToast('Please sign in to bookmark posts.', 'info');
    const { data } = await api.post(`/posts/${id}/save`);
    setPost((prev) => ({ ...prev, isSaved: data.isSaved }));
    showToast(data.isSaved ? 'Saved to bookmarks!' : 'Removed from bookmarks', 'info');
  };

  const handleDeletePost = async () => {
    if (!window.confirm('Delete this post and all its comments?')) return;
    try {
      await api.delete(`/posts/${id}`);
      showToast('Post deleted', 'info');
      navigate('/feed');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not delete post', 'error');
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setSavingEdit(true);
    try {
      const { data } = await api.put(`/posts/${id}`, {
        title: editTitle,
        content: editContent,
      });
      setPost(data.post);
      setEditOpen(false);
      showToast('Post updated!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleAddComment = async (parentCommentId, text) => {
    try {
      await api.post('/comments', {
        postId: id,
        content: text,
        parentCommentId: parentCommentId || undefined,
      });
      const { data } = await api.get(`/comments/post/${id}`);
      setComments(data.comments || []);
      setTotalComments(data.total || 0);
      showToast('Reply posted!', 'success');
    } catch (err) {
      if (err.response?.data?.code === 'PRO_REQUIRED') {
        openUpgradeModal(err.response.data.message);
      } else {
        showToast(err.response?.data?.message || 'Failed to post comment', 'error');
      }
    }
  };

  const handleTopLevelComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    if (!isAuthenticated) return openUpgradeModal('Sign in and upgrade to Pro to comment.');
    if (!canPost) return openUpgradeModal('Commenting requires a NicheLink Pro subscription.');
    setPostingComment(true);
    await handleAddComment(null, newComment.trim());
    setNewComment('');
    setPostingComment(false);
  };

  const handleLikeComment = async (commentId) => {
    if (!isAuthenticated) return showToast('Please sign in to like comments.', 'info');
    await api.post(`/comments/${commentId}/like`);
    const { data } = await api.get(`/comments/post/${id}`);
    setComments(data.comments || []);
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete this comment and any nested replies?')) return;
    await api.delete(`/comments/${commentId}`);
    const { data } = await api.get(`/comments/post/${id}`);
    setComments(data.comments || []);
    setTotalComments(data.total || 0);
    showToast('Comment removed', 'info');
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="h-72 bg-white border border-stone-200 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-slate-900">Post unavailable</h2>
        <Link to="/feed" className="text-indigo-600 font-semibold text-sm mt-3 inline-block">
          ← Back to feed
        </Link>
      </div>
    );
  }

  const isOwner = user?._id === post.author?._id;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-5">
        <Link
          to={post.community ? `/tribes/${post.community.slug}` : '/feed'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {post.community?.name || 'Feed'}
        </Link>

        {(isOwner || isAdmin) && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setEditTitle(post.title);
                setEditContent(post.content);
                setEditOpen(true);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-stone-200 hover:bg-stone-50"
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit
            </button>
            <button
              onClick={handleDeletePost}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 bg-white border border-rose-200 hover:bg-rose-50"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </button>
          </div>
        )}
      </div>

      {/* Article */}
      <article className="bg-white border border-stone-200/90 rounded-2xl p-6 sm:p-8 shadow-soft">
        <div className="flex items-center gap-2 mb-4">
          {post.community && (
            <Link
              to={`/tribes/${post.community.slug}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-stone-100 text-slate-700 hover:bg-stone-200/80"
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: post.community.accentColor || '#4f46e5' }}
              />
              {post.community.name}
            </Link>
          )}
          <span className="text-xs text-slate-400">
            {post.createdAt
              ? formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })
              : ''}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug mb-5">
          {post.title}
        </h1>

        <div className="flex items-center justify-between gap-3 pb-5 mb-6 border-b border-stone-100">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar src={post.author?.avatar} name={post.author?.name} size="md" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm text-slate-900">{post.author?.name}</span>
                <RoleBadge role={post.author?.role} size="xs" />
              </div>
              <p className="text-xs text-slate-500 truncate">{post.author?.headline}</p>
            </div>
          </div>

          {!isOwner && post.author?._id && (
            <button
              onClick={() =>
                canMessage
                  ? navigate(`/messages?to=${post.author._id}`)
                  : openUpgradeModal('Direct messaging requires NicheLink Pro.')
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors shrink-0"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Message
            </button>
          )}
        </div>

        {post.image && (
          <img
            src={post.image}
            alt={post.title}
            className="w-full max-h-[420px] object-cover rounded-xl mb-6 border border-stone-100"
          />
        )}

        <div
          className="prose-niche"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {post.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-6 pt-5 border-t border-stone-100">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-stone-100 text-slate-600"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-5 mt-6 pt-4 border-t border-stone-100 text-sm">
          <button
            onClick={handleLikePost}
            className={`inline-flex items-center gap-1.5 font-semibold transition-colors ${
              post.isLiked ? 'text-rose-600' : 'text-slate-600 hover:text-rose-600'
            }`}
          >
            <Heart className={`w-4 h-4 ${post.isLiked ? 'fill-rose-600' : ''}`} />
            {post.likeCount || 0} likes
          </button>
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
            <MessageSquare className="w-4 h-4" />
            {totalComments} comments
          </span>
          <button
            onClick={handleSavePost}
            className={`inline-flex items-center gap-1.5 font-semibold transition-colors ml-auto ${
              post.isSaved ? 'text-indigo-600' : 'text-slate-600 hover:text-indigo-600'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${post.isSaved ? 'fill-indigo-600' : ''}`} />
            {post.isSaved ? 'Saved' : 'Save'}
          </button>
        </div>
      </article>

      {/* Comment Section */}
      <section className="mt-8">
        <h2 className="text-lg font-bold text-slate-900 mb-3">
          Discussion ({totalComments})
        </h2>

        <form onSubmit={handleTopLevelComment} className="bg-white border border-stone-200 rounded-2xl p-4 shadow-soft mb-5">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows={3}
            placeholder={
              canPost
                ? 'Share your thoughts, tradeoffs, or a follow-up question...'
                : 'Upgrade to Pro to join this discussion...'
            }
            className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
          <div className="flex items-center justify-between mt-3">
            {!canPost ? (
              <span className="inline-flex items-center gap-1 text-xs text-amber-700 font-medium">
                <Crown className="w-3.5 h-3.5 text-amber-600" /> Posting & replies require Pro
              </span>
            ) : (
              <span className="text-xs text-slate-400">Nested replies supported</span>
            )}
            <button
              type="submit"
              disabled={postingComment || !newComment.trim()}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold"
            >
              {postingComment ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>

        {comments.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-8">
            No comments yet. Start the thread above!
          </p>
        ) : (
          comments.map((c) => (
            <CommentThread
              key={c._id}
              comment={c}
              onReply={handleAddComment}
              onLike={handleLikeComment}
              onDelete={handleDeleteComment}
            />
          ))
        )}
      </section>

      {/* Edit Post Modal */}
      {editOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEditOpen(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">Edit post</h2>
              <button onClick={() => setEditOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <input
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm font-medium"
              />
              <RichTextEditor value={editContent} onChange={setEditContent} />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="px-4 py-2 text-sm text-slate-600 hover:bg-stone-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-5 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
