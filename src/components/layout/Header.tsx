import React, { useState } from 'react';
import { 
  Search, 
  Bell, 
  Sun, 
  Moon, 
  MapPin, 
  Menu,
  LogIn,
  LogOut,
  ShieldCheck
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { Language } from '../../services/i18n';
import { currentStudent, academicNotices } from '../../data/lpuData';
import type { AuthSession } from '../../types';

interface HeaderProps {
  onOpenMobileMenu?: () => void;
  onSearchSubmit?: (query: string) => void;
  onNavigateNotice?: (noticeId?: string) => void;
  currentUser?: AuthSession | null;
  onOpenLogin?: () => void;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  onOpenMobileMenu, 
  onSearchSubmit,
  onNavigateNotice,
  currentUser,
  onOpenLogin,
  onLogout
}) => {
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [showNoticeDropdown, setShowNoticeDropdown] = useState(false);

  const languages: { id: Language; label: string; native: string; flag: string }[] = [
    { id: 'en', label: 'English', native: 'English', flag: '🇬🇧' },
    { id: 'hi', label: 'Hindi', native: 'हिंदी', flag: '🇮🇳' },
    { id: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ', flag: '🇮🇳' }
  ];

  const handleSearchKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      onSearchSubmit?.(searchQuery.trim());
    }
  };

  const displayName = currentUser?.isAuthenticated ? currentUser.name : currentStudent.name;
  const displayRegNo = currentUser?.isAuthenticated ? currentUser.regNo : currentStudent.regNo;
  const displayAvatar = currentUser?.isAuthenticated ? currentUser.avatar : currentStudent.avatar;
  const displayRole = currentUser?.isAuthenticated ? currentUser.role : 'student';

  return (
    <header className="sticky top-0 z-30 h-16 sm:h-20 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800 transition-colors">
      <div className="h-full px-3 sm:px-6 md:px-8 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Mobile hamburger + Campus Tagline */}
        <div className="flex items-center gap-3">
          <button 
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Open navigation menu"
          >
            <Menu size={22} />
          </button>

          <div className="hidden sm:flex flex-col">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-orange-500 animate-ping" />
              <span className="text-xs font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                {t.campusName}
              </span>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
              <MapPin size={11} className="text-orange-500 shrink-0" />
              <span className="truncate max-w-xs">{t.campusTagline}</span>
            </span>
          </div>
        </div>

        {/* Center: Search Bar */}
        <div className="flex-1 max-w-md mx-2 hidden md:block">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKey}
              placeholder={t.searchPlaceholder}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 border border-transparent hover:border-orange-500/30 focus:border-orange-500 focus:bg-white dark:focus:bg-slate-850 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 transition-all outline-none"
            />
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Trilingual Language Switcher Segmented Control */}
          <div className="relative">
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
              {languages.map((lang) => (
                <button
                  key={lang.id}
                  onClick={() => setLanguage(lang.id)}
                  className={`px-2 sm:px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                    language === lang.id
                      ? 'bg-orange-600 text-white shadow-sm shadow-orange-600/30'
                      : 'text-slate-600 dark:text-slate-300 hover:text-orange-600'
                  }`}
                  title={`Switch to ${lang.label}`}
                >
                  <span className="hidden sm:inline text-xs">{lang.flag}</span>
                  <span className="hidden sm:inline">{lang.native}</span>
                  <span className="sm:hidden uppercase">{lang.id}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Dark / Light Mode Toggle */}
          <button 
            onClick={toggleTheme}
            className="p-2 sm:p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-orange-500 dark:hover:text-orange-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            title={theme === 'dark' ? t.lightMode : t.darkMode}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <Sun size={18} className="text-amber-400" />
            ) : (
              <Moon size={18} className="text-slate-700" />
            )}
          </button>

          {/* Campus e-Notices Bell with Dropdown */}
          <div className="relative">
            <button 
              onClick={() => setShowNoticeDropdown(!showNoticeDropdown)}
              className="relative p-2 sm:p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-orange-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              title={t.notifications}
            >
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-orange-600 border-2 border-white dark:border-slate-900" />
            </button>

            {showNoticeDropdown && (
              <div className="absolute right-0 mt-3 w-80 sm:w-96 max-w-[calc(100vw-1.5rem)] rounded-2xl bg-white dark:bg-slate-850 shadow-2xl border border-slate-200 dark:border-slate-700 p-4 z-50 animate-fadeIn">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    {t.notifications}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400">
                    {academicNotices.length} {t.newCountSuffix}
                  </span>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto">
                  {academicNotices.slice(0, 4).map((notice) => (
                    <div 
                      key={notice.id}
                      onClick={() => {
                        setShowNoticeDropdown(false);
                        onNavigateNotice?.(notice.id);
                      }}
                      className="py-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors px-1 rounded-lg"
                    >
                      <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                        <span className="font-bold text-orange-600">{notice.category}</span>
                        <span>{notice.date}</span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-1">
                        {notice.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                        {notice.content}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
                  <button
                    onClick={() => {
                      setShowNoticeDropdown(false);
                      onNavigateNotice?.();
                    }}
                    className="text-xs font-bold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
                  >
                    {t.viewAllCirculars}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Auth / Account Pill */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-700">
            <button
              onClick={onOpenLogin}
              className="flex items-center gap-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 p-1 pr-2 transition-colors text-left"
              title={t.umsLoginTitle}
            >
              <img 
                src={displayAvatar} 
                alt={displayName}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover ring-2 ring-orange-500/40" 
              />
              <div className="hidden xl:flex flex-col text-left">
                <span className="text-xs font-bold text-slate-900 dark:text-white leading-tight flex items-center gap-1">
                  {displayName}
                  {displayRole !== 'student' && (
                    <ShieldCheck size={12} className="text-orange-500" />
                  )}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  {displayRegNo} · {displayRole.toUpperCase()}
                </span>
              </div>
            </button>

            {currentUser?.isAuthenticated ? (
              <button
                onClick={onLogout}
                className="hidden sm:inline-flex p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                title={t.signOut}
              >
                <LogOut size={16} />
              </button>
            ) : (
              <button
                onClick={onOpenLogin}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold shadow-sm transition-colors"
                title={t.signIn}
              >
                <LogIn size={14} />
                <span>{t.signIn}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
