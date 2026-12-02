import React, { useRef } from 'react';
import { Story } from './types';
import { Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface StoriesStripProps {
  stories: Story[];
  onSelectStory: (index: number) => void;
  currentUserAvatar: string;
  onAddStoryClick: () => void;
}

export const StoriesStrip: React.FC<StoriesStripProps> = ({
  stories,
  onSelectStory,
  currentUserAvatar,
  onAddStoryClick
}) => {
  const { language } = useLanguage();
  const scrollRef = useRef<HTMLDivElement>(null);
  const yourStoryLabel = language === 'hi' ? 'आपकी स्टोरी' : language === 'pa' ? 'ਤੁਹਾਡੀ ਸਟੋਰੀ' : 'Your Story';

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -240 : 240;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className="relative group/stories bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm mb-6">
      {/* Scroll controls */}
      <button
        onClick={() => scroll('left')}
        className="hidden md:flex absolute -left-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md items-center justify-center text-slate-700 dark:text-slate-200 hover:scale-105 active:scale-95 transition-transform"
        aria-label="Scroll left"
      >
        <ChevronLeft size={16} />
      </button>

      <button
        onClick={() => scroll('right')}
        className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md items-center justify-center text-slate-700 dark:text-slate-200 hover:scale-105 active:scale-95 transition-transform"
        aria-label="Scroll right"
      >
        <ChevronRight size={16} />
      </button>

      <div
        ref={scrollRef}
        className="flex items-center gap-4 overflow-x-auto scrollbar-none scroll-smooth px-1 py-1"
      >
        {/* Your Story item */}
        <button
          onClick={onAddStoryClick}
          className="flex flex-col items-center flex-shrink-0 group focus:outline-none"
        >
          <div className="relative p-0.5">
            <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-dashed border-orange-400 group-hover:border-orange-600 transition-colors bg-slate-100 dark:bg-slate-800 p-0.5">
              <img
                src={currentUserAvatar}
                alt={yourStoryLabel}
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            <div className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-orange-600 text-white flex items-center justify-center shadow-md border-2 border-white dark:border-slate-900">
              <Plus size={12} strokeWidth={3} />
            </div>
          </div>
          <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mt-1.5 max-w-[68px] truncate">
            {yourStoryLabel}
          </span>
        </button>

        {/* Club stories */}
        {stories.map((story, idx) => {
          return (
            <button
              key={story.id}
              onClick={() => onSelectStory(idx)}
              className="flex flex-col items-center flex-shrink-0 group focus:outline-none"
            >
              <div
                className={`w-[68px] h-[68px] rounded-full p-[2px] transition-transform duration-200 group-hover:scale-105 ${
                  story.hasUnseen
                    ? 'bg-gradient-to-tr from-amber-500 via-orange-500 to-rose-500 ring-2 ring-orange-400/30'
                    : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <div className="w-full h-full rounded-full p-[2px] bg-white dark:bg-slate-900">
                  <img
                    src={story.avatar}
                    alt={story.clubName}
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>
              </div>
              <div className="flex items-center gap-1 mt-1.5 max-w-[76px]">
                <span className="text-[11px] font-medium text-slate-800 dark:text-slate-200 truncate">
                  {story.clubName.replace(' Club', '').replace(' LPU', '')}
                </span>
                {story.verified && (
                  <span className="inline-flex w-3 h-3 text-[8px] bg-orange-600 text-white rounded-full items-center justify-center flex-shrink-0 font-bold">
                    ✓
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
