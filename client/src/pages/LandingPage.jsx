import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  MessageSquare,
  Briefcase,
  ShieldCheck,
  Check,
  Crown,
  Sparkles,
  Code2,
  Globe2,
  PenTool,
  Layers,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const TRIBES_PREVIEW = [
  {
    name: 'SaaS Developers',
    category: 'Engineering',
    color: '#4f46e5',
    icon: Code2,
    desc: 'Multi-tenancy, billing edge cases, and scaling stories from distributed builders.',
    members: '1.2k',
    pro: false,
  },
  {
    name: 'Digital Nomads',
    category: 'Lifestyle',
    color: '#0d9488',
    icon: Globe2,
    desc: 'Reliable fiber coworking, timezone rhythms, visas, and sustainable slow travel.',
    members: '890',
    pro: false,
  },
  {
    name: 'Technical Writers',
    category: 'Writing',
    color: '#d97706',
    icon: PenTool,
    desc: 'Docs-as-code workflows, OpenAPI guides, and crisp editorial feedback.',
    members: '640',
    pro: false,
  },
  {
    name: 'Founders Inner Circle',
    category: 'Business',
    color: '#7c3aed',
    icon: Crown,
    desc: 'Confidential mastermind for solo founders & consultants sharing real MRR lessons.',
    members: '310',
    pro: true,
  },
];

const FEATURES = [
  {
    icon: Compass,
    title: 'Curated Micro-Tribes',
    desc: 'Escape noisy feeds. Join focused, persistent hubs built specifically for your remote discipline.',
  },
  {
    icon: MessageSquare,
    title: 'Real-Time Direct Messaging',
    desc: 'Instant Socket.io private chat with online presence, typing indicators, and full message history.',
  },
  {
    icon: Briefcase,
    title: 'Project Match Board',
    desc: 'Collaborate on paid contracts, design audits, and micro-SaaS builds directly inside your network.',
  },
  {
    icon: ShieldCheck,
    title: 'Structured Threads & RBAC',
    desc: 'Rich-text Quill articles, image uploads, nested comments, and role-gated Pro-exclusive spaces.',
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="bg-stone-50">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-stone-200/80 bg-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(79,70,229,0.09),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(13,148,136,0.07),_transparent_50%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-20 sm:pt-24 sm:pb-28">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200/70 text-indigo-700 text-xs font-semibold mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              Built for remote professionals who value signal over noise
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.08]">
              Where remote workers find their{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">
                real Tribe.
              </span>
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-slate-600 leading-relaxed max-w-2xl">
              Generic feeds are too broad and chat rooms vanish overnight. NicheLink brings
              together SaaS developers, technical writers, designers, and nomads in focused,
              persistent micro-communities.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to={isAuthenticated ? '/feed' : '/register'}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-sm transition-colors"
              >
                {isAuthenticated ? 'Go to Community Feed' : 'Join free as Member'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/portals"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-stone-100 text-slate-800 border border-stone-200 font-semibold transition-colors"
              >
                Explore 12 Sector Portals
              </Link>
              <Link
                to="/tribes"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-indigo-700 hover:bg-indigo-50 font-semibold transition-colors"
              >
                Browse Tribes
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-slate-500">
              <span className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-600" /> Free to browse public boards
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-600" /> Real-time Socket.io chat
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-600" /> Cancel Pro anytime
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Tribes preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 mb-2">
              Micro-Communities
            </p>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
              Curated spaces by craft & lifestyle
            </h2>
          </div>
          <Link
            to="/tribes"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View all Tribes <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {TRIBES_PREVIEW.map((t) => {
            const Icon = t.icon;
            return (
              <Link
                key={t.name}
                to="/tribes"
                className="group bg-white border border-stone-200/90 hover:border-indigo-300 rounded-2xl p-5 shadow-soft transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
                    style={{ backgroundColor: t.color }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  {t.pro ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                      <Crown className="w-3 h-3 text-amber-600" /> Pro
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-stone-100 text-slate-600">
                      Public
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
                  {t.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 mb-2.5">{t.category}</p>
                <p className="text-sm text-slate-600 leading-relaxed">{t.desc}</p>
                <p className="mt-4 pt-3 border-t border-stone-100 text-xs font-medium text-slate-500">
                  {t.members} remote members
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Feature Grid */}
      <section className="border-y border-stone-200/80 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 mb-2">
              Platform Architecture
            </p>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
              Everything remote pros need to connect & ship together
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="p-6 rounded-2xl bg-stone-50/80 border border-stone-200/70"
                >
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-slate-900 mb-2">{f.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="text-center mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 mb-2">
            Simple Membership
          </p>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
            Start reading free. Upgrade when you are ready to contribute.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-stone-200 rounded-2xl p-7 shadow-soft">
            <h3 className="text-lg font-bold text-slate-900">Free Member</h3>
            <p className="text-sm text-slate-500 mt-1">Read-only access to public boards.</p>
            <p className="mt-5 text-4xl font-extrabold text-slate-900">
              $0 <span className="text-base font-medium text-slate-500">/ month</span>
            </p>
            <ul className="mt-6 space-y-3 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600" /> Browse all public Tribes
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600" /> Read articles & nested discussions
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600" /> Save & like favorite posts
              </li>
            </ul>
            <Link
              to="/register"
              className="mt-7 block w-full text-center py-2.5 px-4 rounded-xl border border-stone-300 hover:bg-stone-50 font-semibold text-sm text-slate-800 transition-colors"
            >
              Get started free
            </Link>
          </div>

          <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl p-7 shadow-xl border border-indigo-800/50 relative overflow-hidden">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-xs font-semibold mb-3">
              <Crown className="w-3.5 h-3.5" /> Most Popular
            </div>
            <h3 className="text-lg font-bold">Pro Member</h3>
            <p className="text-sm text-slate-300 mt-1">
              Full publishing, real-time messaging & collaboration.
            </p>
            <p className="mt-5 text-4xl font-extrabold">
              $19 <span className="text-base font-medium text-slate-300">/ month</span>
            </p>
            <ul className="mt-6 space-y-3 text-sm text-slate-200">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-amber-300" /> Publish rich-text posts & images
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-amber-300" /> Unlimited 1-on-1 real-time DMs
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-amber-300" /> Exclusive Pro-only Tribes
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-amber-300" /> Post & apply on Project Match board
              </li>
            </ul>
            <Link
              to="/pricing"
              className="mt-7 block w-full text-center py-2.5 px-4 rounded-xl bg-indigo-500 hover:bg-indigo-400 font-semibold text-sm text-white transition-colors"
            >
              Upgrade to Pro
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-stone-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-600" />
            <span className="font-semibold text-slate-800">NicheLink</span>
            <span>· Curated Communities for Remote Workers</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/tribes" className="hover:text-slate-900">Tribes</Link>
            <Link to="/projects" className="hover:text-slate-900">Projects</Link>
            <Link to="/pricing" className="hover:text-slate-900">Pricing</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
