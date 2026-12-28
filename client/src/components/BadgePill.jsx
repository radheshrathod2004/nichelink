import { Award, Lightbulb, Sparkles, Crown } from 'lucide-react';

const STYLE_MAP = {
  'Beginner Contributor': {
    cls: 'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800/60',
    icon: Sparkles,
  },
  'Problem Solver': {
    cls: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800/60',
    icon: Lightbulb,
  },
  'Top Mentor': {
    cls: 'bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800/60',
    icon: Award,
  },
  'Community Leader': {
    cls: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
    icon: Crown,
  },
};

export default function BadgePill({ badge, size = 'sm' }) {
  const cfg = STYLE_MAP[badge] || {
    cls: 'bg-stone-100 text-slate-700 border-stone-200',
    icon: Award,
  };
  const Icon = cfg.icon;
  const pad = size === 'xs' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold border whitespace-nowrap ${pad} ${cfg.cls}`}
      title={badge}
    >
      <Icon className={size === 'xs' ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
      {badge}
    </span>
  );
}
