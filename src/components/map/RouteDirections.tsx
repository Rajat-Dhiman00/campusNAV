import React, { useState, useMemo } from 'react';
import {
  ArrowUpDown,
  X,
  Footprints,
  Clock,
  CornerUpRight,
  CornerUpLeft,
  ArrowUp,
  CheckCircle2,
  AlertCircle,
  Wifi,
  WifiOff,
  Layers,
  Search,
  Share2,
  Check,
  ChevronDown
} from 'lucide-react';
import {
  type CampusLandmark,
  type RouteResult,
  type RoomSearchResult,
  formatDistance,
  formatWalkTime,
  parseRoomQuery,
  combineOutdoorIndoorSummary,
  generateMapDeepLink
} from '../../services/routing';

interface RouteDirectionsProps {
  route: RouteResult | null;
  originLandmark: CampusLandmark | 'user-location' | null;
  destinationLandmark: CampusLandmark | null;
  targetRoom?: RoomSearchResult | null;
  landmarks: CampusLandmark[];
  isLoading: boolean;
  userCoords: [number, number] | null;
  locationError?: string | null;
  onSelectOrigin: (origin: CampusLandmark | 'user-location') => void;
  onSelectDestination: (destination: CampusLandmark, room?: RoomSearchResult | null) => void;
  onSwapPoints: () => void;
  onClearRoute: () => void;
  onRequestUserLocation: () => void;
  onEnterIndoor?: (buildingId: string, roomId?: string) => void;
}

