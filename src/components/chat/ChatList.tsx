import React, { useState } from 'react';
import { ChatThread } from './types';
import {
  Search,
  Users,
  User,
  Pin,
  Plus,
  UserPlus,
  VolumeX,
  MessageSquare
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface ChatListProps {
  threads: ChatThread[];
  activeThreadId: string | null;
  onSelectThread: (threadId: string) => void;
  onCreateGroupClick: () => void;
  onNewChatClick: () => void;
}

export const ChatList: React.FC<ChatListProps> = ({
  threads,
  activeThreadId,
  onSelectThread,
  onCreateGroupClick,
  onNewChatClick
}) => {
  const { language, t } = useLanguage();
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'groups' | 'dms'>('all');

  const labels = {
    en: {
      title: t.messenger || 'Campus Messenger',
      subtitle: 'LPU Student & Faculty Network',
      searchPlaceholder: 'Search chats, groups or contacts...',
      all: 'All',
      unread: 'Unread',
      groups: 'Groups',
      dms: 'DMs',
      noMessages: 'No messages yet',
      noMatch: 'No chats matching',
      newGroupTitle: 'Create New Campus Group',
      newDmTitle: 'Start New Direct Chat'
    },
    hi: {
      title: t.messenger || 'कैंपस मैसेंजर',
      subtitle: 'LPU छात्र और संकाय नेटवर्क',
      searchPlaceholder: 'चैट, ग्रुप या संपर्क खोजें...',
      all: 'सभी',
      unread: 'अपठित',
      groups: 'ग्रुप',
      dms: 'संदेश',
      noMessages: 'अभी कोई संदेश नहीं',
      noMatch: 'कोई चैट नहीं मिली:',
      newGroupTitle: 'नया कैंपस ग्रुप बनाएँ',
      newDmTitle: 'नई डायरेक्ट चैट शुरू करें'
    },
    pa: {
      title: t.messenger || 'ਕੈਂਪਸ ਮੈਸੇਂਜਰ',
      subtitle: 'LPU ਵਿਦਿਆਰਥੀ ਅਤੇ ਫੈਕਲਟੀ ਨੈੱਟਵਰਕ',
      searchPlaceholder: 'ਚੈਟ, ਗਰੁੱਪ ਜਾਂ ਸੰਪਰਕ ਖੋਜੋ...',
      all: 'ਸਾਰੇ',
      unread: 'ਅਣਪੜ੍ਹੇ',
      groups: 'ਗਰੁੱਪ',
      dms: 'ਡੀ.ਐਮ',
      noMessages: 'ਅਜੇ ਕੋਈ ਸੁਨੇਹਾ ਨਹੀਂ',
      noMatch: 'ਕੋਈ ਚੈਟ ਨਹੀਂ ਮਿਲੀ:',
      newGroupTitle: 'ਨਵਾਂ ਕੈਂਪਸ ਗਰੁੱਪ ਬਣਾਓ',
      newDmTitle: 'ਨਵੀਂ ਡਾਇਰੈਕਟ ਚੈਟ ਸ਼ੁਰੂ ਕਰੋ'
    }
  }[language];

  const filteredThreads = threads.filter((thread) => {
    const q = search.toLowerCase();
    const matchesSearch =
      thread.name.toLowerCase().includes(q) ||
      thread.lastMessage?.text.toLowerCase().includes(q) ||
      thread.category?.toLowerCase().includes(q) ||
      thread.messages.some((m) => m.text?.toLowerCase().includes(q));

    if (!matchesSearch) return false;

    if (activeTab === 'unread') return thread.unreadCount > 0;
    if (activeTab === 'groups') return thread.type === 'group';
    if (activeTab === 'dms') return thread.type === 'dm';
    return true;
  });

  const totalUnread = threads.reduce((acc, thread) => acc + thread.unreadCount, 0);

  return (
    <div className="flex flex-col h-full min-h-0 min-w-0 w-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      {/* Top Header */}
      <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center">
            <MessageSquare size={17} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {labels.title}
            </h2>
            <span className="text-[10px] text-slate-400 font-medium">
              {labels.subtitle}
            </span>
          </div>
        </div>

        {/* Action icons: New Group, New DM */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={onCreateGroupClick}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={labels.newGroupTitle}
          >
            <UserPlus size={17} />
          </button>
          <button
            onClick={onNewChatClick}
            className="p-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all"
            title={labels.newDmTitle}
          >
            <Plus size={17} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* Search Input */}
      <div className="p-3 border-b border-slate-100 dark:border-slate-800">
        <div className="relative">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={labels.searchPlaceholder}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 px-3 py-2 border-b border-slate-100 dark:border-slate-800 text-xs overflow-x-auto scrollbar-none shrink-0">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-3 py-1 rounded-full font-semibold transition-colors shrink-0 ${
            activeTab === 'all'
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
              : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          {labels.all}
        </button>
        <button
          onClick={() => setActiveTab('unread')}
          className={`px-3 py-1 rounded-full font-semibold transition-colors flex items-center gap-1 shrink-0 ${
            activeTab === 'unread'
              ? 'bg-emerald-600 text-white'
              : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <span>{labels.unread}</span>
          {totalUnread > 0 && (
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                activeTab === 'unread'
                  ? 'bg-white text-emerald-600'
                  : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {totalUnread}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('groups')}
          className={`px-3 py-1 rounded-full font-semibold transition-colors flex items-center gap-1 ${
            activeTab === 'groups'
              ? 'bg-emerald-600 text-white'
              : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Users size={12} />
          <span>{labels.groups}</span>
        </button>
        <button
          onClick={() => setActiveTab('dms')}
          className={`px-3 py-1 rounded-full font-semibold transition-colors flex items-center gap-1 ${
            activeTab === 'dms'
              ? 'bg-emerald-600 text-white'
              : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <User size={12} />
          <span>{labels.dms}</span>
        </button>
      </div>

      {/* Chat List Stream */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/50">
        {filteredThreads.length > 0 ? (
          filteredThreads.map((thread) => {
            const isActive = thread.id === activeThreadId;

            return (
              <button
                key={thread.id}
                onClick={() => onSelectThread(thread.id)}
                className={`w-full p-3.5 flex items-start gap-3 text-left transition-colors relative focus:outline-none ${
                  isActive
                    ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-l-4 border-emerald-600'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                {/* Avatar with status indicator */}
                <div className="relative flex-shrink-0">
                  <img
                    src={thread.avatar}
                    alt={thread.name}
                    className="w-11 h-11 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                  />
                  {thread.type === 'dm' && thread.online && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
                  )}
                  {thread.type === 'group' && (
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-slate-700 text-white flex items-center justify-center text-[9px] border-2 border-white dark:border-slate-900">
                      <Users size={9} />
                    </div>
                  )}
                </div>

                {/* Info & Snippet */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="font-bold text-xs text-slate-900 dark:text-slate-100 truncate">
                        {thread.name}
                      </span>
                      {thread.category && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded font-semibold bg-slate-100 dark:bg-slate-800 text-slate-500 shrink-0">
                          {thread.category}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap ml-2">
                      {thread.lastMessage?.timestamp || ''}
                    </span>
                  </div>

                  {/* Snippet + Badges */}
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                      {thread.lastMessage?.senderName && thread.type === 'group' && (
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {thread.lastMessage.senderName.split(' ')[0]}:{' '}
                        </span>
                      )}
                      <span>{thread.lastMessage?.text || labels.noMessages}</span>
                    </p>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {thread.isPinned && (
                        <Pin size={12} className="text-slate-400 fill-slate-400" />
                      )}
                      {thread.isMuted && (
                        <VolumeX size={12} className="text-slate-400" />
                      )}
                      {thread.unreadCount > 0 && (
                        <span className="min-w-[18px] h-[18px] px-1 bg-emerald-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-sm">
                          {thread.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })
        ) : (
          <div className="p-8 text-center text-xs text-slate-400">
            {labels.noMatch} &quot;{search}&quot;.
          </div>
        )}
      </div>
    </div>
  );
};
