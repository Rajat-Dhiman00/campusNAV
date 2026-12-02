/**
 * LPU Campus Connect - Indoor Navigation Graph Engine
 * Implements Weighted Graph G=(V,E), Multi-Floor Vertical Routing,
 * Dijkstra's Algorithm, A* (A-Star) Euclidean Heuristic Search,
 * Accessibility Routing, Persistent Admin CRUD & Closures, Deep-Links,
 * and Algorithmic Performance Benchmarking.
 *
 * Modeled for 6 LPU Phagwara Buildings:
 * - Block 38: School of Computer Science & Engineering (Floors 0 to 4)
 * - Block 34: Mittal School of Business (Floors 0 to 3)
 * - Block 32: School of Polytechnic & Applied Sciences (Floors 0 to 3)
 * - Block 35: Shanti Devi Mittal Auditorium (Floors 0 to 2)
 * - Central Library: Knowledge Resource Centre (Floors 0 to 3)
 * - Uni-Mall: Campus Shopping & Food Arcade (Floors 0 to 3)
 */

export type IndoorBuildingId =
  | 'block-38'
  | 'block-34'
  | 'block-32'
  | 'block-35'
  | 'central-library'
  | 'uni-mall';

export type NodeType =
  | 'entrance'
  | 'corridor'
  | 'room'
  | 'lab'
  | 'faculty'
  | 'stairs'
  | 'elevator'
  | 'ramp'
  | 'restroom'
  | 'utility';

export type MovementType = 'corridor' | 'stairs' | 'elevator' | 'ramp';

export interface IndoorNode {
  id: string;
  buildingId: IndoorBuildingId;
  floor: number; // 0 = Ground, 1 = 1st, 2 = 2nd, etc.
  name: string;
  code: string; // e.g. "38-405", "38-402", "38-405B", "35-AUD"
  type: NodeType;
  x: number; // Coordinate in SVG space (0 - 1000)
  y: number; // Coordinate in SVG space (0 - 650)
  accessible: boolean; // Wheelchair / step-free accessible
  department?: string;
  description?: string;
  aliases?: string[];
  closed?: boolean; // Maintenance / temporary closure flag
  isCustom?: boolean; // Added via Admin CRUD
}

export interface IndoorEdge {
  id: string;
  from: string;
  to: string;
  weight: number; // Physical distance in meters
  type: MovementType;
  accessible: boolean; // Accessible for wheelchair / step-free navigation
  bidirectional: boolean;
  closed?: boolean; // Maintenance / temporary closure flag
  isCustom?: boolean; // Added via Admin CRUD
}

export interface NavigationStep {
  stepNumber: number;
  instruction: string;
  distanceMeters: number;
  floor: number;
  actionType: 'start' | 'walk' | 'turn-left' | 'turn-right' | 'stairs' | 'elevator' | 'arrive';
  nodeId: string;
  targetFloor?: number;
}

export interface RouteResult {
  algorithm: 'dijkstra' | 'a-star';
  pathNodeIds: string[];
  nodes: IndoorNode[];
  totalDistanceMeters: number;
  nodesExplored: number;
  executionTimeMs: number;
  steps: NavigationStep[];
  floorsTraversed: number[];
  accessible: boolean;
  blockedReason?: string;
}

export interface BenchmarkComparison {
  startNode: IndoorNode;
  destinationNode: IndoorNode;
  accessibleOnly: boolean;
  dijkstra: RouteResult;
  aStar: RouteResult;
  efficiencyGainPercent: number; // Reduction in nodes explored by A*
  distanceDifferenceMeters: number; // Should be 0 for admissible heuristics
  speedupMultiplier: number;
}

export interface GraphSnapshot {
  buildings: typeof INDOOR_BUILDINGS;
  nodes: IndoorNode[];
  edges: IndoorEdge[];
  closedNodeIds: string[];
  closedEdgeIds: string[];
  customNodeIds: string[];
  customEdgeIds: string[];
}

interface PersistedGraphState {
  customNodes: IndoorNode[];
  customEdges: IndoorEdge[];
  closedNodeIds: string[];
  closedEdgeIds: string[];
}

const STORAGE_KEY = 'lpu_connect_indoor_graph_v1';

// ---------------------------------------------------------------------------
// Min-Heap / Priority Queue Implementation
// ---------------------------------------------------------------------------

class PriorityQueue<T> {
  private items: { item: T; priority: number }[] = [];

  push(item: T, priority: number): void {
    this.items.push({ item, priority });
    this.bubbleUp(this.items.length - 1);
  }

