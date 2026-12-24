import { Crown, ShieldCheck } from 'lucide-react';

export default function RoleBadge({ role, size = 'sm' }) {
  const pad = size === 'xs' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]';

  if (role === 'Admin') {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full font-semibold bg-slate-900 text-white ${pad}`}
      >
        <ShieldCheck className="w-3 h-3" />
        Admin
      </span>
    );
  }
  if (role === 'ProMember') {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full font-semibold bg-amber-50 text-amber-800 border border-amber-200/80 ${pad}`}
      >
        <Crown className="w-3 h-3 text-amber-600" />
        Pro
      </span>
    );
  }
  if (role === 'FreeMember') {
    return (
      <span
        className={`inline-flex items-center rounded-full font-medium bg-slate-100 text-slate-600 border border-slate-200/80 ${pad}`}
      >
        Free
      </span>
    );
  }
  return null;
}
