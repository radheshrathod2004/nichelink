import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Heart, Reply, Trash2, CornerDownRight, Star } from 'lucide-react';
import Avatar from './Avatar';
import RoleBadge from './RoleBadge';
import { useAuth } from '../context/AuthContext';

export default function CommentThread({
  comment,
  depth = 0,
  onReply,
  onLike,
  onDelete,
}) {
  const { user, isAdmin, canPost, isAuthenticated, openUpgradeModal } = useAuth();
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isOwner = user?._id === comment.author?._id;
  const maxIndent = Math.min(depth, 4);

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setSubmitting(true);
    try {
      await onReply(comment._id, replyText.trim());
      setReplyText('');
      setReplyOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReplyClick = () => {
    if (!isAuthenticated) {
      openUpgradeModal('Sign in and upgrade to Pro to reply to discussions.');
      return;
    }
    if (!canPost) {
      openUpgradeModal('Commenting and replying requires a NicheLink Pro subscription.');
      return;
    }
    setReplyOpen((v) => !v);
  };

  return (
    <div className={maxIndent > 0 ? 'ml-5 sm:ml-8 pl-4 border-l-2 border-stone-200/80 mt-4' : 'mt-5'}>
      <div className="bg-white border border-stone-200/70 rounded-xl p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Avatar src={comment.author?.avatar} name={comment.author?.name} size="sm" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-sm font-semibold text-slate-900">
                  {comment.author?.name}
                </span>
                <RoleBadge role={comment.author?.role} size="xs" />
                {typeof comment.author?.reputationPoints === 'number' && comment.author.reputationPoints > 0 && (
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200/80">
                    <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                    {comment.author.reputationPoints}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                {comment.createdAt
                  ? formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })
                  : ''}
              </p>
            </div>
          </div>

          {(isOwner || isAdmin) && (
            <button
              onClick={() => onDelete(comment._id)}
              className="text-slate-400 hover:text-rose-600 p-1 rounded-lg transition-colors"
              title="Delete comment"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <p className="mt-2.5 text-sm text-slate-700 whitespace-pre-line leading-relaxed">
          {comment.content}
        </p>

        <div className="flex items-center gap-4 mt-3 text-xs font-medium text-slate-500">
          <button
            onClick={() => onLike(comment._id)}
            className={`inline-flex items-center gap-1 transition-colors ${
              comment.isLiked ? 'text-rose-600' : 'hover:text-rose-600'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${comment.isLiked ? 'fill-rose-600' : ''}`} />
            {comment.likeCount || 0}
          </button>

          <button
            onClick={handleReplyClick}
            className="inline-flex items-center gap-1 hover:text-indigo-600 transition-colors"
          >
            <Reply className="w-3.5 h-3.5" />
            Reply
          </button>
        </div>

        {replyOpen && (
          <form onSubmit={handleReplySubmit} className="mt-3 pt-3 border-t border-stone-100">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1.5">
              <CornerDownRight className="w-3.5 h-3.5" />
              Replying to {comment.author?.name}
            </div>
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              rows={2}
              placeholder="Write a thoughtful reply..."
              className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              autoFocus
            />
            <div className="flex justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={() => setReplyOpen(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-stone-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || !replyText.trim()}
                className="px-3.5 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg"
              >
                {submitting ? 'Posting...' : 'Post Reply'}
              </button>
            </div>
          </form>
        )}
      </div>

      {comment.replies?.length > 0 && (
        <div>
          {comment.replies.map((reply) => (
            <CommentThread
              key={reply._id}
              comment={reply}
              depth={depth + 1}
              onReply={onReply}
              onLike={onLike}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
