import React, { useMemo } from 'react';
import { 
  LayoutDashboard, 
  Compass, 
  Building2, 
  Sparkles, 
  MessageSquare, 
  Users, 
  Search, 
  ShieldCheck, 
  GraduationCap, 
  CheckCircle2,
  LogIn,
  LogOut,
  X
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { currentStudent, enrolledCourses } from '../../data/lpuData';
import type { AuthSession } from '../../types';

export type NavTabId = 'home' | 'map' | 'indoor' | 'social' | 'chat' | 'faculty' | 'search' | 'admin';

interface SidebarProps {
  currentTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
  onCloseMobile?: () => void;
  unreadMessagesCount?: number;
  currentUser?: AuthSession | null;
  onOpenLogin?: () => void;
  onLogout?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentTab, 
  onSelectTab,
  onCloseMobile,
  unreadMessagesCount = 0,
  currentUser,
  onOpenLogin,
  onLogout
}) => {
  const { t } = useLanguage();

  const overallAttendancePct = useMemo(() => {
    const totals = enrolledCourses.reduce(
      (acc, c) => ({
        attended: acc.attended + c.attendance.attended,
        total: acc.total + c.attendance.total
      }),
      { attended: 0, total: 0 }
    );
    if (totals.total === 0) return currentStudent.overallAttendance;
    return Number(((totals.attended / totals.total) * 100).toFixed(1));
  }, []);

  const navItems: {
    id: NavTabId;
    label: string;
    icon: React.FC<{ size?: number; className?: string }>;
    badge?: string;
    badgeColor?: string;
  }[] = [
    { id: 'home', label: t.dashboard, icon: LayoutDashboard },
    { id: 'map', label: t.outdoorMap, icon: Compass },
    { id: 'indoor', label: t.indoorNav, icon: Building2, badge: 'A* / Dijkstra', badgeColor: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20' },
    { id: 'social', label: t.socialFeed, icon: Sparkles },
    {
      id: 'chat',
      label: t.messenger,
      icon: MessageSquare,
      badge: unreadMessagesCount > 0 ? `${unreadMessagesCount} ${t.newCountSuffix}` : undefined,
      badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
    },
    { id: 'faculty', label: t.facultyDirectory, icon: Users },
    { id: 'search', label: t.search, icon: Search },
    { id: 'admin', label: t.adminPanel, icon: ShieldCheck, badge: 'CRUD', badgeColor: 'bg-slate-500/10 text-slate-500 dark:text-slate-400 border border-slate-500/20' },
  ];

  const handleTabClick = (id: NavTabId) => {
    onSelectTab(id);
    onCloseMobile?.();
  };

  const displayName = currentUser?.isAuthenticated ? currentUser.name : currentStudent.name;
  const displayRegNo = currentUser?.isAuthenticated ? currentUser.regNo : currentStudent.regNo;
  const displayAvatar = currentUser?.isAuthenticated ? currentUser.avatar : currentStudent.avatar;
  const displaySub = currentUser?.isAuthenticated && currentUser.role !== 'student'
    ? `${currentUser.role.toUpperCase()} · ${currentUser.department || 'LPU'}`
    : `${t.program.split(' ')[0]} · ${t.semester}`;

  return (
    <aside className="h-full overflow-y-auto flex flex-col justify-between p-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-r border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-200 select-none">
      {/* Top Branding */}
      <div>
        <div className="flex items-center justify-between gap-2 px-3 py-4 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center shadow-lg shadow-orange-500/30 ring-4 ring-orange-500/20 shrink-0">
              <GraduationCap size={24} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-black text-lg tracking-tight bg-gradient-to-r from-orange-600 to-amber-600 dark:from-orange-400 dark:to-amber-400 bg-clip-text text-transparent truncate">
                  {t.brandName}
                </span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block -mt-0.5 truncate">
                {t.brandSub}
              </span>
            </div>
          </div>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 shrink-0"
              aria-label={t.close}
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Navigation Section */}
        <div className="space-y-1">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {t.universityModules}
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 group ${
                    isActive
                      ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/25 scale-[1.01]'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={18} className={isActive ? 'text-white' : 'text-slate-400 group-hover:text-orange-500 transition-colors'} />
                    <span>{item.label}</span>
                  </div>

                  {item.badge && (
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      isActive ? 'bg-white/20 text-white' : item.badgeColor
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Mini Student Card */}
      <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
        {/* Dynamic Attendance Glance Card */}
        <div className="p-3 rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50 dark:from-slate-800/80 dark:to-orange-950/20 border border-orange-500/20 shadow-sm">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-orange-700 dark:text-orange-400 flex items-center gap-1">
              <CheckCircle2 size={12} />
              {t.attendanceStatus}
            </span>
            <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
              {overallAttendancePct}%
            </span>
          </div>

          <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-orange-500 to-emerald-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, overallAttendancePct)}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 mt-2">
            <span>{t.registrationNo}: {displayRegNo}</span>
            <span className="font-semibold text-orange-600 dark:text-orange-400">{t.section}: {currentStudent.section}</span>
          </div>
        </div>

        {/* User Mini Profile + Auth Trigger */}
        <div className="flex items-center gap-3 p-2 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
          <img 
            src={displayAvatar} 
            alt={displayName}
            className="w-10 h-10 rounded-xl object-cover ring-2 ring-orange-500/40"
          />
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
              {displayName}
            </h4>
            <p className="text-[10px] text-slate-400 truncate">
              {displaySub}
            </p>
          </div>
          {currentUser?.isAuthenticated ? (
            <button
              onClick={onLogout}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors shrink-0"
              title={t.signOut}
            >
              <LogOut size={15} />
            </button>
          ) : (
            <button
              onClick={onOpenLogin}
              className="p-1.5 rounded-lg text-orange-600 hover:bg-orange-100 dark:hover:bg-orange-950/40 transition-colors shrink-0"
              title={t.signIn}
            >
              <LogIn size={15} />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