export const RouteDirections: React.FC<RouteDirectionsProps> = ({
  route,
  originLandmark,
  destinationLandmark,
  targetRoom,
  landmarks,
  isLoading,
  userCoords,
  locationError,
  onSelectOrigin,
  onSelectDestination,
  onSwapPoints,
  onClearRoute,
  onRequestUserLocation,
  onEnterIndoor
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [originFilter, setOriginFilter] = useState('');
  const [destFilter, setDestFilter] = useState('');
  const [activeDropdown, setActiveDropdown] = useState<'origin' | 'dest' | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const getStepIcon = (modifier?: string, phase?: 'outdoor' | 'transition' | 'indoor') => {
    if (phase === 'transition') {
      return <Layers size={15} className="text-purple-600" />;
    }
    if (phase === 'indoor') {
      return <Layers size={15} className="text-emerald-600" />;
    }
    switch (modifier) {
      case 'right':
      case 'slight right':
      case 'sharp right':
        return <CornerUpRight size={15} className="text-orange-500" />;
      case 'left':
      case 'slight left':
      case 'sharp left':
        return <CornerUpLeft size={15} className="text-orange-500" />;
      case 'arrive':
        return <CheckCircle2 size={15} className="text-emerald-500" />;
      default:
        return <ArrowUp size={15} className="text-blue-500" />;
    }
  };

  // Searchable options for Origin
  const filteredOrigins = useMemo(() => {
    const q = originFilter.trim().toLowerCase();
    if (!q) return landmarks;
    return landmarks.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.fullName.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q) ||
        l.keyRooms?.some((r) => r.code.toLowerCase().includes(q) || r.name.toLowerCase().includes(q))
    );
  }, [originFilter, landmarks]);

  // Searchable options for Destination (supports rooms like "38-405" AND landmarks)
  const destSearchParsed = useMemo(() => {
    const q = destFilter.trim();
    if (!q) return null;
    return parseRoomQuery(q);
  }, [destFilter]);

  const filteredDestinations = useMemo(() => {
    const q = destFilter.trim().toLowerCase();
    if (!q) return landmarks;
    return landmarks.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.fullName.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q) ||
        l.departments?.some((d) => d.toLowerCase().includes(q)) ||
        l.keyRooms?.some((r) => r.code.toLowerCase().includes(q) || r.name.toLowerCase().includes(q))
    );
  }, [destFilter, landmarks]);

  // Unified Outdoor + Indoor summary when a specific room is targeted
  const combinedSummary = useMemo(() => {
    if (!route || !targetRoom || !destinationLandmark) return null;
    return combineOutdoorIndoorSummary(route, {
      buildingId: targetRoom.indoorBuildingId || destinationLandmark.indoorBuildingId || destinationLandmark.id,
      buildingName: destinationLandmark.name,
      floorNumber: targetRoom.floorNumber,
      roomCode: targetRoom.roomNumber,
      roomName: targetRoom.roomName
    });
  }, [route, targetRoom, destinationLandmark]);

  const getStartLatLng = (): [number, number] => {
    if (originLandmark === 'user-location' && userCoords) return userCoords;
    if (originLandmark && typeof originLandmark === 'object') {
      return [originLandmark.lat, originLandmark.lng];
    }
    return [31.2515, 75.7048];
  };

  const getDestLatLng = (): [number, number] | null => {
    if (!destinationLandmark) return null;
    return [destinationLandmark.entranceLat || destinationLandmark.lat, destinationLandmark.entranceLng || destinationLandmark.lng];
  };

  const handleCopyDeepLink = () => {
    const fromId = originLandmark === 'user-location' ? 'gps' : originLandmark?.id;
    const toId = destinationLandmark?.id;
    const room = targetRoom?.rawQuery || (targetRoom?.roomNumber ? `${targetRoom.blockNumber}-${targetRoom.roomNumber}` : undefined);
    const url = generateMapDeepLink({ from: fromId, to: toId, room });
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const originDisplay =
    originLandmark === 'user-location'
      ? userCoords
        ? 'My GPS Location'
        : 'Use My GPS Location'
      : originLandmark?.name || 'Select Starting Point...';

  const destDisplay = targetRoom
    ? `${targetRoom.roomName} (${destinationLandmark?.name || targetRoom.blockNumber})`
    : destinationLandmark?.name || 'Select Destination...';

  return (
    <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200/90 dark:border-slate-700 overflow-visible font-sans text-slate-800 dark:text-slate-100 transition-all duration-200">
      {/* Route Header & Point Selectors */}
      <div className="p-3.5 bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-900 border-b border-slate-100 dark:border-slate-800 rounded-t-2xl">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-orange-500 text-white rounded-lg shadow-sm">
              <Footprints size={16} />
            </span>
            <div>
              <h3 className="font-bold text-xs text-slate-900 dark:text-slate-100 leading-tight">Walking Navigation</h3>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">LPU Phagwara Campus Paths</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {destinationLandmark && (
              <button
                onClick={handleCopyDeepLink}
                className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1"
                title="Copy shareable route URL"
              >
                {copiedLink ? <Check size={12} className="text-emerald-600" /> : <Share2 size={12} />}
                <span>{copiedLink ? 'Copied' : 'Share'}</span>
              </button>
            )}
            {route && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {isExpanded ? 'Hide Steps' : 'Show Steps'}
              </button>
            )}
            <button
              onClick={onClearRoute}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              title="Clear Route"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Searchable Origin & Destination Pickers */}
        <div className="flex items-center gap-2">
          <div className="flex-1 space-y-2 relative min-w-0">
            {/* Searchable Origin Picker */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setActiveDropdown(activeDropdown === 'origin' ? null : 'origin')}
                className="w-full flex items-center justify-between gap-2 bg-slate-100/90 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/80 rounded-xl px-2.5 py-1.5 border border-slate-200/80 dark:border-slate-700 text-left"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0 ring-2 ring-emerald-200 dark:ring-emerald-900" />
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">{originDisplay}</span>
                </div>
                <ChevronDown size={13} className="text-slate-400 shrink-0" />
              </button>

              {activeDropdown === 'origin' && (
                <div className="absolute left-0 right-0 top-full mt-1 z-50 bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                  <div className="p-1.5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800">
                    <Search size={12} className="text-slate-400 ml-1" />
                    <input
                      type="text"
                      value={originFilter}
                      onChange={(e) => setOriginFilter(e.target.value)}
                      placeholder="Filter starting block or gate..."
                      className="w-full bg-transparent text-xs py-1 focus:outline-none text-slate-800 dark:text-slate-100"
                      autoFocus
                    />
                  </div>
                  <div className="max-h-44 overflow-y-auto divide-y divide-slate-50 dark:divide-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectOrigin('user-location');
                        setActiveDropdown(null);
                        setOriginFilter('');
                      }}
                      className="w-full text-left px-2.5 py-2 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 flex items-center justify-between"
                    >
                      <span>📍 {userCoords ? 'My GPS Location' : 'Use My GPS Location'}</span>
                    </button>
                    {filteredOrigins.map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => {
                          onSelectOrigin(l);
                          setActiveDropdown(null);
                          setOriginFilter('');
                        }}
                        className="w-full text-left px-2.5 py-1.5 text-xs hover:bg-orange-50 dark:hover:bg-slate-800 flex items-center justify-between"
                      >
                        <span className="font-medium text-slate-800 dark:text-slate-100 truncate">{l.name}</span>
                        <span className="text-[10px] font-bold text-slate-400 ml-2">{l.code}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Searchable Destination / Room Picker */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setActiveDropdown(activeDropdown === 'dest' ? null : 'dest')}
                className="w-full flex items-center justify-between gap-2 bg-slate-100/90 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/80 rounded-xl px-2.5 py-1.5 border border-slate-200/80 dark:border-slate-700 text-left"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-orange-500 shrink-0 ring-2 ring-orange-200 dark:ring-orange-900" />
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">{destDisplay}</span>
                </div>
                <ChevronDown size={13} className="text-slate-400 shrink-0" />
              </button>

              {activeDropdown === 'dest' && (
                <div className="absolute left-0 right-0 top-full mt-1 z-50 bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                  <div className="p-1.5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800">
                    <Search size={12} className="text-orange-500 ml-1" />
                    <input
                      type="text"
                      value={destFilter}
                      onChange={(e) => setDestFilter(e.target.value)}
                      placeholder="Type room (38-405) or building..."
                      className="w-full bg-transparent text-xs py-1 focus:outline-none text-slate-800 dark:text-slate-100"
                      autoFocus
                    />
                  </div>
                  <div className="max-h-48 overflow-y-auto divide-y divide-slate-50 dark:divide-slate-800">
                    {destSearchParsed && destSearchParsed.landmark && destSearchParsed.isDirectMatch && (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectDestination(destSearchParsed.landmark!, destSearchParsed);
                          setActiveDropdown(null);
                          setDestFilter('');
                        }}
                        className="w-full text-left px-2.5 py-2 text-xs bg-orange-50 dark:bg-orange-950/60 hover:bg-orange-100 dark:hover:bg-orange-900/60 text-orange-900 dark:text-orange-200 font-bold flex items-center justify-between"
                      >
                        <span className="truncate">🎯 {destSearchParsed.displayLabel}</span>
                        <span className="text-[10px] text-orange-600 dark:text-orange-400 ml-1">Room</span>
                      </button>
                    )}
                    {filteredDestinations.map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => {
                          onSelectDestination(l, null);
                          setActiveDropdown(null);
                          setDestFilter('');
                        }}
                        className="w-full text-left px-2.5 py-1.5 text-xs hover:bg-orange-50 dark:hover:bg-slate-800 flex items-center justify-between"
                      >
                        <span className="font-medium text-slate-800 dark:text-slate-100 truncate">{l.name}</span>
                        <span className="text-[10px] font-bold text-slate-400 ml-2">{l.code}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Swap Button */}
          <button
            onClick={onSwapPoints}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-orange-50 dark:hover:bg-slate-700 hover:border-orange-200 dark:hover:border-orange-500/40 hover:text-orange-600 text-slate-500 dark:text-slate-300 transition-colors shadow-sm shrink-0"
            title="Swap Origin and Destination"
          >
            <ArrowUpDown size={16} />
          </button>
        </div>

        {/* Location prompt or error notice */}
        {locationError && originLandmark === 'user-location' && (
          <div className="mt-2 text-[11px] bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 rounded-xl p-2 flex items-start gap-1.5">
            <AlertCircle size={14} className="shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
            <div>
              <span>{locationError}</span>
              <button
                onClick={onRequestUserLocation}
                className="block text-orange-600 dark:text-orange-400 font-bold underline mt-0.5"
              >
                Retry GPS Permission
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="p-6 text-center text-slate-500 dark:text-slate-400 space-y-2">
          <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-semibold">Calculating best walking route...</p>
        </div>
      )}

      {/* Active Route Summary Card */}
      {route && !isLoading && (
        <div className="rounded-b-2xl overflow-hidden">
          <div className="p-3 bg-gradient-to-r from-orange-50/70 via-amber-50/50 to-orange-50/70 dark:from-orange-950/40 dark:via-slate-900 dark:to-orange-950/30 border-b border-orange-100 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                  {combinedSummary ? 'Total Journey' : 'Distance'}
                </span>
                <span className="text-base font-extrabold text-orange-600 dark:text-orange-400">
                  {formatDistance(combinedSummary ? combinedSummary.totalDistanceMeters : route.distance)}
                </span>
              </div>
              <div className="h-6 w-px bg-slate-200 dark:bg-slate-700" />
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Walk Time</span>
                <span className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1">
                  <Clock size={14} className="text-slate-500 dark:text-slate-400" />
                  {formatWalkTime(combinedSummary ? combinedSummary.totalDurationSeconds : route.duration)}
                </span>
              </div>
            </div>

            {/* Routing Engine Indicator */}
            <div className="text-right">
              {route.isFallback ? (
                <span className="inline-flex items-center gap-1 text-[10px] bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-full font-medium" title="Offline Campus Road Network Fallback">
                  <WifiOff size={10} /> Campus Graph
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded-full font-medium" title="Live OSRM Foot Routing Engine">
                  <Wifi size={10} className="text-emerald-600 dark:text-emerald-400" /> Live OSRM
                </span>
              )}
            </div>
          </div>

          {/* Unified Outdoor + Indoor Breakdown Pill */}
          {combinedSummary && (
            <div className="px-3 py-2 bg-purple-50/80 dark:bg-purple-950/40 border-b border-purple-100 dark:border-purple-900/50 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-purple-900 dark:text-purple-200">
                Outdoor: {formatDistance(combinedSummary.outdoorDistanceMeters)} + Indoor (F{combinedSummary.floorNumber}): {formatDistance(combinedSummary.indoorDistanceMeters)}
              </span>
              <span className="text-[10px] font-bold bg-purple-600 text-white px-2 py-0.5 rounded-full">
                End-to-End
              </span>
            </div>
          )}

          {/* Turn-by-Turn Steps List (Unified Outdoor + Indoor when targeting a room) */}
          {isExpanded && (
            <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 p-2 space-y-1">
              <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {combinedSummary
                  ? `Unified Outdoor → Indoor Guidance (${combinedSummary.steps.length} Steps)`
                  : `Turn-by-Turn Guidance (${route.steps.length} Steps)`}
              </div>

              {combinedSummary
                ? combinedSummary.steps.map((step, idx) => (
                    <div
                      key={idx}
                      className={`flex items-start gap-2.5 p-2 rounded-xl transition-colors ${
                        step.phase !== 'outdoor' ? 'bg-purple-50/50 dark:bg-purple-950/30 hover:bg-purple-50 dark:hover:bg-purple-950/50' : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0 mt-0.5">
                        {getStepIcon(undefined, step.phase)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          {step.phase !== 'outdoor' && (
                            <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-200">
                              {step.phase}
                            </span>
                          )}
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 leading-snug">{step.instruction}</p>
                        </div>
                        {step.distance > 0 && (
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {formatDistance(step.distance)} · {formatWalkTime(step.duration)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))
                : route.steps.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors">
                      <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0 mt-0.5">
                        {getStepIcon(step.modifier)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 leading-snug">{step.instruction}</p>
                        {step.distance > 0 && (
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {formatDistance(step.distance)} · {formatWalkTime(step.duration)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
            </div>
          )}

          {/* Indoor Floor Navigation CTA (when building has indoor floor map) */}
          {destinationLandmark?.hasIndoorMap && onEnterIndoor && (
            <div className="px-3 pt-2.5 pb-1 bg-slate-50 dark:bg-slate-800/70 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() =>
                  onEnterIndoor(
                    targetRoom?.indoorBuildingId || destinationLandmark.indoorBuildingId || destinationLandmark.id,
                    targetRoom?.indoorNodeId || targetRoom?.roomNumber
                  )
                }
                className="w-full bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <Layers size={14} className="text-orange-400" />
                <span>
                  {targetRoom?.roomNumber
                    ? `Continue to Indoor Floor Navigation (${targetRoom.blockNumber}-${targetRoom.roomNumber})`
                    : `Indoor Floor Navigation (${destinationLandmark.code})`}
                </span>
              </button>
            </div>
          )}

          {/* Direct External Map Launchers */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/70 flex items-center gap-2">
            <button
              onClick={() => {
                const destCoords = getDestLatLng();
                if (!destCoords) return;
                const [startLat, startLng] = getStartLatLng();
                const [destLat, destLng] = destCoords;
                const gmapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${startLat},${startLng}&destination=${destLat},${destLng}&travelmode=walking`;
                window.open(gmapsUrl, '_blank', 'noopener,noreferrer');
              }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] shadow-md shadow-blue-500/20 transition-all cursor-pointer"
              title="Open live walking directions on Google Maps website in new tab"
            >
              <span>🌐 Google Maps ↗</span>
            </button>
            <button
              onClick={() => {
                const destCoords = getDestLatLng();
                if (!destCoords) return;
                const [startLat, startLng] = getStartLatLng();
                const [destLat, destLng] = destCoords;
                const osmUrl = `https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&route=${startLat}%2C${startLng}%3B${destLat}%2C${destLng}`;
                window.open(osmUrl, '_blank', 'noopener,noreferrer');
              }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-md shadow-emerald-500/20 transition-all cursor-pointer"
              title="Open live route on OpenStreetMap website in new tab"
            >
              <span>🗺️ OpenStreetMap ↗</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
