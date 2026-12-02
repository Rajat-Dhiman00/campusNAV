import React from 'react';
import { 
  LayoutDashboard, 
  Compass, 
  Building2, 
  Sparkles, 
  MessageSquare, 
  Users 
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { NavTabId } from './Sidebar';

interface BottomNavProps {
  currentTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
  unreadMessagesCount?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentTab,
  onSelectTab,
  unreadMessagesCount = 0
}) => {
  const { t } = useLanguage();

  const mobileTabs: { id: NavTabId; label: string; icon: React.FC<{ size?: number; className?: string }> }[] = [
    { id: 'home', label: t.navHome, icon: LayoutDashboard },
    { id: 'map', label: t.navMap, icon: Compass },
    { id: 'indoor', label: t.navIndoor, icon: Building2 },
    { id: 'social', label: t.navFeed, icon: Sparkles },
    { id: 'chat', label: t.navChat, icon: MessageSquare },
    { id: 'faculty', label: t.navFaculty, icon: Users }
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-t border-slate-200/80 dark:border-slate-800 px-2 py-1.5 shadow-2xl safe-area-pb">
      <div className="flex items-center justify-around">
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          const showBadge = tab.id === 'chat' && unreadMessagesCount > 0;

          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'text-orange-600 dark:text-orange-400 font-bold scale-105'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="relative">
                <Icon size={20} className={isActive ? 'text-orange-600 dark:text-orange-400' : ''} />
                {showBadge && (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-orange-600 text-white text-[9px] font-extrabold flex items-center justify-center border border-white dark:border-slate-900">
                    {unreadMessagesCount > 9 ? '9+' : unreadMessagesCount}
                  </span>
                )}
                {isActive && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-orange-600 dark:bg-orange-400" />
                )}
              </div>
              <span className="text-[10px] mt-0.5 tracking-tight font-medium">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
