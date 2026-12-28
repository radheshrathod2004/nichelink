import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { Heart, MessageSquare, Pin, Crown, Bookmark, Star } from 'lucide-react';
import Avatar from './Avatar';
import RoleBadge from './RoleBadge';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function PostCard({ post, onLike, onSaveChange }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [saved, setSaved] = useState(Boolean(post.isSaved));

  useEffect(() => {
    setSaved(Boolean(post.isSaved));
  }, [post.isSaved]);

  const timeAgo = post.createdAt
    ? formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })
    : '';

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      showToast('Please sign in to bookmark posts.', 'info');
      return;
    }
    try {
      const { data } = await api.post(`/posts/${post._id}/save`);
      setSaved(data.isSaved);
      showToast(data.isSaved ? 'Saved to bookmarks!' : 'Removed from bookmarks', 'info');
      onSaveChange?.(post._id, data.isSaved);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update bookmark', 'error');
    }
  };

  return (
    <article className="group bg-white border border-stone-200/90 hover:border-indigo-200 rounded-2xl p-5 sm:p-6 shadow-soft transition-all">
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar src={post.author?.avatar} name={post.author?.name} size="md" />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold text-slate-900 truncate">
                {post.author?.name}
              </span>
              <RoleBadge role={post.author?.role} size="xs" />
              {typeof post.author?.reputationPoints === 'number' && post.author.reputationPoints > 0 && (
                <span
                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200/80"
                  title={`Reputation score: ${post.author.reputationPoints} pts`}
                >
                  <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                  {post.author.reputationPoints}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 truncate">
              {post.author?.headline} · {timeAgo}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {post.isPinned && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-indigo-50 text-indigo-700"
              title="Pinned"
            >
              <Pin className="w-3 h-3" />
              Pinned
            </span>
          )}
          {post.community && (
            <Link
              to={`/tribes/${post.community.slug}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-stone-100 hover:bg-stone-200/70 text-slate-700 transition-colors"
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: post.community.accentColor || '#4f46e5' }}
              />
              {post.community.name}
              {post.community.isProOnly && <Crown className="w-3 h-3 text-amber-600" />}
            </Link>
          )}
        </div>
      </div>

      {/* Body */}
      <Link to={`/posts/${post._id}`} className="block">
        <h3 className="text-lg sm:text-xl font-bold text-slate-900 group-hover:text-indigo-700 transition-colors leading-snug mb-2">
          {post.title}
        </h3>
        {post.excerpt && (
          <p className="text-sm text-slate-600 leading-relaxed line-clamp-3 mb-3">
            {post.excerpt}
          </p>
        )}
        {post.image && (
          <div className="mt-3 mb-4 rounded-xl overflow-hidden border border-stone-100 bg-stone-50">
            <img
              src={post.image}
              alt={post.title}
              className="w-full max-h-72 object-cover group-hover:scale-[1.01] transition-transform duration-300"
              loading="lazy"
            />
          </div>
        )}
      </Link>

      {/* Tags */}
      {post.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-stone-100 text-slate-600"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer actions */}
      <div className="flex items-center justify-between pt-3 border-t border-stone-100 text-xs text-slate-500">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onLike?.(post._id)}
            className={`inline-flex items-center gap-1.5 font-medium transition-colors ${
              post.isLiked ? 'text-rose-600' : 'text-slate-500 hover:text-rose-600'
            }`}
          >
            <Heart className={`w-4 h-4 ${post.isLiked ? 'fill-rose-600' : ''}`} />
            <span>{post.likeCount ?? post.likes?.length ?? 0}</span>
          </button>

          <Link
            to={`/posts/${post._id}`}
            className="inline-flex items-center gap-1.5 font-medium text-slate-500 hover:text-indigo-600 transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            <span>{post.commentCount || 0} comments</span>
          </Link>

          <button
            type="button"
            onClick={handleToggleSave}
            className={`inline-flex items-center gap-1 font-medium transition-colors ${
              saved ? 'text-indigo-600' : 'text-slate-500 hover:text-indigo-600'
            }`}
            title={saved ? 'Remove bookmark' : 'Save post'}
            aria-label={saved ? 'Remove bookmark' : 'Save post'}
          >
            <Bookmark className={`w-4 h-4 ${saved ? 'fill-indigo-600' : ''}`} />
            <span className="hidden sm:inline">{saved ? 'Saved' : 'Save'}</span>
          </button>
        </div>

        <Link
          to={`/posts/${post._id}`}
          className="font-semibold text-indigo-600 hover:text-indigo-700"
        >
          Read thread →
        </Link>
      </div>
    </article>
  );
}
