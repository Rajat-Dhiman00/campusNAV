import React, { useState } from 'react';
import { GraduationCap, KeyRound, ShieldCheck, UserCheck, X } from 'lucide-react';
import { Sidebar, NavTabId } from './Sidebar';
import { Header } from './Header';
import { BottomNav } from './BottomNav';
import { LanguageProvider, useLanguage } from '../../context/LanguageContext';
import { ThemeProvider } from '../../context/ThemeContext';
import { currentStudent } from '../../data/lpuData';
import { getStorageItem, setStorageItem, removeStorageItem, STORAGE_KEYS } from '../../lib/storage';
import type { AuthSession } from '../../types';

export interface ShellProps {
  currentTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
  children: React.ReactNode;
  onSearchSubmit?: (query: string) => void;
  onNavigateNotice?: (noticeId?: string) => void;
  unreadMessagesCount?: number;
  currentUser?: AuthSession | null;
  onAuthChange?: (session: AuthSession | null) => void;
}

const DEFAULT_STUDENT_SESSION: AuthSession = {
  isAuthenticated: true,
  regNo: currentStudent.regNo,
  name: currentStudent.name,
  role: 'student',
  section: currentStudent.section,
  program: currentStudent.program,
  department: 'Computer Science & Engineering',
  avatar: currentStudent.avatar,
  loginAt: new Date().toISOString()
};

