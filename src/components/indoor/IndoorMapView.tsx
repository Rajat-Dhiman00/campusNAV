import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Navigation,
  Layers,
  Accessibility,
  Search,
  Building2,
  Sparkles,
  Activity,
  Share2,
  Sliders,
  ChevronRight,
  Check,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  QrCode,
  AlertTriangle,
  Copy,
  MapPin,
  X
} from 'lucide-react';
import {
  INDOOR_BUILDINGS,
  ALL_INDOOR_NODES,
  IndoorBuildingId,
  IndoorNode,
  RouteResult,
  BenchmarkComparison,
  benchmarkRouting,
  findNodeByCode,
  searchIndoorRooms,
  getBuildingDefaultNodes,
  getBuildingFloorNodes,
  getBuildingFloorEdges,
  generateDeepLink,
  parseIndoorDeepLink
} from '../../services/indoorGraph';
import IndoorAdminModal from './IndoorAdminModal';

interface IndoorMapViewProps {
  initialBuilding?: IndoorBuildingId;
  initialStartNodeId?: string;
  initialDestNodeId?: string;
  onShareToChat?: (text: string) => void;
}

/**
 * Generates a deterministic 21x21 QR-style visual matrix from a URL string.
 */
function buildQrMatrix(text: string): boolean[][] {
  const size = 21;
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const placeFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = isBorder || isCore;
      }
    }
  };
  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBotLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBotLeft) continue;
      if (r === 6 || c === 6) {
        grid[r][c] = (r + c) % 2 === 0;
        continue;
      }
      hash ^= (r * 31 + c * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      grid[r][c] = (Math.abs(hash) % 10) < 5;
    }
  }
  return grid;
}

