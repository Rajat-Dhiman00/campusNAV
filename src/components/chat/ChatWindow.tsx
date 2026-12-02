import React, { useEffect, useRef, useState } from 'react';
import {
  Phone,
  Video,
  Search,
  Compass,
  ArrowLeft,
  X
} from 'lucide-react';
import {
  ChatThread,
  ChatMessage,
  DocumentAttachmentPayload,
  VoiceNotePayload,
  ReplyQuote
} from './types';
import { MessageBubble } from './MessageBubble';
import { MessageComposer } from './MessageComposer';
import { useLanguage } from '../../context/LanguageContext';

interface ChatWindowProps {
  thread: ChatThread;
  isTyping?: boolean;
  typingUser?: string;
  replyTo?: ReplyQuote | null;
  onSetReplyTo?: (reply: ReplyQuote | null) => void;
  onSendMessage: (
    text: string,
    mediaUrl?: string,
    attachment?: DocumentAttachmentPayload,
    voiceNote?: VoiceNotePayload
  ) => void;
  onReactMessage?: (messageId: string, emoji: string) => void;
  onOpenLocationModal: () => void;
  onNavigateToLocation?: (locationName: string) => void;
  onNavigateToCabin?: (block: string, cabin: string) => void;
  onBackMobile?: () => void;
  onImageClick?: (url: string) => void;
  onStartCall?: (type: 'audio' | 'video', threadName: string) => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  thread,
  isTyping = false,
  typingUser = 'Someone',
  replyTo,
  onSetReplyTo,
  onSendMessage,
  onReactMessage,
  onOpenLocationModal,
  onNavigateToLocation,
  onNavigateToCabin,
  onBackMobile,
  onImageClick,
  onStartCall
}) => {
  const { language } = useLanguage();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [messageSearch, setMessageSearch] = useState('');

  const labels = {
    en: {
      today: 'Today',
      activeStatus: 'Active on Campus Connect',
      isTyping: 'is typing',
      searchInChat: 'Search messages in this chat...',
      matches: 'matches',
      noMatches: 'No messages match your search in this thread.'
    },
    hi: {
      today: 'आज',
      activeStatus: 'कैंपस कनेक्ट पर सक्रिय',
      isTyping: 'लिख रहे हैं',
      searchInChat: 'इस चैट में संदेश खोजें...',
      matches: 'परिणाम',
      noMatches: 'इस चैट में कोई मेल खाने वाला संदेश नहीं है।'
    },
    pa: {
      today: 'ਅੱਜ',
      activeStatus: 'ਕੈਂਪਸ ਕਨੈਕਟ ਤੇ ਸਰਗਰਮ',
      isTyping: 'ਲਿਖ ਰਹੇ ਹਨ',
      searchInChat: 'ਇਸ ਚੈਟ ਵਿੱਚ ਸੁਨੇਹੇ ਖੋਜੋ...',
      matches: 'ਨਤੀਜੇ',
      noMatches: 'ਇਸ ਚੈਟ ਵਿੱਚ ਕੋਈ ਮੇਲ ਖਾਂਦਾ ਸੁਨੇਹਾ ਨਹੀਂ ਹੈ।'
    }
  }[language];

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    scrollToBottom('auto');
    setSearchOpen(false);
    setMessageSearch('');
  }, [thread.id]);

  useEffect(() => {
    if (!messageSearch) {
      scrollToBottom('smooth');
    }
  }, [thread.messages.length, isTyping, messageSearch]);

  const query = messageSearch.trim().toLowerCase();
  const displayedMessages = query
    ? thread.messages.filter(
        (m) =>
          m.text?.toLowerCase().includes(query) ||
          m.senderName.toLowerCase().includes(query) ||
          m.locationPayload?.title.toLowerCase().includes(query) ||
          m.facultyPayload?.name.toLowerCase().includes(query) ||
          m.attachmentPayload?.name.toLowerCase().includes(query)
      )
    : thread.messages;

  const handleReplyTrigger = (msg: ChatMessage) => {
    const snippet =
      msg.text ||
      msg.locationPayload?.title ||
      msg.facultyPayload?.name ||
      msg.attachmentPayload?.name ||
      (msg.voiceNotePayload ? 'Voice Note' : 'Photo');
    onSetReplyTo?.({
      id: msg.id,
      senderName: msg.senderName,
      text: snippet
    });
  };

  return (
    <div className="flex flex-col h-full min-h-0 min-w-0 bg-slate-50/60 dark:bg-slate-950/40 relative">
      {/* Chat Header */}
      <div className="p-3.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between z-10 shadow-sm shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {onBackMobile && (
            <button
              onClick={onBackMobile}
              className="md:hidden p-1.5 -ml-1 text-slate-600 dark:text-slate-300 hover:bg-slate-100 rounded-lg"
            >
              <ArrowLeft size={18} />
            </button>
          )}

          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <img
              src={thread.avatar}
              alt={thread.name}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-500/20"
            />
            {thread.type === 'dm' && thread.online && (
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
            )}
          </div>

          {/* Thread Title & Status */}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
                {thread.name}
              </h3>
              {thread.category && (
                <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200/50 dark:border-emerald-800/40 shrink-0">
                  {thread.category}
                </span>
              )}
            </div>

            {/* Dynamic Status / Simulated Typing Indicator */}
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              {isTyping ? (
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 animate-pulse">
                  <span>{typingUser} {labels.isTyping}</span>
                  <span className="flex gap-0.5">
                    <span className="w-1 h-1 bg-emerald-600 rounded-full animate-bounce" />
                    <span className="w-1 h-1 bg-emerald-600 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1 h-1 bg-emerald-600 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </span>
                </span>
              ) : (
                <span>{thread.statusText || labels.activeStatus}</span>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              setSearchOpen((prev) => !prev);
              if (searchOpen) setMessageSearch('');
            }}
            className={`p-2 rounded-xl transition-colors ${
              searchOpen
                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title="Search in chat"
          >
            <Search size={17} />
          </button>
          <button
            onClick={() => onStartCall?.('audio', thread.name)}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Voice Call"
          >
            <Phone size={17} />
          </button>
          <button
            onClick={() => onStartCall?.('video', thread.name)}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Video Call"
          >
            <Video size={17} />
          </button>
          <button
            onClick={onOpenLocationModal}
            className="p-2 rounded-xl text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-950/40 transition-colors"
            title="Share Campus Location"
          >
            <Compass size={17} />
          </button>
        </div>
      </div>

      {/* In-Chat Search Bar */}
      {searchOpen && (
        <div className="px-4 py-2 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
          <Search size={14} className="text-slate-400" />
          <input
            type="text"
            autoFocus
            value={messageSearch}
            onChange={(e) => setMessageSearch(e.target.value)}
            placeholder={labels.searchInChat}
            className="flex-1 bg-transparent text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none"
          />
          {query && (
            <span className="text-[11px] font-semibold text-emerald-600">
              {displayedMessages.length} {labels.matches}
            </span>
          )}
          <button
            onClick={() => {
              setSearchOpen(false);
              setMessageSearch('');
            }}
            className="p-1 text-slate-400 hover:text-slate-600"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Messages Stream */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 md:p-6 space-y-3">
        <div className="flex items-center justify-center my-3">
          <span className="px-3 py-1 rounded-full bg-slate-200/80 dark:bg-slate-800 text-[10px] font-semibold text-slate-600 dark:text-slate-300 shadow-sm">
            {labels.today}
          </span>
        </div>

        {displayedMessages.length > 0 ? (
          displayedMessages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              isGroup={thread.type === 'group'}
              highlightQuery={messageSearch}
              onNavigateToLocation={onNavigateToLocation}
              onNavigateToCabin={onNavigateToCabin}
              onImageClick={onImageClick}
              onReply={handleReplyTrigger}
              onReact={onReactMessage}
            />
          ))
        ) : (
          <div className="py-12 text-center text-xs text-slate-400">
            {labels.noMatches}
          </div>
        )}

        {/* Simulated Typing Indicator Bubble */}
        {isTyping && !query && (
          <div className="flex items-end gap-2 mb-3">
            <div className="bg-white dark:bg-slate-800 rounded-2xl rounded-bl-none px-4 py-3 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:0.2s]" />
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Message Composer */}
      <MessageComposer
        replyTo={replyTo}
        onCancelReply={() => onSetReplyTo?.(null)}
        onSendMessage={onSendMessage}
        onOpenLocationModal={onOpenLocationModal}
      />
    </div>
  );
};
