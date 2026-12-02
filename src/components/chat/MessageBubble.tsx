import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from './types';
import {
  Check,
  CheckCheck,
  MapPin,
  Compass,
  Building,
  GraduationCap,
  Mail,
  Share2,
  Reply,
  SmilePlus,
  FileText,
  Download,
  Play,
  Pause,
  Mic
} from 'lucide-react';

interface MessageBubbleProps {
  message: ChatMessage;
  isGroup?: boolean;
  highlightQuery?: string;
  onNavigateToLocation?: (locationName: string) => void;
  onNavigateToCabin?: (block: string, cabin: string) => void;
  onImageClick?: (url: string) => void;
  onReply?: (message: ChatMessage) => void;
  onReact?: (messageId: string, emoji: string) => void;
}

const REACTION_CHOICES = ['👍', '❤️', '🔥', '😂', '🎉'];

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isGroup = false,
  highlightQuery = '',
  onNavigateToLocation,
  onNavigateToCabin,
  onImageClick,
  onReply,
  onReact
}) => {
  const isOut = message.isOutgoing;
  const [showReactBar, setShowReactBar] = useState(false);

  // Voice note playback state
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);
  const [voiceProgress, setVoiceProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const simTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (simTimerRef.current) window.clearInterval(simTimerRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const toggleVoicePlay = () => {
    if (!message.voiceNotePayload) return;

    if (isPlayingVoice) {
      setIsPlayingVoice(false);
      if (simTimerRef.current) window.clearInterval(simTimerRef.current);
      audioRef.current?.pause();
      return;
    }

    setIsPlayingVoice(true);

    if (message.voiceNotePayload.audioUrl) {
      if (!audioRef.current) {
        audioRef.current = new Audio(message.voiceNotePayload.audioUrl);
        audioRef.current.onended = () => {
          setIsPlayingVoice(false);
          setVoiceProgress(0);
        };
        audioRef.current.ontimeupdate = () => {
          if (audioRef.current && audioRef.current.duration) {
            setVoiceProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
          }
        };
      }
      audioRef.current.play().catch(() => {
        // Fallback to simulated playback if audio fails to play
        startSimulatedVoicePlayback();
      });
    } else {
      startSimulatedVoicePlayback();
    }
  };

  const startSimulatedVoicePlayback = () => {
    const durationMs = Math.max(1500, (message.voiceNotePayload?.durationSec || 4) * 1000);
    const stepMs = 100;
    let elapsed = (voiceProgress / 100) * durationMs;
    if (simTimerRef.current) window.clearInterval(simTimerRef.current);
    simTimerRef.current = window.setInterval(() => {
      elapsed += stepMs;
      const pct = Math.min(100, (elapsed / durationMs) * 100);
      setVoiceProgress(pct);
      if (pct >= 100) {
        if (simTimerRef.current) window.clearInterval(simTimerRef.current);
        setIsPlayingVoice(false);
        setVoiceProgress(0);
      }
    }, stepMs);
  };

  const renderHighlightedText = (text: string) => {
    const q = highlightQuery.trim();
    if (!q) return text;
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, idx) =>
      part.toLowerCase() === q.toLowerCase() ? (
        <mark
          key={idx}
          className="bg-amber-300 text-slate-900 px-0.5 rounded font-semibold"
        >
          {part}
        </mark>
      ) : (
        <React.Fragment key={idx}>{part}</React.Fragment>
      )
    );
  };

  const reactionEntries = Object.entries(message.reactions || {}).filter(
    ([, users]) => users.length > 0
  );

  return (
    <div
      className={`group flex items-end gap-2 mb-3 ${
        isOut ? 'justify-end' : 'justify-start'
      }`}
    >
      {/* Sender Avatar (Only in Group incoming messages) */}
      {!isOut && isGroup && (
        <img
          src={message.senderAvatar}
          alt={message.senderName}
          className="w-7 h-7 rounded-full object-cover flex-shrink-0 mb-1"
          title={message.senderName}
        />
      )}

      {/* Action buttons for outgoing messages (left side of bubble) */}
      {isOut && (
        <div className="flex md:opacity-0 md:group-hover:opacity-100 focus-within:opacity-100 transition-opacity items-center gap-1 mb-2 shrink-0">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowReactBar((prev) => !prev)}
              className="p-1.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-amber-500 shadow-sm"
              title="React"
            >
              <SmilePlus size={13} />
            </button>
            {showReactBar && (
              <div className="absolute bottom-full right-0 mb-1.5 flex items-center gap-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full px-2 py-1 shadow-xl z-30">
                {REACTION_CHOICES.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      onReact?.(message.id, emoji);
                      setShowReactBar(false);
                    }}
                    className="hover:scale-125 transition-transform text-sm px-0.5"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>
          {onReply && (
            <button
              type="button"
              onClick={() => onReply(message)}
              className="p-1.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-emerald-600 shadow-sm"
              title="Reply"
            >
              <Reply size={13} />
            </button>
          )}
        </div>
      )}

      {/* Bubble Container */}
      <div
        className={`max-w-[85%] md:max-w-[70%] rounded-2xl p-3 shadow-sm relative ${
          isOut
            ? 'bg-emerald-600 text-white rounded-br-none'
            : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200/80 dark:border-slate-700/80 rounded-bl-none'
        }`}
      >
        {/* Sender Name for incoming group messages */}
        {!isOut && isGroup && (
          <span className="block text-[11px] font-bold text-orange-600 dark:text-orange-400 mb-1">
            {message.senderName}
          </span>
        )}

        {/* Quoted Reply Banner */}
        {message.replyTo && (
          <div
            className={`mb-2 rounded-xl px-2.5 py-1.5 border-l-4 text-[11px] ${
              isOut
                ? 'bg-emerald-700/60 border-emerald-200 text-emerald-50'
                : 'bg-slate-100 dark:bg-slate-900/70 border-orange-500 text-slate-600 dark:text-slate-300'
            }`}
          >
            <span className="block font-bold text-[10px] opacity-90">
              {message.replyTo.senderName}
            </span>
            <span className="block truncate opacity-80">{message.replyTo.text}</span>
          </div>
        )}

        {/* Regular Text */}
        {message.text && (
          <p className="text-xs md:text-sm leading-relaxed whitespace-pre-wrap break-words">
            {renderHighlightedText(message.text)}
          </p>
        )}

        {/* Media Photo */}
        {message.mediaUrl && (
          <div
            onClick={() => onImageClick && onImageClick(message.mediaUrl!)}
            className="mt-2 rounded-xl overflow-hidden cursor-pointer group/img"
          >
            <img
              src={message.mediaUrl}
              alt="Shared media"
              className="w-full max-h-60 object-cover group-hover/img:scale-[1.02] transition-transform"
            />
          </div>
        )}

        {/* Document / PDF Attachment Card */}
        {message.attachmentPayload && (
          <div
            className={`mt-2 rounded-xl p-2.5 border flex items-center justify-between gap-3 ${
              isOut
                ? 'bg-emerald-700/60 border-emerald-500/50 text-white'
                : 'bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`p-2 rounded-xl flex-shrink-0 ${
                  isOut
                    ? 'bg-white/20 text-white'
                    : 'bg-orange-100 dark:bg-orange-950/60 text-orange-600'
                }`}
              >
                <FileText size={18} />
              </div>
              <div className="min-w-0">
                <span className="block text-xs font-bold truncate">
                  {message.attachmentPayload.name}
                </span>
                <span
                  className={`block text-[10px] ${
                    isOut ? 'text-emerald-100' : 'text-slate-400'
                  }`}
                >
                  {message.attachmentPayload.size} • Document
                </span>
              </div>
            </div>
            {message.attachmentPayload.url && (
              <a
                href={message.attachmentPayload.url}
                download={message.attachmentPayload.name}
                className={`p-1.5 rounded-lg transition-colors flex-shrink-0 ${
                  isOut ? 'hover:bg-white/20 text-white' : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
                }`}
                title="Download"
              >
                <Download size={15} />
              </a>
            )}
          </div>
        )}

        {/* Voice Note Waveform Player */}
        {message.voiceNotePayload && (
          <div
            className={`mt-1.5 rounded-xl px-2.5 py-2 flex items-center gap-2.5 min-w-[210px] ${
              isOut
                ? 'bg-emerald-700/50 text-white'
                : 'bg-slate-100 dark:bg-slate-900/70 text-slate-800 dark:text-slate-200'
            }`}
          >
            <button
              type="button"
              onClick={toggleVoicePlay}
              className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-transform active:scale-95 ${
                isOut
                  ? 'bg-white text-emerald-700'
                  : 'bg-emerald-600 text-white'
              }`}
              aria-label={isPlayingVoice ? 'Pause voice note' : 'Play voice note'}
            >
              {isPlayingVoice ? <Pause size={14} /> : <Play size={14} className="ml-0.5" />}
            </button>

            <div className="flex-1 flex flex-col gap-1">
              <div className="flex items-center gap-[2px] h-6">
                {message.voiceNotePayload.waveform.map((amp, i) => {
                  const barPct = ((i + 1) / message.voiceNotePayload!.waveform.length) * 100;
                  const active = barPct <= voiceProgress;
                  return (
                    <span
                      key={i}
                      className={`w-1 rounded-full transition-colors ${
                        active
                          ? isOut
                            ? 'bg-white'
                            : 'bg-emerald-600'
                          : isOut
                          ? 'bg-emerald-300/50'
                          : 'bg-slate-300 dark:bg-slate-600'
                      }`}
                      style={{ height: `${Math.max(20, Math.min(100, amp))}%` }}
                    />
                  );
                })}
              </div>
              <div className="flex items-center justify-between text-[10px] opacity-80">
                <span className="flex items-center gap-1">
                  <Mic size={10} /> Voice Note
                </span>
                <span>0:{String(message.voiceNotePayload.durationSec).padStart(2, '0')}</span>
              </div>
            </div>
          </div>
        )}

        {/* Campus Location Pin Card */}
        {message.locationPayload && (
          <div
            className={`mt-2.5 rounded-xl p-3 border transition-all ${
              isOut
                ? 'bg-emerald-700/60 border-emerald-500/50 text-white'
                : 'bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-700'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <div className="p-2 rounded-xl bg-orange-500 text-white shadow-sm flex-shrink-0 mt-0.5">
                <MapPin size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-bold text-xs">
                    {message.locationPayload.title}
                  </span>
                  {message.locationPayload.category && (
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded font-semibold ${
                        isOut
                          ? 'bg-emerald-800 text-emerald-200'
                          : 'bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300'
                      }`}
                    >
                      {message.locationPayload.category}
                    </span>
                  )}
                </div>
                <p
                  className={`text-[11px] mt-0.5 leading-snug ${
                    isOut ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {message.locationPayload.subtitle}
                </p>
              </div>
            </div>

            <div className="mt-2.5 pt-2 border-t border-white/20 dark:border-slate-700 flex items-center justify-between gap-2">
              <span className="text-[10px] font-medium opacity-80">
                LPU Campus Landmark
              </span>
              <button
                onClick={() =>
                  onNavigateToLocation &&
                  onNavigateToLocation(message.locationPayload!.title)
                }
                className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 shadow-sm transition-transform active:scale-95 ${
                  isOut
                    ? 'bg-white text-emerald-800 hover:bg-slate-100'
                    : 'bg-orange-600 text-white hover:bg-orange-700'
                }`}
              >
                <Compass size={12} />
                <span>View on Map</span>
              </button>
            </div>
          </div>
        )}

        {/* Faculty Cabin Card */}
        {message.facultyPayload && (
          <div
            className={`mt-2.5 rounded-xl p-3 border transition-all ${
              isOut
                ? 'bg-emerald-700/60 border-emerald-500/50 text-white'
                : 'bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-700'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <div className="p-2 rounded-xl bg-blue-600 text-white shadow-sm flex-shrink-0 mt-0.5">
                <GraduationCap size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-bold text-xs">
                    {message.facultyPayload.name}
                  </span>
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded font-semibold ${
                      isOut
                        ? 'bg-emerald-800 text-emerald-200'
                        : 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                    }`}
                  >
                    Cabin {message.facultyPayload.cabin}
                  </span>
                </div>
                <p
                  className={`text-[11px] mt-0.5 leading-snug ${
                    isOut ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {message.facultyPayload.designation} • {message.facultyPayload.block}
                </p>
                <span
                  className={`text-[10px] flex items-center gap-1 mt-1 ${
                    isOut ? 'text-emerald-200' : 'text-slate-400'
                  }`}
                >
                  <Mail size={11} /> {message.facultyPayload.email}
                </span>
              </div>
            </div>

            <div className="mt-2.5 pt-2 border-t border-white/20 dark:border-slate-700 flex items-center justify-between gap-2">
              <span className="text-[10px] font-medium opacity-80">
                Official Faculty Profile
              </span>
              <button
                onClick={() =>
                  onNavigateToCabin &&
                  onNavigateToCabin(
                    message.facultyPayload!.block,
                    message.facultyPayload!.cabin
                  )
                }
                className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 shadow-sm transition-transform active:scale-95 ${
                  isOut
                    ? 'bg-white text-emerald-800 hover:bg-slate-100'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                <Building size={12} />
                <span>Navigate to Cabin</span>
              </button>
            </div>
          </div>
        )}

        {/* Shared Social Post Card */}
        {message.postPayload && (
          <div
            className={`mt-2.5 rounded-xl p-3 border transition-all ${
              isOut
                ? 'bg-emerald-700/60 border-emerald-500/50 text-white'
                : 'bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[10px] font-semibold mb-1 opacity-80">
              <Share2 size={12} />
              <span>Shared from LPU Social Feed</span>
            </div>
            <span className="font-bold text-xs block mb-1">
              {message.postPayload.authorName}
            </span>
            <p
              className={`text-xs line-clamp-2 leading-relaxed ${
                isOut ? 'text-emerald-100' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {message.postPayload.caption}
            </p>
            {message.postPayload.imageUrl && (
              <img
                src={message.postPayload.imageUrl}
                alt="Post"
                onClick={() => onImageClick && onImageClick(message.postPayload!.imageUrl!)}
                className="mt-2 rounded-lg max-h-36 w-full object-cover cursor-pointer"
              />
            )}
          </div>
        )}

        {/* Reactions Chips */}
        {reactionEntries.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1.5">
            {reactionEntries.map(([emoji, users]) => (
              <button
                key={emoji}
                type="button"
                onClick={() => onReact?.(message.id, emoji)}
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[11px] font-semibold border transition-transform active:scale-110 ${
                  isOut
                    ? 'bg-emerald-700/80 border-emerald-400/50 text-white'
                    : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
                title={users.join(', ')}
              >
                <span>{emoji}</span>
                <span>{users.length}</span>
              </button>
            ))}
          </div>
        )}

        {/* Timestamp & Read Status Tick */}
        <div
          className={`flex items-center justify-end gap-1 mt-1 text-[10px] select-none ${
            isOut ? 'text-emerald-200' : 'text-slate-400'
          }`}
        >
          <span>{message.timestamp}</span>
          {isOut && (
            <span title={message.status}>
              {message.status === 'read' ? (
                <CheckCheck size={14} className="text-cyan-200" />
              ) : message.status === 'delivered' ? (
                <CheckCheck size={14} className="text-emerald-200" />
              ) : (
                <Check size={14} className="text-emerald-200" />
              )}
            </span>
          )}
        </div>
      </div>

      {/* Action buttons for incoming messages (right side of bubble) */}
      {!isOut && (
        <div className="flex md:opacity-0 md:group-hover:opacity-100 focus-within:opacity-100 transition-opacity items-center gap-1 mb-2 shrink-0">
          {onReply && (
            <button
              type="button"
              onClick={() => onReply(message)}
              className="p-1.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-emerald-600 shadow-sm"
              title="Reply"
            >
              <Reply size={13} />
            </button>
          )}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowReactBar((prev) => !prev)}
              className="p-1.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-amber-500 shadow-sm"
              title="React"
            >
              <SmilePlus size={13} />
            </button>
            {showReactBar && (
              <div className="absolute bottom-full left-0 mb-1.5 flex items-center gap-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full px-2 py-1 shadow-xl z-30">
                {REACTION_CHOICES.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      onReact?.(message.id, emoji);
                      setShowReactBar(false);
                    }}
                    className="hover:scale-125 transition-transform text-sm px-0.5"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
