import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Compass,
  MessageSquare,
  Briefcase,
  Sparkles,
  LayoutDashboard,
  User,
  LogOut,
  Menu,
  X,
  Home,
  LayoutGrid,
  Sun,
  Moon,
  Map as MapIcon,
  Trophy,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useTheme } from '../context/ThemeContext';
import Avatar from './Avatar';
import RoleBadge from './RoleBadge';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, isPro, logout } = useAuth();
  const { unreadCount } = useSocket();
  const { isDark, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:text-slate-900 hover:bg-stone-100'
    }`;

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-6">
          <Link to={isAuthenticated ? '/feed' : '/'} className="flex items-center gap-2.5 group">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white font-display font-extrabold text-sm shadow-sm">
              N
            </span>
            <span className="font-display font-extrabold text-lg tracking-tight text-slate-900">
              Niche<span className="text-indigo-600">Link</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/feed" className={navLinkClass}>
              <Home className="w-4 h-4" />
              Feed
            </NavLink>
            <NavLink to="/portals" className={navLinkClass}>
              <LayoutGrid className="w-4 h-4" />
              Portals
            </NavLink>
            <NavLink to="/tribes" className={navLinkClass}>
              <Compass className="w-4 h-4" />
              Tribes
            </NavLink>
            <NavLink to="/projects" className={navLinkClass}>
              <Briefcase className="w-4 h-4" />
              Projects
            </NavLink>
            <NavLink to="/roadmaps" className={navLinkClass}>
              <MapIcon className="w-4 h-4" />
              Roadmaps
            </NavLink>
            <NavLink to="/leaderboard" className={navLinkClass}>
              <Trophy className="w-4 h-4" />
              Leaderboard
            </NavLink>
            {isAuthenticated && (
              <NavLink to="/messages" className={navLinkClass}>
                <MessageSquare className="w-4 h-4" />
                Messages
                {unreadCount > 0 && (
                  <span className="ml-0.5 px-1.5 py-0.5 leading-none bg-indigo-600 text-white text-[10px] font-bold rounded-full min-w-[18px] text-center">
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            )}
            {isAdmin && (
              <NavLink to="/admin" className={navLinkClass}>
                <LayoutDashboard className="w-4 h-4" />
                Admin
              </NavLink>
            )}
          </nav>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-stone-100 transition-colors"
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>

          {!isPro && (
            <Link
              to="/pricing"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              Upgrade to Pro
            </Link>
          )}

          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2.5 p-1 pr-2.5 rounded-full hover:bg-stone-100 border border-transparent hover:border-stone-200 transition-all"
              >
                <Avatar src={user?.avatar} name={user?.name} size="sm" />
                <div className="hidden sm:flex flex-col items-start leading-tight">
                  <span className="text-xs font-semibold text-slate-900">{user?.name}</span>
                  <span className="text-[10px] text-slate-500">{user?.role}</span>
                </div>
              </button>

              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-stone-200 shadow-card z-20 py-2">
                    <div className="px-4 py-2 border-b border-stone-100">
                      <p className="text-sm font-semibold text-slate-900 truncate">{user?.name}</p>
                      <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                      <div className="mt-1.5">
                        <RoleBadge role={user?.role} />
                      </div>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-stone-50"
                    >
                      <User className="w-4 h-4 text-slate-400" />
                      Profile & Settings
                    </Link>
                    <Link
                      to="/pricing"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-stone-50"
                    >
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      Billing & Plan
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-stone-50"
                      >
                        <LayoutDashboard className="w-4 h-4 text-slate-400" />
                        Admin Dashboard
                      </Link>
                    )}
                    <div className="my-1 border-t border-stone-100" />
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-slate-900"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors"
              >
                Join free
              </Link>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-stone-100"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-1">
          <NavLink to="/feed" onClick={() => setMobileOpen(false)} className={navLinkClass}>
            <Home className="w-4 h-4" /> Feed
          </NavLink>
          <NavLink to="/portals" onClick={() => setMobileOpen(false)} className={navLinkClass}>
            <LayoutGrid className="w-4 h-4" /> Portals
          </NavLink>
          <NavLink to="/tribes" onClick={() => setMobileOpen(false)} className={navLinkClass}>
            <Compass className="w-4 h-4" /> Tribes
          </NavLink>
          <NavLink to="/projects" onClick={() => setMobileOpen(false)} className={navLinkClass}>
            <Briefcase className="w-4 h-4" /> Projects
          </NavLink>
          <NavLink to="/roadmaps" onClick={() => setMobileOpen(false)} className={navLinkClass}>
            <MapIcon className="w-4 h-4" /> Roadmaps
          </NavLink>
          <NavLink to="/leaderboard" onClick={() => setMobileOpen(false)} className={navLinkClass}>
            <Trophy className="w-4 h-4" /> Leaderboard
          </NavLink>
          {isAuthenticated ? (
            <>
              <NavLink to="/messages" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                <MessageSquare className="w-4 h-4" /> Messages
              </NavLink>
              <NavLink to="/pricing" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                <Sparkles className="w-4 h-4" /> Pricing
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                  <LayoutDashboard className="w-4 h-4" /> Admin
                </NavLink>
              )}
            </>
          ) : (
            <div className="pt-2 flex gap-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2 text-sm font-medium border border-stone-200 rounded-xl"
              >
                Log in
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2 text-sm font-semibold bg-indigo-600 text-white rounded-xl"
              >
                Join free
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
