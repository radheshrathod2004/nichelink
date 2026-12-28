import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Camera, Sparkles, Save, Star, Trophy } from 'lucide-react';
import Avatar from '../components/Avatar';
import RoleBadge from '../components/RoleBadge';
import BadgePill from '../components/BadgePill';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ProfilePage() {
  const { user, isPro, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: user?.name || '',
    headline: user?.headline || '',
    location: user?.location || '',
    bio: user?.bio || '',
    skills: (user?.skills || []).join(', '),
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('headline', form.headline);
      fd.append('location', form.location);
      fd.append('bio', form.bio);
      fd.append('skills', form.skills);
      if (avatarFile) fd.append('avatar', avatarFile);

      await api.put('/auth/profile', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await refreshUser();
      setAvatarFile(null);
      showToast('Profile updated!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header card */}
      <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Avatar
              src={avatarFile ? URL.createObjectURL(avatarFile) : user?.avatar}
              name={user?.name}
              size="xl"
            />
            <label
              className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center cursor-pointer ring-2 ring-white"
              title="Change avatar"
            >
              <Camera className="w-3.5 h-3.5" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-extrabold text-slate-900">{user?.name}</h1>
              <RoleBadge role={user?.role} />
            </div>
            <p className="text-sm text-slate-600">{user?.headline}</p>
            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5" /> {user?.location}
            </p>
          </div>
        </div>

        {!isPro && (
          <Link
            to="/pricing"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold hover:bg-amber-100 self-start"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            Upgrade to Pro
          </Link>
        )}
      </div>

      {/* Reputation & Badges Summary */}
      <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-soft">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
              Reputation & Badges
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Earned automatically from posts, helpful answers, likes received, and roadmaps.
            </p>
          </div>
          <Link
            to="/leaderboard"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold self-start"
          >
            <Trophy className="w-3.5 h-3.5" /> View Leaderboard
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <div className="bg-stone-50 border border-stone-200/70 rounded-xl p-3 text-center">
            <p className="text-2xl font-extrabold text-slate-900">{user?.reputationPoints || 0}</p>
            <p className="text-[11px] text-slate-500 font-medium">Total Points</p>
          </div>
          <div className="bg-stone-50 border border-stone-200/70 rounded-xl p-3 text-center">
            <p className="text-2xl font-extrabold text-slate-900">{user?.contributionStats?.postsCreated || 0}</p>
            <p className="text-[11px] text-slate-500 font-medium">Posts</p>
          </div>
          <div className="bg-stone-50 border border-stone-200/70 rounded-xl p-3 text-center">
            <p className="text-2xl font-extrabold text-slate-900">{user?.contributionStats?.commentsCreated || 0}</p>
            <p className="text-[11px] text-slate-500 font-medium">Answers</p>
          </div>
          <div className="bg-stone-50 border border-stone-200/70 rounded-xl p-3 text-center">
            <p className="text-2xl font-extrabold text-slate-900">{user?.contributionStats?.helpfulLikesReceived || 0}</p>
            <p className="text-[11px] text-slate-500 font-medium">Helpful Likes</p>
          </div>
        </div>

        {user?.badges?.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {user.badges.map((b) => (
              <BadgePill key={b} badge={b} />
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            Post a discussion, answer a question, or complete a roadmap step to unlock your first badge!
          </p>
        )}
      </div>

      {/* Edit form */}
      <form
        onSubmit={handleSave}
        className="bg-white border border-stone-200 rounded-2xl p-6 shadow-soft space-y-4"
      >
        <h2 className="text-lg font-bold text-slate-900">Edit Profile</h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
            <input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Headline</label>
          <input
            value={form.headline}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
            className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Bio</label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Skills (comma separated)
          </label>
          <input
            value={form.skills}
            onChange={(e) => setForm({ ...form, skills: e.target.value })}
            placeholder="React, Node.js, Technical Writing"
            className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>

      {/* Joined Tribes */}
      {user?.joinedCommunities?.length > 0 && (
        <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-soft">
          <h2 className="text-lg font-bold text-slate-900 mb-3">Joined Tribes</h2>
          <div className="flex flex-wrap gap-2">
            {user.joinedCommunities.map((c) => (
              <Link
                key={c._id}
                to={`/tribes/${c.slug}`}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-stone-100 hover:bg-indigo-50 text-sm font-medium text-slate-800 transition-colors"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: c.accentColor || '#4f46e5' }}
                />
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
