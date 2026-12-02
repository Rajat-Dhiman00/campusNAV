import React, { useState, useEffect, useRef } from 'react';
import {
  ChatThread,
  ChatMessage,
  LocationCardPayload,
  DocumentAttachmentPayload,
  VoiceNotePayload,
  ReplyQuote,
  CampusContact
} from './types';
import {
  INITIAL_CHAT_THREADS,
  CAMPUS_CONTACTS,
  CHAT_AVATARS
} from './chatData';
import { ChatList } from './ChatList';
import { ChatWindow } from './ChatWindow';
import { ShareLocationModal } from './ShareLocationModal';
import { CreateGroupModal } from './CreateGroupModal';
import { ImageViewerModal } from '../social/ImageViewerModal';
import { CheckCircle2, X, Search, MessageSquare, UserPlus } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const STORAGE_KEYS = {
  threads: 'lpu_connect_chat_threads',
  activeThread: 'lpu_connect_chat_active_thread'
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

interface CampusMessengerProps {
  quickSharePayload?: {
    type: 'location' | 'faculty' | 'post';
    title: string;
    subtitle: string;
    details: any;
  } | null;
  onQuickShareConsumed?: () => void;
  onUnreadCountChange?: (count: number) => void;
  onNavigateToLocation?: (locationName: string) => void;
  onNavigateToCabin?: (block: string, cabin: string) => void;
}

export const CampusMessenger: React.FC<CampusMessengerProps> = ({
  quickSharePayload,
  onQuickShareConsumed,
  onUnreadCountChange,
  onNavigateToLocation,
  onNavigateToCabin
}) => {
  const { language } = useLanguage();

  const [threads, setThreads] = useState<ChatThread[]>(() =>
    loadFromStorage<ChatThread[]>(STORAGE_KEYS.threads, INITIAL_CHAT_THREADS)
  );
  const [activeThreadId, setActiveThreadId] = useState<string>(() =>
    loadFromStorage<string>(STORAGE_KEYS.activeThread, INITIAL_CHAT_THREADS[0].id)
  );
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [isNewDmOpen, setIsNewDmOpen] = useState(false);
  const [dmSearch, setDmSearch] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingUser, setTypingUser] = useState('Someone');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showMobileChat, setShowMobileChat] = useState(false);
  const [replyTo, setReplyTo] = useState<ReplyQuote | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const lastQuickShareRef = useRef<string | null>(null);

  const activeThread = threads.find((t) => t.id === activeThreadId) || threads[0];

  const labels = {
    en: {
      newDmTitle: 'Start Direct Message',
      newDmSub: 'Pick a classmate or faculty member on LPU Connect',
      searchContacts: 'Search by name, department, or cabin...'
    },
    hi: {
      newDmTitle: 'नया डायरेक्ट संदेश शुरू करें',
      newDmSub: 'LPU कनेक्ट पर सहपाठी या संकाय सदस्य चुनें',
      searchContacts: 'नाम, विभाग या केबिन से खोजें...'
    },
    pa: {
      newDmTitle: 'ਨਵਾਂ ਡਾਇਰੈਕਟ ਸੁਨੇਹਾ ਸ਼ੁਰੂ ਕਰੋ',
      newDmSub: 'LPU ਕਨੈਕਟ ਤੇ ਸਹਿਪਾਠੀ ਜਾਂ ਫੈਕਲਟੀ ਮੈਂਬਰ ਚੁਣੋ',
      searchContacts: 'ਨਾਮ, ਵਿਭਾਗ ਜਾਂ ਕੈਬਿਨ ਰਾਹੀਂ ਖੋਜੋ...'
    }
  }[language];

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Persist threads and activeThreadId
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.threads, threads);
    const totalUnread = threads.reduce((acc, t) => acc + (t.unreadCount || 0), 0);
    onUnreadCountChange?.(totalUnread);
  }, [threads, onUnreadCountChange]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.activeThread, activeThreadId);
  }, [activeThreadId]);

  // Handle Quick-share payload if supplied via props (deduplicated + notify parent consumed)
  useEffect(() => {
    if (quickSharePayload) {
      const signature = JSON.stringify({
        type: quickSharePayload.type,
        title: quickSharePayload.title,
        subtitle: quickSharePayload.subtitle
      });
      if (lastQuickShareRef.current !== signature) {
        lastQuickShareRef.current = signature;
        handleIncomingQuickShare(quickSharePayload);
      }
      onQuickShareConsumed?.();
    } else {
      lastQuickShareRef.current = null;
    }
  }, [quickSharePayload]);

  // Listen to window-level custom events for cross-module quick sharing
  useEffect(() => {
    const handleCustomQuickShare = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) {
        handleIncomingQuickShare(customEvent.detail);
      }
    };

    window.addEventListener('lpu-quick-share', handleCustomQuickShare);
    return () => window.removeEventListener('lpu-quick-share', handleCustomQuickShare);
  }, [activeThreadId]);

  const handleIncomingQuickShare = (payload: {
    type: 'location' | 'faculty' | 'post';
    title: string;
    subtitle: string;
    details: any;
  }) => {
    const newMsg: ChatMessage = {
      id: `m-qs-${Date.now()}`,
      senderId: 'user-alex',
      senderName: 'Alex Devgan',
      senderAvatar: CHAT_AVATARS.alex,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      rawTime: Date.now(),
      status: 'read',
      isOutgoing: true
    };

    if (payload.type === 'location') {
      newMsg.text = `Shared campus location pin for ${payload.title}:`;
      newMsg.locationPayload = {
        title: payload.title,
        subtitle: payload.subtitle,
        category: payload.details?.category || 'Landmark'
      };
    } else if (payload.type === 'faculty') {
      newMsg.text = `Shared faculty cabin card for ${payload.title}:`;
      const cabinCode = payload.details?.cabin || '38-402';
      const inferredBlock =
        payload.details?.block ||
        (cabinCode.includes('-') ? `Block ${cabinCode.split('-')[0]}` : 'Block 38');
      newMsg.facultyPayload = {
        name: payload.title.replace(/\s*\(Cabin[^)]*\)/i, ''),
        designation: payload.subtitle,
        cabin: cabinCode,
        block: inferredBlock,
        email: payload.details?.email || 'faculty@lpu.co.in'
      };
    } else if (payload.type === 'post') {
      newMsg.text = `Shared campus post:`;
      newMsg.postPayload = {
        postId: payload.details?.postId || 'post-1',
        authorName: payload.title,
        caption: payload.subtitle,
        imageUrl: payload.details?.imageUrl,
        location: payload.details?.location
      };
    }

    setThreads((prev) =>
      prev.map((t) => {
        if (t.id === activeThreadId) {
          return {
            ...t,
            lastMessage: {
              text: newMsg.text || 'Shared a campus card',
              timestamp: newMsg.timestamp,
              senderName: 'Alex Devgan'
            },
            messages: [...t.messages, newMsg]
          };
        }
        return t;
      })
    );

    showToast(`Shared "${payload.title}" to active chat! 💬`);
  };

  // Sending a message (text, image, document, or voice note)
  const handleSendMessage = (
    text: string,
    mediaUrl?: string,
    attachment?: DocumentAttachmentPayload,
    voiceNote?: VoiceNotePayload
  ) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: 'user-alex',
      senderName: 'Alex Devgan',
      senderAvatar: CHAT_AVATARS.alex,
      timestamp: timeStr,
      rawTime: Date.now(),
      text: text || undefined,
      mediaUrl: mediaUrl || undefined,
      attachmentPayload: attachment,
      voiceNotePayload: voiceNote,
      replyTo: replyTo || undefined,
      status: 'delivered',
      isOutgoing: true
    };

    const previewSnippet =
      text ||
      (attachment ? `📎 ${attachment.name}` : '') ||
      (voiceNote ? `🎤 Voice Note (0:${String(voiceNote.durationSec).padStart(2, '0')})` : '') ||
      'Photo';

    setThreads((prev) =>
      prev.map((t) => {
        if (t.id === activeThreadId) {
          return {
            ...t,
            lastMessage: {
              text: previewSnippet,
              timestamp: timeStr,
              senderName: 'Alex Devgan'
            },
            messages: [...t.messages, newMsg]
          };
        }
        return t;
      })
    );

    setReplyTo(null);
    simulatePeerReply(activeThread);
  };

  // Toggle emoji reaction on a message
  const handleReactMessage = (messageId: string, emoji: string) => {
    const reactor = 'Alex Devgan';
    setThreads((prev) =>
      prev.map((thread) => {
        if (thread.id !== activeThreadId) return thread;
        return {
          ...thread,
          messages: thread.messages.map((msg) => {
            if (msg.id !== messageId) return msg;
            const current = { ...(msg.reactions || {}) };
            const users = current[emoji] || [];
            if (users.includes(reactor)) {
              current[emoji] = users.filter((u) => u !== reactor);
            } else {
              current[emoji] = [...users, reactor];
            }
            return { ...msg, reactions: current };
          })
        };
      })
    );
  };

  // Share Location Pin from Modal
  const handleShareLocation = (location: LocationCardPayload) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newMsg: ChatMessage = {
      id: `msg-loc-${Date.now()}`,
      senderId: 'user-alex',
      senderName: 'Alex Devgan',
      senderAvatar: CHAT_AVATARS.alex,
      timestamp: timeStr,
      rawTime: Date.now(),
      text: `📍 Shared campus pin: ${location.title}`,
      locationPayload: location,
      status: 'read',
      isOutgoing: true
    };

    setThreads((prev) =>
      prev.map((t) => {
        if (t.id === activeThreadId) {
          return {
            ...t,
            lastMessage: {
              text: `📍 ${location.title}`,
              timestamp: timeStr,
              senderName: 'Alex Devgan'
            },
            messages: [...t.messages, newMsg]
          };
        }
        return t;
      })
    );

    showToast(`Shared "${location.title}" pin to chat! 📍`);
    simulatePeerReply(activeThread);
  };

  const simulatePeerReply = (targetThread: ChatThread) => {
    let responder = targetThread.type === 'dm' ? targetThread.name : 'Peer';
    let replyText = 'Got your message! See you on campus soon.';

    if (targetThread.id === 'chat-k22gf') {
      responder = 'Priya Patel (CR)';
      replyText = 'Noted Alex! Checking the lecture slot on UMS right now.';
    } else if (targetThread.id === 'chat-dr-sharma') {
      responder = 'Dr. A. Sharma';
      replyText = 'Understood. Reviewing your project benchmark figures in my cabin at Block 38.';
    } else if (targetThread.id === 'chat-robotics') {
      responder = 'Simranjit Singh';
      replyText = 'Awesome! We are prepping the quadcopter battery packs at Robo Park.';
    } else if (targetThread.id === 'chat-project-alpha') {
      responder = 'Aman Verma';
      replyText = 'Agreed! The A* search is definitely exploring fewer nodes than Dijkstra on Floor 3.';
    }

    setTimeout(() => {
      setTypingUser(responder);
      setIsTyping(true);

      setTimeout(() => {
        setIsTyping(false);
        const replyMsg: ChatMessage = {
          id: `reply-${Date.now()}`,
          senderId: 'peer',
          senderName: responder,
          senderAvatar: targetThread.avatar,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          rawTime: Date.now(),
          text: replyText,
          status: 'read',
          isOutgoing: false
        };

        setThreads((prev) =>
          prev.map((t) => {
            if (t.id === targetThread.id) {
              return {
                ...t,
                lastMessage: {
                  text: replyText,
                  timestamp: replyMsg.timestamp,
                  senderName: responder
                },
                messages: [...t.messages, replyMsg]
              };
            }
            return t;
          })
        );
      }, 2200);
    }, 1000);
  };

  const handleCreateGroup = (newThread: ChatThread) => {
    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newThread.id);
    setShowMobileChat(true);
    showToast(`Created group "${newThread.name}"! 🚀`);
  };

  const handleStartDirectChat = (contact: CampusContact) => {
    // Check if DM thread already exists
    const existing = threads.find(
      (t) =>
        t.type === 'dm' &&
        (t.name.toLowerCase().includes(contact.name.toLowerCase()) ||
          t.id === `dm-${contact.id}`)
    );

    if (existing) {
      setActiveThreadId(existing.id);
      setThreads((prev) =>
        prev.map((t) => (t.id === existing.id ? { ...t, unreadCount: 0 } : t))
      );
      setIsNewDmOpen(false);
      setShowMobileChat(true);
      return;
    }

    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newDm: ChatThread = {
      id: `dm-${contact.id}`,
      type: 'dm',
      name: contact.name,
      avatar: contact.avatar,
      category: 'Direct',
      online: true,
      statusText: contact.status,
      unreadCount: 0,
      isPinned: false,
      isMuted: false,
      lastMessage: {
        text: 'Conversation started',
        timestamp: nowTime,
        senderName: contact.name
      },
      messages: [
        {
          id: `dm-init-${Date.now()}`,
          senderId: contact.id,
          senderName: contact.name,
          senderAvatar: contact.avatar,
          timestamp: nowTime,
          rawTime: Date.now(),
          text: `Hi Alex! ${contact.status}. How can I help?`,
          status: 'read',
          isOutgoing: false,
          ...(contact.isFaculty && contact.cabin
            ? {
                facultyPayload: {
                  name: contact.name,
                  designation: contact.role,
                  cabin: contact.cabin,
                  block: `Block ${contact.cabin.split('-')[0]}`,
                  email: `${contact.name.toLowerCase().replace(/[^a-z]/g, '.')}@lpu.co.in`
                }
              }
            : {})
        }
      ]
    };

    setThreads((prev) => [newDm, ...prev]);
    setActiveThreadId(newDm.id);
    setIsNewDmOpen(false);
    setShowMobileChat(true);
    showToast(`Started chat with ${contact.name}`);
  };

  const filteredContacts = CAMPUS_CONTACTS.filter(
    (c) =>
      c.name.toLowerCase().includes(dmSearch.toLowerCase()) ||
      c.role.toLowerCase().includes(dmSearch.toLowerCase()) ||
      c.department.toLowerCase().includes(dmSearch.toLowerCase()) ||
      (c.cabin && c.cabin.toLowerCase().includes(dmSearch.toLowerCase()))
  );

  return (
    <div className="max-w-6xl mx-auto px-0 sm:px-2 py-0 sm:py-2 h-[calc(100dvh-165px)] sm:h-[calc(100dvh-185px)] lg:h-[calc(100vh-148px)] min-h-[460px] max-h-[820px] flex flex-col">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-[70] bg-slate-900 text-white dark:bg-white dark:text-slate-900 px-4 py-2.5 rounded-2xl shadow-xl text-xs font-semibold flex items-center gap-2 animate-fade-in border border-slate-700">
          <CheckCircle2 size={15} className="text-emerald-500" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Container Card */}
      <div className="flex-1 min-h-0 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex">
        {/* Left Sidebar: Chat List */}
        <div
          className={`w-full md:w-80 lg:w-96 flex-shrink-0 h-full min-h-0 ${
            showMobileChat ? 'hidden md:flex' : 'flex'
          }`}
        >
          <ChatList
            threads={threads}
            activeThreadId={activeThreadId}
            onSelectThread={(id) => {
              setActiveThreadId(id);
              setReplyTo(null);
              setShowMobileChat(true);
              setThreads((prev) =>
                prev.map((t) => (t.id === id ? { ...t, unreadCount: 0 } : t))
              );
            }}
            onCreateGroupClick={() => setIsGroupModalOpen(true)}
            onNewChatClick={() => {
              setDmSearch('');
              setIsNewDmOpen(true);
            }}
          />
        </div>

        {/* Right Area: Active Chat Window */}
        <div
          className={`flex-1 min-w-0 min-h-0 h-full ${
            !showMobileChat ? 'hidden md:flex flex-col' : 'flex flex-col'
          }`}
        >
          <ChatWindow
            thread={activeThread}
            isTyping={isTyping}
            typingUser={typingUser}
            replyTo={replyTo}
            onSetReplyTo={setReplyTo}
            onSendMessage={handleSendMessage}
            onReactMessage={handleReactMessage}
            onOpenLocationModal={() => setIsLocationModalOpen(true)}
            onNavigateToLocation={onNavigateToLocation}
            onNavigateToCabin={onNavigateToCabin}
            onBackMobile={() => setShowMobileChat(false)}
            onImageClick={(url) => setLightboxImage(url)}
            onStartCall={(type, name) =>
              showToast(
                `${type === 'video' ? '📹 Video' : '📞 Voice'} call started with ${name} via LPU VoIP`
              )
            }
          />
        </div>
      </div>

      {/* Modals */}
      <ShareLocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        onSelectLocation={handleShareLocation}
      />

      <CreateGroupModal
        isOpen={isGroupModalOpen}
        onClose={() => setIsGroupModalOpen(false)}
        onCreateGroup={handleCreateGroup}
      />

      {/* New Direct Message Contact Picker Modal */}
      {isNewDmOpen && (
        <div className="fixed inset-0 z-[60] flex items-start sm:items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-4 sm:my-0 max-h-[90dvh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center">
                  <UserPlus size={16} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                    {labels.newDmTitle}
                  </h3>
                  <p className="text-[10px] text-slate-400">{labels.newDmSub}</p>
                </div>
              </div>
              <button
                onClick={() => setIsNewDmOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-3 border-b border-slate-100 dark:border-slate-800">
              <div className="relative">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  autoFocus
                  value={dmSearch}
                  onChange={(e) => setDmSearch(e.target.value)}
                  placeholder={labels.searchContacts}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                />
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {filteredContacts.map((contact) => (
                <button
                  key={contact.id}
                  onClick={() => handleStartDirectChat(contact)}
                  className="w-full flex items-center justify-between gap-3 p-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={contact.avatar}
                      alt={contact.name}
                      className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-slate-900 dark:text-slate-100 truncate">
                          {contact.name}
                        </span>
                        {contact.isFaculty && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded font-semibold bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                            Faculty {contact.cabin}
                          </span>
                        )}
                      </div>
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {contact.role}
                      </span>
                    </div>
                  </div>
                  <MessageSquare size={15} className="text-emerald-600 flex-shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Lightbox for shared chat photos */}
      <ImageViewerModal
        imageUrl={lightboxImage}
        altText="Shared Campus Chat Media"
        isOpen={lightboxImage !== null}
        onClose={() => setLightboxImage(null)}
      />
    </div>
  );
};

export default CampusMessenger;
