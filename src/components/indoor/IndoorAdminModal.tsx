import React, { useState, useMemo } from 'react';
import {
  X,
  Sliders,
  Database,
  Layers,
  Search,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Zap,
  FileCode,
  Copy,
  Check,
  Building2,
  Play,
  Plus,
  Trash2,
  RotateCcw,
  ShieldAlert,
  Wrench
} from 'lucide-react';
import {
  INDOOR_BUILDINGS,
  IndoorBuildingId,
  NodeType,
  MovementType,
  benchmarkRouting,
  BenchmarkComparison,
  getGraphSnapshot,
  addCustomNode,
  deleteCustomNode,
  addCustomEdge,
  deleteCustomEdge,
  toggleNodeOrEdgeClosure,
  resetCustomGraph
} from '../../services/indoorGraph';

interface IndoorAdminModalProps {
  currentBuildingId?: IndoorBuildingId;
  onGraphUpdated?: () => void;
  onClose: () => void;
}

export const IndoorAdminModal: React.FC<IndoorAdminModalProps> = ({
  currentBuildingId = 'block-38',
  onGraphUpdated,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'nodes' | 'edges' | 'benchmark'>('overview');
  const [filterBuilding, setFilterBuilding] = useState<string>(currentBuildingId);
  const [filterFloor, setFilterFloor] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [version, setVersion] = useState<number>(0);
  const [statusBanner, setStatusBanner] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  // Add Node Form State
  const [showAddNode, setShowAddNode] = useState<boolean>(false);
  const [newNodeBuilding, setNewNodeBuilding] = useState<IndoorBuildingId>(currentBuildingId);
  const [newNodeFloor, setNewNodeFloor] = useState<number>(0);
  const [newNodeCode, setNewNodeCode] = useState<string>('');
  const [newNodeName, setNewNodeName] = useState<string>('');
  const [newNodeType, setNewNodeType] = useState<NodeType>('room');
  const [newNodeX, setNewNodeX] = useState<number>(500);
  const [newNodeY, setNewNodeY] = useState<number>(400);
  const [newNodeAccessible, setNewNodeAccessible] = useState<boolean>(true);
  const [autoConnectNodeId, setAutoConnectNodeId] = useState<string>('');

  // Add Edge Form State
  const [showAddEdge, setShowAddEdge] = useState<boolean>(false);
  const [newEdgeFrom, setNewEdgeFrom] = useState<string>('38-0-FOYER');
  const [newEdgeTo, setNewEdgeTo] = useState<string>('38-0-DEAN');
  const [newEdgeWeight, setNewEdgeWeight] = useState<number>(12);
  const [newEdgeType, setNewEdgeType] = useState<MovementType>('corridor');
  const [newEdgeAccessible, setNewEdgeAccessible] = useState<boolean>(true);

  // Benchmark Sandbox State
  const [sandboxStartId, setSandboxStartId] = useState<string>('38-0-ENT-MAIN');
  const [sandboxDestId, setSandboxDestId] = useState<string>('38-4-38-405');
  const [sandboxAccessible, setSandboxAccessible] = useState<boolean>(false);
  const [sandboxResult, setSandboxResult] = useState<BenchmarkComparison | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const snapshot = useMemo(() => getGraphSnapshot(), [version]);
  const allNodes = snapshot.nodes;
  const allEdges = snapshot.edges;

  const notifyAction = (type: 'ok' | 'err', msg: string) => {
    setStatusBanner({ type, msg });
    setTimeout(() => setStatusBanner(null), 3200);
  };

  const triggerRefresh = () => {
    setVersion(v => v + 1);
    onGraphUpdated?.();
  };

  const filteredNodes = useMemo(() => {
    return allNodes.filter(n => {
      if (filterBuilding !== 'all' && n.buildingId !== filterBuilding) return false;
      if (filterFloor !== 'all' && n.floor !== parseInt(filterFloor, 10)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          n.id.toLowerCase().includes(q) ||
          n.code.toLowerCase().includes(q) ||
          n.name.toLowerCase().includes(q) ||
          n.type.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allNodes, filterBuilding, filterFloor, searchQuery]);

  const filteredEdges = useMemo(() => {
    const nodeIds = new Set(filteredNodes.map(n => n.id));
    return allEdges.filter(e => {
      if (filterBuilding !== 'all') {
        const fromNode = allNodes.find(n => n.id === e.from);
        if (fromNode?.buildingId !== filterBuilding) return false;
      }
      return nodeIds.has(e.from) || nodeIds.has(e.to);
    });
  }, [allNodes, allEdges, filteredNodes, filterBuilding]);

  const stats = useMemo(() => {
    const totalNodes = allNodes.length;
    const totalEdges = allEdges.length;
    const accessibleNodes = allNodes.filter(n => n.accessible).length;
    const verticalConnectors = allEdges.filter(e => e.type === 'stairs' || e.type === 'elevator').length;
    const closedCount = snapshot.closedNodeIds.length + snapshot.closedEdgeIds.length;
    const customCount = snapshot.customNodeIds.length + snapshot.customEdgeIds.length;

    return {
      totalNodes,
      totalEdges,
      accessibleNodes,
      accessiblePercent: totalNodes > 0 ? Math.round((accessibleNodes / totalNodes) * 100) : 0,
      verticalConnectors,
      closedCount,
      customCount
    };
  }, [allNodes, allEdges, snapshot]);

  const buildingFloorHubs = useMemo(
    () =>
      allNodes.filter(
        n =>
          n.buildingId === newNodeBuilding &&
          n.floor === newNodeFloor &&
          (n.type === 'corridor' || n.type === 'entrance' || n.type === 'elevator')
      ),
    [allNodes, newNodeBuilding, newNodeFloor]
  );

  const handleAddNode = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const cleanCode = newNodeCode.trim().toUpperCase();
      const id = `CUST-${newNodeBuilding.toUpperCase()}-${newNodeFloor}-${cleanCode.replace(/[^A-Z0-9-]/g, '')}-${Date.now().toString().slice(-4)}`;
      const created = addCustomNode({
        id,
        buildingId: newNodeBuilding,
        floor: newNodeFloor,
        code: cleanCode,
        name: newNodeName.trim(),
        type: newNodeType,
        x: newNodeX,
        y: newNodeY,
        accessible: newNodeType === 'stairs' ? false : newNodeAccessible,
        aliases: [cleanCode.toLowerCase(), newNodeName.trim().toLowerCase()]
      });

      const targetHub = autoConnectNodeId || buildingFloorHubs[0]?.id;
      if (targetHub) {
        const hub = allNodes.find(n => n.id === targetHub);
        const dist = hub
          ? Math.max(4, Math.round(Math.hypot(hub.x - created.x, hub.y - created.y) * 0.1))
          : 12;
        addCustomEdge({
          from: targetHub,
          to: created.id,
          weight: dist,
          type: 'corridor',
          accessible: created.accessible,
          bidirectional: true
        });
      }

      setNewNodeCode('');
      setNewNodeName('');
      setShowAddNode(false);
      triggerRefresh();
      notifyAction('ok', `Added room/node "${created.code}" and persisted to localStorage.`);
    } catch (err: any) {
      notifyAction('err', err?.message || 'Failed to add node.');
    }
  };

  const handleAddEdge = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const edge = addCustomEdge({
        from: newEdgeFrom,
        to: newEdgeTo,
        weight: newEdgeWeight,
        type: newEdgeType,
        accessible: newEdgeType === 'stairs' ? false : newEdgeAccessible,
        bidirectional: true
      });
      setShowAddEdge(false);
      triggerRefresh();
      notifyAction('ok', `Added edge ${edge.from} ↔ ${edge.to} (${edge.weight}m).`);
    } catch (err: any) {
      notifyAction('err', err?.message || 'Failed to add edge.');
    }
  };

  const handleToggleClosure = (kind: 'node' | 'edge', id: string) => {
    const nowClosed = toggleNodeOrEdgeClosure(kind, id);
    triggerRefresh();
    notifyAction('ok', `${kind === 'node' ? 'Node' : 'Edge'} ${id} marked ${nowClosed ? 'CLOSED (Maintenance)' : 'OPEN'}.`);
  };

  const handleDeleteNode = (id: string) => {
    if (deleteCustomNode(id)) {
      triggerRefresh();
      notifyAction('ok', `Deleted custom node ${id}.`);
    }
  };

  const handleDeleteEdge = (id: string) => {
    if (deleteCustomEdge(id)) {
      triggerRefresh();
      notifyAction('ok', `Deleted custom edge ${id}.`);
    }
  };

  const handleReset = () => {
    resetCustomGraph();
    triggerRefresh();
    notifyAction('ok', 'Graph restored to built-in 6-building defaults.');
  };

  const handleRunSandbox = () => {
    try {
      const res = benchmarkRouting(sandboxStartId, sandboxDestId, sandboxAccessible);
      setSandboxResult(res);
    } catch (err: any) {
      notifyAction('err', err?.message || 'Benchmark failed.');
    }
  };

  const handleCopyJSON = () => {
    const data = {
      timestamp: new Date().toISOString(),
      stats,
      snapshot
    };
    navigator.clipboard?.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-5xl max-h-[92vh] h-[90vh] bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100 font-sans">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between px-6 py-4 bg-slate-950/80 border-b border-slate-800 gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-orange-500/20">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Indoor Graph Admin CRUD & Engine Inspector
              </h2>
              <p className="text-xs text-slate-400">
                Persistent Nodes, Edges, Maintenance Closures & Section V Benchmarks
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-rose-950/60 hover:text-rose-300 text-slate-300 rounded-lg border border-slate-700 transition-colors"
              title="Reset all custom nodes, edges, and closures"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Graph</span>
            </button>
            <button
              onClick={handleCopyJSON}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-orange-400" />}
              <span>{copied ? 'Copied JSON' : 'Export JSON'}</span>
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Feedback Banner */}
        {statusBanner && (
          <div
            className={`px-6 py-2 text-xs font-semibold flex items-center gap-2 border-b ${
              statusBanner.type === 'ok'
                ? 'bg-emerald-950/60 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-950/60 border-rose-500/30 text-rose-300'
            }`}
          >
            {statusBanner.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
            <span>{statusBanner.msg}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 px-6 pt-3 bg-slate-950/40 border-b border-slate-800 overflow-x-auto">
          {[
            { id: 'overview', label: 'Graph Overview', icon: Database },
            { id: 'nodes', label: `Nodes CRUD (${allNodes.length})`, icon: Layers },
            { id: 'edges', label: `Edges & Closures (${allEdges.length})`, icon: ArrowRight },
            { id: 'benchmark', label: 'Dijkstra vs A* Benchmark', icon: Zap }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-all ${
                  isActive
                    ? 'border-orange-500 text-orange-400 bg-orange-500/10 rounded-t-lg'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-400 block mb-1">Total Vertices (V)</span>
                <span className="text-2xl font-extrabold text-white">{stats.totalNodes}</span>
                <span className="text-[11px] text-orange-400 block mt-1">{snapshot.customNodeIds.length} custom added</span>
              </div>

              <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-400 block mb-1">Total Edges (E)</span>
                <span className="text-2xl font-extrabold text-white">{stats.totalEdges}</span>
                <span className="text-[11px] text-emerald-400 block mt-1">{snapshot.customEdgeIds.length} custom edges</span>
              </div>

              <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-400 block mb-1">Step-Free Nodes</span>
                <span className="text-2xl font-extrabold text-emerald-400">{stats.accessiblePercent}%</span>
                <span className="text-[11px] text-slate-500 block mt-1">
                  {stats.accessibleNodes} of {stats.totalNodes} accessible
                </span>
              </div>

              <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-400 block mb-1">Maintenance Closures</span>
                <span className="text-2xl font-extrabold text-rose-400">{stats.closedCount}</span>
                <span className="text-[11px] text-slate-500 block mt-1">Avoided by A* & Dijkstra</span>
              </div>
            </div>

            <div className="bg-slate-950/50 p-5 rounded-2xl border border-slate-800">
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-orange-400" /> 6 Modeled LPU Campus Buildings
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {INDOOR_BUILDINGS.map(b => {
                  const bNodes = allNodes.filter(n => n.buildingId === b.id);
                  const bEdges = allEdges.filter(e => {
                    const fn = allNodes.find(n => n.id === e.from);
                    return fn?.buildingId === b.id;
                  });

                  return (
                    <div key={b.id} className="p-4 bg-slate-900 rounded-xl border border-slate-800/80">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-bold text-orange-400">{b.shortName}</span>
                        <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-300">
                          {b.floors.length} Floors
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mb-3">{b.description}</p>
                      <div className="flex items-center justify-between text-xs text-slate-300 border-t border-slate-800 pt-2">
                        <span>{bNodes.length} Nodes</span>
                        <span>{bEdges.length} Edges</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-slate-950/50 p-5 rounded-2xl border border-slate-800 space-y-2">
              <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2">
                <FileCode className="w-4 h-4" /> Algorithmic Engine & Persistence Spec
              </h3>
              <ul className="text-xs text-slate-400 list-disc list-inside space-y-1 pl-2">
                <li><strong className="text-slate-200">Dijkstra vs A*:</strong> Binary min-heap priority queue with 3D Euclidean heuristic h(n) = √((Δx)² + (Δy)² + (Δfloor × 4)²).</li>
                <li><strong className="text-slate-200">Persistent Admin CRUD:</strong> Custom rooms, corridors, edges, and closures persist in <code className="text-orange-300">localStorage</code> (`lpu_connect_indoor_graph_v1`).</li>
                <li><strong className="text-slate-200">Maintenance Avoidance:</strong> Any closed node or edge is dynamically pruned during pathfinding.</li>
              </ul>
            </div>
          </div>
        )}

        {/* Tab 2: Nodes CRUD */}
        {activeTab === 'nodes' && (
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden p-4 sm:p-6 gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/70 p-3 rounded-xl border border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={filterBuilding}
                  onChange={e => setFilterBuilding(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-xs rounded-lg px-2.5 py-1.5 text-white"
                >
                  <option value="all">All Buildings</option>
                  {INDOOR_BUILDINGS.map(b => (
                    <option key={b.id} value={b.id}>{b.shortName}</option>
                  ))}
                </select>

                <select
                  value={filterFloor}
                  onChange={e => setFilterFloor(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-xs rounded-lg px-2.5 py-1.5 text-white"
                >
                  <option value="all">All Floors</option>
                  {[0, 1, 2, 3, 4].map(fl => (
                    <option key={fl} value={fl}>{fl === 0 ? 'Ground Floor (0)' : `Floor ${fl}`}</option>
                  ))}
                </select>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search code, name, type..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="bg-slate-900 border border-slate-700 text-xs rounded-lg pl-8 pr-3 py-1.5 text-white w-56 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <button
                onClick={() => setShowAddNode(!showAddNode)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" /> {showAddNode ? 'Cancel' : 'Add Room / Node'}
              </button>
            </div>

            {/* Add Room / Node Form */}
            {showAddNode && (
              <form onSubmit={handleAddNode} className="bg-slate-950 p-4 rounded-xl border border-orange-500/40 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Building</label>
                  <select
                    value={newNodeBuilding}
                    onChange={e => {
                      const bId = e.target.value as IndoorBuildingId;
                      setNewNodeBuilding(bId);
                      const validFloors = INDOOR_BUILDINGS.find(b => b.id === bId)?.floors || [0];
                      if (!validFloors.includes(newNodeFloor as never)) setNewNodeFloor(0);
                    }}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  >
                    {INDOOR_BUILDINGS.map(b => (
                      <option key={b.id} value={b.id}>{b.shortName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Floor</label>
                  <select
                    value={newNodeFloor}
                    onChange={e => setNewNodeFloor(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  >
                    {(INDOOR_BUILDINGS.find(b => b.id === newNodeBuilding)?.floors || [0]).map(fl => (
                      <option key={fl} value={fl}>{fl === 0 ? 'Ground (0)' : `Floor ${fl}`}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Room Code *</label>
                  <input
                    required
                    placeholder="e.g. 38-499"
                    value={newNodeCode}
                    onChange={e => setNewNodeCode(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Type</label>
                  <select
                    value={newNodeType}
                    onChange={e => setNewNodeType(e.target.value as NodeType)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  >
                    <option value="room">Room</option>
                    <option value="lab">Lab</option>
                    <option value="faculty">Faculty Cabin</option>
                    <option value="corridor">Corridor Hub</option>
                    <option value="elevator">Elevator</option>
                    <option value="stairs">Stairs</option>
                    <option value="utility">Utility / Cafe</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="text-slate-400 block mb-1">Full Display Name *</label>
                  <input
                    required
                    placeholder="e.g. Quantum Computing Research Lab"
                    value={newNodeName}
                    onChange={e => setNewNodeName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">SVG Coords (X / Y)</label>
                  <div className="flex gap-1">
                    <input
                      type="number"
                      min={100}
                      max={900}
                      value={newNodeX}
                      onChange={e => setNewNodeX(Number(e.target.value))}
                      className="w-1/2 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                    />
                    <input
                      type="number"
                      min={90}
                      max={570}
                      value={newNodeY}
                      onChange={e => setNewNodeY(Number(e.target.value))}
                      className="w-1/2 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Auto-Link to Hub</label>
                  <select
                    value={autoConnectNodeId}
                    onChange={e => setAutoConnectNodeId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  >
                    {buildingFloorHubs.map(h => (
                      <option key={h.id} value={h.id}>{h.code} ({h.name})</option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2 sm:col-span-4 flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newNodeAccessible}
                      onChange={e => setNewNodeAccessible(e.target.checked)}
                    />
                    <span>Wheelchair / Step-Free Accessible</span>
                  </label>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg"
                  >
                    Save & Persist Node
                  </button>
                </div>
              </form>
            )}

            <div className="flex-1 min-h-0 overflow-y-auto border border-slate-800 rounded-xl bg-slate-950/50">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/90 text-slate-400 sticky top-0 border-b border-slate-800 uppercase text-[10px]">
                  <tr>
                    <th className="py-2.5 px-3">Code</th>
                    <th className="py-2.5 px-3">Room / Facility Name</th>
                    <th className="py-2.5 px-3">Floor</th>
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Coords</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
                  {filteredNodes.map(node => (
                    <tr key={node.id} className={`hover:bg-slate-800/40 ${node.closed ? 'bg-rose-950/20' : ''}`}>
                      <td className="py-2 px-3 text-white font-bold">
                        {node.code}
                        {node.isCustom && (
                          <span className="ml-1.5 px-1.5 py-0.5 text-[9px] bg-orange-500/20 text-orange-300 rounded">CUSTOM</span>
                        )}
                      </td>
                      <td className="py-2 px-3 font-sans text-slate-200">{node.name}</td>
                      <td className="py-2 px-3">{node.floor === 0 ? 'GF' : `L${node.floor}`}</td>
                      <td className="py-2 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-slate-800 text-slate-300">
                          {node.type}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-slate-500">{node.x},{node.y}</td>
                      <td className="py-2 px-3 font-sans">
                        {node.closed ? (
                          <span className="text-rose-400 font-semibold">Closed</span>
                        ) : (
                          <span className="text-emerald-400">Open</span>
                        )}
                      </td>
                      <td className="py-2 px-3 font-sans">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleToggleClosure('node', node.id)}
                            className={`px-2 py-1 rounded text-[10px] font-semibold flex items-center gap-1 ${
                              node.closed
                                ? 'bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30'
                                : 'bg-rose-600/20 text-rose-300 hover:bg-rose-600/30'
                            }`}
                            title="Toggle Maintenance Closure"
                          >
                            <Wrench className="w-3 h-3" />
                            {node.closed ? 'Reopen' : 'Close'}
                          </button>
                          {node.isCustom && (
                            <button
                              onClick={() => handleDeleteNode(node.id)}
                              className="p-1 rounded bg-slate-800 hover:bg-rose-600 text-rose-400 hover:text-white"
                              title="Delete custom node"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Edges & Maintenance Closures */}
        {activeTab === 'edges' && (
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden p-4 sm:p-6 gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/70 p-3 rounded-xl border border-slate-800 text-xs">
              <span className="text-slate-400">
                Showing {filteredEdges.length} edges • Toggle maintenance closures on corridors/lifts to test rerouting
              </span>
              <button
                onClick={() => setShowAddEdge(!showAddEdge)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" /> {showAddEdge ? 'Cancel' : 'Add Edge'}
              </button>
            </div>

            {showAddEdge && (
              <form onSubmit={handleAddEdge} className="bg-slate-950 p-4 rounded-xl border border-orange-500/40 grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs items-end">
                <div>
                  <label className="text-slate-400 block mb-1">From Node</label>
                  <select
                    value={newEdgeFrom}
                    onChange={e => setNewEdgeFrom(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  >
                    {allNodes.map(n => (
                      <option key={n.id} value={n.id}>{n.code} ({n.id})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">To Node</label>
                  <select
                    value={newEdgeTo}
                    onChange={e => setNewEdgeTo(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  >
                    {allNodes.map(n => (
                      <option key={n.id} value={n.id}>{n.code} ({n.id})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Distance (m)</label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={newEdgeWeight}
                    onChange={e => setNewEdgeWeight(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Movement Type</label>
                  <select
                    value={newEdgeType}
                    onChange={e => setNewEdgeType(e.target.value as MovementType)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                  >
                    <option value="corridor">Corridor</option>
                    <option value="elevator">Elevator</option>
                    <option value="ramp">Ramp</option>
                    <option value="stairs">Stairs</option>
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1 text-slate-300">
                    <input
                      type="checkbox"
                      checked={newEdgeAccessible}
                      onChange={e => setNewEdgeAccessible(e.target.checked)}
                    />
                    <span>Step-Free</span>
                  </label>
                  <button
                    type="submit"
                    className="flex-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg"
                  >
                    Save
                  </button>
                </div>
              </form>
            )}

            <div className="flex-1 min-h-0 overflow-y-auto border border-slate-800 rounded-xl bg-slate-950/50">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/90 text-slate-400 sticky top-0 border-b border-slate-800 uppercase text-[10px]">
                  <tr>
                    <th className="py-2.5 px-3">Edge ID</th>
                    <th className="py-2.5 px-3">From</th>
                    <th className="py-2.5 px-3">To</th>
                    <th className="py-2.5 px-3">Weight</th>
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Step-Free</th>
                    <th className="py-2.5 px-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
                  {filteredEdges.map(edge => (
                    <tr key={edge.id} className={`hover:bg-slate-800/50 ${edge.closed ? 'bg-rose-950/20' : ''}`}>
                      <td className="py-2 px-3 text-orange-400">
                        {edge.id}
                        {edge.isCustom && (
                          <span className="ml-1 px-1 py-0.5 text-[9px] bg-orange-500/20 text-orange-300 rounded">NEW</span>
                        )}
                      </td>
                      <td className="py-2 px-3 font-semibold text-slate-200">{edge.from}</td>
                      <td className="py-2 px-3 font-semibold text-slate-200">{edge.to}</td>
                      <td className="py-2 px-3 text-amber-400 font-bold">{edge.weight}m</td>
                      <td className="py-2 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                            edge.type === 'elevator'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : edge.type === 'stairs'
                              ? 'bg-rose-500/20 text-rose-400'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {edge.type}
                        </span>
                      </td>
                      <td className="py-2 px-3">
                        {edge.accessible ? (
                          <span className="text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Yes
                          </span>
                        ) : (
                          <span className="text-rose-400 flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5" /> No
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-3 font-sans">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleToggleClosure('edge', edge.id)}
                            className={`px-2 py-1 rounded text-[10px] font-semibold flex items-center gap-1 ${
                              edge.closed
                                ? 'bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30'
                                : 'bg-rose-600/20 text-rose-300 hover:bg-rose-600/30'
                            }`}
                          >
                            <Wrench className="w-3 h-3" />
                            {edge.closed ? 'Reopen' : 'Close'}
                          </button>
                          {edge.isCustom && (
                            <button
                              onClick={() => handleDeleteEdge(edge.id)}
                              className="p-1 rounded bg-slate-800 hover:bg-rose-600 text-rose-400 hover:text-white"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Benchmark Sandbox */}
        {activeTab === 'benchmark' && (
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-6">
            <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Origin Node</label>
                <select
                  value={sandboxStartId}
                  onChange={e => setSandboxStartId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-xs rounded-lg px-3 py-2 text-white"
                >
                  {allNodes.map(n => (
                    <option key={n.id} value={n.id}>
                      {n.code} - {n.name} (Fl {n.floor})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Target Node</label>
                <select
                  value={sandboxDestId}
                  onChange={e => setSandboxDestId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-xs rounded-lg px-3 py-2 text-white"
                >
                  {allNodes.map(n => (
                    <option key={n.id} value={n.id}>
                      {n.code} - {n.name} (Fl {n.floor})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sandboxAccessible}
                    onChange={e => setSandboxAccessible(e.target.checked)}
                    className="rounded text-orange-600 focus:ring-0"
                  />
                  <span>Step-Free Only</span>
                </label>

                <button
                  onClick={handleRunSandbox}
                  className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-orange-600/30 transition-all"
                >
                  <Play className="w-3.5 h-3.5 fill-current" /> Run Benchmark
                </button>
              </div>
            </div>

            {sandboxResult && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold uppercase text-slate-400">Dijkstra's Algorithm</span>
                      <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded">Blind Uniform-Cost</span>
                    </div>
                    <div className="space-y-2 text-xs text-slate-300">
                      <div className="flex justify-between py-1 border-b border-slate-800">
                        <span className="text-slate-400">Nodes Explored:</span>
                        <strong className="text-rose-400 font-mono text-sm">{sandboxResult.dijkstra.nodesExplored}</strong>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-800">
                        <span className="text-slate-400">Total Path Distance:</span>
                        <strong className="text-white font-mono text-sm">{sandboxResult.dijkstra.totalDistanceMeters}m</strong>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-800">
                        <span className="text-slate-400">Execution Time:</span>
                        <strong className="text-cyan-400 font-mono text-sm">{sandboxResult.dijkstra.executionTimeMs}ms</strong>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-950 p-5 rounded-2xl border border-orange-500/40 shadow-lg shadow-orange-500/10">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold uppercase text-orange-400">A* Search (Euclidean)</span>
                      <span className="text-[10px] bg-orange-500/20 text-orange-300 px-2 py-0.5 rounded border border-orange-500/30">Goal-Directed</span>
                    </div>
                    <div className="space-y-2 text-xs text-slate-300">
                      <div className="flex justify-between py-1 border-b border-slate-800">
                        <span className="text-slate-400">Nodes Explored:</span>
                        <strong className="text-emerald-400 font-mono text-sm">{sandboxResult.aStar.nodesExplored}</strong>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-800">
                        <span className="text-slate-400">Total Path Distance:</span>
                        <strong className="text-white font-mono text-sm">{sandboxResult.aStar.totalDistanceMeters}m</strong>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-800">
                        <span className="text-slate-400">Search Space Reduction:</span>
                        <strong className="text-emerald-400 font-mono font-bold">{sandboxResult.efficiencyGainPercent}% fewer nodes</strong>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                    Optimal Path Node Sequence:
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
                    {sandboxResult.aStar.nodes.map((n, idx) => (
                      <React.Fragment key={n.id}>
                        <span className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-200">
                          {n.code} ({n.floor === 0 ? 'GF' : `L${n.floor}`})
                        </span>
                        {idx < sandboxResult.aStar.nodes.length - 1 && (
                          <ArrowRight className="w-3 h-3 text-orange-500" />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default IndoorAdminModal;