  pop(): T | undefined {
    if (this.items.length === 0) return undefined;
    const top = this.items[0].item;
    const bottom = this.items.pop()!;
    if (this.items.length > 0) {
      this.items[0] = bottom;
      this.bubbleDown(0);
    }
    return top;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  private bubbleUp(idx: number): void {
    while (idx > 0) {
      const parentIdx = Math.floor((idx - 1) / 2);
      if (this.items[idx].priority >= this.items[parentIdx].priority) break;
      [this.items[idx], this.items[parentIdx]] = [this.items[parentIdx], this.items[idx]];
      idx = parentIdx;
    }
  }

  private bubbleDown(idx: number): void {
    const length = this.items.length;
    while (true) {
      let smallest = idx;
      const left = 2 * idx + 1;
      const right = 2 * idx + 2;

      if (left < length && this.items[left].priority < this.items[smallest].priority) {
        smallest = left;
      }
      if (right < length && this.items[right].priority < this.items[smallest].priority) {
        smallest = right;
      }
      if (smallest === idx) break;
      [this.items[idx], this.items[smallest]] = [this.items[smallest], this.items[idx]];
      idx = smallest;
    }
  }
}

// ---------------------------------------------------------------------------
// Buildings Registry (6 LPU Buildings)
// ---------------------------------------------------------------------------

export const INDOOR_BUILDINGS = [
  {
    id: 'block-38' as IndoorBuildingId,
    name: 'Block 38 (School of Computer Science & Engineering)',
    shortName: 'Block 38 · CSE',
    code: '38',
    floors: [0, 1, 2, 3, 4],
    floorNames: ['Ground Floor', '1st Floor', '2nd Floor', '3rd Floor', '4th Floor'],
    description: 'Flagship CSE & IT block housing AI, Cyber Security, Cloud & Software Engineering Labs',
    defaultCenter: { x: 500, y: 300 }
  },
  {
    id: 'block-34' as IndoorBuildingId,
    name: 'Block 34 (Mittal School of Business)',
    shortName: 'Block 34 · Business',
    code: '34',
    floors: [0, 1, 2, 3],
    floorNames: ['Ground Floor', '1st Floor', '2nd Floor', '3rd Floor'],
    description: 'Management block, Executive MBA suites, Incubation Centre & Finance Analytics Labs',
    defaultCenter: { x: 500, y: 300 }
  },
  {
    id: 'block-32' as IndoorBuildingId,
    name: 'Block 32 (Polytechnic & Applied Sciences)',
    shortName: 'Block 32 · Polytechnic',
    code: '32',
    floors: [0, 1, 2, 3],
    floorNames: ['Ground Floor', '1st Floor', '2nd Floor', '3rd Floor'],
    description: 'Applied Physics, Chemistry, Moot Court & Hardware Engineering Labs',
    defaultCenter: { x: 500, y: 300 }
  },
  {
    id: 'block-35' as IndoorBuildingId,
    name: 'Block 35 (Shanti Devi Mittal Auditorium)',
    shortName: 'Block 35 · Auditorium',
    code: '35',
    floors: [0, 1, 2],
    floorNames: ['Ground Foyer & Stage', '1st Floor Balcony & Hall', '2nd Floor AV Gallery'],
    description: '2,500-seat flagship university auditorium, convocation hall, VIP green rooms & exam hall 35-101',
    defaultCenter: { x: 500, y: 300 }
  },
  {
    id: 'central-library' as IndoorBuildingId,
    name: 'Central Library (Knowledge Resource Centre)',
    shortName: 'Central Library',
    code: 'LIB',
    floors: [0, 1, 2, 3],
    floorNames: ['Ground Floor Circulation', '1st Floor CSE & Engg', '2nd Floor Digital Lab', '3rd Floor Theses'],
    description: '4-story university library with RFID circulation, 24x7 reading hall, IEEE terminals & research archives',
    defaultCenter: { x: 500, y: 300 }
  },
  {
    id: 'uni-mall' as IndoorBuildingId,
    name: 'Uni-Mall (Shopping & Food Arcade)',
    shortName: 'Uni-Mall',
    code: 'MALL',
    floors: [0, 1, 2, 3],
    floorNames: ['Ground Food Court', '1st Floor Tech & Retail', '2nd Floor Print & Services', '3rd Floor Terrace'],
    description: 'Multi-level campus lifestyle hub with food courts, ATMs, bookstores, printing & rooftop dining',
    defaultCenter: { x: 500, y: 300 }
  }
] as const;

// ---------------------------------------------------------------------------
// Default Node Generators
// ---------------------------------------------------------------------------

function generateBlock38Nodes(): IndoorNode[] {
  const nodes: IndoorNode[] = [];

  // Ground Floor (Floor 0)
  nodes.push(
    { id: '38-0-ENT-MAIN', buildingId: 'block-38', floor: 0, name: 'Main Entrance (North Porch)', code: '38-G-ENT', type: 'entrance', x: 500, y: 550, accessible: true, aliases: ['main gate', 'entrance', 'ground entrance'] },
    { id: '38-0-ENT-RAMP', buildingId: 'block-38', floor: 0, name: 'Accessible Ramp Entrance (West)', code: '38-G-RAMP', type: 'ramp', x: 200, y: 550, accessible: true, aliases: ['ramp', 'accessible gate'] },
    { id: '38-0-FOYER', buildingId: 'block-38', floor: 0, name: 'Central Grand Foyer & Helpdesk', code: '38-G-FOYER', type: 'corridor', x: 500, y: 450, accessible: true, aliases: ['reception', 'help desk', 'foyer'] },
    { id: '38-0-COR-W', buildingId: 'block-38', floor: 0, name: 'West Corridor Intersection (GF)', code: '38-G-CW', type: 'corridor', x: 260, y: 450, accessible: true },
    { id: '38-0-COR-E', buildingId: 'block-38', floor: 0, name: 'East Corridor Intersection (GF)', code: '38-G-CE', type: 'corridor', x: 740, y: 450, accessible: true },
    { id: '38-0-COR-C', buildingId: 'block-38', floor: 0, name: 'Central Hallway (GF)', code: '38-G-CC', type: 'corridor', x: 500, y: 260, accessible: true },
    { id: '38-0-COR-NW', buildingId: 'block-38', floor: 0, name: 'North-West Corridor (GF)', code: '38-G-CNW', type: 'corridor', x: 260, y: 260, accessible: true },
    { id: '38-0-COR-NE', buildingId: 'block-38', floor: 0, name: 'North-East Corridor (GF)', code: '38-G-CNE', type: 'corridor', x: 740, y: 260, accessible: true },
    { id: '38-0-LIFT-1', buildingId: 'block-38', floor: 0, name: 'Elevator 1 (High-Speed Accessible Lift)', code: '38-G-LIFT1', type: 'elevator', x: 440, y: 230, accessible: true, aliases: ['lift 1', 'elevator 1'] },
    { id: '38-0-LIFT-2', buildingId: 'block-38', floor: 0, name: 'Elevator 2 (Accessible Lift)', code: '38-G-LIFT2', type: 'elevator', x: 560, y: 230, accessible: true, aliases: ['lift 2', 'elevator 2'] },
    { id: '38-0-STAIR-W', buildingId: 'block-38', floor: 0, name: 'West Stairwell A', code: '38-G-STAIR-W', type: 'stairs', x: 180, y: 260, accessible: false, aliases: ['west stairs', 'stairs a'] },
    { id: '38-0-STAIR-E', buildingId: 'block-38', floor: 0, name: 'East Stairwell B', code: '38-G-STAIR-E', type: 'stairs', x: 820, y: 260, accessible: false, aliases: ['east stairs', 'stairs b'] },
    { id: '38-0-DEAN', buildingId: 'block-38', floor: 0, name: 'Office of the Dean, School of CSE (38-001)', code: '38-001', type: 'faculty', x: 340, y: 490, accessible: true, aliases: ['dean cse', '38-001', 'dean office'] },
    { id: '38-0-AUDI', buildingId: 'block-38', floor: 0, name: 'CSE Mini Auditorium (38-002)', code: '38-002', type: 'room', x: 660, y: 490, accessible: true, aliases: ['cse audi', 'audi 38', '38-002'] },
    { id: '38-0-SERVER', buildingId: 'block-38', floor: 0, name: 'Central Campus Cloud Server Room (38-005)', code: '38-005', type: 'utility', x: 140, y: 370, accessible: true, aliases: ['server room', 'datacenter'] },
    { id: '38-0-CAFE', buildingId: 'block-38', floor: 0, name: 'CSE Student Tuck Shop & Cafe', code: '38-G-CAFE', type: 'utility', x: 860, y: 370, accessible: true, aliases: ['cafe', 'tuck shop', 'canteen'] },
    { id: '38-0-RESTROOM', buildingId: 'block-38', floor: 0, name: 'Restrooms & Step-Free Accessible WC', code: '38-G-WC', type: 'restroom', x: 500, y: 130, accessible: true, aliases: ['washroom', 'toilet', 'restroom'] }
  );

  // Floors 1, 2, 3, 4 with consistent architectural layout
  const floorData: {
    floor: number;
    nameSuffix: string;
    rooms: { code: string; name: string; type: NodeType; x: number; y: number; aliases: string[] }[];
  }[] = [
    {
      floor: 1,
      nameSuffix: '(1st Floor)',
      rooms: [
        { code: '38-101', name: 'CSE Programming Lab 1 (C++/Java)', type: 'lab', x: 150, y: 370, aliases: ['lab 1', '38-101'] },
        { code: '38-102', name: 'CSE Programming Lab 2 (Python/Data Structures)', type: 'lab', x: 850, y: 370, aliases: ['lab 2', '38-102'] },
        { code: '38-105', name: 'Cloud Computing & DevOps Lab', type: 'lab', x: 150, y: 170, aliases: ['cloud lab', 'devops lab', '38-105'] },
        { code: '38-108', name: 'Room 38-108 (Lecture Hall)', type: 'room', x: 850, y: 170, aliases: ['38-108', 'hall 108'] },
        { code: '38-110', name: 'HOD CSE Secretariat & Office', type: 'faculty', x: 340, y: 490, aliases: ['hod cse', '38-110'] },
        { code: '38-115', name: 'Faculty Cabin: Dr. Ramesh Nair (Networks)', type: 'faculty', x: 660, y: 490, aliases: ['dr ramesh nair', '38-115'] }
      ]
    },
    {
      floor: 2,
      nameSuffix: '(2nd Floor)',
      rooms: [
        { code: '38-201', name: 'Cyber Security & Forensics Lab', type: 'lab', x: 150, y: 370, aliases: ['cyber lab', 'security lab', '38-201'] },
        { code: '38-204', name: 'Big Data & Web Tech Lab (38-204)', type: 'lab', x: 850, y: 370, aliases: ['big data lab', 'web lab', '38-204', 'prof sunita verma'] },
        { code: '38-205', name: 'Room 38-205 (Smart Classroom - K22GF)', type: 'room', x: 150, y: 170, aliases: ['38-205', 'class 205'] },
        { code: '38-208', name: 'Room 38-208 (Interactive Classroom)', type: 'room', x: 850, y: 170, aliases: ['38-208', 'class 208'] },
        { code: '38-212', name: 'Faculty Cabin: Prof. Vikram Patel (OS & Systems)', type: 'faculty', x: 340, y: 490, aliases: ['prof vikram', '38-212'] },
        { code: '38-218', name: 'Faculty Cabin: Dr. Neha Kapoor (DBMS)', type: 'faculty', x: 660, y: 490, aliases: ['dr neha', '38-218'] }
      ]
    },
    {
      floor: 3,
      nameSuffix: '(3rd Floor)',
      rooms: [
        { code: '38-301', name: 'AI, Cloud & Deep Learning Lab (38-301)', type: 'lab', x: 150, y: 370, aliases: ['ai lab', 'deep learning lab', '38-301', 'dr gurpreet singh'] },
        { code: '38-305', name: 'IoT & Embedded Robotics Lab', type: 'lab', x: 850, y: 370, aliases: ['iot lab', 'robotics lab', '38-305'] },
        { code: '38-308', name: 'Room 38-308 (CSE Lecture Hall)', type: 'room', x: 150, y: 170, aliases: ['38-308', 'hall 308'] },
        { code: '38-310', name: 'Faculty Cabin: Dr. Verma (PEA Coordinator)', type: 'faculty', x: 340, y: 490, aliases: ['dr verma', '38-310'] },
        { code: '38-315', name: 'Faculty Cabin: Dr. Ananya Mukherjee (AI/ML)', type: 'faculty', x: 660, y: 490, aliases: ['dr ananya', '38-315'] },
        { code: '38-318', name: 'CSE Research Scholar Workspace (38-318)', type: 'room', x: 850, y: 170, aliases: ['phd room', 'research room', '38-318'] }
      ]
    },
    {
      floor: 4,
      nameSuffix: '(4th Floor)',
      rooms: [
        { code: '38-401', name: 'AR/VR & Metaverse Experience Lab', type: 'lab', x: 150, y: 370, aliases: ['ar vr lab', 'metaverse lab', '38-401'] },
        { code: '38-402', name: 'Faculty Cabin: Dr. Anand Sharma (HOD CSE)', type: 'faculty', x: 340, y: 490, aliases: ['dr sharma', 'dr anand sharma', 'dr sharma cabin', '38-402', 'sharma'] },
        { code: '38-405', name: 'Room 38-405 (OS & Cloud Computing Lab)', type: 'lab', x: 850, y: 370, aliases: ['room 38-405', '38-405', '405', 'cse lab 3', 'os lab', 'node-38-405'] },
        { code: '38-405B', name: 'Faculty Cabin: Prof. Neha Kaur (AI/ML)', type: 'faculty', x: 670, y: 135, aliases: ['38-405b', 'prof neha kaur', 'neha kaur', 'node-38-405b'] },
        { code: '38-408', name: 'Room 38-408 (Seminar Hall 4)', type: 'room', x: 150, y: 170, aliases: ['seminar hall 4', '38-408'] },
        { code: '38-412', name: 'Faculty Cabin: Prof. Gurpreet Singh (Algorithms)', type: 'faculty', x: 660, y: 490, aliases: ['prof gurpreet', '38-412'] },
        { code: '38-415', name: 'CSE Capstone Project Studio (38-415)', type: 'room', x: 850, y: 170, aliases: ['project studio', 'capstone room', '38-415'] }
      ]
    }
  ];

  for (const f of floorData) {
    const floor = f.floor;
    nodes.push(
      { id: `38-${floor}-FOYER`, buildingId: 'block-38', floor, name: `Central Foyer ${f.nameSuffix}`, code: `38-${floor}-FOYER`, type: 'corridor', x: 500, y: 450, accessible: true },
      { id: `38-${floor}-COR-W`, buildingId: 'block-38', floor, name: `West Corridor ${f.nameSuffix}`, code: `38-${floor}-CW`, type: 'corridor', x: 260, y: 450, accessible: true },
      { id: `38-${floor}-COR-E`, buildingId: 'block-38', floor, name: `East Corridor ${f.nameSuffix}`, code: `38-${floor}-CE`, type: 'corridor', x: 740, y: 450, accessible: true },
      { id: `38-${floor}-COR-C`, buildingId: 'block-38', floor, name: `Central Hallway ${f.nameSuffix}`, code: `38-${floor}-CC`, type: 'corridor', x: 500, y: 260, accessible: true },
      { id: `38-${floor}-COR-NW`, buildingId: 'block-38', floor, name: `North-West Corridor ${f.nameSuffix}`, code: `38-${floor}-CNW`, type: 'corridor', x: 260, y: 260, accessible: true },
      { id: `38-${floor}-COR-NE`, buildingId: 'block-38', floor, name: `North-East Corridor ${f.nameSuffix}`, code: `38-${floor}-CNE`, type: 'corridor', x: 740, y: 260, accessible: true },
      { id: `38-${floor}-LIFT-1`, buildingId: 'block-38', floor, name: `Elevator 1 ${f.nameSuffix}`, code: `38-${floor}-LIFT1`, type: 'elevator', x: 440, y: 230, accessible: true, aliases: ['lift 1', 'elevator 1'] },
      { id: `38-${floor}-LIFT-2`, buildingId: 'block-38', floor, name: `Elevator 2 ${f.nameSuffix}`, code: `38-${floor}-LIFT2`, type: 'elevator', x: 560, y: 230, accessible: true, aliases: ['lift 2', 'elevator 2'] },
      { id: `38-${floor}-STAIR-W`, buildingId: 'block-38', floor, name: `West Stairwell A ${f.nameSuffix}`, code: `38-${floor}-STAIR-W`, type: 'stairs', x: 180, y: 260, accessible: false, aliases: ['west stairs', 'stairs a'] },
      { id: `38-${floor}-STAIR-E`, buildingId: 'block-38', floor, name: `East Stairwell B ${f.nameSuffix}`, code: `38-${floor}-STAIR-E`, type: 'stairs', x: 820, y: 260, accessible: false, aliases: ['east stairs', 'stairs b'] },
      { id: `38-${floor}-RESTROOM`, buildingId: 'block-38', floor, name: `Restrooms & Accessible WC ${f.nameSuffix}`, code: `38-${floor}-WC`, type: 'restroom', x: 500, y: 130, accessible: true, aliases: ['washroom', 'toilet', 'restroom'] }
    );

    for (const r of f.rooms) {
      nodes.push({
        id: `38-${floor}-${r.code}`,
        buildingId: 'block-38',
        floor,
        name: r.name,
        code: r.code,
        type: r.type,
        x: r.x,
        y: r.y,
        accessible: true,
        department: 'School of CSE',
        aliases: r.aliases
      });
    }
  }

  return nodes;
}

function generateBlock34Nodes(): IndoorNode[] {
  const nodes: IndoorNode[] = [];
  const floors = [0, 1, 2, 3];

  for (const floor of floors) {
    const suffix = floor === 0 ? '(Ground Floor)' : `(Floor ${floor})`;
    nodes.push(
      { id: `34-${floor}-ENT`, buildingId: 'block-34', floor, name: floor === 0 ? 'Block 34 Main Entrance' : `Central Hallway ${suffix}`, code: `34-${floor}-MAIN`, type: floor === 0 ? 'entrance' : 'corridor', x: 500, y: 500, accessible: true },
      { id: `34-${floor}-COR-W`, buildingId: 'block-34', floor, name: `West Corridor ${suffix}`, code: `34-${floor}-CW`, type: 'corridor', x: 260, y: 350, accessible: true },
      { id: `34-${floor}-COR-E`, buildingId: 'block-34', floor, name: `East Corridor ${suffix}`, code: `34-${floor}-CE`, type: 'corridor', x: 740, y: 350, accessible: true },
      { id: `34-${floor}-LIFT`, buildingId: 'block-34', floor, name: `Business Block Lift ${suffix}`, code: `34-${floor}-LIFT`, type: 'elevator', x: 455, y: 250, accessible: true, aliases: ['lift', 'elevator'] },
      { id: `34-${floor}-STAIR`, buildingId: 'block-34', floor, name: `Staircase ${suffix}`, code: `34-${floor}-STAIR`, type: 'stairs', x: 545, y: 250, accessible: false, aliases: ['stairs'] },
      { id: `34-${floor}-WC`, buildingId: 'block-34', floor, name: `Restrooms ${suffix}`, code: `34-${floor}-WC`, type: 'restroom', x: 500, y: 130, accessible: true }
    );
  }

  nodes.push(
    { id: '34-0-RAMP', buildingId: 'block-34', floor: 0, name: 'Block 34 Step-Free Ramp Entry', code: '34-G-RAMP', type: 'ramp', x: 200, y: 500, accessible: true, aliases: ['34 ramp'] },
    { id: '34-0-ADM', buildingId: 'block-34', floor: 0, name: 'MBA Admissions & Counselling (34-001)', code: '34-001', type: 'room', x: 160, y: 420, accessible: true, aliases: ['34-001', 'admissions'] },
    { id: '34-0-INC', buildingId: 'block-34', floor: 0, name: 'Startup Incubation Lounge (34-005)', code: '34-005', type: 'room', x: 840, y: 420, accessible: true, aliases: ['34-005', 'incubation'] },
    { id: '34-1-104', buildingId: 'block-34', floor: 1, name: 'Bloomberg Financial Trading Lab (34-104)', code: '34-104', type: 'lab', x: 160, y: 320, accessible: true, aliases: ['bloomberg lab', '34-104'] },
    { id: '34-1-105', buildingId: 'block-34', floor: 1, name: 'Executive Seminar Room (34-105)', code: '34-105', type: 'room', x: 840, y: 320, accessible: true, aliases: ['34-105'] },
    { id: '34-2-201', buildingId: 'block-34', floor: 2, name: 'Room 34-201 (Marketing Analytics Studio)', code: '34-201', type: 'room', x: 840, y: 320, accessible: true, aliases: ['34-201', 'marketing studio'] },
    { id: '34-2-208', buildingId: 'block-34', floor: 2, name: 'Case Study Theatre (34-208)', code: '34-208', type: 'room', x: 160, y: 320, accessible: true, aliases: ['34-208'] },
    { id: '34-3-305', buildingId: 'block-34', floor: 3, name: 'Faculty Cabin: Dr. Gupta (Business Analytics)', code: '34-305', type: 'faculty', x: 160, y: 320, accessible: true, aliases: ['dr gupta', 'dr gupta cabin', '34-305'] },
    { id: '34-3-310', buildingId: 'block-34', floor: 3, name: 'Dean Business Conference Suite (34-310)', code: '34-310', type: 'faculty', x: 840, y: 320, accessible: true, aliases: ['34-310'] }
  );

  return nodes;
}

function generateBlock32Nodes(): IndoorNode[] {
  const nodes: IndoorNode[] = [];
  const floors = [0, 1, 2, 3];

  for (const floor of floors) {
    const suffix = floor === 0 ? '(Ground Floor)' : `(Floor ${floor})`;
    nodes.push(
      { id: `32-${floor}-ENT`, buildingId: 'block-32', floor, name: floor === 0 ? 'Block 32 Portico Entrance' : `Central Hallway ${suffix}`, code: `32-${floor}-MAIN`, type: floor === 0 ? 'entrance' : 'corridor', x: 500, y: 500, accessible: true },
      { id: `32-${floor}-COR-W`, buildingId: 'block-32', floor, name: `West Corridor ${suffix}`, code: `32-${floor}-CW`, type: 'corridor', x: 260, y: 350, accessible: true },
      { id: `32-${floor}-COR-E`, buildingId: 'block-32', floor, name: `East Corridor ${suffix}`, code: `32-${floor}-CE`, type: 'corridor', x: 740, y: 350, accessible: true },
      { id: `32-${floor}-LIFT`, buildingId: 'block-32', floor, name: `Central Lift ${suffix}`, code: `32-${floor}-LIFT`, type: 'elevator', x: 455, y: 250, accessible: true },
      { id: `32-${floor}-STAIR`, buildingId: 'block-32', floor, name: `Main Stairs ${suffix}`, code: `32-${floor}-STAIR`, type: 'stairs', x: 545, y: 250, accessible: false },
      { id: `32-${floor}-WC`, buildingId: 'block-32', floor, name: `Restrooms ${suffix}`, code: `32-${floor}-WC`, type: 'restroom', x: 500, y: 130, accessible: true }
    );
  }

  nodes.push(
    { id: '32-0-RAMP', buildingId: 'block-32', floor: 0, name: 'Block 32 Accessible Ramp', code: '32-G-RAMP', type: 'ramp', x: 200, y: 500, accessible: true },
    { id: '32-0-001', buildingId: 'block-32', floor: 0, name: 'Applied Physics Workshop (32-001)', code: '32-001', type: 'lab', x: 160, y: 320, accessible: true, aliases: ['32-001', 'physics workshop'] },
    { id: '32-1-104', buildingId: 'block-32', floor: 1, name: 'Room 32-104 (Applied Chemistry Lab)', code: '32-104', type: 'lab', x: 160, y: 320, accessible: true, aliases: ['32-104', 'chemistry lab'] },
    { id: '32-1-105', buildingId: 'block-32', floor: 1, name: 'Management Lecture Hall (32-105)', code: '32-105', type: 'room', x: 840, y: 320, accessible: true, aliases: ['32-105'] },
    { id: '32-2-201', buildingId: 'block-32', floor: 2, name: 'School of Law Moot Court Room (32-201)', code: '32-201', type: 'room', x: 840, y: 320, accessible: true, aliases: ['moot court', '32-201'] },
    { id: '32-3-302', buildingId: 'block-32', floor: 3, name: 'Digital Electronics & Microcontroller Lab (32-302)', code: '32-302', type: 'lab', x: 160, y: 320, accessible: true, aliases: ['32-302', 'microcontroller lab'] },
    { id: '32-3-304', buildingId: 'block-32', floor: 3, name: 'Faculty Cabin: Dr. Neha Duggal (Marketing)', code: '32-304', type: 'faculty', x: 840, y: 320, accessible: true, aliases: ['32-304', 'dr neha duggal'] },
    { id: '32-3-401', buildingId: 'block-32', floor: 3, name: 'Faculty Cabin: Dr. Rajiv Malhotra (Dean)', code: '32-401', type: 'faculty', x: 500, y: 575, accessible: true, aliases: ['32-401', 'dr rajiv malhotra'] }
  );

  return nodes;
}

function generateBlock35Nodes(): IndoorNode[] {
  const nodes: IndoorNode[] = [];
  const floors = [0, 1, 2];

  for (const floor of floors) {
    const suffix = floor === 0 ? '(Ground Foyer)' : floor === 1 ? '(Balcony Level)' : '(AV Gallery)';
    nodes.push(
      { id: `35-${floor}-FOYER`, buildingId: 'block-35', floor, name: floor === 0 ? 'Grand Auditorium Entrance & Lobby' : `Upper Concourse ${suffix}`, code: floor === 0 ? '35-G-ENT' : `35-${floor}-FOYER`, type: floor === 0 ? 'entrance' : 'corridor', x: 500, y: 520, accessible: true, aliases: floor === 0 ? ['35 entrance', 'auditorium gate'] : undefined },
      { id: `35-${floor}-COR-W`, buildingId: 'block-35', floor, name: `West Concourse ${suffix}`, code: `35-${floor}-CW`, type: 'corridor', x: 260, y: 360, accessible: true },
      { id: `35-${floor}-COR-E`, buildingId: 'block-35', floor, name: `East Concourse ${suffix}`, code: `35-${floor}-CE`, type: 'corridor', x: 740, y: 360, accessible: true },
      { id: `35-${floor}-LIFT`, buildingId: 'block-35', floor, name: `Auditorium Lift ${suffix}`, code: `35-${floor}-LIFT`, type: 'elevator', x: 445, y: 250, accessible: true, aliases: ['35 lift', 'elevator'] },
      { id: `35-${floor}-STAIR-W`, buildingId: 'block-35', floor, name: `West Grand Staircase ${suffix}`, code: `35-${floor}-STAIR-W`, type: 'stairs', x: 180, y: 250, accessible: false },
      { id: `35-${floor}-STAIR-E`, buildingId: 'block-35', floor, name: `East Grand Staircase ${suffix}`, code: `35-${floor}-STAIR-E`, type: 'stairs', x: 820, y: 250, accessible: false },
      { id: `35-${floor}-WC`, buildingId: 'block-35', floor, name: `Accessible Restrooms ${suffix}`, code: `35-${floor}-WC`, type: 'restroom', x: 560, y: 250, accessible: true }
    );
  }

  nodes.push(
    { id: '35-0-RAMP', buildingId: 'block-35', floor: 0, name: 'Mittal Auditorium Step-Free Ramp', code: '35-G-RAMP', type: 'ramp', x: 220, y: 520, accessible: true },
    { id: '35-0-AUD', buildingId: 'block-35', floor: 0, name: 'Main Auditorium Hall & Stage (35-AUD)', code: '35-AUD', type: 'room', x: 500, y: 145, accessible: true, aliases: ['35-aud', 'shanti devi mittal auditorium', 'main hall'] },
    { id: '35-0-VIP', buildingId: 'block-35', floor: 0, name: 'VIP Green Room & Backstage (35-VIP)', code: '35-VIP', type: 'faculty', x: 840, y: 450, accessible: true, aliases: ['35-vip', 'green room'] },
    { id: '35-1-BALC', buildingId: 'block-35', floor: 1, name: 'Balcony Seating Tier (35-BALC)', code: '35-BALC', type: 'room', x: 500, y: 145, accessible: true, aliases: ['35-balc', 'balcony'] },
    { id: '35-1-101', buildingId: 'block-35', floor: 1, name: 'Exam & Convocation Hall 35-101', code: '35-101', type: 'room', x: 160, y: 360, accessible: true, aliases: ['35-101', 'exam hall 35-101'] },
    { id: '35-2-AV', buildingId: 'block-35', floor: 2, name: 'AV Projection & Sound Control (35-201)', code: '35-201', type: 'utility', x: 500, y: 145, accessible: true, aliases: ['35-201', 'av booth'] },
    { id: '35-2-CONF', buildingId: 'block-35', floor: 2, name: 'Cultural Affairs Briefing Studio (35-204)', code: '35-204', type: 'room', x: 840, y: 360, accessible: true, aliases: ['35-204'] }
  );

  return nodes;
}

function generateCentralLibraryNodes(): IndoorNode[] {
  const nodes: IndoorNode[] = [];
  const floors = [0, 1, 2, 3];

  for (const floor of floors) {
    const suffix = floor === 0 ? '(GF)' : `(L${floor})`;
    nodes.push(
      { id: `LIB-${floor}-FOYER`, buildingId: 'central-library', floor, name: floor === 0 ? 'Library RFID Security Gate & Lobby' : `Central Reading Atrium ${suffix}`, code: floor === 0 ? 'LIB-G-ENT' : `LIB-${floor}-FOYER`, type: floor === 0 ? 'entrance' : 'corridor', x: 500, y: 520, accessible: true, aliases: floor === 0 ? ['library entrance', 'lib gate'] : undefined },
      { id: `LIB-${floor}-COR-W`, buildingId: 'central-library', floor, name: `West Stacks Corridor ${suffix}`, code: `LIB-${floor}-CW`, type: 'corridor', x: 260, y: 350, accessible: true },
      { id: `LIB-${floor}-COR-E`, buildingId: 'central-library', floor, name: `East Reading Corridor ${suffix}`, code: `LIB-${floor}-CE`, type: 'corridor', x: 740, y: 350, accessible: true },
      { id: `LIB-${floor}-LIFT`, buildingId: 'central-library', floor, name: `Library Accessible Lift ${suffix}`, code: `LIB-${floor}-LIFT`, type: 'elevator', x: 455, y: 250, accessible: true, aliases: ['library lift', 'elevator'] },
      { id: `LIB-${floor}-STAIR`, buildingId: 'central-library', floor, name: `Spiral Staircase ${suffix}`, code: `LIB-${floor}-STAIR`, type: 'stairs', x: 545, y: 250, accessible: false },
      { id: `LIB-${floor}-WC`, buildingId: 'central-library', floor, name: `Restrooms ${suffix}`, code: `LIB-${floor}-WC`, type: 'restroom', x: 500, y: 130, accessible: true }
    );
  }

  nodes.push(
    { id: 'LIB-0-RAMP', buildingId: 'central-library', floor: 0, name: 'Library Step-Free Access Ramp', code: 'LIB-G-RAMP', type: 'ramp', x: 210, y: 520, accessible: true },
    { id: 'LIB-0-CIRC', buildingId: 'central-library', floor: 0, name: 'RFID Circulation & Issue Desk (LIB-GF)', code: 'LIB-GF', type: 'utility', x: 160, y: 350, accessible: true, aliases: ['lib-gf', 'circulation desk', 'issue counter'] },
    { id: 'LIB-0-READ', buildingId: 'central-library', floor: 0, name: '24x7 Quiet Reading Hall (LIB-002)', code: 'LIB-002', type: 'room', x: 840, y: 350, accessible: true, aliases: ['lib-002', 'reading hall', '24x7 reading'] },
    { id: 'LIB-1-CSE', buildingId: 'central-library', floor: 1, name: 'CSE & Engineering Books Wing (LIB-1F)', code: 'LIB-1F', type: 'room', x: 160, y: 350, accessible: true, aliases: ['lib-1f', 'cse section', 'engineering books'] },
    { id: 'LIB-1-MGMT', buildingId: 'central-library', floor: 1, name: 'Management & Law Stacks (LIB-104)', code: 'LIB-104', type: 'room', x: 840, y: 350, accessible: true, aliases: ['lib-104'] },
    { id: 'LIB-2-DIGI', buildingId: 'central-library', floor: 2, name: 'Digital Library & IEEE Terminal Lab (LIB-2F)', code: 'LIB-2F', type: 'lab', x: 160, y: 350, accessible: true, aliases: ['lib-2f', 'digital lab', 'e-library'] },
    { id: 'LIB-2-POD', buildingId: 'central-library', floor: 2, name: 'Group Discussion Study Pods (LIB-205)', code: 'LIB-205', type: 'room', x: 840, y: 350, accessible: true, aliases: ['lib-205', 'study pods'] },
    { id: 'LIB-3-THESES', buildingId: 'central-library', floor: 3, name: 'PhD Theses & Rare Archives (LIB-3F)', code: 'LIB-3F', type: 'room', x: 160, y: 350, accessible: true, aliases: ['lib-3f', 'theses', 'archives'] },
    { id: 'LIB-3-RES', buildingId: 'central-library', floor: 3, name: 'Research Scholar Quiet Lounge (LIB-302)', code: 'LIB-302', type: 'faculty', x: 840, y: 350, accessible: true, aliases: ['lib-302'] }
  );

  return nodes;
}

function generateUniMallNodes(): IndoorNode[] {
  const nodes: IndoorNode[] = [];
  const floors = [0, 1, 2, 3];

  for (const floor of floors) {
    const suffix = floor === 0 ? '(GF)' : `(L${floor})`;
    nodes.push(
      { id: `MALL-${floor}-ATRIUM`, buildingId: 'uni-mall', floor, name: floor === 0 ? 'Uni-Mall Main Plaza Entrance' : `Central Arcade Atrium ${suffix}`, code: floor === 0 ? 'MALL-G-ENT' : `MALL-${floor}-ATRIUM`, type: floor === 0 ? 'entrance' : 'corridor', x: 500, y: 520, accessible: true, aliases: floor === 0 ? ['uni-mall entrance', 'mall gate'] : undefined },
      { id: `MALL-${floor}-COR-W`, buildingId: 'uni-mall', floor, name: `West Arcade Walkway ${suffix}`, code: `MALL-${floor}-CW`, type: 'corridor', x: 260, y: 350, accessible: true },
      { id: `MALL-${floor}-COR-E`, buildingId: 'uni-mall', floor, name: `East Arcade Walkway ${suffix}`, code: `MALL-${floor}-CE`, type: 'corridor', x: 740, y: 350, accessible: true },
      { id: `MALL-${floor}-LIFT`, buildingId: 'uni-mall', floor, name: `Uni-Mall Glass Elevator ${suffix}`, code: `MALL-${floor}-LIFT`, type: 'elevator', x: 455, y: 250, accessible: true, aliases: ['mall lift', 'elevator'] },
      { id: `MALL-${floor}-STAIR`, buildingId: 'uni-mall', floor, name: `Escalator / Stairs ${suffix}`, code: `MALL-${floor}-STAIR`, type: 'stairs', x: 545, y: 250, accessible: false },
      { id: `MALL-${floor}-WC`, buildingId: 'uni-mall', floor, name: `Mall Restrooms ${suffix}`, code: `MALL-${floor}-WC`, type: 'restroom', x: 500, y: 130, accessible: true }
    );
  }

  nodes.push(
    { id: 'MALL-0-RAMP', buildingId: 'uni-mall', floor: 0, name: 'Uni-Mall Barrier-Free Ramp', code: 'MALL-G-RAMP', type: 'ramp', x: 210, y: 520, accessible: true },
    { id: 'MALL-0-FC1', buildingId: 'uni-mall', floor: 0, name: "Food Court 1: Domino's, Subway & Cafe (MALL-GF)", code: 'MALL-GF', type: 'utility', x: 160, y: 350, accessible: true, aliases: ['mall-gf', 'food court 1', 'dominos', 'subway'] },
    { id: 'MALL-0-BANK', buildingId: 'uni-mall', floor: 0, name: 'SBI / HDFC ATMs & Campus Mart (MALL-002)', code: 'MALL-002', type: 'utility', x: 840, y: 350, accessible: true, aliases: ['mall-002', 'atm', 'campus mart'] },
    { id: 'MALL-1-TECH', buildingId: 'uni-mall', floor: 1, name: 'Fashion, Tech & Gadget Store (MALL-1F)', code: 'MALL-1F', type: 'room', x: 160, y: 350, accessible: true, aliases: ['mall-1f', 'tech store'] },
    { id: 'MALL-1-BOOK', buildingId: 'uni-mall', floor: 1, name: 'LPU Bookstore & Souvenir Shop (MALL-104)', code: 'MALL-104', type: 'room', x: 840, y: 350, accessible: true, aliases: ['mall-104', 'bookstore'] },
    { id: 'MALL-2-PRINT', buildingId: 'uni-mall', floor: 2, name: 'Printing, Thesis Binding & Stationery (MALL-2F)', code: 'MALL-2F', type: 'utility', x: 160, y: 350, accessible: true, aliases: ['mall-2f', 'printing', 'stationery'] },
    { id: 'MALL-2-SALON', buildingId: 'uni-mall', floor: 2, name: 'Student Wellness & Travel Desk (MALL-204)', code: 'MALL-204', type: 'room', x: 840, y: 350, accessible: true, aliases: ['mall-204'] },
    { id: 'MALL-3-TERRACE', buildingId: 'uni-mall', floor: 3, name: 'Level 3 Sunset Food Terrace (MALL-3F)', code: 'MALL-3F', type: 'utility', x: 500, y: 145, accessible: true, aliases: ['mall-3f', 'food terrace', 'sunset terrace'] }
  );

  return nodes;
}

// ---------------------------------------------------------------------------
// Default Edge Generators
// ---------------------------------------------------------------------------

function generateBlock38Edges(): IndoorEdge[] {
  const edges: IndoorEdge[] = [];
  let edgeCounter = 1;

  function addEdge(from: string, to: string, weight: number, type: MovementType, accessible: boolean) {
    edges.push({ id: `e38-${edgeCounter++}`, from, to, weight, type, accessible, bidirectional: true });
  }

  // Ground Floor Connections
  addEdge('38-0-ENT-MAIN', '38-0-FOYER', 10, 'corridor', true);
  addEdge('38-0-ENT-RAMP', '38-0-COR-W', 12, 'ramp', true);
  addEdge('38-0-FOYER', '38-0-COR-W', 24, 'corridor', true);
  addEdge('38-0-FOYER', '38-0-COR-E', 24, 'corridor', true);
  addEdge('38-0-FOYER', '38-0-COR-C', 19, 'corridor', true);
  addEdge('38-0-FOYER', '38-0-DEAN', 16, 'corridor', true);
  addEdge('38-0-FOYER', '38-0-AUDI', 16, 'corridor', true);

  addEdge('38-0-COR-W', '38-0-COR-NW', 19, 'corridor', true);
  addEdge('38-0-COR-W', '38-0-SERVER', 14, 'corridor', true);
  addEdge('38-0-COR-E', '38-0-COR-NE', 19, 'corridor', true);
  addEdge('38-0-COR-E', '38-0-CAFE', 14, 'corridor', true);

  addEdge('38-0-COR-C', '38-0-COR-NW', 24, 'corridor', true);
  addEdge('38-0-COR-C', '38-0-COR-NE', 24, 'corridor', true);
  addEdge('38-0-COR-C', '38-0-LIFT-1', 7, 'corridor', true);
  addEdge('38-0-COR-C', '38-0-LIFT-2', 7, 'corridor', true);
  addEdge('38-0-COR-C', '38-0-RESTROOM', 13, 'corridor', true);

  addEdge('38-0-COR-NW', '38-0-STAIR-W', 8, 'corridor', true);
  addEdge('38-0-COR-NE', '38-0-STAIR-E', 8, 'corridor', true);

  const floors = [1, 2, 3, 4];
  for (const fl of floors) {
    addEdge(`38-${fl}-FOYER`, `38-${fl}-COR-W`, 24, 'corridor', true);
    addEdge(`38-${fl}-FOYER`, `38-${fl}-COR-E`, 24, 'corridor', true);
    addEdge(`38-${fl}-FOYER`, `38-${fl}-COR-C`, 19, 'corridor', true);

    addEdge(`38-${fl}-COR-W`, `38-${fl}-COR-NW`, 19, 'corridor', true);
    addEdge(`38-${fl}-COR-E`, `38-${fl}-COR-NE`, 19, 'corridor', true);

    addEdge(`38-${fl}-COR-C`, `38-${fl}-COR-NW`, 24, 'corridor', true);
    addEdge(`38-${fl}-COR-C`, `38-${fl}-COR-NE`, 24, 'corridor', true);
    addEdge(`38-${fl}-COR-C`, `38-${fl}-LIFT-1`, 7, 'corridor', true);
    addEdge(`38-${fl}-COR-C`, `38-${fl}-LIFT-2`, 7, 'corridor', true);
    addEdge(`38-${fl}-COR-C`, `38-${fl}-RESTROOM`, 13, 'corridor', true);

    addEdge(`38-${fl}-COR-NW`, `38-${fl}-STAIR-W`, 8, 'corridor', true);
    addEdge(`38-${fl}-COR-NE`, `38-${fl}-STAIR-E`, 8, 'corridor', true);
  }

  // Floor 1
  addEdge('38-1-COR-W', '38-1-38-101', 12, 'corridor', true);
  addEdge('38-1-COR-E', '38-1-38-102', 12, 'corridor', true);
  addEdge('38-1-COR-NW', '38-1-38-105', 14, 'corridor', true);
  addEdge('38-1-COR-NE', '38-1-38-108', 14, 'corridor', true);
  addEdge('38-1-FOYER', '38-1-38-110', 16, 'corridor', true);
  addEdge('38-1-FOYER', '38-1-38-115', 16, 'corridor', true);

  // Floor 2
  addEdge('38-2-COR-W', '38-2-38-201', 12, 'corridor', true);
  addEdge('38-2-COR-E', '38-2-38-204', 12, 'corridor', true);
  addEdge('38-2-COR-NW', '38-2-38-205', 14, 'corridor', true);
  addEdge('38-2-COR-NE', '38-2-38-208', 14, 'corridor', true);
  addEdge('38-2-FOYER', '38-2-38-212', 16, 'corridor', true);
  addEdge('38-2-FOYER', '38-2-38-218', 16, 'corridor', true);

  // Floor 3
  addEdge('38-3-COR-W', '38-3-38-301', 12, 'corridor', true);
  addEdge('38-3-COR-E', '38-3-38-305', 12, 'corridor', true);
  addEdge('38-3-COR-NW', '38-3-38-308', 14, 'corridor', true);
  addEdge('38-3-COR-NE', '38-3-38-318', 14, 'corridor', true);
  addEdge('38-3-FOYER', '38-3-38-310', 16, 'corridor', true);
  addEdge('38-3-FOYER', '38-3-38-315', 16, 'corridor', true);

  // Floor 4
  addEdge('38-4-COR-W', '38-4-38-401', 12, 'corridor', true);
  addEdge('38-4-COR-E', '38-4-38-405', 12, 'corridor', true);
  addEdge('38-4-COR-NE', '38-4-38-405B', 13, 'corridor', true);
  addEdge('38-4-COR-NW', '38-4-38-408', 14, 'corridor', true);
  addEdge('38-4-COR-NE', '38-4-38-415', 14, 'corridor', true);
  addEdge('38-4-FOYER', '38-4-38-402', 16, 'corridor', true);
  addEdge('38-4-FOYER', '38-4-38-412', 16, 'corridor', true);

  // Vertical Connectors
  for (let fl = 0; fl < 4; fl++) {
    const nextFl = fl + 1;
    addEdge(`38-${fl}-LIFT-1`, `38-${nextFl}-LIFT-1`, 5, 'elevator', true);
    addEdge(`38-${fl}-LIFT-2`, `38-${nextFl}-LIFT-2`, 5, 'elevator', true);
    addEdge(`38-${fl}-STAIR-W`, `38-${nextFl}-STAIR-W`, 10, 'stairs', false);
    addEdge(`38-${fl}-STAIR-E`, `38-${nextFl}-STAIR-E`, 10, 'stairs', false);
  }

  return edges;
}

function generateBlock34Edges(): IndoorEdge[] {
  const edges: IndoorEdge[] = [];
  let edgeCounter = 1;

  function addEdge(from: string, to: string, weight: number, type: MovementType, accessible: boolean) {
    edges.push({ id: `e34-${edgeCounter++}`, from, to, weight, type, accessible, bidirectional: true });
  }

  const floors = [0, 1, 2, 3];
  for (const fl of floors) {
    addEdge(`34-${fl}-ENT`, `34-${fl}-COR-W`, 25, 'corridor', true);
    addEdge(`34-${fl}-ENT`, `34-${fl}-COR-E`, 25, 'corridor', true);
    addEdge(`34-${fl}-ENT`, `34-${fl}-LIFT`, 15, 'corridor', true);
    addEdge(`34-${fl}-ENT`, `34-${fl}-STAIR`, 15, 'corridor', true);
    addEdge(`34-${fl}-COR-W`, `34-${fl}-LIFT`, 18, 'corridor', true);
    addEdge(`34-${fl}-COR-E`, `34-${fl}-STAIR`, 18, 'corridor', true);
    addEdge(`34-${fl}-LIFT`, `34-${fl}-WC`, 10, 'corridor', true);
  }

  addEdge('34-0-RAMP', '34-0-COR-W', 14, 'ramp', true);
  addEdge('34-0-COR-W', '34-0-ADM', 10, 'corridor', true);
  addEdge('34-0-COR-E', '34-0-INC', 10, 'corridor', true);
  addEdge('34-1-COR-W', '34-1-104', 10, 'corridor', true);
  addEdge('34-1-COR-E', '34-1-105', 10, 'corridor', true);
  addEdge('34-2-COR-E', '34-2-201', 10, 'corridor', true);
  addEdge('34-2-COR-W', '34-2-208', 10, 'corridor', true);
  addEdge('34-3-COR-W', '34-3-305', 10, 'corridor', true);
  addEdge('34-3-COR-E', '34-3-310', 10, 'corridor', true);

  for (let fl = 0; fl < 3; fl++) {
    addEdge(`34-${fl}-LIFT`, `34-${fl + 1}-LIFT`, 5, 'elevator', true);
    addEdge(`34-${fl}-STAIR`, `34-${fl + 1}-STAIR`, 10, 'stairs', false);
  }

  return edges;
}

function generateBlock32Edges(): IndoorEdge[] {
  const edges: IndoorEdge[] = [];
  let edgeCounter = 1;

  function addEdge(from: string, to: string, weight: number, type: MovementType, accessible: boolean) {
    edges.push({ id: `e32-${edgeCounter++}`, from, to, weight, type, accessible, bidirectional: true });
  }

  const floors = [0, 1, 2, 3];
  for (const fl of floors) {
    addEdge(`32-${fl}-ENT`, `32-${fl}-COR-W`, 25, 'corridor', true);
    addEdge(`32-${fl}-ENT`, `32-${fl}-COR-E`, 25, 'corridor', true);
    addEdge(`32-${fl}-ENT`, `32-${fl}-LIFT`, 15, 'corridor', true);
    addEdge(`32-${fl}-ENT`, `32-${fl}-STAIR`, 15, 'corridor', true);
    addEdge(`32-${fl}-COR-W`, `32-${fl}-LIFT`, 18, 'corridor', true);
    addEdge(`32-${fl}-COR-E`, `32-${fl}-STAIR`, 18, 'corridor', true);
    addEdge(`32-${fl}-LIFT`, `32-${fl}-WC`, 10, 'corridor', true);
  }

  addEdge('32-0-RAMP', '32-0-COR-W', 14, 'ramp', true);
  addEdge('32-0-COR-W', '32-0-001', 10, 'corridor', true);
  addEdge('32-1-COR-W', '32-1-104', 10, 'corridor', true);
  addEdge('32-1-COR-E', '32-1-105', 10, 'corridor', true);
  addEdge('32-2-COR-E', '32-2-201', 10, 'corridor', true);
  addEdge('32-3-COR-W', '32-3-302', 10, 'corridor', true);
  addEdge('32-3-COR-E', '32-3-304', 10, 'corridor', true);
  addEdge('32-3-ENT', '32-3-401', 8, 'corridor', true);

  for (let fl = 0; fl < 3; fl++) {
    addEdge(`32-${fl}-LIFT`, `32-${fl + 1}-LIFT`, 5, 'elevator', true);
    addEdge(`32-${fl}-STAIR`, `32-${fl + 1}-STAIR`, 10, 'stairs', false);
  }

  return edges;
}

function generateBlock35Edges(): IndoorEdge[] {
  const edges: IndoorEdge[] = [];
  let edgeCounter = 1;

  function addEdge(from: string, to: string, weight: number, type: MovementType, accessible: boolean) {
    edges.push({ id: `e35-${edgeCounter++}`, from, to, weight, type, accessible, bidirectional: true });
  }

  for (const fl of [0, 1, 2]) {
    addEdge(`35-${fl}-FOYER`, `35-${fl}-COR-W`, 24, 'corridor', true);
    addEdge(`35-${fl}-FOYER`, `35-${fl}-COR-E`, 24, 'corridor', true);
    addEdge(`35-${fl}-FOYER`, `35-${fl}-LIFT`, 16, 'corridor', true);
    addEdge(`35-${fl}-COR-W`, `35-${fl}-LIFT`, 16, 'corridor', true);
    addEdge(`35-${fl}-COR-W`, `35-${fl}-STAIR-W`, 11, 'corridor', true);
    addEdge(`35-${fl}-COR-E`, `35-${fl}-STAIR-E`, 11, 'corridor', true);
    addEdge(`35-${fl}-COR-E`, `35-${fl}-WC`, 16, 'corridor', true);
    addEdge(`35-${fl}-LIFT`, `35-${fl}-WC`, 12, 'corridor', true);
  }

  addEdge('35-0-RAMP', '35-0-COR-W', 15, 'ramp', true);
  addEdge('35-0-LIFT', '35-0-AUD', 12, 'corridor', true);
  addEdge('35-0-COR-E', '35-0-VIP', 14, 'corridor', true);
  addEdge('35-1-LIFT', '35-1-BALC', 12, 'corridor', true);
  addEdge('35-1-COR-W', '35-1-101', 10, 'corridor', true);
  addEdge('35-2-LIFT', '35-2-AV', 12, 'corridor', true);
  addEdge('35-2-COR-E', '35-2-CONF', 10, 'corridor', true);

  for (let fl = 0; fl < 2; fl++) {
    addEdge(`35-${fl}-LIFT`, `35-${fl + 1}-LIFT`, 5, 'elevator', true);
    addEdge(`35-${fl}-STAIR-W`, `35-${fl + 1}-STAIR-W`, 10, 'stairs', false);
    addEdge(`35-${fl}-STAIR-E`, `35-${fl + 1}-STAIR-E`, 10, 'stairs', false);
  }

  return edges;
}

function generateCentralLibraryEdges(): IndoorEdge[] {
  const edges: IndoorEdge[] = [];
  let edgeCounter = 1;

  function addEdge(from: string, to: string, weight: number, type: MovementType, accessible: boolean) {
    edges.push({ id: `elib-${edgeCounter++}`, from, to, weight, type, accessible, bidirectional: true });
  }

  for (const fl of [0, 1, 2, 3]) {
    addEdge(`LIB-${fl}-FOYER`, `LIB-${fl}-COR-W`, 24, 'corridor', true);
    addEdge(`LIB-${fl}-FOYER`, `LIB-${fl}-COR-E`, 24, 'corridor', true);
    addEdge(`LIB-${fl}-FOYER`, `LIB-${fl}-LIFT`, 16, 'corridor', true);
    addEdge(`LIB-${fl}-FOYER`, `LIB-${fl}-STAIR`, 16, 'corridor', true);
    addEdge(`LIB-${fl}-COR-W`, `LIB-${fl}-LIFT`, 18, 'corridor', true);
    addEdge(`LIB-${fl}-COR-E`, `LIB-${fl}-STAIR`, 18, 'corridor', true);
    addEdge(`LIB-${fl}-LIFT`, `LIB-${fl}-WC`, 11, 'corridor', true);
  }

  addEdge('LIB-0-RAMP', 'LIB-0-COR-W', 15, 'ramp', true);
  addEdge('LIB-0-COR-W', 'LIB-0-CIRC', 10, 'corridor', true);
  addEdge('LIB-0-COR-E', 'LIB-0-READ', 10, 'corridor', true);
  addEdge('LIB-1-COR-W', 'LIB-1-CSE', 10, 'corridor', true);
  addEdge('LIB-1-COR-E', 'LIB-1-MGMT', 10, 'corridor', true);
  addEdge('LIB-2-COR-W', 'LIB-2-DIGI', 10, 'corridor', true);
  addEdge('LIB-2-COR-E', 'LIB-2-POD', 10, 'corridor', true);
  addEdge('LIB-3-COR-W', 'LIB-3-THESES', 10, 'corridor', true);
  addEdge('LIB-3-COR-E', 'LIB-3-RES', 10, 'corridor', true);

  for (let fl = 0; fl < 3; fl++) {
    addEdge(`LIB-${fl}-LIFT`, `LIB-${fl + 1}-LIFT`, 5, 'elevator', true);
    addEdge(`LIB-${fl}-STAIR`, `LIB-${fl + 1}-STAIR`, 10, 'stairs', false);
  }

  return edges;
}

function generateUniMallEdges(): IndoorEdge[] {
  const edges: IndoorEdge[] = [];
  let edgeCounter = 1;

  function addEdge(from: string, to: string, weight: number, type: MovementType, accessible: boolean) {
    edges.push({ id: `emall-${edgeCounter++}`, from, to, weight, type, accessible, bidirectional: true });
  }

  for (const fl of [0, 1, 2, 3]) {
    addEdge(`MALL-${fl}-ATRIUM`, `MALL-${fl}-COR-W`, 24, 'corridor', true);
    addEdge(`MALL-${fl}-ATRIUM`, `MALL-${fl}-COR-E`, 24, 'corridor', true);
    addEdge(`MALL-${fl}-ATRIUM`, `MALL-${fl}-LIFT`, 16, 'corridor', true);
    addEdge(`MALL-${fl}-ATRIUM`, `MALL-${fl}-STAIR`, 16, 'corridor', true);
    addEdge(`MALL-${fl}-COR-W`, `MALL-${fl}-LIFT`, 18, 'corridor', true);
    addEdge(`MALL-${fl}-COR-E`, `MALL-${fl}-STAIR`, 18, 'corridor', true);
    addEdge(`MALL-${fl}-LIFT`, `MALL-${fl}-WC`, 11, 'corridor', true);
  }

  addEdge('MALL-0-RAMP', 'MALL-0-COR-W', 15, 'ramp', true);
  addEdge('MALL-0-COR-W', 'MALL-0-FC1', 10, 'corridor', true);
  addEdge('MALL-0-COR-E', 'MALL-0-BANK', 10, 'corridor', true);
  addEdge('MALL-1-COR-W', 'MALL-1-TECH', 10, 'corridor', true);
  addEdge('MALL-1-COR-E', 'MALL-1-BOOK', 10, 'corridor', true);
  addEdge('MALL-2-COR-W', 'MALL-2-PRINT', 10, 'corridor', true);
  addEdge('MALL-2-COR-E', 'MALL-2-SALON', 10, 'corridor', true);
  addEdge('MALL-3-LIFT', 'MALL-3-TERRACE', 11, 'corridor', true);
  addEdge('MALL-3-WC', 'MALL-3-TERRACE', 6, 'corridor', true);

  for (let fl = 0; fl < 3; fl++) {
    addEdge(`MALL-${fl}-LIFT`, `MALL-${fl + 1}-LIFT`, 5, 'elevator', true);
    addEdge(`MALL-${fl}-STAIR`, `MALL-${fl + 1}-STAIR`, 10, 'stairs', false);
  }

  return edges;
}

// ---------------------------------------------------------------------------
// Base Static Graph + Persistent LocalStorage Admin CRUD Store
// ---------------------------------------------------------------------------

const BASE_INDOOR_NODES: IndoorNode[] = [
  ...generateBlock38Nodes(),
  ...generateBlock34Nodes(),
  ...generateBlock32Nodes(),
  ...generateBlock35Nodes(),
  ...generateCentralLibraryNodes(),
  ...generateUniMallNodes()
];

const BASE_INDOOR_EDGES: IndoorEdge[] = [
  ...generateBlock38Edges(),
  ...generateBlock34Edges(),
  ...generateBlock32Edges(),
  ...generateBlock35Edges(),
  ...generateCentralLibraryEdges(),
  ...generateUniMallEdges()
];

function loadPersistedState(): PersistedGraphState {
  const empty: PersistedGraphState = { customNodes: [], customEdges: [], closedNodeIds: [], closedEdgeIds: [] };
  if (typeof window === 'undefined' || !window.localStorage) return empty;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    return {
      customNodes: Array.isArray(parsed.customNodes) ? parsed.customNodes : [],
      customEdges: Array.isArray(parsed.customEdges) ? parsed.customEdges : [],
      closedNodeIds: Array.isArray(parsed.closedNodeIds) ? parsed.closedNodeIds : [],
      closedEdgeIds: Array.isArray(parsed.closedEdgeIds) ? parsed.closedEdgeIds : []
    };
  } catch {
    return empty;
  }
}

