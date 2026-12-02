import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Polygon, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Compass,
  Crosshair,
  Layers,
  Maximize2,
  Minimize2,
  Building,
  School,
  Home,
  Utensils,
  ShieldAlert
} from 'lucide-react';

import {
  CAMPUS_LANDMARKS,
  CAMPUS_BUILDING_FOOTPRINTS,
  LPU_CAMPUS_CENTER,
  LPU_CAMPUS_BOUNDS,
  type CampusLandmark,
  type RouteResult,
  type RoomSearchResult,
  fetchWalkingRoute,
  getCurrentUserLocation,
  calculateHaversineDistance,
  parseRoomQuery,
  parseMapDeepLink,
  generateMapDeepLink
} from '../../services/routing';

import {
  createLandmarkIcon,
  createUserLocationIcon,
  createRouteStartIcon,
  createRouteEndIcon
} from './mapIcons';

import { LandmarkPopup } from './LandmarkPopup';
import { RoomSearchFinder } from './RoomSearchFinder';
import { RouteDirections } from './RouteDirections';

/**
 * Controller child component to manipulate Leaflet map instance (fitBounds, flyTo)
 */
interface MapControllerProps {
  center: [number, number];
  zoom: number;
  routeCoords: [number, number][] | null;
  selectedLandmark: CampusLandmark | null;
  userCoords: [number, number] | null;
}

const MapController: React.FC<MapControllerProps> = ({
  routeCoords,
  selectedLandmark
}) => {
  const map = useMap();

  useEffect(() => {
    // Ensure map tiles redraw cleanly on mount or container resize
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 250);
    return () => clearTimeout(timer);
  }, [map]);

  // Fit bounds when route changes
  useEffect(() => {
    if (routeCoords && routeCoords.length > 1) {
      const bounds = L.latLngBounds(routeCoords.map(([lat, lng]) => [lat, lng]));
      map.fitBounds(bounds, { padding: [60, 60], maxZoom: 18, animate: true });
    }
  }, [routeCoords, map]);

  // Fly to selected landmark when clicked
  useEffect(() => {
    if (selectedLandmark && (!routeCoords || routeCoords.length === 0)) {
      map.flyTo([selectedLandmark.lat, selectedLandmark.lng], 17, {
        duration: 1.2
      });
    }
  }, [selectedLandmark, routeCoords, map]);

  return null;
};

export interface CampusMapProps {
  onNavigateIndoor?: (buildingId: string, roomId?: string) => void;
  onShareLocation?: (landmark: CampusLandmark) => void;
  initialDestinationId?: string;
  initialRoomCode?: string;
  className?: string;
}

const OFFLINE_GRID_TILE =
  'data:image/svg+xml;charset=UTF-8,<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><rect width="256" height="256" fill="%23f8fafc"/><path d="M0 64h256M0 128h256M0 192h256M64 0v256M128 0v256M192 0v256" stroke="%23e2e8f0" stroke-width="0.75" stroke-dasharray="4,4"/><path d="M0 128h256" stroke="%23cbd5e1" stroke-width="1.5"/></svg>';

