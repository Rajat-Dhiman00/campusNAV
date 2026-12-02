import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, MapPin, Layers, Navigation, X, ArrowRight, CornerDownRight } from 'lucide-react';
import {
  CAMPUS_LANDMARKS,
  parseRoomQuery,
  type CampusLandmark,
  type RoomSearchResult
} from '../../services/routing';

interface RoomSearchFinderProps {
  onSelectLandmark: (landmark: CampusLandmark) => void;
  onWalkToBuilding: (landmark: CampusLandmark, roomQuery?: string) => void;
  onEnterIndoor?: (buildingId: string, roomId?: string) => void;
  selectedLandmark?: CampusLandmark | null;
}

export const RoomSearchFinder: React.FC<RoomSearchFinderProps> = ({
  onSelectLandmark,
  onWalkToBuilding,
  onEnterIndoor,
  selectedLandmark
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeResult, setActiveResult] = useState<RoomSearchResult | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Quick suggestion chips
  const popularSearches = [
    { label: '38-405 (CSE Lab 4)', query: '38-405' },
    { label: '38-402 (Dr. Sharma Cabin)', query: '38-402' },
    { label: '34-118 (Bloomberg Lab)', query: '34-118' },
    { label: 'Central Library', query: 'Central Library' },
    { label: 'Uni-Mall', query: 'Uni-Mall' },
    { label: 'Unipolis', query: 'Unipolis' },
    { label: 'BH-4 Boys Hostel', query: 'BH-4' }
  ];

  // Dynamic search suggestions
  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const parsed = parseRoomQuery(query);

    const landmarkMatches = CAMPUS_LANDMARKS.filter(l =>
      l.name.toLowerCase().includes(q) ||
      l.fullName.toLowerCase().includes(q) ||
      l.code.toLowerCase().includes(q) ||
      l.departments?.some(d => d.toLowerCase().includes(q)) ||
      l.keyRooms?.some(r => r.name.toLowerCase().includes(q) || r.code.toLowerCase().includes(q))
    );

    return { parsed, landmarkMatches };
  }, [query]);

  const handleSelectQuery = (text: string) => {
    setQuery(text);
    const parsed = parseRoomQuery(text);
    if (parsed) {
      setActiveResult(parsed);
      if (parsed.landmark) {
        onSelectLandmark(parsed.landmark);
      }
    }
    setIsOpen(false);
  };

  const handleClear = () => {
    setQuery('');
    setActiveResult(null);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative flex-1 min-w-[200px] w-full max-w-lg z-30 font-sans">
      {/* Search Input Box */}
      <div className="flex items-center bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl shadow-lg border border-slate-200/80 dark:border-slate-700 p-1.5 transition-all focus-within:ring-2 focus-within:ring-orange-500/50 focus-within:border-orange-500">
        <div className="pl-3 pr-2 text-orange-500">
          <Search size={18} />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            const parsed = parseRoomQuery(e.target.value);
            if (parsed) setActiveResult(parsed);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search room (e.g. 38-405, 34-118) or building..."
          className="w-full bg-transparent py-2 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none"
        />
        {query && (
          <button
            onClick={handleClear}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors mr-1"
            title="Clear search"
          >
            <X size={15} />
          </button>
        )}
      </div>

      {/* Dropdown Suggestions */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-2 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg rounded-2xl shadow-xl border border-slate-200/90 dark:border-slate-700 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
          {/* Direct parsed room badge if query matches room code */}
          {suggestions.parsed && suggestions.parsed.landmark && (
            <div
              onClick={() => handleSelectQuery(query)}
              className="p-3 bg-gradient-to-r from-orange-50/90 to-amber-50/90 dark:from-orange-950/60 dark:to-amber-950/40 hover:from-orange-100 hover:to-amber-100 dark:hover:from-orange-900/60 dark:hover:to-amber-900/40 cursor-pointer transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="p-1.5 bg-orange-500 text-white rounded-lg shadow-sm shrink-0">
                    <Layers size={14} />
                  </span>
                  <div className="min-w-0">
                    <h5 className="font-bold text-xs text-orange-900 dark:text-orange-200 leading-tight truncate">
                      {suggestions.parsed.displayLabel}
                    </h5>
                    <p className="text-[11px] text-orange-700 dark:text-orange-300 truncate">
                      Located in {suggestions.parsed.landmark.name} · Floor {suggestions.parsed.floorNumber}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-orange-600 dark:text-orange-300 flex items-center gap-1 bg-white dark:bg-slate-800 px-2 py-1 rounded-full shadow-sm border border-orange-200 dark:border-orange-700 shrink-0">
                  Select <ArrowRight size={11} />
                </span>
              </div>
            </div>
          )}

          {/* Landmark matches */}
          {suggestions.landmarkMatches && suggestions.landmarkMatches.length > 0 && (
            <div className="max-h-56 overflow-y-auto p-1.5 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1 block">
                Campus Buildings & Landmarks
              </span>
              {suggestions.landmarkMatches.map((landmark) => (
                <button
                  key={landmark.id}
                  onClick={() => handleSelectQuery(landmark.name)}
                  className="w-full flex items-center justify-between p-2 rounded-xl text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 group-hover:bg-orange-100 dark:group-hover:bg-orange-900/40 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors shrink-0">
                      <MapPin size={14} />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 group-hover:text-orange-600 dark:group-hover:text-orange-400 truncate">
                        {landmark.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {landmark.badge || landmark.fullName}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium shrink-0 ml-2">
                    {landmark.code}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Quick Shortcuts */}
          <div className="p-2.5 bg-slate-50/70 dark:bg-slate-800/60">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
              Popular Destinations & Classrooms
            </span>
            <div className="flex flex-wrap gap-1.5">
              {popularSearches.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectQuery(item.query)}
                  className="text-[11px] bg-white dark:bg-slate-800 hover:bg-orange-50 dark:hover:bg-orange-900/30 hover:text-orange-600 dark:hover:text-orange-400 text-slate-600 dark:text-slate-300 font-medium px-2.5 py-1 rounded-lg border border-slate-200/80 dark:border-slate-700 shadow-sm transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Active Room Finder Handoff Banner (When a room or building is selected) */}
      {activeResult && activeResult.landmark && (
        <div className="mt-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl p-3 shadow-md border border-orange-200/80 dark:border-orange-500/40">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="p-2 bg-orange-500 text-white rounded-xl shadow-sm mt-0.5 shrink-0">
                <Layers size={16} />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="bg-orange-100 dark:bg-orange-900/50 text-orange-800 dark:text-orange-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {activeResult.landmark.code} · Floor {activeResult.floorNumber}
                  </span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                    {activeResult.roomName}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                  Located inside <strong>{activeResult.landmark.name}</strong>. Entrance coordinates verified for outdoor navigation.
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveResult(null)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 shrink-0"
            >
              <X size={14} />
            </button>
          </div>

          {/* Handoff CTA Buttons */}
          <div className="mt-2.5 grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => onWalkToBuilding(activeResult.landmark!, activeResult.rawQuery)}
              className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-all active:scale-[0.98]"
            >
              <Navigation size={13} /> Walk to Building
            </button>

            {activeResult.landmark.hasIndoorMap ? (
              <button
                onClick={() => onEnterIndoor?.(
                  activeResult.indoorBuildingId || activeResult.landmark!.indoorBuildingId || activeResult.landmark!.id,
                  activeResult.indoorNodeId || activeResult.roomNumber
                )}
                className="bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-all active:scale-[0.98]"
              >
                <Layers size={13} className="text-orange-400" /> Enter Indoor Map
              </button>
            ) : (
              <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center justify-center bg-slate-100 dark:bg-slate-800 rounded-xl px-2">
                Ground Floor Only
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