export const ShellContent: React.FC<ShellProps> = ({
  currentTab,
  onSelectTab,
  children,
  onSearchSubmit,
  onNavigateNotice,
  unreadMessagesCount = 0,
  currentUser: externalUser,
  onAuthChange
}) => {
  const { t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const [internalUser, setInternalUser] = useState<AuthSession | null>(() =>
    getStorageItem<AuthSession | null>(STORAGE_KEYS.AUTH_SESSION, DEFAULT_STUDENT_SESSION)
  );

  const activeUser = externalUser !== undefined ? externalUser : internalUser;

  const [regNoInput, setRegNoInput] = useState(activeUser?.regNo || currentStudent.regNo);
  const [passwordInput, setPasswordInput] = useState('lpu@2026');
  const [roleInput, setRoleInput] = useState<'student' | 'faculty' | 'admin'>(activeUser?.role || 'student');
  const [loginError, setLoginError] = useState('');

  const updateSession = (next: AuthSession | null) => {
    setInternalUser(next);
    if (next) {
      setStorageItem(STORAGE_KEYS.AUTH_SESSION, next);
    } else {
      removeStorageItem(STORAGE_KEYS.AUTH_SESSION);
    }
    onAuthChange?.(next);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regNoInput.trim() || !passwordInput.trim()) {
      setLoginError(t.invalidCredentials);
      return;
    }
    setLoginError('');

    const presetName =
      roleInput === 'faculty'
        ? 'Dr. Anand Sharma'
        : roleInput === 'admin'
          ? 'Campus Admin Desk'
          : regNoInput.trim() === currentStudent.regNo
            ? currentStudent.name
            : `Student ${regNoInput.trim()}`;

    updateSession({
      isAuthenticated: true,
      regNo: regNoInput.trim(),
      name: presetName,
      role: roleInput,
      section: roleInput === 'student' ? currentStudent.section : undefined,
      program: roleInput === 'student' ? currentStudent.program : undefined,
      department: roleInput === 'faculty' ? 'School of CSE (Block 38)' : 'LPU Campus Operations',
      avatar: currentStudent.avatar,
      loginAt: new Date().toISOString()
    });
    setLoginModalOpen(false);
  };

  const handleDemoFill = (role: 'student' | 'faculty' | 'admin') => {
    setRoleInput(role);
    setLoginError('');
    if (role === 'student') {
      setRegNoInput('12204892');
      setPasswordInput('lpu@student26');
    } else if (role === 'faculty') {
      setRegNoInput('FAC-38402');
      setPasswordInput('lpu@faculty26');
    } else {
      setRegNoInput('ADMIN-01');
      setPasswordInput('lpu@admin26');
    }
  };

  const handleLogout = () => {
    updateSession(null);
    setLoginModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans flex flex-col antialiased selection:bg-orange-500 selection:text-white transition-colors duration-200">
      <div className="flex flex-1 min-w-0">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block w-72 h-screen sticky top-0 shrink-0 z-30">
          <Sidebar
            currentTab={currentTab}
            onSelectTab={onSelectTab}
            unreadMessagesCount={unreadMessagesCount}
            currentUser={activeUser}
            onOpenLogin={() => setLoginModalOpen(true)}
            onLogout={handleLogout}
          />
        </div>

        {/* Mobile Slide-in Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div 
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" 
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative w-80 max-w-full h-full bg-white dark:bg-slate-900 shadow-2xl z-10 flex flex-col">
              <Sidebar 
                currentTab={currentTab} 
                onSelectTab={onSelectTab} 
                onCloseMobile={() => setMobileMenuOpen(false)} 
                unreadMessagesCount={unreadMessagesCount}
                currentUser={activeUser}
                onOpenLogin={() => {
                  setMobileMenuOpen(false);
                  setLoginModalOpen(true);
                }}
                onLogout={handleLogout}
              />
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <Header 
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onSearchSubmit={onSearchSubmit}
            onNavigateNotice={onNavigateNotice}
            currentUser={activeUser}
            onOpenLogin={() => setLoginModalOpen(true)}
            onLogout={handleLogout}
          />

          <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto pb-24 lg:pb-12 overflow-x-hidden">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNav
        currentTab={currentTab}
        onSelectTab={onSelectTab}
        unreadMessagesCount={unreadMessagesCount}
      />

      {/* UMS Login & Role Switcher Modal */}
      {loginModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-850 w-full max-w-md rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-700 relative">
            <button
              onClick={() => setLoginModalOpen(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700"
              aria-label={t.close}
            >
              <X size={16} />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center shadow-lg">
                <GraduationCap size={22} />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {t.umsLoginTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.umsLoginSub}
                </p>
              </div>
            </div>

            {/* 1-Click Demo Quick Fill */}
            <div className="mb-5 p-3 rounded-2xl bg-orange-50/70 dark:bg-orange-950/30 border border-orange-500/20">
              <span className="text-[10px] font-bold uppercase tracking-wider text-orange-700 dark:text-orange-400 block mb-2">
                {t.demoQuickFill}
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => handleDemoFill('student')}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-orange-500/30 text-[11px] font-bold text-slate-800 dark:text-slate-200 hover:bg-orange-600 hover:text-white transition-colors"
                >
                  {t.demoStudentBtn}
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoFill('faculty')}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-orange-500/30 text-[11px] font-bold text-slate-800 dark:text-slate-200 hover:bg-orange-600 hover:text-white transition-colors"
                >
                  {t.demoFacultyBtn}
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoFill('admin')}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-orange-500/30 text-[11px] font-bold text-slate-800 dark:text-slate-200 hover:bg-orange-600 hover:text-white transition-colors"
                >
                  {t.demoAdminBtn}
                </button>
              </div>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  {t.roleLabel}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { id: 'student', label: t.roleStudent, icon: UserCheck },
                    { id: 'faculty', label: t.roleFaculty, icon: GraduationCap },
                    { id: 'admin', label: t.roleAdmin, icon: ShieldCheck }
                  ] as const).map((r) => {
                    const Icon = r.icon;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setRoleInput(r.id)}
                        className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-all ${
                          roleInput === r.id
                            ? 'bg-orange-600 text-white border-orange-600 shadow-md'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <Icon size={13} />
                        <span>{r.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  {t.regNoLabel}
                </label>
                <input
                  type="text"
                  value={regNoInput}
                  onChange={(e) => setRegNoInput(e.target.value)}
                  placeholder="12204892"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  {t.passwordLabel}
                </label>
                <div className="relative">
                  <KeyRound size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              {loginError && (
                <p className="text-xs font-semibold text-red-500">{loginError}</p>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-600 text-white text-xs font-extrabold shadow-lg shadow-orange-600/30 transition-all"
              >
                {t.loginSubmit}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const Shell: React.FC<ShellProps> = (props) => {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <ShellContent {...props} />
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default Shell;