function savePersistedState(state: PersistedGraphState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

let persistedState: PersistedGraphState = loadPersistedState();

export const ALL_INDOOR_NODES: IndoorNode[] = [];
export const ALL_INDOOR_EDGES: IndoorEdge[] = [];

const nodeMap = new Map<string, IndoorNode>();
const adjacencyList = new Map<string, IndoorEdge[]>();

function rebuildGraphIndex(): void {
  const closedNodes = new Set(persistedState.closedNodeIds);
  const closedEdges = new Set(persistedState.closedEdgeIds);

  ALL_INDOOR_NODES.length = 0;
  for (const n of BASE_INDOOR_NODES) {
    ALL_INDOOR_NODES.push({ ...n, closed: closedNodes.has(n.id), isCustom: false });
  }
  for (const n of persistedState.customNodes) {
    ALL_INDOOR_NODES.push({ ...n, closed: closedNodes.has(n.id), isCustom: true });
  }

  ALL_INDOOR_EDGES.length = 0;
  for (const e of BASE_INDOOR_EDGES) {
    ALL_INDOOR_EDGES.push({ ...e, closed: closedEdges.has(e.id), isCustom: false });
  }
  for (const e of persistedState.customEdges) {
    ALL_INDOOR_EDGES.push({ ...e, closed: closedEdges.has(e.id), isCustom: true });
  }

  nodeMap.clear();
  for (const n of ALL_INDOOR_NODES) {
    nodeMap.set(n.id, n);
  }

  adjacencyList.clear();
  for (const edge of ALL_INDOOR_EDGES) {
    if (!adjacencyList.has(edge.from)) adjacencyList.set(edge.from, []);
    adjacencyList.get(edge.from)!.push(edge);

    if (edge.bidirectional) {
      if (!adjacencyList.has(edge.to)) adjacencyList.set(edge.to, []);
      adjacencyList.get(edge.to)!.push({
        ...edge,
        id: `${edge.id}-rev`,
        from: edge.to,
        to: edge.from
      });
    }
  }
}

// Initialize graph index on module load
rebuildGraphIndex();

// ---------------------------------------------------------------------------
// Admin CRUD & Maintenance Closure API (Persisted in localStorage)
// ---------------------------------------------------------------------------

export function getGraphSnapshot(): GraphSnapshot {
  return {
    buildings: INDOOR_BUILDINGS,
    nodes: [...ALL_INDOOR_NODES],
    edges: [...ALL_INDOOR_EDGES],
    closedNodeIds: [...persistedState.closedNodeIds],
    closedEdgeIds: [...persistedState.closedEdgeIds],
    customNodeIds: persistedState.customNodes.map(n => n.id),
    customEdgeIds: persistedState.customEdges.map(e => e.id)
  };
}

export function addCustomNode(nodeInput: Omit<IndoorNode, 'isCustom'>): IndoorNode {
  if (!nodeInput.id || !nodeInput.code || !nodeInput.name) {
    throw new Error('Node id, code, and name are required.');
  }
  if (nodeMap.has(nodeInput.id)) {
    throw new Error(`Node ID "${nodeInput.id}" already exists.`);
  }
  const newNode: IndoorNode = {
    ...nodeInput,
    x: Math.max(90, Math.min(910, Number(nodeInput.x) || 500)),
    y: Math.max(80, Math.min(580, Number(nodeInput.y) || 350)),
    isCustom: true
  };
  persistedState.customNodes.push(newNode);
  savePersistedState(persistedState);
  rebuildGraphIndex();
  return nodeMap.get(newNode.id)!;
}

export function deleteCustomNode(nodeId: string): boolean {
  const idx = persistedState.customNodes.findIndex(n => n.id === nodeId);
  if (idx === -1) return false;
  persistedState.customNodes.splice(idx, 1);
  persistedState.customEdges = persistedState.customEdges.filter(e => e.from !== nodeId && e.to !== nodeId);
  persistedState.closedNodeIds = persistedState.closedNodeIds.filter(id => id !== nodeId);
  savePersistedState(persistedState);
  rebuildGraphIndex();
  return true;
}

export function addCustomEdge(edgeInput: Omit<IndoorEdge, 'id' | 'isCustom'> & { id?: string }): IndoorEdge {
  if (!nodeMap.has(edgeInput.from) || !nodeMap.has(edgeInput.to)) {
    throw new Error('Both source and target nodes must exist.');
  }
  if (edgeInput.from === edgeInput.to) {
    throw new Error('Cannot create self-loop edge.');
  }
  const edgeId = edgeInput.id || `ecust-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const newEdge: IndoorEdge = {
    id: edgeId,
    from: edgeInput.from,
    to: edgeInput.to,
    weight: Math.max(1, Number(edgeInput.weight) || 10),
    type: edgeInput.type,
    accessible: edgeInput.type === 'stairs' ? false : edgeInput.accessible,
    bidirectional: edgeInput.bidirectional ?? true,
    isCustom: true
  };
  persistedState.customEdges.push(newEdge);
  savePersistedState(persistedState);
  rebuildGraphIndex();
  return newEdge;
}

export function deleteCustomEdge(edgeId: string): boolean {
  const before = persistedState.customEdges.length;
  persistedState.customEdges = persistedState.customEdges.filter(e => e.id !== edgeId);
  persistedState.closedEdgeIds = persistedState.closedEdgeIds.filter(id => id !== edgeId);
  if (persistedState.customEdges.length === before) return false;
  savePersistedState(persistedState);
  rebuildGraphIndex();
  return true;
}

export function toggleNodeOrEdgeClosure(kind: 'node' | 'edge', id: string): boolean {
  const targetArr = kind === 'node' ? persistedState.closedNodeIds : persistedState.closedEdgeIds;
  const idx = targetArr.indexOf(id);
  let isNowClosed = false;
  if (idx >= 0) {
    targetArr.splice(idx, 1);
    isNowClosed = false;
  } else {
    targetArr.push(id);
    isNowClosed = true;
  }
  savePersistedState(persistedState);
  rebuildGraphIndex();
  return isNowClosed;
}

export function resetCustomGraph(): void {
  persistedState = { customNodes: [], customEdges: [], closedNodeIds: [], closedEdgeIds: [] };
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
  rebuildGraphIndex();
}

// ---------------------------------------------------------------------------
// Algorithms: Dijkstra & A* with Maintenance Closure Pruning & Turn-by-Turn
// ---------------------------------------------------------------------------

function euclideanHeuristic(a: IndoorNode, b: IndoorNode): number {
  const dx = (a.x - b.x) * 0.1;
  const dy = (a.y - b.y) * 0.1;
  const df = (a.floor - b.floor) * 4.0;
  return Math.sqrt(dx * dx + dy * dy + df * df);
}

/**
 * Dijkstra's Shortest Path Algorithm
 */
export function runDijkstra(
  startId: string,
  destId: string,
  accessibleOnly: boolean = false
): RouteResult {
  const startTime = performance.now();
  const startNode = nodeMap.get(startId);
  const destNode = nodeMap.get(destId);

  if (!startNode || !destNode) {
    throw new Error(`Node not found: ${startId} or ${destId}`);
  }

  if (startId === destId) {
    return {
      algorithm: 'dijkstra',
      pathNodeIds: [startId],
      nodes: [startNode],
      totalDistanceMeters: 0,
      nodesExplored: 1,
      executionTimeMs: 0.01,
      steps: [
        {
          stepNumber: 1,
          instruction: `You are already at ${startNode.name} (${startNode.code})`,
          distanceMeters: 0,
          floor: startNode.floor,
          actionType: 'arrive',
          nodeId: startId
        }
      ],
      floorsTraversed: [startNode.floor],
      accessible: accessibleOnly
    };
  }

  const distances = new Map<string, number>();
  const previous = new Map<string, { nodeId: string; edge: IndoorEdge } | null>();
  const pq = new PriorityQueue<string>();
  const visited = new Set<string>();
  let nodesExplored = 0;

  if (!startNode.closed && !destNode.closed) {
    distances.set(startId, 0);
    previous.set(startId, null);
    pq.push(startId, 0);

    while (!pq.isEmpty()) {
      const currentId = pq.pop()!;
      if (visited.has(currentId)) continue;
      visited.add(currentId);
      nodesExplored++;

      if (currentId === destId) break;

      const currentDist = distances.get(currentId) ?? Infinity;
      const neighbors = adjacencyList.get(currentId) || [];

      for (const edge of neighbors) {
        if (edge.closed) continue;
        if (accessibleOnly && !edge.accessible) continue;

        const neighborId = edge.to;
        const neighborNode = nodeMap.get(neighborId);
        if (!neighborNode || neighborNode.closed) continue;

        const newDist = currentDist + edge.weight;
        if (newDist < (distances.get(neighborId) ?? Infinity)) {
          distances.set(neighborId, newDist);
          previous.set(neighborId, { nodeId: currentId, edge });
          pq.push(neighborId, newDist);
        }
      }
    }
  }

  const executionTimeMs = performance.now() - startTime;
  const pathNodeIds = reconstructPath(previous, destId, startId);
  const pathNodes = pathNodeIds.map(id => nodeMap.get(id)!).filter(Boolean);
  const totalDistance = distances.get(destId) ?? 0;
  const steps = generateTurnByTurn(pathNodes, previous);
  const floorsTraversed = Array.from(new Set(pathNodes.map(n => n.floor))).sort((a, b) => a - b);

  let blockedReason: string | undefined;
  if (pathNodeIds.length === 0) {
    if (startNode.closed) blockedReason = `Origin "${startNode.name}" is closed for maintenance.`;
    else if (destNode.closed) blockedReason = `Destination "${destNode.name}" is closed for maintenance.`;
    else if (accessibleOnly) blockedReason = 'No step-free accessible path available (check elevator closures).';
    else blockedReason = 'No open path found between selected nodes (check corridor closures).';
  }

  return {
    algorithm: 'dijkstra',
    pathNodeIds,
    nodes: pathNodes,
    totalDistanceMeters: Math.round(totalDistance * 10) / 10,
    nodesExplored,
    executionTimeMs: Math.round(executionTimeMs * 1000) / 1000,
    steps,
    floorsTraversed,
    accessible: accessibleOnly,
    blockedReason
  };
}

/**
 * A* (A-Star) Shortest Path Algorithm with Euclidean Distance Heuristic
 */
export function runAStar(
  startId: string,
  destId: string,
  accessibleOnly: boolean = false
): RouteResult {
  const startTime = performance.now();
  const startNode = nodeMap.get(startId);
  const destNode = nodeMap.get(destId);

  if (!startNode || !destNode) {
    throw new Error(`Node not found: ${startId} or ${destId}`);
  }

  if (startId === destId) {
    return {
      algorithm: 'a-star',
      pathNodeIds: [startId],
      nodes: [startNode],
      totalDistanceMeters: 0,
      nodesExplored: 1,
      executionTimeMs: 0.01,
      steps: [
        {
          stepNumber: 1,
          instruction: `You are already at ${startNode.name} (${startNode.code})`,
          distanceMeters: 0,
          floor: startNode.floor,
          actionType: 'arrive',
          nodeId: startId
        }
      ],
      floorsTraversed: [startNode.floor],
      accessible: accessibleOnly
    };
  }

  const gScore = new Map<string, number>();
  const fScore = new Map<string, number>();
  const previous = new Map<string, { nodeId: string; edge: IndoorEdge } | null>();
  const pq = new PriorityQueue<string>();
  const visited = new Set<string>();
  let nodesExplored = 0;

  if (!startNode.closed && !destNode.closed) {
    gScore.set(startId, 0);
    const initialH = euclideanHeuristic(startNode, destNode);
    fScore.set(startId, initialH);
    previous.set(startId, null);
    pq.push(startId, initialH);

    while (!pq.isEmpty()) {
      const currentId = pq.pop()!;
      if (visited.has(currentId)) continue;
      visited.add(currentId);
      nodesExplored++;

      if (currentId === destId) break;

      const currentG = gScore.get(currentId) ?? Infinity;
      const neighbors = adjacencyList.get(currentId) || [];

      for (const edge of neighbors) {
        if (edge.closed) continue;
        if (accessibleOnly && !edge.accessible) continue;

        const neighborId = edge.to;
        const neighborNode = nodeMap.get(neighborId);
        if (!neighborNode || neighborNode.closed) continue;

        const tentativeG = currentG + edge.weight;
        if (tentativeG < (gScore.get(neighborId) ?? Infinity)) {
          gScore.set(neighborId, tentativeG);
          const h = euclideanHeuristic(neighborNode, destNode);
          const f = tentativeG + h;
          fScore.set(neighborId, f);
          previous.set(neighborId, { nodeId: currentId, edge });
          pq.push(neighborId, f);
        }
      }
    }
  }

  const executionTimeMs = performance.now() - startTime;
  const pathNodeIds = reconstructPath(previous, destId, startId);
  const pathNodes = pathNodeIds.map(id => nodeMap.get(id)!).filter(Boolean);
  const totalDistance = gScore.get(destId) ?? 0;
  const steps = generateTurnByTurn(pathNodes, previous);
  const floorsTraversed = Array.from(new Set(pathNodes.map(n => n.floor))).sort((a, b) => a - b);

  let blockedReason: string | undefined;
  if (pathNodeIds.length === 0) {
    if (startNode.closed) blockedReason = `Origin "${startNode.name}" is closed for maintenance.`;
    else if (destNode.closed) blockedReason = `Destination "${destNode.name}" is closed for maintenance.`;
    else if (accessibleOnly) blockedReason = 'No step-free accessible path available (check elevator closures).';
    else blockedReason = 'No open path found between selected nodes (check corridor closures).';
  }

  return {
    algorithm: 'a-star',
    pathNodeIds,
    nodes: pathNodes,
    totalDistanceMeters: Math.round(totalDistance * 10) / 10,
    nodesExplored,
    executionTimeMs: Math.round(executionTimeMs * 1000) / 1000,
    steps,
    floorsTraversed,
    accessible: accessibleOnly,
    blockedReason
  };
}

function reconstructPath(
  previous: Map<string, { nodeId: string; edge: IndoorEdge } | null>,
  destId: string,
  startId: string
): string[] {
  if (!previous.has(destId)) return [];
  const path: string[] = [];
  let curr: string | null = destId;

  while (curr) {
    path.unshift(curr);
    if (curr === startId) break;
    const prevEntry = previous.get(curr);
    curr = prevEntry ? prevEntry.nodeId : null;
  }

  return path[0] === startId ? path : [];
}

function generateTurnByTurn(
  pathNodes: IndoorNode[],
  previous: Map<string, { nodeId: string; edge: IndoorEdge } | null>
): NavigationStep[] {
  if (pathNodes.length === 0) return [];
  const steps: NavigationStep[] = [];

  const first = pathNodes[0];
  steps.push({
    stepNumber: 1,
    instruction: `Start at ${first.name} (${first.floor === 0 ? 'Ground Floor' : `Floor ${first.floor}`})`,
    distanceMeters: 0,
    floor: first.floor,
    actionType: 'start',
    nodeId: first.id
  });

  for (let i = 1; i < pathNodes.length; i++) {
    const prev = pathNodes[i - 1];
    const curr = pathNodes[i];
    const prevEdge = previous.get(curr.id)?.edge;
    const edgeDist = prevEdge ? prevEdge.weight : Math.round(Math.hypot(curr.x - prev.x, curr.y - prev.y) * 0.1);

    if (curr.floor !== prev.floor) {
      const isElevator = curr.type === 'elevator' || prev.type === 'elevator';
      const action = isElevator ? 'elevator' : 'stairs';
      const instruction = isElevator
        ? `Take Elevator to ${curr.floor === 0 ? 'Ground Floor' : `Floor ${curr.floor}`}`
        : `Take Stairs to ${curr.floor === 0 ? 'Ground Floor' : `Floor ${curr.floor}`}`;

      steps.push({
        stepNumber: steps.length + 1,
        instruction,
        distanceMeters: edgeDist,
        floor: curr.floor,
        targetFloor: curr.floor,
        actionType: action,
        nodeId: curr.id
      });
    } else if (i === pathNodes.length - 1) {
      steps.push({
        stepNumber: steps.length + 1,
        instruction: `Arrive at destination: ${curr.name} (${curr.code})`,
        distanceMeters: edgeDist,
        floor: curr.floor,
        actionType: 'arrive',
        nodeId: curr.id
      });
    } else if (curr.type === 'corridor') {
      const isWest = curr.x < prev.x;
      const isNorth = curr.y < prev.y;
      const dir = isNorth ? 'straight north' : isWest ? 'left along corridor' : 'right along corridor';
      steps.push({
        stepNumber: steps.length + 1,
        instruction: `Walk ${edgeDist}m ${dir} towards ${curr.name}`,
        distanceMeters: edgeDist,
        floor: curr.floor,
        actionType: isWest ? 'turn-left' : 'turn-right',
        nodeId: curr.id
      });
    } else {
      steps.push({
        stepNumber: steps.length + 1,
        instruction: `Proceed ${edgeDist}m past ${curr.name}`,
        distanceMeters: edgeDist,
        floor: curr.floor,
        actionType: 'walk',
        nodeId: curr.id
      });
    }
  }

  return steps;
}

// ---------------------------------------------------------------------------
// Benchmark Execution Engine (Dijkstra vs A*)
// ---------------------------------------------------------------------------

export function benchmarkRouting(
  startId: string,
  destId: string,
  accessibleOnly: boolean = false
): BenchmarkComparison {
  const startNode = nodeMap.get(startId);
  const destNode = nodeMap.get(destId);

  if (!startNode || !destNode) {
    throw new Error(`Invalid start (${startId}) or destination (${destId}) node.`);
  }

  const dijkstraResult = runDijkstra(startId, destId, accessibleOnly);
  const aStarResult = runAStar(startId, destId, accessibleOnly);

  const nodeSavings = dijkstraResult.nodesExplored - aStarResult.nodesExplored;
  const efficiencyGainPercent =
    dijkstraResult.nodesExplored > 0
      ? Math.round((nodeSavings / dijkstraResult.nodesExplored) * 1000) / 10
      : 0;

  const distanceDifferenceMeters =
    Math.round(Math.abs(dijkstraResult.totalDistanceMeters - aStarResult.totalDistanceMeters) * 10) / 10;

  const speedupMultiplier =
    aStarResult.executionTimeMs > 0
      ? Math.round((dijkstraResult.executionTimeMs / aStarResult.executionTimeMs) * 10) / 10
      : 1.0;

  return {
    startNode,
    destinationNode: destNode,
    accessibleOnly,
    dijkstra: dijkstraResult,
    aStar: aStarResult,
    efficiencyGainPercent,
    distanceDifferenceMeters,
    speedupMultiplier: speedupMultiplier > 0 ? speedupMultiplier : 1.0
  };
}

// ---------------------------------------------------------------------------
// Deep-Link Helpers & Cross-Module Lookup
// ---------------------------------------------------------------------------

export function generateDeepLink(
  buildingId: string,
  startId?: string,
  destId?: string
): string {
  const params = new URLSearchParams();
  params.set('tab', 'indoor');
  params.set('building', buildingId);
  if (startId) params.set('from', startId);
  if (destId) params.set('to', destId);

  if (typeof window !== 'undefined' && window.location) {
    return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
  }
  return `?${params.toString()}`;
}

export function parseIndoorDeepLink(searchStr?: string): {
  buildingId?: IndoorBuildingId;
  startId?: string;
  destId?: string;
} {
  const query = searchStr ?? (typeof window !== 'undefined' ? window.location.search : '');
  if (!query) return {};
  const params = new URLSearchParams(query);
  const bParam = params.get('building');
  const fromParam = params.get('from');
  const toParam = params.get('to') || params.get('room');

  const validBuilding = INDOOR_BUILDINGS.find(b => b.id === bParam || b.code === bParam)?.id;
  const resolvedStart = fromParam ? findNodeByCode(fromParam)?.id || (nodeMap.has(fromParam) ? fromParam : undefined) : undefined;
  const resolvedDest = toParam ? findNodeByCode(toParam)?.id || (nodeMap.has(toParam) ? toParam : undefined) : undefined;

  return {
    buildingId: validBuilding,
    startId: resolvedStart,
    destId: resolvedDest
  };
}

export function findNodeByCode(query: string): IndoorNode | undefined {
  if (!query) return undefined;
  const clean = query.trim().toLowerCase();

  const byCode = ALL_INDOOR_NODES.find(n => n.code.toLowerCase() === clean);
  if (byCode) return byCode;

  const byId = nodeMap.get(query);
  if (byId) return byId;

  const byIdLower = ALL_INDOOR_NODES.find(n => n.id.toLowerCase() === clean);
  if (byIdLower) return byIdLower;

  const byAlias = ALL_INDOOR_NODES.find(n =>
    n.aliases?.some(a => a.toLowerCase() === clean || clean.includes(a.toLowerCase()))
  );
  if (byAlias) return byAlias;

  const byName = ALL_INDOOR_NODES.find(n => n.name.toLowerCase().includes(clean));
  if (byName) return byName;

  return undefined;
}

export function searchIndoorRooms(query: string, buildingId?: string): IndoorNode[] {
  if (!query || query.trim() === '') {
    return ALL_INDOOR_NODES.filter(
      n =>
        (!buildingId || n.buildingId === buildingId) &&
        (n.type === 'room' || n.type === 'lab' || n.type === 'faculty' || n.type === 'entrance' || n.type === 'utility' || n.type === 'ramp')
    );
  }

  const q = query.trim().toLowerCase();
  return ALL_INDOOR_NODES.filter(n => {
    if (buildingId && n.buildingId !== buildingId) return false;
    if (n.code.toLowerCase().includes(q)) return true;
    if (n.name.toLowerCase().includes(q)) return true;
    if (n.aliases?.some(a => a.toLowerCase().includes(q))) return true;
    if (n.department?.toLowerCase().includes(q)) return true;
    return false;
  });
}

export function getBuildingDefaultNodes(buildingId: IndoorBuildingId): { startId: string; destId: string } {
  const bNodes = ALL_INDOOR_NODES.filter(n => n.buildingId === buildingId);
  const startNode = bNodes.find(n => n.type === 'entrance') || bNodes[0];
  const destNode =
    bNodes.find(n => n.code === '38-405') ||
    bNodes.find(n => n.type === 'room' || n.type === 'lab' || n.type === 'faculty' || n.type === 'utility') ||
    bNodes[bNodes.length - 1];

  return {
    startId: startNode?.id || '',
    destId: destNode?.id || ''
  };
}

export function getBuildingFloorNodes(buildingId: string, floor?: number): IndoorNode[] {
  return ALL_INDOOR_NODES.filter(n => n.buildingId === buildingId && (floor === undefined || n.floor === floor));
}

export function getBuildingFloorEdges(buildingId: string, floor?: number): IndoorEdge[] {
  const buildingNodeIds = new Set(ALL_INDOOR_NODES.filter(n => n.buildingId === buildingId).map(n => n.id));

  return ALL_INDOOR_EDGES.filter(e => {
    if (!buildingNodeIds.has(e.from) || !buildingNodeIds.has(e.to)) return false;
    if (floor === undefined) return true;

    const fromNode = nodeMap.get(e.from);
    const toNode = nodeMap.get(e.to);
    if (!fromNode || !toNode) return false;

    return fromNode.floor === floor || toNode.floor === floor;
  });
}