export const CampusMap: React.FC<CampusMapProps> = ({
  onNavigateIndoor,
  onShareLocation,
  initialDestinationId,
  initialRoomCode,
  className = ''
}) => {
  // State
  const [selectedLandmark, setSelectedLandmark] = useState<CampusLandmark | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [userCoords, setUserCoords] = useState<[number, number] | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [mapType, setMapType] = useState<'streets' | 'satellite'>('streets');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Routing State
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [isRouting, setIsRouting] = useState(false);
  const [originPoint, setOriginPoint] = useState<CampusLandmark | 'user-location'>('user-location');
  const [destinationPoint, setDestinationPoint] = useState<CampusLandmark | null>(null);
  const [targetRoom, setTargetRoom] = useState<RoomSearchResult | null>(null);
  const [showDirectionsPanel, setShowDirectionsPanel] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);

  // Filter landmarks by category
  const filteredLandmarks = useMemo(() => {
    if (activeCategory === 'all') return CAMPUS_LANDMARKS;
    if (activeCategory === 'academic') {
      return CAMPUS_LANDMARKS.filter(l => l.category === 'academic');
    }
    if (activeCategory === 'hostels') {
      return CAMPUS_LANDMARKS.filter(l => l.category === 'hostel-boys' || l.category === 'hostel-girls');
    }
    if (activeCategory === 'dining') {
      return CAMPUS_LANDMARKS.filter(l => l.category === 'dining');
    }
    if (activeCategory === 'auditorium') {
      return CAMPUS_LANDMARKS.filter(l => l.category === 'auditorium' || l.category === 'facility');
    }
    if (activeCategory === 'gates') {
      return CAMPUS_LANDMARKS.filter(l => l.category === 'gate');
    }
    return CAMPUS_LANDMARKS;
  }, [activeCategory]);

  // Request browser geolocation
  const handleRequestLocation = useCallback(() => {
    setLocationError(null);
    getCurrentUserLocation()
      .then(({ coords }) => {
        setUserCoords(coords);
      })
      .catch((err: Error) => {
        setLocationError(err.message);
        console.warn('Geolocation warning:', err.message);
      });
  }, []);

  // Request location on initial mount
  useEffect(() => {
    handleRequestLocation();
  }, [handleRequestLocation]);

  // Calculate walking route
  const calculateRoute = useCallback(async (
    startCoord: [number, number],
    endCoord: [number, number],
    originLabel: string,
    destLabel: string
  ) => {
    setIsRouting(true);
    setShowDirectionsPanel(true);
    try {
      const res = await fetchWalkingRoute(startCoord, endCoord, originLabel, destLabel);
      setRoute(res);
    } catch (err) {
      console.error('Route calculation error:', err);
    } finally {
      setIsRouting(false);
    }
  }, []);

  // Handle "Walk Here" button on a landmark popup, search banner, or card
  const handleWalkHere = useCallback((
    landmark: CampusLandmark,
    optionalStart?: CampusLandmark | 'user-location',
    roomInfo?: RoomSearchResult | null
  ) => {
    setSelectedLandmark(landmark);
    setDestinationPoint(landmark);
    if (roomInfo !== undefined) {
      setTargetRoom(roomInfo);
    }

    const effectiveOrigin = optionalStart ?? originPoint;
    let startCoord: [number, number];
    let originLabel = 'My Location';

    if (effectiveOrigin !== 'user-location') {
      startCoord = [effectiveOrigin.lat, effectiveOrigin.lng];
      originLabel = effectiveOrigin.name;
      setOriginPoint(effectiveOrigin);
    } else if (userCoords) {
      startCoord = userCoords;
      originLabel = 'My GPS Location';
    } else {
      // Off-campus fallback: start from Gate 1
      const gate1 = CAMPUS_LANDMARKS.find(l => l.code === 'GATE-1') || CAMPUS_LANDMARKS[0];
      startCoord = [gate1.lat, gate1.lng];
      originLabel = `${gate1.name} (Default Start)`;
      setOriginPoint(gate1);
    }

    // Update URL deep-link cleanly when navigating within map
    if (typeof window !== 'undefined' && window.history?.replaceState) {
      const fromId = effectiveOrigin === 'user-location' ? 'gps' : effectiveOrigin.id;
      const deepUrl = generateMapDeepLink({
        from: fromId,
        to: landmark.id,
        room: roomInfo?.rawQuery
      });
      window.history.replaceState(null, '', deepUrl);
    }

    calculateRoute(startCoord, [landmark.entranceLat, landmark.entranceLng], originLabel, landmark.name);
  }, [originPoint, userCoords, calculateRoute]);

  // Swap origin and destination cleanly (works even when origin is user-location)
  const handleSwapPoints = () => {
    if (!destinationPoint) return;

    if (originPoint === 'user-location') {
      const prevDest = destinationPoint;
      // Pick closest landmark to userCoords (or Gate 1 if GPS unavailable) as new destination
      let targetLandmark: CampusLandmark;
      if (userCoords) {
        const candidates = CAMPUS_LANDMARKS.filter(l => l.id !== prevDest.id);
        targetLandmark = candidates.reduce((best, curr) => {
          const bestD = calculateHaversineDistance(userCoords[0], userCoords[1], best.lat, best.lng);
          const currD = calculateHaversineDistance(userCoords[0], userCoords[1], curr.lat, curr.lng);
          return currD < bestD ? curr : best;
        }, candidates[0] || CAMPUS_LANDMARKS[0]);
      } else {
        targetLandmark =
          CAMPUS_LANDMARKS.find(l => l.code === 'GATE-1' && l.id !== prevDest.id) ||
          CAMPUS_LANDMARKS.find(l => l.id !== prevDest.id) ||
          CAMPUS_LANDMARKS[0];
      }

      setOriginPoint(prevDest);
      setDestinationPoint(targetLandmark);
      setTargetRoom(null);
      calculateRoute(
        [prevDest.lat, prevDest.lng],
        [targetLandmark.entranceLat, targetLandmark.entranceLng],
        prevDest.name,
        targetLandmark.name
      );
    } else {
      const prevOrigin = originPoint;
      const prevDest = destinationPoint;
      setOriginPoint(prevDest);
      setDestinationPoint(prevOrigin);
      setTargetRoom(null);
      calculateRoute(
        [prevDest.lat, prevDest.lng],
        [prevOrigin.entranceLat, prevOrigin.entranceLng],
        prevDest.name,
        prevOrigin.name
      );
    }
  };

  // Clear route
  const handleClearRoute = () => {
    setRoute(null);
    setTargetRoom(null);
    setShowDirectionsPanel(false);
  };

  // Wire URL deep-links (?from=...&to=...&room=...) and initialDestinationId / initialRoomCode props
  useEffect(() => {
    const deep = parseMapDeepLink();
    const roomTarget = initialRoomCode || deep.room;
    const destTarget = initialDestinationId || deep.to;
    const fromTarget = deep.from;

    let resolvedOrigin: CampusLandmark | 'user-location' | undefined;
    if (fromTarget && fromTarget !== 'gps') {
      const foundFrom = CAMPUS_LANDMARKS.find(
        l => l.id === fromTarget || l.code.toLowerCase() === fromTarget.toLowerCase()
      );
      if (foundFrom) {
        resolvedOrigin = foundFrom;
        setOriginPoint(foundFrom);
      }
    }

    if (roomTarget) {
      const parsedRoom = parseRoomQuery(roomTarget);
      if (parsedRoom && parsedRoom.landmark) {
        handleWalkHere(parsedRoom.landmark, resolvedOrigin, parsedRoom);
        return;
      }
    }

    if (destTarget) {
      const foundDest = CAMPUS_LANDMARKS.find(
        l => l.id === destTarget || l.code.toLowerCase() === destTarget.toLowerCase()
      );
      if (foundDest) {
        handleWalkHere(foundDest, resolvedOrigin, null);
      }
    }
  }, [initialDestinationId, initialRoomCode]);

  // Toggle fullscreen mode
  const toggleFullscreen = () => {
    if (!mapContainerRef.current) return;
    if (!isFullscreen) {
      if (mapContainerRef.current.requestFullscreen) {
        mapContainerRef.current.requestFullscreen();
      }
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setIsFullscreen(false);
    }
  };

  // Category filter tabs
  const categories = [
    { id: 'all', label: 'All Places', icon: Compass },
    { id: 'academic', label: 'Academic Blocks', icon: School },
    { id: 'hostels', label: 'Hostels (BH & GH)', icon: Home },
    { id: 'dining', label: 'Food & Mall', icon: Utensils },
    { id: 'auditorium', label: 'Unipolis & Sports', icon: Building },
    { id: 'gates', label: 'Campus Gates', icon: ShieldAlert }
  ];

  return (
    <div
      ref={mapContainerRef}
      className={`relative w-full ${isFullscreen ? 'h-screen' : 'md:h-[680px] lg:h-[720px]'} min-h-[540px] flex flex-col bg-slate-100 dark:bg-slate-950 rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 ${className}`}
    >
      {/* Top Floating Action Bar: Room Search + Category Filters */}
      <div className="absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 z-30 flex flex-col gap-2 pointer-events-none">
        <div className="flex flex-wrap items-center justify-between gap-2.5 pointer-events-auto">
          {/* Room Search & Entrance Finder */}
          <RoomSearchFinder
            onSelectLandmark={(l) => {
              setSelectedLandmark(l);
            }}
            onWalkToBuilding={(l, roomQuery) => {
              const parsed = roomQuery ? parseRoomQuery(roomQuery) : null;
              handleWalkHere(l, undefined, parsed);
            }}
            onEnterIndoor={onNavigateIndoor}
            selectedLandmark={selectedLandmark}
          />

          {/* Quick Map Controls (Satellite Toggle + Fullscreen + Geolocation) */}
          <div className="flex items-center gap-1.5 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-1.5 rounded-2xl shadow-lg border border-slate-200/80 dark:border-slate-700">
            <button
              onClick={() => setMapType(mapType === 'streets' ? 'satellite' : 'streets')}
              className={`p-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                mapType === 'satellite'
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
              }`}
              title="Toggle Satellite Imagery"
            >
              <Layers size={15} />
              <span className="hidden sm:inline">{mapType === 'streets' ? 'Satellite' : 'Streets'}</span>
            </button>

            <button
              onClick={handleRequestLocation}
              className={`p-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                userCoords
                  ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/60'
                  : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
              }`}
              title="Locate Me (Browser GPS)"
            >
              <Crosshair size={15} />
              <span className="hidden sm:inline">GPS</span>
            </button>

            <button
              onClick={toggleFullscreen}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
              title="Toggle Fullscreen"
            >
              {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
          </div>
        </div>

        {/* Filter Pills Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none pointer-events-auto">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`whitespace-nowrap flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-md backdrop-blur-md ${
                  isActive
                    ? 'bg-orange-500 text-white ring-2 ring-orange-300/50 shadow-orange-500/20'
                    : 'bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 hover:text-orange-600 dark:hover:text-orange-400 border border-slate-200/80 dark:border-slate-700'
                }`}
              >
                <Icon size={13} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Leaflet Map Viewport (explicit height prevents collapse on flex parents) */}
      <div className="w-full h-[480px] md:h-full md:flex-1 min-h-[460px] relative z-0">
        <MapContainer
          center={LPU_CAMPUS_CENTER}
          zoom={16}
          minZoom={14}
          maxZoom={19}
          maxBounds={LPU_CAMPUS_BOUNDS}
          scrollWheelZoom={true}
          style={{ width: '100%', height: '100%', minHeight: '460px' }}
          className="w-full h-full"
          zoomControl={false}
        >
          <MapController
            center={LPU_CAMPUS_CENTER}
            zoom={16}
            routeCoords={route ? route.coordinates : null}
            selectedLandmark={selectedLandmark}
            userCoords={userCoords}
          />

          {/* Tile Layer: OpenStreetMap Standard or Esri High-Res Satellite with Offline Fallback */}
          {mapType === 'streets' ? (
            <TileLayer
              attribution='&copy; OpenStreetMap | LPU Campus Connect'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              maxZoom={19}
              errorTileUrl={OFFLINE_GRID_TILE}
            />
          ) : (
            <TileLayer
              attribution='Tiles &copy; Esri &mdash; World Imagery'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              maxZoom={19}
              errorTileUrl={OFFLINE_GRID_TILE}
            />
          )}

          {/* GeoJSON-style Campus Perimeter, Spine Corridor, NH-44 & Building Polygon Outlines */}
          {CAMPUS_BUILDING_FOOTPRINTS.map((fp) => {
            if (fp.geometryType === 'Polygon') {
              return (
                <Polygon
                  key={fp.id}
                  positions={fp.positions}
                  pathOptions={{
                    color: fp.color,
                    weight: fp.weight,
                    dashArray: fp.dashArray,
                    fillColor: fp.fillColor || fp.color,
                    fillOpacity: fp.fillOpacity ?? 0.2
                  }}
                  eventHandlers={
                    fp.landmarkId
                      ? {
                          click: () => {
                            const lm = CAMPUS_LANDMARKS.find(l => l.id === fp.landmarkId);
                            if (lm) setSelectedLandmark(lm);
                          }
                        }
                      : undefined
                  }
                >
                  <Tooltip sticky>{fp.name}</Tooltip>
                </Polygon>
              );
            }
            return (
              <Polyline
                key={fp.id}
                positions={fp.positions}
                pathOptions={{
                  color: fp.color,
                  weight: fp.weight,
                  dashArray: fp.dashArray,
                  opacity: 0.65
                }}
              >
                <Tooltip sticky>{fp.name}</Tooltip>
              </Polyline>
            );
          })}

          {/* User GPS Location Marker */}
          {userCoords && (
            <Marker position={userCoords} icon={createUserLocationIcon()}>
              <Popup className="lpu-clean-popup">
                <div className="p-2 text-xs font-sans">
                  <strong className="text-blue-600 font-bold block mb-1">📍 You Are Here</strong>
                  <p className="text-slate-600">Live GPS Coordinates:</p>
                  <code className="text-[10px] text-slate-500 bg-slate-100 px-1 py-0.5 rounded block mt-0.5">
                    {userCoords[0].toFixed(5)}, {userCoords[1].toFixed(5)}
                  </code>
                </div>
              </Popup>
            </Marker>
          )}

          {/* Landmark SVG Markers */}
          {filteredLandmarks.map((landmark) => {
            const isSelected = selectedLandmark?.id === landmark.id;
            return (
              <Marker
                key={landmark.id}
                position={[landmark.lat, landmark.lng]}
                icon={createLandmarkIcon(landmark, isSelected)}
                eventHandlers={{
                  click: () => {
                    setSelectedLandmark(landmark);
                  }
                }}
              >
                <Popup className="lpu-clean-popup" minWidth={280}>
                  <LandmarkPopup
                    landmark={landmark}
                    userCoords={userCoords}
                    onWalkHere={(lm) => handleWalkHere(lm, undefined, null)}
                    onEnterIndoor={onNavigateIndoor}
                    onShareLocation={onShareLocation}
                  />
                </Popup>
              </Marker>
            );
          })}

          {/* Polyline Route Rendering */}
          {route && (
            <>
              {/* Outer glow polyline */}
              <Polyline
                positions={route.coordinates}
                pathOptions={{
                  color: '#F97316',
                  weight: 8,
                  opacity: 0.45,
                  lineCap: 'round',
                  lineJoin: 'round'
                }}
              />
              {/* Inner animated dashed path */}
              <Polyline
                positions={route.coordinates}
                pathOptions={{
                  color: '#EA580C',
                  weight: 4,
                  opacity: 0.95,
                  dashArray: '10, 8',
                  lineCap: 'round',
                  lineJoin: 'round'
                }}
              />

              {/* Start Point Marker (A) */}
              <Marker
                position={route.coordinates[0]}
                icon={createRouteStartIcon(route.originName || 'Start')}
              />

              {/* Destination Point Marker (B) */}
              <Marker
                position={route.coordinates[route.coordinates.length - 1]}
                icon={createRouteEndIcon(route.destinationName || 'Destination')}
              />
            </>
          )}
        </MapContainer>
      </div>

      {/* Floating Directions Panel (Bottom Left on Desktop, Clean Stacked Panel Below Map on Mobile) */}
      {showDirectionsPanel && (
        <div className="relative md:absolute md:bottom-4 md:left-4 z-20 w-full md:max-w-sm p-2 md:p-0 bg-slate-100 dark:bg-slate-950 md:bg-transparent md:dark:bg-transparent pointer-events-auto">
          <RouteDirections
            route={route}
            originLandmark={originPoint}
            destinationLandmark={destinationPoint}
            targetRoom={targetRoom}
            landmarks={CAMPUS_LANDMARKS}
            isLoading={isRouting}
            userCoords={userCoords}
            locationError={locationError}
            onSelectOrigin={(orig) => {
              setOriginPoint(orig);
              if (destinationPoint) {
                const startCoord: [number, number] =
                  orig === 'user-location'
                    ? (userCoords || [CAMPUS_LANDMARKS[0].lat, CAMPUS_LANDMARKS[0].lng])
                    : [orig.lat, orig.lng];
                calculateRoute(
                  startCoord,
                  [destinationPoint.entranceLat, destinationPoint.entranceLng],
                  orig === 'user-location' ? 'My GPS Location' : orig.name,
                  destinationPoint.name
                );
              }
            }}
            onSelectDestination={(dest, room) => {
              setDestinationPoint(dest);
              setTargetRoom(room ?? null);
              const startCoord: [number, number] =
                originPoint === 'user-location'
                  ? (userCoords || [CAMPUS_LANDMARKS[0].lat, CAMPUS_LANDMARKS[0].lng])
                  : [originPoint.lat, originPoint.lng];
              calculateRoute(
                startCoord,
                [dest.entranceLat, dest.entranceLng],
                originPoint === 'user-location' ? 'My GPS Location' : originPoint.name,
                dest.name
              );
            }}
            onSwapPoints={handleSwapPoints}
            onClearRoute={handleClearRoute}
            onRequestUserLocation={handleRequestLocation}
            onEnterIndoor={onNavigateIndoor}
          />
        </div>
      )}

      {/* Bottom Campus Legend Bar */}
      <div className="absolute bottom-3 right-4 z-10 hidden md:flex items-center gap-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-3.5 py-1.5 rounded-xl shadow-lg border border-slate-200/80 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#EA580C]" />
          <span>Academic</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
          <span>Boys Hostels</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#DB2777]" />
          <span>Girls Hostels</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#D97706]" />
          <span>Uni-Mall</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#059669]" />
          <span>Gates</span>
        </div>
      </div>
    </div>
  );
};
export default CampusMap;
