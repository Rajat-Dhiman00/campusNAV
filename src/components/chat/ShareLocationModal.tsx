import React, { useState } from 'react';
import { X, MapPin, Compass, Search, Send } from 'lucide-react';
import { LocationCardPayload } from './types';
import { CAMPUS_LOCATIONS_LIST } from './chatData';

interface ShareLocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectLocation: (location: LocationCardPayload) => void;
}

export const ShareLocationModal: React.FC<ShareLocationModalProps> = ({
  isOpen,
  onClose,
  onSelectLocation
}) => {
  const [search, setSearch] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<LocationCardPayload | null>(
    CAMPUS_LOCATIONS_LIST[0]
  );

  if (!isOpen) return null;

  const filteredLocations = CAMPUS_LOCATIONS_LIST.filter(
    (loc) =>
      loc.title.toLowerCase().includes(search.toLowerCase()) ||
      loc.subtitle.toLowerCase().includes(search.toLowerCase()) ||
      loc.category?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSend = () => {
    if (selectedLocation) {
      onSelectLocation(selectedLocation);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start sm:items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-4 sm:my-0 max-h-[90dvh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-orange-100 dark:bg-orange-950/60 text-orange-600 flex items-center justify-center">
              <MapPin size={17} />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                Share Campus Location Pin
              </h3>
              <p className="text-[10px] text-slate-400">
                Send an authentic LPU landmark with one-click navigation
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search */}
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
              placeholder="Search LPU blocks, library, food courts..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/30"
            />
          </div>
        </div>

        {/* Location List */}
        <div className="max-h-72 overflow-y-auto p-3 space-y-2 divide-y divide-slate-100 dark:divide-slate-800">
          {filteredLocations.map((loc) => {
            const isSelected = selectedLocation?.title === loc.title;
            return (
              <button
                key={loc.title}
                onClick={() => setSelectedLocation(loc)}
                className={`w-full flex items-start gap-3 p-3 rounded-xl text-left transition-all pt-2.5 ${
                  isSelected
                    ? 'bg-orange-50 dark:bg-orange-950/30 border-2 border-orange-500'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <div
                  className={`p-2 rounded-xl flex-shrink-0 ${
                    isSelected
                      ? 'bg-orange-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <MapPin size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-900 dark:text-slate-100">
                      {loc.title}
                    </span>
                    {loc.category && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded font-semibold bg-slate-200/60 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                        {loc.category}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {loc.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
          <span className="text-xs text-slate-500 truncate max-w-[200px]">
            Selected: <strong className="text-slate-800 dark:text-slate-200">{selectedLocation?.title}</strong>
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              onClick={handleSend}
              disabled={!selectedLocation}
              className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-40 text-white text-xs font-bold shadow-md shadow-orange-600/20 flex items-center gap-1.5"
            >
              <Send size={13} />
              <span>Share in Chat</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