export const IndoorMapView: React.FC<IndoorMapViewProps> = ({
  initialBuilding = 'block-38',
  initialStartNodeId,
  initialDestNodeId,
  onShareToChat
}) => {
  const urlDeepLink = useMemo(() => parseIndoorDeepLink(), []);

  const initialResolved = useMemo(() => {
    const destCandidate = urlDeepLink.destId
      ? ALL_INDOOR_NODES.find(n => n.id === urlDeepLink.destId)
      : initialDestNodeId
      ? findNodeByCode(initialDestNodeId)
      : undefined;

    const bId: IndoorBuildingId =
      urlDeepLink.buildingId || destCandidate?.buildingId || initialBuilding;
    const defaults = getBuildingDefaultNodes(bId);
    const startId = urlDeepLink.startId || initialStartNodeId || defaults.startId;
    const destId = destCandidate?.id || defaults.destId;
    const destNode = ALL_INDOOR_NODES.find(n => n.id === destId);
    return {
      bId,
      startId,
      destId,
      floor: destNode ? destNode.floor : 0
    };
  }, []);

  const [selectedBuildingId, setSelectedBuildingId] = useState<IndoorBuildingId>(initialResolved.bId);
  const [selectedFloor, setSelectedFloor] = useState<number>(initialResolved.floor);
  const [startNodeId, setStartNodeId] = useState<string>(initialResolved.startId);
  const [destNodeId, setDestNodeId] = useState<string>(initialResolved.destId);
  const [accessibleOnly, setAccessibleOnly] = useState<boolean>(false);
  const [algorithm, setAlgorithm] = useState<'a-star' | 'dijkstra'>('a-star');

  // Graph version tick for live sync after Admin CRUD edits
  const [graphVersion, setGraphVersion] = useState<number>(0);

  // Interactive Pan & Zoom
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragRef = useRef<{ dragging: boolean; startX: number; startY: number; origX: number; origY: number }>({
    dragging: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0
  });

  // Modals & Interactive States
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);
  const [showQrModal, setShowQrModal] = useState<boolean>(false);
  const [hoveredNode, setHoveredNode] = useState<IndoorNode | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedNotification, setCopiedNotification] = useState<string>('');
  const [qrScanInput, setQrScanInput] = useState<string>('');

  // Web Speech TTS State
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [activeSpokenStep, setActiveSpokenStep] = useState<number | null>(null);
  const speechAbortRef = useRef<boolean>(false);

  // Sync when initialBuilding prop changes explicitly (e.g. from CampusMap "Enter Indoor Map")
  useEffect(() => {
    if (!initialDestNodeId) {
      const defaults = getBuildingDefaultNodes(initialBuilding);
      setSelectedBuildingId(initialBuilding);
      setStartNodeId(initialStartNodeId || defaults.startId);
      setDestNodeId(defaults.destId);
      const destNode = ALL_INDOOR_NODES.find(n => n.id === defaults.destId);
      setSelectedFloor(destNode ? destNode.floor : 0);
    }
  }, [initialBuilding]);

  // Sync with explicit cross-module handoff props
  useEffect(() => {
    if (initialDestNodeId) {
      const node = findNodeByCode(initialDestNodeId);
      if (node) {
        setSelectedBuildingId(node.buildingId);
        setSelectedFloor(node.floor);
        const defaults = getBuildingDefaultNodes(node.buildingId);
        if (!initialStartNodeId) setStartNodeId(defaults.startId);
        setDestNodeId(node.id);
      }
    }
  }, [initialDestNodeId, initialStartNodeId]);

  useEffect(() => {
    if (initialStartNodeId) {
      const node = findNodeByCode(initialStartNodeId);
      if (node) setStartNodeId(node.id);
    }
  }, [initialStartNodeId]);

  // Stop speech synthesis on unmount
  useEffect(() => {
    return () => {
      speechAbortRef.current = true;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const currentBuilding = useMemo(
    () => INDOOR_BUILDINGS.find(b => b.id === selectedBuildingId) || INDOOR_BUILDINGS[0],
    [selectedBuildingId]
  );

  // Floor nodes & edges (recomputed when graphVersion changes)
  const floorNodes = useMemo(
    () => getBuildingFloorNodes(selectedBuildingId, selectedFloor),
    [selectedBuildingId, selectedFloor, graphVersion]
  );

  const floorEdges = useMemo(
    () => getBuildingFloorEdges(selectedBuildingId, selectedFloor),
    [selectedBuildingId, selectedFloor, graphVersion]
  );

  // Compute Routes & Benchmarks
  const benchmark: BenchmarkComparison | null = useMemo(() => {
    if (!startNodeId || !destNodeId) return null;
    try {
      return benchmarkRouting(startNodeId, destNodeId, accessibleOnly);
    } catch {
      return null;
    }
  }, [startNodeId, destNodeId, accessibleOnly, graphVersion]);

  const activeRoute: RouteResult | null = useMemo(() => {
    if (!benchmark) return null;
    return algorithm === 'a-star' ? benchmark.aStar : benchmark.dijkstra;
  }, [benchmark, algorithm]);

  const visiblePathNodes = useMemo(() => {
    if (!activeRoute) return [];
    return activeRoute.nodes.filter(n => n.buildingId === selectedBuildingId && n.floor === selectedFloor);
  }, [activeRoute, selectedBuildingId, selectedFloor]);

  const routeFloors = useMemo(() => activeRoute?.floorsTraversed || [], [activeRoute]);
  const isMultiFloor = routeFloors.length > 1;

  // Building-scoped rooms for Start / Destination dropdowns
  const buildingRooms = useMemo(() => {
    return ALL_INDOOR_NODES.filter(
      n =>
        n.buildingId === selectedBuildingId &&
        (n.type === 'room' || n.type === 'lab' || n.type === 'faculty' || n.type === 'entrance' || n.type === 'utility' || n.type === 'ramp')
    );
  }, [selectedBuildingId, graphVersion]);

  // Global search across all 6 buildings
  const filteredRooms = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchIndoorRooms(searchQuery).slice(0, 10);
  }, [searchQuery, graphVersion]);

  // Fixed building switch handler: resets BOTH startNodeId and destNodeId to valid nodes in new building
  const handleSelectBuilding = (bId: IndoorBuildingId) => {
    stopVoiceGuidance();
    setSelectedBuildingId(bId);
    const defaults = getBuildingDefaultNodes(bId);
    setStartNodeId(defaults.startId);
    setDestNodeId(defaults.destId);
    const destNode = ALL_INDOOR_NODES.find(n => n.id === defaults.destId);
    setSelectedFloor(destNode ? destNode.floor : 0);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleJumpToSearchResult = (node: IndoorNode) => {
    stopVoiceGuidance();
    if (node.buildingId !== selectedBuildingId) {
      const defaults = getBuildingDefaultNodes(node.buildingId);
      setSelectedBuildingId(node.buildingId);
      setStartNodeId(defaults.startId);
    }
    setDestNodeId(node.id);
    setSelectedFloor(node.floor);
    setSearchQuery('');
  };

  const handleShare = () => {
    const startNode = ALL_INDOOR_NODES.find(n => n.id === startNodeId);
    const destNode = ALL_INDOOR_NODES.find(n => n.id === destNodeId);
    const link = generateDeepLink(selectedBuildingId, startNodeId, destNodeId);
    const summary = `📍 LPU Indoor Route (${currentBuilding.shortName}): ${startNode?.name} → ${destNode?.name} (${activeRoute?.totalDistanceMeters ?? 0}m, ${activeRoute?.steps.length ?? 0} steps) | ${link}`;

    if (onShareToChat) {
      onShareToChat(summary);
    } else {
      navigator.clipboard?.writeText(summary);
      setCopiedNotification('Route & deep-link copied!');
      setTimeout(() => setCopiedNotification(''), 2500);
    }
  };

  const loadPresetRoute = (fromCode: string, toCode: string) => {
    stopVoiceGuidance();
    const s = findNodeByCode(fromCode);
    const d = findNodeByCode(toCode);
    if (s && d) {
      setSelectedBuildingId(s.buildingId);
      setStartNodeId(s.id);
      setDestNodeId(d.id);
      setSelectedFloor(d.floor);
      setZoom(1);
      setPan({ x: 0, y: 0 });
    }
  };

  // Web Speech TTS Turn-by-Turn Playback
  const stopVoiceGuidance = () => {
    speechAbortRef.current = true;
    setIsSpeaking(false);
    setActiveSpokenStep(null);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const startVoiceGuidance = () => {
    if (!activeRoute || activeRoute.steps.length === 0) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setCopiedNotification('Voice TTS not supported in this browser.');
      setTimeout(() => setCopiedNotification(''), 2500);
      return;
    }

    window.speechSynthesis.cancel();
    speechAbortRef.current = false;
    setIsSpeaking(true);

    const steps = activeRoute.steps;
    let index = 0;

    const speakNext = () => {
      if (speechAbortRef.current || index >= steps.length) {
        setIsSpeaking(false);
        setActiveSpokenStep(null);
        return;
      }
      const step = steps[index];
      setActiveSpokenStep(step.stepNumber);
      setSelectedFloor(step.floor);

      const utterance = new SpeechSynthesisUtterance(
        `Step ${step.stepNumber}. ${step.instruction}`
      );
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.onend = () => {
        index += 1;
        speakNext();
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        setActiveSpokenStep(null);
      };
      window.speechSynthesis.speak(utterance);
    };

    speakNext();
  };

  // QR Check-in Handler
  const handleQrCheckIn = (nodeOrCode: string) => {
    let target = findNodeByCode(nodeOrCode);
    if (!target && nodeOrCode.includes('?')) {
      const parsed = parseIndoorDeepLink(nodeOrCode.slice(nodeOrCode.indexOf('?')));
      if (parsed.destId) target = ALL_INDOOR_NODES.find(n => n.id === parsed.destId);
      else if (parsed.startId) target = ALL_INDOOR_NODES.find(n => n.id === parsed.startId);
    }
    if (!target) {
      setCopiedNotification(`QR anchor "${nodeOrCode}" not recognized.`);
      setTimeout(() => setCopiedNotification(''), 2500);
      return;
    }
    if (target.buildingId !== selectedBuildingId) {
      const defaults = getBuildingDefaultNodes(target.buildingId);
      setSelectedBuildingId(target.buildingId);
      setDestNodeId(defaults.destId);
    }
    setStartNodeId(target.id);
    setSelectedFloor(target.floor);
    setShowQrModal(false);
    setQrScanInput('');
    setCopiedNotification(`Checked in at ${target.code} (${target.name})`);
    setTimeout(() => setCopiedNotification(''), 3000);
  };

  // SVG Pointer Drag Pan Handlers
  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest('[data-node-interactive="true"]')) return;
    dragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPan({
      x: Math.max(-450, Math.min(450, dragRef.current.origX + dx)),
      y: Math.max(-300, Math.min(300, dragRef.current.origY + dy))
    });
  };

  const handlePointerUp = () => {
    dragRef.current.dragging = false;
  };

  const handleWheelZoom = (e: React.WheelEvent<SVGSVGElement>) => {
    const delta = e.deltaY < 0 ? 0.15 : -0.15;
    setZoom(z => Math.max(0.7, Math.min(2.4, Math.round((z + delta) * 100) / 100)));
  };

  const deepLinkUrl = useMemo(
    () => generateDeepLink(selectedBuildingId, startNodeId, destNodeId),
    [selectedBuildingId, startNodeId, destNodeId]
  );

  const qrMatrix = useMemo(() => buildQrMatrix(deepLinkUrl), [deepLinkUrl]);

  const qrAnchors = useMemo(
    () =>
      ALL_INDOOR_NODES.filter(
        n =>
          n.buildingId === selectedBuildingId &&
          (n.type === 'entrance' || n.type === 'ramp' || n.type === 'elevator' || n.type === 'room' || n.type === 'lab')
      ).slice(0, 8),
    [selectedBuildingId, graphVersion]
  );

  return (
    <div className="flex flex-col w-full bg-slate-950 text-slate-100 overflow-hidden font-sans select-none rounded-2xl border border-slate-800 shadow-2xl">
      {/* Top Header / Building Selector */}
      <div className="flex flex-wrap items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800 gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-500/20 text-white font-bold shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-orange-400">LPU Indoor Navigation</span>
              <span className="px-2 py-0.5 text-[10px] font-medium bg-orange-500/10 text-orange-400 border border-orange-500/20 rounded-full">
                6 Buildings • Vector Engine
              </span>
            </div>
            <h1 className="text-base sm:text-lg font-bold text-white tracking-tight truncate">
              {currentBuilding.name}
            </h1>
          </div>
        </div>

        {/* Building Selector Pills + QR + Admin */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap bg-slate-800/80 p-1 rounded-xl border border-slate-700/60 gap-0.5">
            {INDOOR_BUILDINGS.map(b => (
              <button
                key={b.id}
                onClick={() => handleSelectBuilding(b.id)}
                className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-lg transition-all ${
                  selectedBuildingId === b.id
                    ? 'bg-orange-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {b.shortName}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowQrModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 transition-colors"
            title="QR Check-In & Share Deep-Link"
          >
            <QrCode className="w-3.5 h-3.5 text-emerald-400" />
            <span>QR Check-In</span>
          </button>

          <button
            onClick={() => setShowAdminModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition-colors"
            title="Manage Graph Nodes, Edges & Maintenance Closures"
          >
            <Sliders className="w-3.5 h-3.5 text-orange-400" />
            <span>Graph Admin</span>
          </button>
        </div>
      </div>

      {/* Main Workspace (Split View: Left Map Canvas, Right Control & Directions) */}
      <div className="flex-1 flex flex-col lg:flex-row lg:h-[calc(100vh-11rem)] lg:min-h-[600px] min-h-0 overflow-hidden">
        {/* Map Canvas Area */}
        <div className="flex-1 flex flex-col bg-slate-950 relative overflow-hidden min-h-[380px] sm:min-h-[460px]">
          {/* Non-Overlapping Canvas Top Bar: Floors + Quick Presets */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 bg-slate-900/80 border-b border-slate-800/80 z-10">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 mr-1 tracking-wider">Floor:</span>
              {currentBuilding.floors.map(floorNum => {
                const isFloorOnRoute = routeFloors.includes(floorNum);
                const isCurrent = selectedFloor === floorNum;

                return (
                  <button
                    key={floorNum}
                    onClick={() => setSelectedFloor(floorNum)}
                    className={`relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      isCurrent
                        ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-sm'
                        : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
                    }`}
                  >
                    <Layers className={`w-3 h-3 ${isCurrent ? 'text-white' : 'text-slate-400'}`} />
                    <span>{floorNum === 0 ? 'GF' : `L${floorNum}`}</span>
                    {isFloorOnRoute && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isCurrent ? 'bg-white' : 'bg-orange-400 animate-pulse'
                        }`}
                        title="Route visits this floor"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="hidden sm:flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" /> Presets:
              </span>
              <button
                onClick={() => loadPresetRoute('38-G-ENT', '38-405')}
                className="px-2 py-1 text-[11px] bg-slate-800 hover:bg-orange-600/20 hover:text-orange-300 text-slate-300 rounded-md border border-slate-700/60"
              >
                38-405 Lab
              </button>
              <button
                onClick={() => loadPresetRoute('38-G-ENT', '38-402')}
                className="px-2 py-1 text-[11px] bg-slate-800 hover:bg-orange-600/20 hover:text-orange-300 text-slate-300 rounded-md border border-slate-700/60"
              >
                Dr. Sharma
              </button>
              <button
                onClick={() => loadPresetRoute('35-G-ENT', '35-101')}
                className="px-2 py-1 text-[11px] bg-slate-800 hover:bg-orange-600/20 hover:text-orange-300 text-slate-300 rounded-md border border-slate-700/60"
              >
                Audi 35-101
              </button>
              <button
                onClick={() => loadPresetRoute('LIB-G-ENT', 'LIB-2F')}
                className="px-2 py-1 text-[11px] bg-slate-800 hover:bg-orange-600/20 hover:text-orange-300 text-slate-300 rounded-md border border-slate-700/60"
              >
                Library 2F
              </button>
            </div>
          </div>

          {/* Blocked Route / Maintenance Alert */}
          {activeRoute?.blockedReason && (
            <div className="mx-3 mt-2 flex items-center gap-2 bg-rose-950/90 border border-rose-500/50 text-rose-200 px-3 py-2 rounded-xl text-xs font-semibold">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{activeRoute.blockedReason}</span>
            </div>
          )}

          {/* Vector Architectural Floor Plan SVG */}
          <div className="flex-1 w-full min-h-0 relative flex items-center justify-center p-2 sm:p-3 overflow-hidden">
            {/* SVG Pan & Zoom Controls */}
            <div className="absolute bottom-3 right-3 z-10 flex items-center gap-1 bg-slate-900/90 backdrop-blur-md p-1 rounded-xl border border-slate-800 shadow-xl">
              <button
                onClick={() => setZoom(z => Math.min(2.4, Math.round((z + 0.25) * 100) / 100))}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <span className="px-1.5 text-[11px] font-mono font-bold text-slate-300">
                {Math.round(zoom * 100)}%
              </span>
              <button
                onClick={() => setZoom(z => Math.max(0.7, Math.round((z - 0.25) * 100) / 100))}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-orange-400 transition-colors"
                title="Reset Pan & Zoom"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <svg
              viewBox="0 0 1000 650"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              onWheel={handleWheelZoom}
              className="w-full h-full max-h-[520px] lg:max-h-full object-contain drop-shadow-2xl cursor-grab active:cursor-grabbing touch-none rounded-xl"
              style={{ background: 'radial-gradient(circle at 50% 50%, #0f172a 0%, #020617 100%)' }}
            >
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.5" />
                </pattern>
                <filter id="pathGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <rect x="0" y="0" width="1000" height="650" fill="url(#grid)" />

              {/* Pan & Zoom Transform Group */}
              <g transform={`translate(${500 + pan.x}, ${325 + pan.y}) scale(${zoom}) translate(-500, -325)`}>
                {/* Outer Building Walls Blueprint Outline */}
                <rect
                  x="80"
                  y="60"
                  width="840"
                  height="530"
                  rx="24"
                  fill="#090d16"
                  stroke="#334155"
                  strokeWidth="3"
                />

                {/* Central Courtyard / Atrium */}
                <rect
                  x="380"
                  y="310"
                  width="240"
                  height="100"
                  rx="12"
                  fill="#030712"
                  stroke="#1e293b"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
                <text x="500" y="365" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="600" letterSpacing="2">
                  {currentBuilding.code} CENTRAL ATRIUM
                </text>

                {/* Corridor Walking Paths */}
                {floorEdges.map(edge => {
                  const n1 = floorNodes.find(n => n.id === edge.from);
                  const n2 = floorNodes.find(n => n.id === edge.to);
                  if (!n1 || !n2 || n1.floor !== selectedFloor || n2.floor !== selectedFloor) return null;

                  return (
                    <line
                      key={edge.id}
                      x1={n1.x}
                      y1={n1.y}
                      x2={n2.x}
                      y2={n2.y}
                      stroke={edge.closed ? '#9f1239' : '#1e293b'}
                      strokeWidth={edge.closed ? '5' : '8'}
                      strokeDasharray={edge.closed ? '6 6' : undefined}
                      strokeLinecap="round"
                    />
                  );
                })}

                {/* Architectural Rooms Visualization */}
                {floorNodes.map(node => {
                  if (node.type === 'corridor') return null;

                  let width = 140;
                  let height = 75;
                  let fillColor = '#1e293b';
                  let strokeColor = '#334155';
                  let typeLabel = 'ROOM';

                  if (node.type === 'lab') {
                    width = 160;
                    height = 85;
                    fillColor = '#0c2238';
                    strokeColor = '#0284c7';
                    typeLabel = 'COMPUTING LAB';
                  } else if (node.type === 'faculty') {
                    width = 150;
                    height = 70;
                    fillColor = '#2d1b09';
                    strokeColor = '#f59e0b';
                    typeLabel = 'FACULTY CABIN';
                  } else if (node.type === 'elevator') {
                    width = 75;
                    height = 60;
                    fillColor = '#062d1f';
                    strokeColor = '#10b981';
                    typeLabel = 'LIFT';
                  } else if (node.type === 'stairs') {
                    width = 75;
                    height = 60;
                    fillColor = '#2b1019';
                    strokeColor = '#f43f5e';
                    typeLabel = 'STAIRS';
                  } else if (node.type === 'restroom') {
                    width = 90;
                    height = 55;
                    fillColor = '#111827';
                    strokeColor = '#64748b';
                    typeLabel = 'WC';
                  } else if (node.type === 'entrance' || node.type === 'ramp') {
                    width = 150;
                    height = 55;
                    fillColor = '#1e1b4b';
                    strokeColor = '#6366f1';
                    typeLabel = node.type === 'ramp' ? 'STEP-FREE RAMP' : 'ENTRANCE';
                  } else if (node.type === 'utility') {
                    width = 150;
                    height = 72;
                    fillColor = '#1f1635';
                    strokeColor = '#a855f7';
                    typeLabel = 'FACILITY';
                  }

                  if (node.closed) {
                    fillColor = '#2d0a16';
                    strokeColor = '#f43f5e';
                    typeLabel = 'CLOSED';
                  }

                  const isStart = node.id === startNodeId;
                  const isDest = node.id === destNodeId;
                  const isHovered = hoveredNode?.id === node.id;
                  const rx = node.x - width / 2;
                  const ry = node.y - height / 2;

                  return (
                    <g
                      key={node.id}
                      data-node-interactive="true"
                      onClick={() => {
                        if (node.id === startNodeId) return;
                        setDestNodeId(node.id);
                      }}
                      onMouseEnter={() => setHoveredNode(node)}
                      onMouseLeave={() => setHoveredNode(null)}
                      className="cursor-pointer transition-all duration-200"
                    >
                      <rect
                        x={rx}
                        y={ry}
                        width={width}
                        height={height}
                        rx="10"
                        fill={fillColor}
                        stroke={isDest ? '#ea580c' : isStart ? '#10b981' : isHovered ? '#f97316' : strokeColor}
                        strokeWidth={isDest || isStart || isHovered ? 2.5 : 1.2}
                        strokeDasharray={node.closed ? '5 3' : undefined}
                      />

                      <rect
                        x={rx + 8}
                        y={ry + 7}
                        width={typeLabel.length * 5.6 + 10}
                        height="15"
                        rx="4"
                        fill="#020617"
                        fillOpacity="0.85"
                      />
                      <text x={rx + 13} y={ry + 17.5} fill={strokeColor} fontSize="8" fontWeight="700">
                        {typeLabel}
                      </text>

                      <text
                        x={rx + width - 9}
                        y={ry + 18}
                        textAnchor="end"
                        fill="#f8fafc"
                        fontSize="10.5"
                        fontWeight="700"
                      >
                        {node.code}
                      </text>

                      <text
                        x={node.x}
                        y={node.y + 12}
                        textAnchor="middle"
                        fill={node.closed ? '#fda4af' : '#cbd5e1'}
                        fontSize="9.5"
                        fontWeight="500"
                      >
                        {node.name.length > 22 ? node.name.slice(0, 20) + '…' : node.name}
                      </text>
                    </g>
                  );
                })}

                {/* Active Route Segments on this Floor */}
                {visiblePathNodes.length > 1 && (
                  <g filter="url(#pathGlow)">
                    <polyline
                      points={visiblePathNodes.map(n => `${n.x},${n.y}`).join(' ')}
                      fill="none"
                      stroke="#ea580c"
                      strokeWidth="8"
                      strokeOpacity="0.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <polyline
                      points={visiblePathNodes.map(n => `${n.x},${n.y}`).join(' ')}
                      fill="none"
                      stroke="#f97316"
                      strokeWidth="4"
                      strokeDasharray="10 8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="animate-pulse"
                    />
                  </g>
                )}

                {/* Node Marker Dots */}
                {floorNodes.map(node => {
                  const isStart = node.id === startNodeId;
                  const isDest = node.id === destNodeId;
                  const isOnRoute = activeRoute?.pathNodeIds.includes(node.id);

                  if (node.type === 'corridor' && !isOnRoute) {
                    return (
                      <circle
                        key={node.id}
                        cx={node.x}
                        cy={node.y}
                        r={node.closed ? '6' : '4'}
                        fill={node.closed ? '#f43f5e' : '#334155'}
                        opacity={node.closed ? '0.9' : '0.4'}
                      />
                    );
                  }

                  if (isStart) {
                    return (
                      <g key={`marker-${node.id}`} className="pointer-events-none">
                        <circle cx={node.x} cy={node.y} r="14" fill="#10b981" fillOpacity="0.2" className="animate-ping" />
                        <circle cx={node.x} cy={node.y} r="8" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
                        <text x={node.x} y={node.y - 14} textAnchor="middle" fill="#10b981" fontSize="10" fontWeight="700">
                          START
                        </text>
                      </g>
                    );
                  }

                  if (isDest) {
                    return (
                      <g key={`marker-${node.id}`} className="pointer-events-none">
                        <circle cx={node.x} cy={node.y} r="16" fill="#ea580c" fillOpacity="0.25" className="animate-ping" />
                        <circle cx={node.x} cy={node.y} r="9" fill="#ea580c" stroke="#ffffff" strokeWidth="2" />
                        <text x={node.x} y={node.y - 16} textAnchor="middle" fill="#ea580c" fontSize="10" fontWeight="800">
                          DESTINATION
                        </text>
                      </g>
                    );
                  }

                  if (isOnRoute) {
                    return (
                      <circle
                        key={`waypoint-${node.id}`}
                        cx={node.x}
                        cy={node.y}
                        r="5"
                        fill="#fb923c"
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                    );
                  }

                  return null;
                })}

                {/* Floor Transition Indicators */}
                {activeRoute?.steps
                  .filter(step => (step.actionType === 'elevator' || step.actionType === 'stairs') && step.floor === selectedFloor)
                  .map((step, idx) => {
                    const node = floorNodes.find(n => n.id === step.nodeId);
                    if (!node) return null;

                    return (
                      <g key={`transit-${idx}`} transform={`translate(${node.x - 42}, ${node.y - 36})`}>
                        <rect x="0" y="0" width="84" height="22" rx="6" fill="#0f172a" stroke="#f97316" strokeWidth="1.5" />
                        <text x="42" y="14" textAnchor="middle" fill="#fb923c" fontSize="9" fontWeight="700">
                          {step.actionType === 'elevator' ? 'Lift Arrival' : 'Stair Arrival'}
                        </text>
                      </g>
                    );
                  })}
              </g>
            </svg>
          </div>

          {/* Compact Multi-Floor Route Strip (non-overlapping below SVG) */}
          {isMultiFloor && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-slate-900/90 border-t border-slate-800">
              <div className="flex items-center gap-2 min-w-0">
                <Navigation className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                <span className="text-xs font-semibold text-white truncate">
                  Multi-Floor Route: {routeFloors.map(f => (f === 0 ? 'GF' : `L${f}`)).join(' → ')}
                </span>
              </div>
              <div className="flex items-center gap-1">
                {routeFloors.map(f => (
                  <button
                    key={f}
                    onClick={() => setSelectedFloor(f)}
                    className={`px-2 py-0.5 text-[11px] font-bold rounded-md transition-colors ${
                      selectedFloor === f
                        ? 'bg-orange-500 text-white'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {f === 0 ? 'GF' : `L${f}`}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Live Room Search, Configurator, Benchmarks, TTS & Turn-by-Turn */}
        <div className="w-full lg:w-96 bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-800 flex flex-col lg:h-full min-h-0 overflow-hidden shadow-2xl">
          {/* Live Room Search Bar */}
          <div className="p-3 border-b border-slate-800 bg-slate-950/60 relative">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search any room/cabin (38-405B, 35-101, LIB-2F)..."
                className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-8 pr-8 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2 text-slate-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {filteredRooms.length > 0 && (
              <div className="absolute left-3 right-3 top-12 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-30 max-h-56 overflow-y-auto divide-y divide-slate-800">
                {filteredRooms.map(room => (
                  <button
                    key={room.id}
                    onClick={() => handleJumpToSearchResult(room)}
                    className="w-full text-left px-3 py-2 hover:bg-slate-800/80 flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-bold text-orange-400 mr-1.5">{room.code}</span>
                      <span className="text-slate-200">{room.name}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {room.buildingId.replace('block-', 'Blk ')} · {room.floor === 0 ? 'GF' : `L${room.floor}`}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Pickers & Route Controls */}
          <div className="p-4 border-b border-slate-800 bg-slate-900/60 backdrop-blur-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5 text-orange-400" /> Route Navigation
              </span>

              <button
                onClick={() => setAccessibleOnly(!accessibleOnly)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  accessibleOnly
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
                title="Step-Free Wheelchair Routing"
              >
                <Accessibility className="w-3.5 h-3.5" />
                <span>Wheelchair / Step-Free</span>
              </button>
            </div>

            {/* Start Node Selector */}
            <div>
              <label className="text-[11px] font-medium text-slate-400 mb-1 flex items-center justify-between">
                <span>Start Point</span>
                <span className="text-[10px] text-emerald-400">● Origin</span>
              </label>
              <select
                value={startNodeId}
                onChange={e => {
                  setStartNodeId(e.target.value);
                  const node = ALL_INDOOR_NODES.find(n => n.id === e.target.value);
                  if (node) setSelectedFloor(node.floor);
                }}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-orange-500"
              >
                {buildingRooms.map(r => (
                  <option key={r.id} value={r.id}>
                    {r.code} - {r.name} (Fl {r.floor === 0 ? 'G' : r.floor}){r.closed ? ' [CLOSED]' : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Destination Node Selector */}
            <div>
              <label className="text-[11px] font-medium text-slate-400 mb-1 flex items-center justify-between">
                <span>Destination Room</span>
                <span className="text-[10px] text-orange-400">● Target</span>
              </label>
              <select
                value={destNodeId}
                onChange={e => {
                  setDestNodeId(e.target.value);
                  const node = ALL_INDOOR_NODES.find(n => n.id === e.target.value);
                  if (node) setSelectedFloor(node.floor);
                }}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-orange-500"
              >
                {buildingRooms.map(r => (
                  <option key={r.id} value={r.id}>
                    {r.code} - {r.name} (Fl {r.floor === 0 ? 'G' : r.floor}){r.closed ? ' [CLOSED]' : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Algorithm Selector Switch */}
            <div className="pt-1 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-400">Algorithm:</span>
              <div className="flex bg-slate-800 p-0.5 rounded-lg border border-slate-700">
                <button
                  onClick={() => setAlgorithm('a-star')}
                  className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                    algorithm === 'a-star'
                      ? 'bg-orange-500 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  A* (Heuristic)
                </button>
                <button
                  onClick={() => setAlgorithm('dijkstra')}
                  className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                    algorithm === 'dijkstra'
                      ? 'bg-orange-500 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Dijkstra
                </button>
              </div>
            </div>
          </div>

          {/* Algorithm Comparison & Live Metrics Panel */}
          {benchmark && (
            <div className="p-3 bg-slate-950/80 border-b border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5" /> Engine Metrics
                </span>
                <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  {benchmark.efficiencyGainPercent > 0
                    ? `A* explores ${benchmark.efficiencyGainPercent}% fewer nodes`
                    : 'Optimal paths verified'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Distance</span>
                  <span className="text-sm font-bold text-white">
                    {activeRoute?.totalDistanceMeters}m
                  </span>
                  <span className="text-[9px] text-emerald-400 block mt-0.5">Optimal</span>
                </div>

                <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Nodes Explored</span>
                  <span className={`text-xs font-bold ${algorithm === 'a-star' ? 'text-orange-400' : 'text-slate-400'}`}>
                    A*: {benchmark.aStar.nodesExplored}
                  </span>
                  <span className="text-[9px] text-slate-500 block">
                    Dijkstra: {benchmark.dijkstra.nodesExplored}
                  </span>
                </div>

                <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Time</span>
                  <span className="text-sm font-bold text-cyan-400">
                    {activeRoute?.executionTimeMs}ms
                  </span>
                  <span className="text-[9px] text-slate-500 block mt-0.5">Sub-millisecond</span>
                </div>
              </div>
            </div>
          )}

          {/* Turn-by-Turn Guidance Instruction List + TTS Voice Control */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Steps ({activeRoute?.steps.length || 0})
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={isSpeaking ? stopVoiceGuidance : startVoiceGuidance}
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1 border transition-colors ${
                    isSpeaking
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      : 'bg-slate-800 hover:bg-slate-700 text-cyan-300 border-slate-700'
                  }`}
                  title="Web Speech Voice Turn-by-Turn Guidance"
                >
                  {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{isSpeaking ? 'Stop TTS' : 'Voice'}</span>
                </button>
                <button
                  onClick={handleShare}
                  className="text-[11px] font-semibold text-orange-400 hover:text-orange-300 flex items-center gap-1"
                  title="Share route to Campus Messenger"
                >
                  <Share2 className="w-3.5 h-3.5" /> Share
                </button>
              </div>
            </div>

            {copiedNotification && (
              <div className="px-3 py-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs rounded-xl flex items-center gap-2">
                <Check className="w-3.5 h-3.5 shrink-0" /> {copiedNotification}
              </div>
            )}

            {activeRoute && activeRoute.steps.length > 0 ? (
              activeRoute.steps.map(step => {
                const isCurrentFloor = step.floor === selectedFloor;
                const isSpoken = activeSpokenStep === step.stepNumber;
                return (
                  <div
                    key={step.stepNumber}
                    onClick={() => setSelectedFloor(step.floor)}
                    className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all flex items-start gap-3 ${
                      isSpoken
                        ? 'bg-cyan-950/70 border-cyan-400 text-white shadow-md'
                        : isCurrentFloor
                        ? 'bg-slate-800/90 border-orange-500/40 text-white shadow-sm'
                        : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:bg-slate-800/50'
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-[11px] shrink-0 ${
                        step.actionType === 'start'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : step.actionType === 'arrive'
                          ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                          : step.actionType === 'elevator' || step.actionType === 'stairs'
                          ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {step.stepNumber}
                    </div>

                    <div className="flex-1">
                      <p className="font-semibold text-slate-200 leading-snug">{step.instruction}</p>
                      <div className="flex items-center gap-3 mt-1 text-[10px] text-slate-400">
                        <span>Floor {step.floor === 0 ? 'G' : step.floor}</span>
                        {step.distanceMeters > 0 && <span>• {step.distanceMeters}m</span>}
                        {!isCurrentFloor && (
                          <span className="text-orange-400 font-medium">Click to view floor</span>
                        )}
                      </div>
                    </div>

                    <ChevronRight className={`w-4 h-4 shrink-0 ${isCurrentFloor ? 'text-orange-400' : 'text-slate-600'}`} />
                  </div>
                );
              })
            ) : (
              <div className="py-8 text-center text-slate-500 text-xs">
                {activeRoute?.blockedReason || 'Select start and destination rooms to calculate route.'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* QR Check-In & Shareable Deep-Link Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <QrCode className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">QR Check-In & Route Deep-Link</h3>
              </div>
              <button
                onClick={() => setShowQrModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Deterministic QR Matrix */}
            <div className="flex flex-col items-center gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
              <div className="p-3 bg-white rounded-xl">
                <svg width="147" height="147" viewBox="0 0 21 21" shapeRendering="crispEdges">
                  <rect width="21" height="21" fill="#ffffff" />
                  {qrMatrix.map((row, r) =>
                    row.map((cell, c) =>
                      cell ? <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#0f172a" /> : null
                    )
                  )}
                </svg>
              </div>
              <p className="text-[11px] text-slate-400 text-center break-all font-mono">{deepLinkUrl}</p>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(deepLinkUrl);
                  setCopiedNotification('Deep-link URL copied!');
                  setTimeout(() => setCopiedNotification(''), 2500);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold rounded-lg"
              >
                <Copy className="w-3.5 h-3.5" /> Copy Shareable Route URL
              </button>
            </div>

            {/* Simulate QR Anchor Scan */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 block">
                Simulate QR Wall Beacon Check-In (&ldquo;I am here&rdquo;)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={qrScanInput}
                  onChange={e => setQrScanInput(e.target.value)}
                  placeholder="Enter scanned code (e.g. 38-101, 38-G-LIFT1)..."
                  className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                />
                <button
                  onClick={() => qrScanInput.trim() && handleQrCheckIn(qrScanInput.trim())}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg"
                >
                  Check In
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {qrAnchors.map(anchor => (
                  <button
                    key={anchor.id}
                    onClick={() => handleQrCheckIn(anchor.id)}
                    className="flex items-center gap-1 px-2 py-1 text-[10px] bg-slate-800 hover:bg-emerald-600/20 hover:text-emerald-300 border border-slate-700 rounded-md text-slate-300"
                  >
                    <MapPin className="w-3 h-3 text-emerald-400" /> {anchor.code}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admin CRUD & Inspector Modal */}
      {showAdminModal && (
        <IndoorAdminModal
          currentBuildingId={selectedBuildingId}
          onGraphUpdated={() => setGraphVersion(v => v + 1)}
          onClose={() => {
            setGraphVersion(v => v + 1);
            setShowAdminModal(false);
          }}
        />
      )}
    </div>
  );
};

export default IndoorMapView;
