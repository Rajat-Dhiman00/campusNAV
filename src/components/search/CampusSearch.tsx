import React, { useEffect, useState } from 'react';
import { 
  Search, 
  Navigation, 
  Building2, 
  Users, 
  Compass, 
  ArrowRight
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { campusRooms, facultyDirectory, landmarks } from '../../data/lpuData';
import { findNodeByCode } from '../../services/indoorGraph';

interface CampusSearchProps {
  initialQuery?: string;
  onNavigateIndoor: (buildingId: string, nodeId?: string, roomCode?: string) => void;
  onNavigateOutdoor: (landmarkId: string) => void;
  onNavigateFaculty: (facultyName: string) => void;
}

const INDOOR_ENABLED_BUILDINGS: Record<string, string> = {
  '38': 'block-38',
  '34': 'block-34',
  '32': 'block-32',
  '35': 'block-35',
  'LIB': 'central-library',
  'MALL': 'uni-mall',
};

export const CampusSearch: React.FC<CampusSearchProps> = ({
  initialQuery,
  onNavigateIndoor,
  onNavigateOutdoor,
  onNavigateFaculty
}) => {
  const { t } = useLanguage();
  const [query, setQuery] = useState(initialQuery || '');
  const [category, setCategory] = useState<'all' | 'rooms' | 'faculty' | 'places'>('all');

  useEffect(() => {
    if (initialQuery !== undefined) {
      setQuery(initialQuery);
    }
  }, [initialQuery]);

  const q = query.toLowerCase().trim();

  const matchingRooms = campusRooms.filter(r => 
    !q || r.id.toLowerCase().includes(q) || r.name.toLowerCase().includes(q) || r.buildingName.toLowerCase().includes(q)
  );

  const matchingFaculty = facultyDirectory.filter(f => 
    !q || f.name.toLowerCase().includes(q) || f.cabinCode.toLowerCase().includes(q) || f.department.toLowerCase().includes(q) || f.school.toLowerCase().includes(q)
  );

  const matchingLandmarks = landmarks.filter(l => 
    !q || l.name.toLowerCase().includes(q) || l.block.toLowerCase().includes(q) || l.description.toLowerCase().includes(q) || l.code.toLowerCase().includes(q)
  );

  const handleRoomOrCabinNavigate = (roomCode: string, buildingCode: string, fallbackLandmarkId?: string) => {
    const node = findNodeByCode(roomCode);
    const mappedIndoorId = INDOOR_ENABLED_BUILDINGS[buildingCode.toUpperCase()];

    if (node) {
      onNavigateIndoor(node.buildingId, node.id, roomCode);
      return;
    }

    if (mappedIndoorId) {
      onNavigateIndoor(mappedIndoorId, undefined, roomCode);
      return;
    }

    // Non-indoor blocks (e.g. Block 55 Law, Block 28 EEE, Block 14 Pharmacy/Biotech) route cleanly to Outdoor Map
    const targetLandmarkId = fallbackLandmarkId || `block-${buildingCode.toLowerCase()}`;
    onNavigateOutdoor(targetLandmarkId);
  };

  const hasAnyResults = matchingRooms.length > 0 || matchingFaculty.length > 0 || matchingLandmarks.length > 0;

  return (
    <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto">
      {/* Search Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 p-6 md:p-8 text-white shadow-xl">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/20 backdrop-blur-sm border border-white/20 mb-3">
            <Search size={14} />
            <span>{t.searchBadge}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {t.searchHeroTitle}
          </h1>
          <p className="text-sm text-orange-100 mt-2">
            {t.searchHeroSub}
          </p>

          <div className="mt-5 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchInputPlaceholder}
              className="w-full pl-12 pr-16 py-3.5 rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm placeholder-slate-400 font-medium focus:outline-none focus:ring-4 focus:ring-orange-300 shadow-xl"
              autoFocus
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                {t.clear}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: 'all', label: t.allResults },
          { id: 'rooms', label: `${t.roomsAndLabs} (${matchingRooms.length})` },
          { id: 'faculty', label: `${t.facultyCabins} (${matchingFaculty.length})` },
          { id: 'places', label: `${t.landmarks} (${matchingLandmarks.length})` }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setCategory(tab.id as 'all' | 'rooms' | 'faculty' | 'places')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              category === tab.id
                ? 'bg-orange-600 text-white shadow-md'
                : 'bg-white dark:bg-slate-850 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-orange-500/40'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Results */}
      <div className="space-y-6">
        {!hasAnyResults && (
          <div className="p-10 text-center rounded-3xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-400">
            <Search size={36} className="mx-auto mb-2 opacity-40" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t.noSearchResults}</p>
          </div>
        )}

        {/* Rooms Section */}
        {(category === 'all' || category === 'rooms') && matchingRooms.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Building2 size={16} className="text-orange-500" />
              <span>{t.roomsAndLabs}</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {matchingRooms.slice(0, 8).map(room => (
                <div 
                  key={room.id}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between hover:border-orange-500/50 shadow-sm transition-all"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-orange-600 dark:text-orange-400">
                        {room.id}
                      </span>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                        {room.type}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">
                      {room.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {room.buildingName} · {t.floorLabel} {room.floor}
                    </p>
                  </div>
                  <button
                    onClick={() => handleRoomOrCabinNavigate(room.id, room.buildingCode, room.landmarkId)}
                    className="p-2.5 rounded-xl bg-orange-50 dark:bg-orange-950/40 hover:bg-orange-600 hover:text-white text-orange-600 dark:text-orange-400 transition-colors"
                    title={t.navigateIndoorsTooltip}
                  >
                    <Navigation size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Faculty Section */}
        {(category === 'all' || category === 'faculty') && matchingFaculty.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Users size={16} className="text-orange-500" />
              <span>{t.facultyCabins}</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {matchingFaculty.slice(0, 8).map(faculty => (
                <div 
                  key={faculty.id}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between hover:border-orange-500/50 shadow-sm transition-all"
                >
                  <button
                    type="button"
                    onClick={() => onNavigateFaculty(faculty.name)}
                    className="flex items-center gap-3 text-left flex-1 min-w-0"
                  >
                    <img 
                      src={faculty.avatar} 
                      alt={faculty.name} 
                      className="w-10 h-10 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate hover:text-orange-500">
                        {faculty.name}
                      </h4>
                      <p className="text-[11px] text-orange-600 dark:text-orange-400 font-semibold truncate">
                        {t.cabin} {faculty.cabinCode} ({faculty.office})
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                        {faculty.department}
                      </p>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      const block = faculty.cabinCode.split('-')[0] || '38';
                      handleRoomOrCabinNavigate(faculty.cabinCode, block, faculty.landmarkId);
                    }}
                    className="p-2.5 rounded-xl bg-orange-50 dark:bg-orange-950/40 hover:bg-orange-600 hover:text-white text-orange-600 dark:text-orange-400 transition-colors shrink-0 ml-2"
                    title={t.navigateToCabin}
                  >
                    <Navigation size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Landmarks Section */}
        {(category === 'all' || category === 'places') && matchingLandmarks.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Compass size={16} className="text-orange-500" />
              <span>{t.landmarks}</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {matchingLandmarks.slice(0, 8).map(landmark => (
                <div 
                  key={landmark.id}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between hover:border-orange-500/50 shadow-sm transition-all"
                >
                  <div className="min-w-0 pr-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                      {landmark.category}
                    </span>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                      {landmark.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                      {landmark.description}
                    </p>
                  </div>
                  <button
                    onClick={() => onNavigateOutdoor(landmark.id)}
                    className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-orange-600 hover:text-white text-slate-700 dark:text-slate-300 transition-colors shrink-0"
                    title={t.viewOutdoorMapTooltip}
                  >
                    <ArrowRight size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
