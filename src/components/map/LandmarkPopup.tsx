import React from 'react';
import {
  Navigation,
  Compass,
  Clock,
  Building,
  Share2,
  Check,
  ChevronRight,
  MapPin,
  Layers
} from 'lucide-react';
import type { CampusLandmark } from '../../services/routing';
import {
  DEFAULT_LANDMARK_PHOTO_SVG,
  formatDistance,
  formatWalkTime,
  calculateHaversineDistance
} from '../../services/routing';
import { LANDMARK_COLORS } from './mapIcons';

interface LandmarkPopupProps {
  landmark: CampusLandmark;
  userCoords?: [number, number] | null;
  onWalkHere: (landmark: CampusLandmark) => void;
  onEnterIndoor?: (buildingId: string, roomId?: string) => void;
  onShareLocation?: (landmark: CampusLandmark) => void;
}

export const LandmarkPopup: React.FC<LandmarkPopupProps> = ({
  landmark,
  userCoords,
  onWalkHere,
  onEnterIndoor,
  onShareLocation
}) => {
  const [copied, setCopied] = React.useState(false);

  // Compute live distance if user location is available
  const liveDistance = userCoords
    ? calculateHaversineDistance(userCoords[0], userCoords[1], landmark.lat, landmark.lng)
    : null;

  const color = LANDMARK_COLORS[landmark.category] || { bg: '#EA580C', border: '#C2410C', text: '#FFFFFF' };

  const handleShare = () => {
    if (onShareLocation) {
      onShareLocation(landmark);
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(`${landmark.fullName} - LPU Campus Pin [${landmark.lat}, ${landmark.lng}]`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="lpu-popup-card font-sans text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900" style={{ width: '280px', maxWidth: '85vw' }}>
      {/* Photo Header with Badge Overlay */}
      <div className="relative h-28 w-full overflow-hidden rounded-t-lg bg-slate-900">
        <img
          src={landmark.photos[0] || DEFAULT_LANDMARK_PHOTO_SVG}
          alt={landmark.name}
          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          onError={(e) => {
            // Graceful fallback to colored banner if image fails
            (e.target as HTMLElement).style.display = 'none';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {/* Category Pill */}
        <span
          className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold text-white shadow"
          style={{ backgroundColor: color.bg }}
        >
          {landmark.badge || landmark.category.replace('-', ' ').toUpperCase()}
        </span>

        {/* Indoor Nav Availability Pill */}
        {landmark.hasIndoorMap && (
          <span className="absolute top-2 right-2 bg-emerald-600/90 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow flex items-center gap-1">
            <Layers size={10} /> Indoor Ready
          </span>
        )}

        {/* Title over gradient */}
        <div className="absolute bottom-2 left-2 right-2 text-white">
          <h4 className="font-bold text-sm leading-tight drop-shadow-md">{landmark.name}</h4>
          {landmark.floors && (
            <p className="text-[10px] text-slate-200">{landmark.floors} Floors · Building Entrance Verified</p>
          )}
        </div>
      </div>

      {/* Card Content Body */}
      <div className="p-3 bg-white dark:bg-slate-900 space-y-2.5">
        {/* Distance & Open Hours Pill Row */}
        <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800 pb-2">
          {liveDistance !== null ? (
            <span className="font-semibold text-orange-600 dark:text-orange-400 flex items-center gap-1">
              <MapPin size={12} className="text-orange-500" />
              {formatDistance(liveDistance)} ({formatWalkTime(liveDistance / 1.2)})
            </span>
          ) : (
            <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Compass size={12} /> LPU Campus
            </span>
          )}
          <span className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
            <Clock size={11} /> {landmark.openHours}
          </span>
        </div>

        {/* Description */}
        <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug line-clamp-3">
          {landmark.description}
        </p>

        {/* Departments or Key Rooms Tags */}
        {landmark.departments && landmark.departments.length > 0 && (
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Departments</span>
            <div className="flex flex-wrap gap-1">
              {landmark.departments.slice(0, 3).map((dept, i) => (
                <span
                  key={i}
                  className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] px-1.5 py-0.5 rounded font-medium"
                >
                  {dept}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Key Rooms Preview (e.g. 38-405) */}
        {landmark.keyRooms && landmark.keyRooms.length > 0 && (
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Key Facilities & Rooms</span>
            <div className="grid grid-cols-2 gap-1 text-[10px]">
              {landmark.keyRooms.slice(0, 4).map((r, i) => (
                <div key={i} className="bg-orange-50/70 dark:bg-orange-950/40 border border-orange-100 dark:border-orange-900/50 rounded px-1.5 py-0.5 text-slate-700 dark:text-slate-200 truncate">
                  <span className="font-bold text-orange-600 dark:text-orange-400">{r.code}: </span>
                  {r.name}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons: Walk Here + Enter Indoor Map */}
        <div className="pt-1 space-y-1.5">
          <button
            onClick={() => onWalkHere(landmark)}
            className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold py-2 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all active:scale-[0.98]"
          >
            <Navigation size={14} /> Walk Here
          </button>

          {landmark.hasIndoorMap && (
            <button
              onClick={() => onEnterIndoor?.(landmark.indoorBuildingId || landmark.id)}
              className="w-full bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-semibold py-1.5 px-3 rounded-lg text-xs flex items-center justify-between shadow-sm transition-all active:scale-[0.98]"
            >
              <span className="flex items-center gap-1.5">
                <Layers size={13} className="text-orange-400" /> Enter Indoor Map
              </span>
              <ChevronRight size={13} className="text-slate-400" />
            </button>
          )}

          {/* Quick share button */}
          <button
            onClick={handleShare}
            className="w-full bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-[11px] font-medium py-1 px-2 rounded flex items-center justify-center gap-1 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            {copied ? (
              <>
                <Check size={12} className="text-emerald-600" /> Copied Pin to Clipboard
              </>
            ) : (
              <>
                <Share2 size={12} /> Share Landmark Pin
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
