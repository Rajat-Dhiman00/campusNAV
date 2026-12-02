import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Smile,
  Paperclip,
  MapPin,
  Image as ImageIcon,
  X,
  Mic,
  Square,
  FileText,
  Reply
} from 'lucide-react';
import { DocumentAttachmentPayload, ReplyQuote, VoiceNotePayload } from './types';
import { useLanguage } from '../../context/LanguageContext';

interface MessageComposerProps {
  replyTo?: ReplyQuote | null;
  onCancelReply?: () => void;
  onSendMessage: (
    text: string,
    mediaUrl?: string,
    attachment?: DocumentAttachmentPayload,
    voiceNote?: VoiceNotePayload
  ) => void;
  onOpenLocationModal: () => void;
  disabled?: boolean;
}

const QUICK_EMOJIS = ['😀', '👍', '🔥', '📍', '🎓', '❤️', '🚀', '💻', '🍕', '📚', '⚡', '🙌'];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function buildWaveform(bars = 20): number[] {
  return Array.from({ length: bars }, (_, idx) =>
    Math.round(28 + ((idx * 37 + 19) % 68))
  );
}

export const MessageComposer: React.FC<MessageComposerProps> = ({
  replyTo,
  onCancelReply,
  onSendMessage,
  onOpenLocationModal,
  disabled = false
}) => {
  const { language } = useLanguage();
  const [text, setText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [attachedDoc, setAttachedDoc] = useState<DocumentAttachmentPayload | null>(null);

  // Voice Note Recorder state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [isSimulatedMic, setIsSimulatedMic] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const recordSecRef = useRef<number>(0);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);

  const labels = {
    en: {
      placeholder: 'Type a message... (Enter to send, Shift+Enter for newline)',
      pinLocation: 'Pin Location',
      replyingTo: 'Replying to',
      recording: 'Recording voice note',
      simulated: '(Simulated mic)',
      stopSend: 'Stop & Send',
      cancel: 'Cancel',
      attachDoc: 'Attach Document / PDF',
      attachPhoto: 'Attach Photo',
      recordVoice: 'Record Voice Note'
    },
    hi: {
      placeholder: 'संदेश लिखें... (भेजने के लिए Enter दबाएँ)',
      pinLocation: 'लोकेशन पिन',
      replyingTo: 'जवाब दे रहे हैं:',
      recording: 'वॉइस नोट रिकॉर्ड हो रहा है',
      simulated: '(सिम्युलेटेड माइक)',
      stopSend: 'रोकें व भेजें',
      cancel: 'रद्द करें',
      attachDoc: 'दस्तावेज़ / PDF संलग्न करें',
      attachPhoto: 'फोटो संलग्न करें',
      recordVoice: 'वॉइस नोट रिकॉर्ड करें'
    },
    pa: {
      placeholder: 'ਸੁਨੇਹਾ ਲਿਖੋ... (ਭੇਜਣ ਲਈ Enter ਦਬਾਓ)',
      pinLocation: 'ਟਿਕਾਣਾ ਪਿੰਨ',
      replyingTo: 'ਜਵਾਬ ਦਿੱਤਾ ਜਾ ਰਿਹਾ ਹੈ:',
      recording: 'ਵੌਇਸ ਨੋਟ ਰਿਕਾਰਡ ਹੋ ਰਿਹਾ ਹੈ',
      simulated: '(ਸਿਮੂਲੇਟਡ ਮਾਈਕ)',
      stopSend: 'ਰੋਕੋ ਅਤੇ ਭੇਜੋ',
      cancel: 'ਰੱਦ ਕਰੋ',
      attachDoc: 'ਦਸਤਾਵੇਜ਼ / PDF ਨੱਥੀ ਕਰੋ',
      attachPhoto: 'ਫੋਟੋ ਨੱਥੀ ਕਰੋ',
      recordVoice: 'ਵੌਇਸ ਨੋਟ ਰਿਕਾਰਡ ਕਰੋ'
    }
  }[language];

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const handleSend = () => {
    if ((!text.trim() && !attachedImage && !attachedDoc) || disabled) return;
    onSendMessage(
      text.trim(),
      attachedImage || undefined,
      attachedDoc || undefined
    );
    setText('');
    setAttachedImage(null);
    setAttachedDoc(null);
    setShowEmojiPicker(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleEmojiClick = (emoji: string) => {
    setText((prev) => prev + emoji);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setAttachedImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const handleDocChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setAttachedDoc({
          name: file.name,
          size: formatFileSize(file.size),
          mimeType: file.type || 'application/octet-stream',
          url: event.target?.result as string
        });
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const startRecording = async () => {
    if (isRecording) return;
    setRecordSeconds(0);
    recordSecRef.current = 0;
    setIsRecording(true);

    timerRef.current = window.setInterval(() => {
      recordSecRef.current += 1;
      setRecordSeconds(recordSecRef.current);
    }, 1000);

    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
        throw new Error('MediaRecorder unavailable');
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setIsSimulatedMic(false);
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
    } catch {
      // Fallback to simulated mic recording cleanly
      setIsSimulatedMic(true);
    }
  };

  const stopAndSendRecording = () => {
    if (!isRecording) return;
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    const durationSec = Math.max(1, recordSecRef.current);

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      const recorder = mediaRecorderRef.current;
      recorder.onstop = () => {
        recorder.stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          onSendMessage('', undefined, undefined, {
            durationSec,
            audioUrl: reader.result as string,
            waveform: buildWaveform(20)
          });
        };
        reader.readAsDataURL(blob);
      };
      recorder.stop();
    } else {
      // Simulated fallback waveform voice note
      onSendMessage('', undefined, undefined, {
        durationSec,
        waveform: buildWaveform(20)
      });
    }

    setIsRecording(false);
    setRecordSeconds(0);
    setIsSimulatedMic(false);
  };

  const cancelRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.onstop = () => {
        mediaRecorderRef.current?.stream.getTracks().forEach((tr) => tr.stop());
      };
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    setRecordSeconds(0);
    setIsSimulatedMic(false);
  };

  return (
    <div className="p-2.5 sm:p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 relative shrink-0">
      {/* Quick Emoji Bar */}
      {showEmojiPicker && (
        <div className="absolute bottom-full left-3 mb-2 p-2 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 z-30 animate-fade-in flex-wrap max-w-sm">
          {QUICK_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => handleEmojiClick(emoji)}
              className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-base transition-transform active:scale-125"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      {/* Active Reply Quote Bar */}
      {replyTo && (
        <div className="mb-2 flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border-l-4 border-emerald-600 text-xs">
          <div className="min-w-0">
            <span className="flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400 text-[11px]">
              <Reply size={12} /> {labels.replyingTo} {replyTo.senderName}
            </span>
            <p className="text-slate-600 dark:text-slate-300 truncate">{replyTo.text}</p>
          </div>
          <button
            type="button"
            onClick={onCancelReply}
            className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Image / Document Attachment Preview */}
      {(attachedImage || attachedDoc) && (
        <div className="flex flex-wrap items-center gap-2 mb-2">
          {attachedImage && (
            <div className="relative inline-block rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 max-h-24">
              <img
                src={attachedImage}
                alt="Attachment"
                className="h-20 w-auto object-cover"
              />
              <button
                type="button"
                onClick={() => setAttachedImage(null)}
                className="absolute top-1 right-1 p-1 rounded-full bg-black/70 text-white hover:bg-black"
              >
                <X size={12} />
              </button>
            </div>
          )}

          {attachedDoc && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800/60 text-xs">
              <FileText size={16} className="text-orange-600" />
              <div className="max-w-[180px] truncate">
                <span className="font-semibold text-slate-800 dark:text-slate-200 block truncate">
                  {attachedDoc.name}
                </span>
                <span className="text-[10px] text-slate-500">{attachedDoc.size}</span>
              </div>
              <button
                type="button"
                onClick={() => setAttachedDoc(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700"
              >
                <X size={13} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Recording Bar vs Normal Composer Bar */}
      {isRecording ? (
        <div className="flex items-center justify-between gap-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/50 rounded-xl px-4 py-2.5">
          <div className="flex items-center gap-2.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping" />
            <span>
              {labels.recording} — 0:{String(recordSeconds).padStart(2, '0')}
            </span>
            {isSimulatedMic && (
              <span className="text-[10px] opacity-75">{labels.simulated}</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={cancelRecording}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800"
            >
              {labels.cancel}
            </button>
            <button
              type="button"
              onClick={stopAndSendRecording}
              className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
            >
              <Square size={12} className="fill-current" />
              <span>{labels.stopSend}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-end gap-1 sm:gap-2 min-w-0">
          {/* Emoji Button */}
          <button
            type="button"
            onClick={() => setShowEmojiPicker((prev) => !prev)}
            className={`p-1.5 sm:p-2 rounded-xl transition-colors shrink-0 ${
              showEmojiPicker
                ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/40'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title="Emoji"
          >
            <Smile size={18} />
          </button>

          {/* Share Campus Location Pin Button */}
          <button
            type="button"
            onClick={onOpenLocationModal}
            className="p-1.5 sm:p-2 rounded-xl text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-950/40 transition-colors flex items-center gap-1 shrink-0"
            title={labels.pinLocation}
          >
            <MapPin size={18} />
            <span className="hidden xl:inline text-[11px] font-bold">
              {labels.pinLocation}
            </span>
          </button>

          {/* Document / PDF Attachment Button */}
          <button
            type="button"
            onClick={() => docInputRef.current?.click()}
            className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            title={labels.attachDoc}
          >
            <Paperclip size={18} />
          </button>

          {/* Image Attachment Button */}
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            title={labels.attachPhoto}
          >
            <ImageIcon size={18} />
          </button>

          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageChange}
          />
          <input
            ref={docInputRef}
            type="file"
            accept=".pdf,.doc,.docx,.txt,.ppt,.pptx,.zip,.csv"
            className="hidden"
            onChange={handleDocChange}
          />

          {/* Text Area */}
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={labels.placeholder}
            rows={1}
            className="flex-1 min-w-0 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs md:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 resize-none max-h-28 overflow-y-auto"
          />

          {/* Voice Note or Send Button */}
          {!text.trim() && !attachedImage && !attachedDoc ? (
            <button
              type="button"
              onClick={startRecording}
              disabled={disabled}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-orange-50 dark:hover:bg-orange-950/40 text-slate-600 dark:text-slate-300 hover:text-orange-600 transition-all flex-shrink-0 active:scale-95"
              title={labels.recordVoice}
            >
              <Mic size={17} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSend}
              disabled={(!text.trim() && !attachedImage && !attachedDoc) || disabled}
              className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white shadow-md shadow-emerald-600/20 transition-all flex-shrink-0 active:scale-95"
              title="Send Message"
            >
              <Send size={16} />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
