import React, { useState, useEffect, useRef } from 'react';
import { Story } from './types';
import { X, ChevronLeft, ChevronRight, Heart, Send, Pause, Play, Sparkles } from 'lucide-react';

interface StoryViewerModalProps {
  stories: Story[];
  initialIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onStoryViewed?: (storyId: string) => void;
  onSendReply?: (story: Story, text: string) => void;
}

export const StoryViewerModal: React.FC<StoryViewerModalProps> = ({
  stories,
  initialIndex,
  isOpen,
  onClose,
  onStoryViewed,
  onSendReply
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [liked, setLiked] = useState(false);
  const [replySentToast, setReplySentToast] = useState(false);

  const durationMs = 6000;
  const intervalStepMs = 50;

  useEffect(() => {
    setCurrentIndex(initialIndex);
    setProgress(0);
    setLiked(false);
  }, [initialIndex, isOpen]);

  const currentStory = stories[currentIndex];

  useEffect(() => {
    if (!isOpen || !currentStory || isPaused) return;

    if (onStoryViewed) {
      onStoryViewed(currentStory.id);
    }

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + (intervalStepMs / durationMs) * 100;
        if (next >= 100) {
          handleNext();
          return 0;
        }
        return next;
      });
    }, intervalStepMs);

    return () => clearInterval(timer);
  }, [isOpen, currentIndex, isPaused, currentStory]);

  // Handle keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === ' ') setIsPaused((p) => !p);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex]);

  const handleNext = () => {
    if (currentIndex < stories.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setProgress(0);
      setLiked(false);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setProgress(0);
      setLiked(false);
    } else {
      setProgress(0);
    }
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    if (onSendReply && currentStory) {
      onSendReply(currentStory, replyText.trim());
    }

    setReplyText('');
    setReplySentToast(true);
    setTimeout(() => setReplySentToast(false), 2500);
  };

  if (!isOpen || !currentStory) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-md p-2 sm:p-4 transition-opacity">
      {/* Background click to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Modal Container */}
      <div
        className="relative z-10 w-full max-w-md h-[88dvh] max-h-[800px] flex flex-col bg-slate-950 rounded-2xl overflow-hidden shadow-2xl border border-slate-800"
        onMouseDown={() => setIsPaused(true)}
        onMouseUp={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
      >
        {/* Progress Bars */}
        <div className="absolute top-3 inset-x-3 z-30 flex items-center gap-1.5">
          {stories.map((story, idx) => {
            let width = '0%';
            if (idx < currentIndex) width = '100%';
            else if (idx === currentIndex) width = `${progress}%`;

            return (
              <div
                key={story.id}
                className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden"
              >
                <div
                  className="h-full bg-white transition-all duration-75 ease-linear rounded-full"
                  style={{ width }}
                />
              </div>
            );
          })}
        </div>

        {/* Top Story Header */}
        <div className="absolute top-6 inset-x-3 z-30 flex items-center justify-between text-white drop-shadow-md">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-orange-500 shadow-sm">
              <img
                src={currentStory.avatar}
                alt={currentStory.clubName}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm text-white leading-tight">
                  {currentStory.clubName}
                </span>
                {currentStory.verified && (
                  <span className="bg-orange-500 text-white text-[9px] w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold">
                    ✓
                  </span>
                )}
                {currentStory.badge && (
                  <span className="bg-white/20 backdrop-blur-sm text-[10px] px-2 py-0.5 rounded-full font-medium">
                    {currentStory.badge}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-white/70">
                <span>@{currentStory.clubHandle}</span>
                <span>•</span>
                <span>{currentStory.timestamp}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsPaused((p) => !p);
              }}
              className="p-1.5 rounded-full bg-black/40 text-white/80 hover:text-white hover:bg-black/60 transition-colors"
            >
              {isPaused ? <Play size={16} /> : <Pause size={16} />}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="p-1.5 rounded-full bg-black/40 text-white/80 hover:text-white hover:bg-black/60 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Story Media (Image) */}
        <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden">
          <img
            src={currentStory.mediaUrl}
            alt={currentStory.clubName}
            className="w-full h-full object-cover select-none"
          />

          {/* Left / Right touch zones for quick tapping */}
          <div
            className="absolute inset-y-0 left-0 w-1/3 cursor-pointer z-20"
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
          />
          <div
            className="absolute inset-y-0 right-0 w-1/3 cursor-pointer z-20"
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
          />

          {/* Dark gradient overlay at bottom for caption readability */}
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/90 via-black/50 to-transparent pointer-events-none" />

          {/* Caption text */}
          {currentStory.caption && (
            <div className="absolute bottom-20 inset-x-4 z-20 text-white drop-shadow pointer-events-auto">
              <p className="text-sm font-medium leading-relaxed bg-black/40 backdrop-blur-md p-3 rounded-xl border border-white/10">
                {currentStory.caption}
              </p>
            </div>
          )}

          {/* Toast feedback */}
          {replySentToast && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 bg-orange-600/90 backdrop-blur-md text-white px-4 py-2 rounded-full text-xs font-semibold shadow-lg animate-bounce flex items-center gap-1.5">
              <Sparkles size={14} /> Reply sent to {currentStory.clubName}!
            </div>
          )}
        </div>

        {/* Story Bottom Reply & Reactions */}
        <div className="p-3 bg-slate-950/90 border-t border-slate-800 z-30">
          <form onSubmit={handleSendReply} className="flex items-center gap-2">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              onFocus={() => setIsPaused(true)}
              onBlur={() => setIsPaused(false)}
              placeholder={`Reply to ${currentStory.clubName}...`}
              className="flex-1 bg-slate-800/80 border border-slate-700 rounded-full px-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-orange-500"
            />
            <button
              type="submit"
              disabled={!replyText.trim()}
              className="p-2 rounded-full bg-orange-600 hover:bg-orange-700 disabled:opacity-40 text-white transition-opacity"
            >
              <Send size={15} />
            </button>
            <button
              type="button"
              onClick={() => setLiked((l) => !l)}
              className={`p-2 rounded-full border transition-transform active:scale-125 ${
                liked
                  ? 'bg-rose-500/20 border-rose-500 text-rose-500'
                  : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
            </button>
          </form>
        </div>
      </div>

      {/* External Next/Prev Desktop Arrows */}
      {currentIndex > 0 && (
        <button
          onClick={handlePrev}
          className="hidden md:flex absolute left-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 hover:bg-white/40 text-white backdrop-blur-md items-center justify-center transition-all z-20"
        >
          <ChevronLeft size={28} />
        </button>
      )}
      {currentIndex < stories.length - 1 && (
        <button
          onClick={handleNext}
          className="hidden md:flex absolute right-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 hover:bg-white/40 text-white backdrop-blur-md items-center justify-center transition-all z-20"
        >
          <ChevronRight size={28} />
        </button>
      )}
    </div>
  );
};
