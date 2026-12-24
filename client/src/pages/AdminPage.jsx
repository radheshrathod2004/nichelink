import { useState, useEffect, useCallback } from 'react';
import { Users, Crown, Compass, FileText, MessageSquare, Briefcase, Trash2 } from 'lucide-react';
import Avatar from '../components/Avatar';
import api from '../api/axios';
import { useCommunities } from '../context/CommunityContext';
import { useToast } from '../context/ToastContext';

export default function AdminPage() {
  const { communities, fetchCommunities } = useCommunities();
  const { showToast } = useToast();

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [{ data: sData }, { data: uData }] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
      ]);
      setStats(sData.stats);
      setUsers(uData.users || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load admin data', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRoleChange = async (userId, role) => {
    try {
      const { data } = await api.put(`/admin/users/${userId}/role`, { role });
      setUsers((prev) => prev.map((u) => (u._id === userId ? data.user : u)));
      showToast(`Updated role to ${role}`, 'success');
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Role update failed', 'error');
    }
  };

  const handleDeleteTribe = async (tribeId, name) => {
    if (!window.confirm(`Delete "${name}" and all its posts/comments?`)) return;
    try {
      await api.delete(`/communities/${tribeId}`);
      showToast(`Deleted ${name}`, 'info');
      fetchCommunities();
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  const statCards = stats
    ? [
        { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-indigo-600 bg-indigo-50' },
        { label: 'Pro Members', value: stats.proUsers, icon: Crown, color: 'text-amber-600 bg-amber-50' },
        { label: 'Tribes', value: stats.totalCommunities, icon: Compass, color: 'text-teal-600 bg-teal-50' },
        { label: 'Posts', value: stats.totalPosts, icon: FileText, color: 'text-violet-600 bg-violet-50' },
        { label: 'DMs Sent', value: stats.totalMessages, icon: MessageSquare, color: 'text-rose-600 bg-rose-50' },
        { label: 'Projects', value: stats.totalProjects, icon: Briefcase, color: 'text-sky-600 bg-sky-50' },
      ]
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Admin Dashboard</h1>
        <p className="text-sm text-slate-600 mt-1">
          Manage platform roles, Tribes, and monitor community health.
        </p>
      </div>

      {/* KPIs */}
      {loading && !stats ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-white border border-stone-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {statCards.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.label}
                className="bg-white border border-stone-200 rounded-2xl p-4 shadow-soft"
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${s.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <p className="text-2xl font-extrabold text-slate-900">{s.value}</p>
                <p className="text-xs font-medium text-slate-500 mt-0.5">{s.label}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Users RBAC Table */}
      <div className="bg-white border border-stone-200 rounded-2xl shadow-soft overflow-hidden">
        <div className="p-5 border-b border-stone-100">
          <h2 className="text-lg font-bold text-slate-900">Members & RBAC Roles</h2>
          <p className="text-xs text-slate-500">Promote or adjust subscription tiers in real time.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 text-left text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Member</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-stone-50/70">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <Avatar src={u.avatar} name={u.name} size="sm" />
                      <span className="font-semibold text-slate-900">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">{u.email}</td>
                  <td className="px-5 py-3.5">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-stone-100 text-slate-700 capitalize">
                      {u.subscriptionStatus}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u._id, e.target.value)}
                      className="rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-semibold bg-white"
                    >
                      <option value="FreeMember">FreeMember</option>
                      <option value="ProMember">ProMember</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tribes Management */}
      <div className="bg-white border border-stone-200 rounded-2xl shadow-soft overflow-hidden">
        <div className="p-5 border-b border-stone-100">
          <h2 className="text-lg font-bold text-slate-900">Manage Tribes</h2>
        </div>
        <div className="divide-y divide-stone-100">
          {communities.map((c) => (
            <div key={c._id} className="px-5 py-3.5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: c.accentColor || '#4f46e5' }}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-slate-900 truncate">{c.name}</span>
                    {c.isProOnly && (
                      <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                        Pro
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    {c.category} · {c.memberCount || 0} members · {c.postCount || 0} posts
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleDeleteTribe(c._id, c.name)}
                className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                title="Delete Tribe"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
