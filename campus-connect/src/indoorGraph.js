/**
 * LPU Campus Connect - Indoor Navigation Engine (Standalone JS)
 * Weighted Graph G=(V,E), Binary Min-Heap Dijkstra's Algorithm, A* Heuristic Search,
 * Multi-Floor Routing across 6 LPU Buildings, Persistent localStorage CRUD & Closures,
 * Dynamic Edge-by-Edge Turn-by-Turn Steps, and Section V Benchmark Metrics.
 */

window.IndoorEngine = (function () {
  const STORAGE_KEY = 'lpu_connect_indoor_graph_v1';

  const BUILDINGS = [
    {
      id: 'block-38',
      name: 'Block 38 (School of Computer Science & Engineering)',
      shortName: 'Block 38 · CSE',
      code: '38',
      floors: [0, 1, 2, 3, 4],
      floorNames: ['Ground Floor', '1st Floor', '2nd Floor', '3rd Floor', '4th Floor'],
      description: 'CSE labs, Dr. Sharma Cabin (38-402), Prof. Neha Kaur (38-405B), OS Lab (38-405)'
    },
    {
      id: 'block-34',
      name: 'Block 34 (Mittal School of Business)',
      shortName: 'Block 34 · Business',
      code: '34',
      floors: [0, 1, 2, 3],
      floorNames: ['Ground Floor', '1st Floor', '2nd Floor', '3rd Floor'],
      description: 'Management block, Bloomberg Trading Lab (34-104), Dr. Gupta Cabin (34-305)'
    },
    {
      id: 'block-32',
      name: 'Block 32 (Polytechnic & Applied Sciences)',
      shortName: 'Block 32 · Polytechnic',
      code: '32',
      floors: [0, 1, 2, 3],
      floorNames: ['Ground Floor', '1st Floor', '2nd Floor', '3rd Floor'],
      description: 'Applied Physics, Chemistry (32-104), Moot Court (32-201) & Hardware Labs (32-302)'
    },
    {
      id: 'block-35',
      name: 'Block 35 (Shanti Devi Mittal Auditorium)',
      shortName: 'Block 35 · Auditorium',
      code: '35',
      floors: [0, 1, 2],
      floorNames: ['Ground Foyer & Stage', '1st Floor Balcony & Hall', '2nd Floor AV Gallery'],
      description: '2,500-seat auditorium (35-AUD), Balcony (35-BALC), Exam Hall (35-101) & Green Rooms'
    },
    {
      id: 'central-library',
      name: 'Central Library (Knowledge Resource Centre)',
      shortName: 'Central Library',
      code: 'LIB',
      floors: [0, 1, 2, 3],
      floorNames: ['Ground Floor Circulation', '1st Floor CSE & Engg', '2nd Floor Digital Lab', '3rd Floor Theses'],
      description: 'RFID Circulation (LIB-GF), CSE Stacks (LIB-1F), Digital Lab (LIB-2F), Theses (LIB-3F)'
    },
    {
      id: 'uni-mall',
      name: 'Uni-Mall (Shopping & Food Arcade)',
      shortName: 'Uni-Mall',
      code: 'MALL',
      floors: [0, 1, 2, 3],
      floorNames: ['Ground Food Court', '1st Floor Tech & Retail', '2nd Floor Print & Services', '3rd Floor Terrace'],
      description: 'Food Court 1 (MALL-GF), Tech Store (MALL-1F), Printing (MALL-2F), Sunset Terrace (MALL-3F)'
    }
  ];

  // Binary Min-Heap PriorityQueue
  class PriorityQueue {
    constructor() {
      this.items = [];
    }
    push(item, priority) {
      this.items.push({ item, priority });
      this._bubbleUp(this.items.length - 1);
    }
    pop() {
      if (this.items.length === 0) return undefined;
      const top = this.items[0].item;
      const bottom = this.items.pop();
      if (this.items.length > 0) {
        this.items[0] = bottom;
        this._bubbleDown(0);
      }
      return top;
    }
    isEmpty() {
      return this.items.length === 0;
    }
    _bubbleUp(idx) {
      while (idx > 0) {
        const p = (idx - 1) >> 1;
        if (this.items[idx].priority >= this.items[p].priority) break;
        const tmp = this.items[idx];
        this.items[idx] = this.items[p];
        this.items[p] = tmp;
        idx = p;
      }
    }
    _bubbleDown(idx) {
      const len = this.items.length;
      while (true) {
        let smallest = idx;
        const left = idx * 2 + 1;
        const right = idx * 2 + 2;
        if (left < len && this.items[left].priority < this.items[smallest].priority) smallest = left;
        if (right < len && this.items[right].priority < this.items[smallest].priority) smallest = right;
        if (smallest === idx) break;
        const tmp = this.items[idx];
        this.items[idx] = this.items[smallest];
        this.items[smallest] = tmp;
        idx = smallest;
      }
    }
  }

  const baseNodes = [];
  const baseEdges = [];
  let edgeSeq = 1;

  function addBaseNode(n) {
    baseNodes.push(n);
  }
  function addBaseEdge(prefix, from, to, weight, type, accessible) {
    baseEdges.push({
      id: `${prefix}-${edgeSeq++}`,
      from,
      to,
      weight,
      type,
      accessible: !!accessible,
      bidirectional: true
    });
  }

  // -------------------------------------------------------------------------
  // 1. Block 38 (School of CSE, Floors 0-4)
  // -------------------------------------------------------------------------
  addBaseNode({ id: '38-0-ENT-MAIN', buildingId: 'block-38', floor: 0, name: 'Main Entrance (North Porch)', code: '38-G-ENT', type: 'entrance', x: 500, y: 550, accessible: true, aliases: ['main gate', 'entrance'] });
  addBaseNode({ id: '38-0-ENT-RAMP', buildingId: 'block-38', floor: 0, name: 'Accessible Ramp (West)', code: '38-G-RAMP', type: 'ramp', x: 200, y: 550, accessible: true, aliases: ['ramp'] });
  addBaseNode({ id: '38-0-FOYER', buildingId: 'block-38', floor: 0, name: 'Central Foyer & Helpdesk', code: '38-G-FOYER', type: 'corridor', x: 500, y: 450, accessible: true });
  addBaseNode({ id: '38-0-COR-W', buildingId: 'block-38', floor: 0, name: 'West Corridor (GF)', code: '38-G-CW', type: 'corridor', x: 260, y: 450, accessible: true });
  addBaseNode({ id: '38-0-COR-E', buildingId: 'block-38', floor: 0, name: 'East Corridor (GF)', code: '38-G-CE', type: 'corridor', x: 740, y: 450, accessible: true });
  addBaseNode({ id: '38-0-COR-C', buildingId: 'block-38', floor: 0, name: 'Central Hallway (GF)', code: '38-G-CC', type: 'corridor', x: 500, y: 260, accessible: true });
  addBaseNode({ id: '38-0-COR-NW', buildingId: 'block-38', floor: 0, name: 'North-West Corridor (GF)', code: '38-G-CNW', type: 'corridor', x: 260, y: 260, accessible: true });
  addBaseNode({ id: '38-0-COR-NE', buildingId: 'block-38', floor: 0, name: 'North-East Corridor (GF)', code: '38-G-CNE', type: 'corridor', x: 740, y: 260, accessible: true });
  addBaseNode({ id: '38-0-LIFT-1', buildingId: 'block-38', floor: 0, name: 'Elevator 1 (Accessible)', code: '38-G-LIFT1', type: 'elevator', x: 440, y: 230, accessible: true });
  addBaseNode({ id: '38-0-LIFT-2', buildingId: 'block-38', floor: 0, name: 'Elevator 2 (Accessible)', code: '38-G-LIFT2', type: 'elevator', x: 560, y: 230, accessible: true });
  addBaseNode({ id: '38-0-STAIR-W', buildingId: 'block-38', floor: 0, name: 'West Stairwell A', code: '38-G-STAIR-W', type: 'stairs', x: 180, y: 260, accessible: false });
  addBaseNode({ id: '38-0-STAIR-E', buildingId: 'block-38', floor: 0, name: 'East Stairwell B', code: '38-G-STAIR-E', type: 'stairs', x: 820, y: 260, accessible: false });
  addBaseNode({ id: '38-0-DEAN', buildingId: 'block-38', floor: 0, name: 'Dean Office, School of CSE (38-001)', code: '38-001', type: 'faculty', x: 340, y: 490, accessible: true });
  addBaseNode({ id: '38-0-AUDI', buildingId: 'block-38', floor: 0, name: 'CSE Mini Auditorium (38-002)', code: '38-002', type: 'room', x: 660, y: 490, accessible: true });
  addBaseNode({ id: '38-0-RESTROOM', buildingId: 'block-38', floor: 0, name: 'Restrooms & Accessible WC (GF)', code: '38-G-WC', type: 'restroom', x: 500, y: 130, accessible: true });

  addBaseEdge('e38', '38-0-ENT-MAIN', '38-0-FOYER', 10, 'corridor', true);
  addBaseEdge('e38', '38-0-ENT-RAMP', '38-0-COR-W', 12, 'ramp', true);
  addBaseEdge('e38', '38-0-FOYER', '38-0-COR-W', 24, 'corridor', true);
  addBaseEdge('e38', '38-0-FOYER', '38-0-COR-E', 24, 'corridor', true);
  addBaseEdge('e38', '38-0-FOYER', '38-0-COR-C', 19, 'corridor', true);
  addBaseEdge('e38', '38-0-FOYER', '38-0-DEAN', 16, 'corridor', true);
  addBaseEdge('e38', '38-0-FOYER', '38-0-AUDI', 16, 'corridor', true);
  addBaseEdge('e38', '38-0-COR-W', '38-0-COR-NW', 19, 'corridor', true);
  addBaseEdge('e38', '38-0-COR-E', '38-0-COR-NE', 19, 'corridor', true);
  addBaseEdge('e38', '38-0-COR-C', '38-0-COR-NW', 24, 'corridor', true);
  addBaseEdge('e38', '38-0-COR-C', '38-0-COR-NE', 24, 'corridor', true);
  addBaseEdge('e38', '38-0-COR-C', '38-0-LIFT-1', 7, 'corridor', true);
  addBaseEdge('e38', '38-0-COR-C', '38-0-LIFT-2', 7, 'corridor', true);
  addBaseEdge('e38', '38-0-COR-C', '38-0-RESTROOM', 13, 'corridor', true);
  addBaseEdge('e38', '38-0-COR-NW', '38-0-STAIR-W', 8, 'corridor', true);
  addBaseEdge('e38', '38-0-COR-NE', '38-0-STAIR-E', 8, 'corridor', true);

  const b38Upper = [
    {
      floor: 1,
      rooms: [
        { code: '38-101', name: 'CSE Programming Lab 1 (38-101)', type: 'lab', x: 150, y: 370, hub: 'COR-W' },
        { code: '38-102', name: 'CSE Programming Lab 2 (38-102)', type: 'lab', x: 850, y: 370, hub: 'COR-E' },
        { code: '38-110', name: 'HOD CSE Office (38-110)', type: 'faculty', x: 340, y: 490, hub: 'FOYER' }
      ]
    },
    {
      floor: 2,
      rooms: [
        { code: '38-201', name: 'Cyber Security Lab (38-201)', type: 'lab', x: 150, y: 370, hub: 'COR-W' },
        { code: '38-204', name: 'Big Data & Web Tech Lab (38-204)', type: 'lab', x: 850, y: 370, hub: 'COR-E' },
        { code: '38-205', name: 'Room 38-205 (Smart Class - K22GF)', type: 'room', x: 150, y: 170, hub: 'COR-NW' }
      ]
    },
    {
      floor: 3,
      rooms: [
        { code: '38-301', name: 'AI, Cloud & Deep Learning Lab (38-301)', type: 'lab', x: 150, y: 370, hub: 'COR-W' },
        { code: '38-310', name: 'Faculty Cabin: Dr. Verma (38-310)', type: 'faculty', x: 340, y: 490, hub: 'FOYER' }
      ]
    },
    {
      floor: 4,
      rooms: [
        { code: '38-402', name: 'Faculty Cabin: Dr. Anand Sharma (38-402)', type: 'faculty', x: 340, y: 490, hub: 'FOYER', aliases: ['dr sharma', 'sharma'] },
        { code: '38-405', name: 'Room 38-405 (OS & Cloud Computing Lab)', type: 'lab', x: 850, y: 370, hub: 'COR-E', aliases: ['node-38-405', 'cse lab 3'] },
        { code: '38-405B', name: 'Faculty Cabin: Prof. Neha Kaur (38-405B)', type: 'faculty', x: 670, y: 135, hub: 'COR-NE', aliases: ['38-405b', 'prof neha kaur', 'node-38-405b'] }
      ]
    }
  ];

  for (const f of b38Upper) {
    const fl = f.floor;
    addBaseNode({ id: `38-${fl}-FOYER`, buildingId: 'block-38', floor: fl, name: `Central Foyer (L${fl})`, code: `38-${fl}-FOYER`, type: 'corridor', x: 500, y: 450, accessible: true });
    addBaseNode({ id: `38-${fl}-COR-W`, buildingId: 'block-38', floor: fl, name: `West Corridor (L${fl})`, code: `38-${fl}-CW`, type: 'corridor', x: 260, y: 450, accessible: true });
    addBaseNode({ id: `38-${fl}-COR-E`, buildingId: 'block-38', floor: fl, name: `East Corridor (L${fl})`, code: `38-${fl}-CE`, type: 'corridor', x: 740, y: 450, accessible: true });
    addBaseNode({ id: `38-${fl}-COR-C`, buildingId: 'block-38', floor: fl, name: `Central Hallway (L${fl})`, code: `38-${fl}-CC`, type: 'corridor', x: 500, y: 260, accessible: true });
    addBaseNode({ id: `38-${fl}-COR-NW`, buildingId: 'block-38', floor: fl, name: `North-West Corridor (L${fl})`, code: `38-${fl}-CNW`, type: 'corridor', x: 260, y: 260, accessible: true });
    addBaseNode({ id: `38-${fl}-COR-NE`, buildingId: 'block-38', floor: fl, name: `North-East Corridor (L${fl})`, code: `38-${fl}-CNE`, type: 'corridor', x: 740, y: 260, accessible: true });
    addBaseNode({ id: `38-${fl}-LIFT-1`, buildingId: 'block-38', floor: fl, name: `Elevator 1 (L${fl})`, code: `38-${fl}-LIFT1`, type: 'elevator', x: 440, y: 230, accessible: true });
    addBaseNode({ id: `38-${fl}-LIFT-2`, buildingId: 'block-38', floor: fl, name: `Elevator 2 (L${fl})`, code: `38-${fl}-LIFT2`, type: 'elevator', x: 560, y: 230, accessible: true });
    addBaseNode({ id: `38-${fl}-STAIR-W`, buildingId: 'block-38', floor: fl, name: `West Stairwell A (L${fl})`, code: `38-${fl}-STAIR-W`, type: 'stairs', x: 180, y: 260, accessible: false });
    addBaseNode({ id: `38-${fl}-STAIR-E`, buildingId: 'block-38', floor: fl, name: `East Stairwell B (L${fl})`, code: `38-${fl}-STAIR-E`, type: 'stairs', x: 820, y: 260, accessible: false });
    addBaseNode({ id: `38-${fl}-RESTROOM`, buildingId: 'block-38', floor: fl, name: `Restrooms (L${fl})`, code: `38-${fl}-WC`, type: 'restroom', x: 500, y: 130, accessible: true });

    addBaseEdge('e38', `38-${fl}-FOYER`, `38-${fl}-COR-W`, 24, 'corridor', true);
    addBaseEdge('e38', `38-${fl}-FOYER`, `38-${fl}-COR-E`, 24, 'corridor', true);
    addBaseEdge('e38', `38-${fl}-FOYER`, `38-${fl}-COR-C`, 19, 'corridor', true);
    addBaseEdge('e38', `38-${fl}-COR-W`, `38-${fl}-COR-NW`, 19, 'corridor', true);
    addBaseEdge('e38', `38-${fl}-COR-E`, `38-${fl}-COR-NE`, 19, 'corridor', true);
    addBaseEdge('e38', `38-${fl}-COR-C`, `38-${fl}-COR-NW`, 24, 'corridor', true);
    addBaseEdge('e38', `38-${fl}-COR-C`, `38-${fl}-COR-NE`, 24, 'corridor', true);
    addBaseEdge('e38', `38-${fl}-COR-C`, `38-${fl}-LIFT-1`, 7, 'corridor', true);
    addBaseEdge('e38', `38-${fl}-COR-C`, `38-${fl}-LIFT-2`, 7, 'corridor', true);
    addBaseEdge('e38', `38-${fl}-COR-C`, `38-${fl}-RESTROOM`, 13, 'corridor', true);
    addBaseEdge('e38', `38-${fl}-COR-NW`, `38-${fl}-STAIR-W`, 8, 'corridor', true);
    addBaseEdge('e38', `38-${fl}-COR-NE`, `38-${fl}-STAIR-E`, 8, 'corridor', true);

    for (const r of f.rooms) {
      const rId = `38-${fl}-${r.code}`;
      addBaseNode({ id: rId, buildingId: 'block-38', floor: fl, name: r.name, code: r.code, type: r.type, x: r.x, y: r.y, accessible: true, aliases: r.aliases });
      addBaseEdge('e38', `38-${fl}-${r.hub}`, rId, 13, 'corridor', true);
    }
  }

  for (let fl = 0; fl < 4; fl++) {
    const next = fl + 1;
    addBaseEdge('e38', `38-${fl}-LIFT-1`, `38-${next}-LIFT-1`, 5, 'elevator', true);
    addBaseEdge('e38', `38-${fl}-LIFT-2`, `38-${next}-LIFT-2`, 5, 'elevator', true);
    addBaseEdge('e38', `38-${fl}-STAIR-W`, `38-${next}-STAIR-W`, 10, 'stairs', false);
    addBaseEdge('e38', `38-${fl}-STAIR-E`, `38-${next}-STAIR-E`, 10, 'stairs', false);
  }

  // -------------------------------------------------------------------------
  // 2. Block 34 (Mittal School of Business, Floors 0-3)
  // -------------------------------------------------------------------------
  for (let fl = 0; fl <= 3; fl++) {
    const suf = fl === 0 ? '(GF)' : `(L${fl})`;
    addBaseNode({ id: `34-${fl}-ENT`, buildingId: 'block-34', floor: fl, name: fl === 0 ? 'Block 34 Main Entrance' : `Central Hallway ${suf}`, code: `34-${fl}-MAIN`, type: fl === 0 ? 'entrance' : 'corridor', x: 500, y: 500, accessible: true });
    addBaseNode({ id: `34-${fl}-COR-W`, buildingId: 'block-34', floor: fl, name: `West Corridor ${suf}`, code: `34-${fl}-CW`, type: 'corridor', x: 260, y: 350, accessible: true });
    addBaseNode({ id: `34-${fl}-COR-E`, buildingId: 'block-34', floor: fl, name: `East Corridor ${suf}`, code: `34-${fl}-CE`, type: 'corridor', x: 740, y: 350, accessible: true });
    addBaseNode({ id: `34-${fl}-LIFT`, buildingId: 'block-34', floor: fl, name: `Business Lift ${suf}`, code: `34-${fl}-LIFT`, type: 'elevator', x: 455, y: 250, accessible: true });
    addBaseNode({ id: `34-${fl}-STAIR`, buildingId: 'block-34', floor: fl, name: `Staircase ${suf}`, code: `34-${fl}-STAIR`, type: 'stairs', x: 545, y: 250, accessible: false });
    addBaseNode({ id: `34-${fl}-WC`, buildingId: 'block-34', floor: fl, name: `Restrooms ${suf}`, code: `34-${fl}-WC`, type: 'restroom', x: 500, y: 130, accessible: true });

    addBaseEdge('e34', `34-${fl}-ENT`, `34-${fl}-COR-W`, 25, 'corridor', true);
    addBaseEdge('e34', `34-${fl}-ENT`, `34-${fl}-COR-E`, 25, 'corridor', true);
    addBaseEdge('e34', `34-${fl}-ENT`, `34-${fl}-LIFT`, 15, 'corridor', true);
    addBaseEdge('e34', `34-${fl}-ENT`, `34-${fl}-STAIR`, 15, 'corridor', true);
    addBaseEdge('e34', `34-${fl}-COR-W`, `34-${fl}-LIFT`, 18, 'corridor', true);
    addBaseEdge('e34', `34-${fl}-COR-E`, `34-${fl}-STAIR`, 18, 'corridor', true);
    addBaseEdge('e34', `34-${fl}-LIFT`, `34-${fl}-WC`, 10, 'corridor', true);
  }
  addBaseNode({ id: '34-0-RAMP', buildingId: 'block-34', floor: 0, name: 'Block 34 Step-Free Ramp', code: '34-G-RAMP', type: 'ramp', x: 200, y: 500, accessible: true });
  addBaseNode({ id: '34-0-ADM', buildingId: 'block-34', floor: 0, name: 'MBA Admissions (34-001)', code: '34-001', type: 'room', x: 160, y: 420, accessible: true });
  addBaseNode({ id: '34-1-104', buildingId: 'block-34', floor: 1, name: 'Bloomberg Trading Lab (34-104)', code: '34-104', type: 'lab', x: 160, y: 320, accessible: true });
  addBaseNode({ id: '34-1-105', buildingId: 'block-34', floor: 1, name: 'Executive Seminar Room (34-105)', code: '34-105', type: 'room', x: 840, y: 320, accessible: true });
  addBaseNode({ id: '34-2-201', buildingId: 'block-34', floor: 2, name: 'Room 34-201 (Marketing Studio)', code: '34-201', type: 'room', x: 840, y: 320, accessible: true });
  addBaseNode({ id: '34-3-305', buildingId: 'block-34', floor: 3, name: 'Faculty Cabin: Dr. Gupta (34-305)', code: '34-305', type: 'faculty', x: 160, y: 320, accessible: true });
  addBaseEdge('e34', '34-0-RAMP', '34-0-COR-W', 14, 'ramp', true);
  addBaseEdge('e34', '34-0-COR-W', '34-0-ADM', 10, 'corridor', true);
  addBaseEdge('e34', '34-1-COR-W', '34-1-104', 10, 'corridor', true);
  addBaseEdge('e34', '34-1-COR-E', '34-1-105', 10, 'corridor', true);
  addBaseEdge('e34', '34-2-COR-E', '34-2-201', 10, 'corridor', true);
  addBaseEdge('e34', '34-3-COR-W', '34-3-305', 10, 'corridor', true);
  for (let fl = 0; fl < 3; fl++) {
    addBaseEdge('e34', `34-${fl}-LIFT`, `34-${fl + 1}-LIFT`, 5, 'elevator', true);
    addBaseEdge('e34', `34-${fl}-STAIR`, `34-${fl + 1}-STAIR`, 10, 'stairs', false);
  }

  // -------------------------------------------------------------------------
  // 3. Block 32 (Polytechnic & Applied Sciences, Floors 0-3)
  // -------------------------------------------------------------------------
  for (let fl = 0; fl <= 3; fl++) {
    const suf = fl === 0 ? '(GF)' : `(L${fl})`;
    addBaseNode({ id: `32-${fl}-ENT`, buildingId: 'block-32', floor: fl, name: fl === 0 ? 'Block 32 Portico Entrance' : `Central Hallway ${suf}`, code: `32-${fl}-MAIN`, type: fl === 0 ? 'entrance' : 'corridor', x: 500, y: 500, accessible: true });
    addBaseNode({ id: `32-${fl}-COR-W`, buildingId: 'block-32', floor: fl, name: `West Corridor ${suf}`, code: `32-${fl}-CW`, type: 'corridor', x: 260, y: 350, accessible: true });
    addBaseNode({ id: `32-${fl}-COR-E`, buildingId: 'block-32', floor: fl, name: `East Corridor ${suf}`, code: `32-${fl}-CE`, type: 'corridor', x: 740, y: 350, accessible: true });
    addBaseNode({ id: `32-${fl}-LIFT`, buildingId: 'block-32', floor: fl, name: `Central Lift ${suf}`, code: `32-${fl}-LIFT`, type: 'elevator', x: 455, y: 250, accessible: true });
    addBaseNode({ id: `32-${fl}-STAIR`, buildingId: 'block-32', floor: fl, name: `Main Stairs ${suf}`, code: `32-${fl}-STAIR`, type: 'stairs', x: 545, y: 250, accessible: false });
    addBaseNode({ id: `32-${fl}-WC`, buildingId: 'block-32', floor: fl, name: `Restrooms ${suf}`, code: `32-${fl}-WC`, type: 'restroom', x: 500, y: 130, accessible: true });

    addBaseEdge('e32', `32-${fl}-ENT`, `32-${fl}-COR-W`, 25, 'corridor', true);
    addBaseEdge('e32', `32-${fl}-ENT`, `32-${fl}-COR-E`, 25, 'corridor', true);
    addBaseEdge('e32', `32-${fl}-ENT`, `32-${fl}-LIFT`, 15, 'corridor', true);
    addBaseEdge('e32', `32-${fl}-ENT`, `32-${fl}-STAIR`, 15, 'corridor', true);
    addBaseEdge('e32', `32-${fl}-COR-W`, `32-${fl}-LIFT`, 18, 'corridor', true);
    addBaseEdge('e32', `32-${fl}-COR-E`, `32-${fl}-STAIR`, 18, 'corridor', true);
    addBaseEdge('e32', `32-${fl}-LIFT`, `32-${fl}-WC`, 10, 'corridor', true);
  }
  addBaseNode({ id: '32-0-RAMP', buildingId: 'block-32', floor: 0, name: 'Block 32 Accessible Ramp', code: '32-G-RAMP', type: 'ramp', x: 200, y: 500, accessible: true });
  addBaseNode({ id: '32-1-104', buildingId: 'block-32', floor: 1, name: 'Applied Chemistry Lab (32-104)', code: '32-104', type: 'lab', x: 160, y: 320, accessible: true });
  addBaseNode({ id: '32-1-105', buildingId: 'block-32', floor: 1, name: 'Management Lecture Hall (32-105)', code: '32-105', type: 'room', x: 840, y: 320, accessible: true });
  addBaseNode({ id: '32-2-201', buildingId: 'block-32', floor: 2, name: 'School of Law Moot Court (32-201)', code: '32-201', type: 'room', x: 840, y: 320, accessible: true });
  addBaseNode({ id: '32-3-302', buildingId: 'block-32', floor: 3, name: 'Digital Microcontroller Lab (32-302)', code: '32-302', type: 'lab', x: 160, y: 320, accessible: true });
  addBaseNode({ id: '32-3-304', buildingId: 'block-32', floor: 3, name: 'Dr. Neha Duggal Cabin (32-304)', code: '32-304', type: 'faculty', x: 840, y: 320, accessible: true });
  addBaseEdge('e32', '32-0-RAMP', '32-0-COR-W', 14, 'ramp', true);
  addBaseEdge('e32', '32-1-COR-W', '32-1-104', 10, 'corridor', true);
  addBaseEdge('e32', '32-1-COR-E', '32-1-105', 10, 'corridor', true);
  addBaseEdge('e32', '32-2-COR-E', '32-2-201', 10, 'corridor', true);
  addBaseEdge('e32', '32-3-COR-W', '32-3-302', 10, 'corridor', true);
  addBaseEdge('e32', '32-3-COR-E', '32-3-304', 10, 'corridor', true);
  for (let fl = 0; fl < 3; fl++) {
    addBaseEdge('e32', `32-${fl}-LIFT`, `32-${fl + 1}-LIFT`, 5, 'elevator', true);
    addBaseEdge('e32', `32-${fl}-STAIR`, `32-${fl + 1}-STAIR`, 10, 'stairs', false);
  }

  // -------------------------------------------------------------------------
  // 4. Block 35 (Shanti Devi Mittal Auditorium, Floors 0-2)
  // -------------------------------------------------------------------------
  for (let fl = 0; fl <= 2; fl++) {
    const suf = fl === 0 ? '(GF)' : `(L${fl})`;
    addBaseNode({ id: `35-${fl}-FOYER`, buildingId: 'block-35', floor: fl, name: fl === 0 ? 'Grand Auditorium Entrance' : `Upper Concourse ${suf}`, code: fl === 0 ? '35-G-ENT' : `35-${fl}-FOYER`, type: fl === 0 ? 'entrance' : 'corridor', x: 500, y: 520, accessible: true });
    addBaseNode({ id: `35-${fl}-COR-W`, buildingId: 'block-35', floor: fl, name: `West Concourse ${suf}`, code: `35-${fl}-CW`, type: 'corridor', x: 260, y: 360, accessible: true });
    addBaseNode({ id: `35-${fl}-COR-E`, buildingId: 'block-35', floor: fl, name: `East Concourse ${suf}`, code: `35-${fl}-CE`, type: 'corridor', x: 740, y: 360, accessible: true });
    addBaseNode({ id: `35-${fl}-LIFT`, buildingId: 'block-35', floor: fl, name: `Auditorium Lift ${suf}`, code: `35-${fl}-LIFT`, type: 'elevator', x: 445, y: 250, accessible: true });
    addBaseNode({ id: `35-${fl}-STAIR-W`, buildingId: 'block-35', floor: fl, name: `West Grand Stairs ${suf}`, code: `35-${fl}-STAIR-W`, type: 'stairs', x: 180, y: 250, accessible: false });
    addBaseNode({ id: `35-${fl}-STAIR-E`, buildingId: 'block-35', floor: fl, name: `East Grand Stairs ${suf}`, code: `35-${fl}-STAIR-E`, type: 'stairs', x: 820, y: 250, accessible: false });
    addBaseNode({ id: `35-${fl}-WC`, buildingId: 'block-35', floor: fl, name: `Restrooms ${suf}`, code: `35-${fl}-WC`, type: 'restroom', x: 560, y: 250, accessible: true });

    addBaseEdge('e35', `35-${fl}-FOYER`, `35-${fl}-COR-W`, 24, 'corridor', true);
    addBaseEdge('e35', `35-${fl}-FOYER`, `35-${fl}-COR-E`, 24, 'corridor', true);
    addBaseEdge('e35', `35-${fl}-FOYER`, `35-${fl}-LIFT`, 16, 'corridor', true);
    addBaseEdge('e35', `35-${fl}-COR-W`, `35-${fl}-LIFT`, 16, 'corridor', true);
    addBaseEdge('e35', `35-${fl}-COR-W`, `35-${fl}-STAIR-W`, 11, 'corridor', true);
    addBaseEdge('e35', `35-${fl}-COR-E`, `35-${fl}-STAIR-E`, 11, 'corridor', true);
    addBaseEdge('e35', `35-${fl}-COR-E`, `35-${fl}-WC`, 16, 'corridor', true);
    addBaseEdge('e35', `35-${fl}-LIFT`, `35-${fl}-WC`, 12, 'corridor', true);
  }
  addBaseNode({ id: '35-0-RAMP', buildingId: 'block-35', floor: 0, name: 'Auditorium Ramp Entry', code: '35-G-RAMP', type: 'ramp', x: 220, y: 520, accessible: true });
  addBaseNode({ id: '35-0-AUD', buildingId: 'block-35', floor: 0, name: 'Main Auditorium Hall (35-AUD)', code: '35-AUD', type: 'room', x: 500, y: 145, accessible: true });
  addBaseNode({ id: '35-0-VIP', buildingId: 'block-35', floor: 0, name: 'VIP Green Room (35-VIP)', code: '35-VIP', type: 'faculty', x: 840, y: 450, accessible: true });
  addBaseNode({ id: '35-1-BALC', buildingId: 'block-35', floor: 1, name: 'Balcony Seating Tier (35-BALC)', code: '35-BALC', type: 'room', x: 500, y: 145, accessible: true });
  addBaseNode({ id: '35-1-101', buildingId: 'block-35', floor: 1, name: 'Exam & Convocation Hall 35-101', code: '35-101', type: 'room', x: 160, y: 360, accessible: true });
  addBaseNode({ id: '35-2-AV', buildingId: 'block-35', floor: 2, name: 'AV Projection Control (35-201)', code: '35-201', type: 'utility', x: 500, y: 145, accessible: true });
  addBaseEdge('e35', '35-0-RAMP', '35-0-COR-W', 15, 'ramp', true);
  addBaseEdge('e35', '35-0-LIFT', '35-0-AUD', 12, 'corridor', true);
  addBaseEdge('e35', '35-0-COR-E', '35-0-VIP', 14, 'corridor', true);
  addBaseEdge('e35', '35-1-LIFT', '35-1-BALC', 12, 'corridor', true);
  addBaseEdge('e35', '35-1-COR-W', '35-1-101', 10, 'corridor', true);
  addBaseEdge('e35', '35-2-LIFT', '35-2-AV', 12, 'corridor', true);
  for (let fl = 0; fl < 2; fl++) {
    addBaseEdge('e35', `35-${fl}-LIFT`, `35-${fl + 1}-LIFT`, 5, 'elevator', true);
    addBaseEdge('e35', `35-${fl}-STAIR-W`, `35-${fl + 1}-STAIR-W`, 10, 'stairs', false);
    addBaseEdge('e35', `35-${fl}-STAIR-E`, `35-${fl + 1}-STAIR-E`, 10, 'stairs', false);
  }

  // -------------------------------------------------------------------------
  // 5. Central Library (Floors 0-3)
  // -------------------------------------------------------------------------
  for (let fl = 0; fl <= 3; fl++) {
    const suf = fl === 0 ? '(GF)' : `(L${fl})`;
    addBaseNode({ id: `LIB-${fl}-FOYER`, buildingId: 'central-library', floor: fl, name: fl === 0 ? 'Library RFID Gate & Lobby' : `Reading Atrium ${suf}`, code: fl === 0 ? 'LIB-G-ENT' : `LIB-${fl}-FOYER`, type: fl === 0 ? 'entrance' : 'corridor', x: 500, y: 520, accessible: true });
    addBaseNode({ id: `LIB-${fl}-COR-W`, buildingId: 'central-library', floor: fl, name: `West Stacks ${suf}`, code: `LIB-${fl}-CW`, type: 'corridor', x: 260, y: 350, accessible: true });
    addBaseNode({ id: `LIB-${fl}-COR-E`, buildingId: 'central-library', floor: fl, name: `East Reading ${suf}`, code: `LIB-${fl}-CE`, type: 'corridor', x: 740, y: 350, accessible: true });
    addBaseNode({ id: `LIB-${fl}-LIFT`, buildingId: 'central-library', floor: fl, name: `Library Lift ${suf}`, code: `LIB-${fl}-LIFT`, type: 'elevator', x: 455, y: 250, accessible: true });
    addBaseNode({ id: `LIB-${fl}-STAIR`, buildingId: 'central-library', floor: fl, name: `Spiral Stairs ${suf}`, code: `LIB-${fl}-STAIR`, type: 'stairs', x: 545, y: 250, accessible: false });
    addBaseNode({ id: `LIB-${fl}-WC`, buildingId: 'central-library', floor: fl, name: `Restrooms ${suf}`, code: `LIB-${fl}-WC`, type: 'restroom', x: 500, y: 130, accessible: true });

    addBaseEdge('elib', `LIB-${fl}-FOYER`, `LIB-${fl}-COR-W`, 24, 'corridor', true);
    addBaseEdge('elib', `LIB-${fl}-FOYER`, `LIB-${fl}-COR-E`, 24, 'corridor', true);
    addBaseEdge('elib', `LIB-${fl}-FOYER`, `LIB-${fl}-LIFT`, 16, 'corridor', true);
    addBaseEdge('elib', `LIB-${fl}-FOYER`, `LIB-${fl}-STAIR`, 16, 'corridor', true);
    addBaseEdge('elib', `LIB-${fl}-COR-W`, `LIB-${fl}-LIFT`, 18, 'corridor', true);
    addBaseEdge('elib', `LIB-${fl}-COR-E`, `LIB-${fl}-STAIR`, 18, 'corridor', true);
    addBaseEdge('elib', `LIB-${fl}-LIFT`, `LIB-${fl}-WC`, 11, 'corridor', true);
  }
  addBaseNode({ id: 'LIB-0-RAMP', buildingId: 'central-library', floor: 0, name: 'Library Step-Free Ramp', code: 'LIB-G-RAMP', type: 'ramp', x: 210, y: 520, accessible: true });
  addBaseNode({ id: 'LIB-0-CIRC', buildingId: 'central-library', floor: 0, name: 'RFID Circulation Desk (LIB-GF)', code: 'LIB-GF', type: 'utility', x: 160, y: 350, accessible: true });
  addBaseNode({ id: 'LIB-0-READ', buildingId: 'central-library', floor: 0, name: '24x7 Quiet Reading Hall (LIB-002)', code: 'LIB-002', type: 'room', x: 840, y: 350, accessible: true });
  addBaseNode({ id: 'LIB-1-CSE', buildingId: 'central-library', floor: 1, name: 'CSE & Engg Books Wing (LIB-1F)', code: 'LIB-1F', type: 'room', x: 160, y: 350, accessible: true });
  addBaseNode({ id: 'LIB-2-DIGI', buildingId: 'central-library', floor: 2, name: 'Digital Library & IEEE Lab (LIB-2F)', code: 'LIB-2F', type: 'lab', x: 160, y: 350, accessible: true });
  addBaseNode({ id: 'LIB-3-THESES', buildingId: 'central-library', floor: 3, name: 'PhD Theses & Archives (LIB-3F)', code: 'LIB-3F', type: 'room', x: 160, y: 350, accessible: true });
  addBaseEdge('elib', 'LIB-0-RAMP', 'LIB-0-COR-W', 15, 'ramp', true);
  addBaseEdge('elib', 'LIB-0-COR-W', 'LIB-0-CIRC', 10, 'corridor', true);
  addBaseEdge('elib', 'LIB-0-COR-E', 'LIB-0-READ', 10, 'corridor', true);
  addBaseEdge('elib', 'LIB-1-COR-W', 'LIB-1-CSE', 10, 'corridor', true);
  addBaseEdge('elib', 'LIB-2-COR-W', 'LIB-2-DIGI', 10, 'corridor', true);
  addBaseEdge('elib', 'LIB-3-COR-W', 'LIB-3-THESES', 10, 'corridor', true);
  for (let fl = 0; fl < 3; fl++) {
    addBaseEdge('elib', `LIB-${fl}-LIFT`, `LIB-${fl + 1}-LIFT`, 5, 'elevator', true);
    addBaseEdge('elib', `LIB-${fl}-STAIR`, `LIB-${fl + 1}-STAIR`, 10, 'stairs', false);
  }

  // -------------------------------------------------------------------------
  // 6. Uni-Mall (Floors 0-3)
  // -------------------------------------------------------------------------
  for (let fl = 0; fl <= 3; fl++) {
    const suf = fl === 0 ? '(GF)' : `(L${fl})`;
    addBaseNode({ id: `MALL-${fl}-ATRIUM`, buildingId: 'uni-mall', floor: fl, name: fl === 0 ? 'Uni-Mall Main Plaza Entrance' : `Arcade Atrium ${suf}`, code: fl === 0 ? 'MALL-G-ENT' : `MALL-${fl}-ATRIUM`, type: fl === 0 ? 'entrance' : 'corridor', x: 500, y: 520, accessible: true });
    addBaseNode({ id: `MALL-${fl}-COR-W`, buildingId: 'uni-mall', floor: fl, name: `West Arcade ${suf}`, code: `MALL-${fl}-CW`, type: 'corridor', x: 260, y: 350, accessible: true });
    addBaseNode({ id: `MALL-${fl}-COR-E`, buildingId: 'uni-mall', floor: fl, name: `East Arcade ${suf}`, code: `MALL-${fl}-CE`, type: 'corridor', x: 740, y: 350, accessible: true });
    addBaseNode({ id: `MALL-${fl}-LIFT`, buildingId: 'uni-mall', floor: fl, name: `Glass Elevator ${suf}`, code: `MALL-${fl}-LIFT`, type: 'elevator', x: 455, y: 250, accessible: true });
    addBaseNode({ id: `MALL-${fl}-STAIR`, buildingId: 'uni-mall', floor: fl, name: `Escalator / Stairs ${suf}`, code: `MALL-${fl}-STAIR`, type: 'stairs', x: 545, y: 250, accessible: false });
    addBaseNode({ id: `MALL-${fl}-WC`, buildingId: 'uni-mall', floor: fl, name: `Restrooms ${suf}`, code: `MALL-${fl}-WC`, type: 'restroom', x: 500, y: 130, accessible: true });

    addBaseEdge('emall', `MALL-${fl}-ATRIUM`, `MALL-${fl}-COR-W`, 24, 'corridor', true);
    addBaseEdge('emall', `MALL-${fl}-ATRIUM`, `MALL-${fl}-COR-E`, 24, 'corridor', true);
    addBaseEdge('emall', `MALL-${fl}-ATRIUM`, `MALL-${fl}-LIFT`, 16, 'corridor', true);
    addBaseEdge('emall', `MALL-${fl}-ATRIUM`, `MALL-${fl}-STAIR`, 16, 'corridor', true);
    addBaseEdge('emall', `MALL-${fl}-COR-W`, `MALL-${fl}-LIFT`, 18, 'corridor', true);
    addBaseEdge('emall', `MALL-${fl}-COR-E`, `MALL-${fl}-STAIR`, 18, 'corridor', true);
    addBaseEdge('emall', `MALL-${fl}-LIFT`, `MALL-${fl}-WC`, 11, 'corridor', true);
  }
  addBaseNode({ id: 'MALL-0-RAMP', buildingId: 'uni-mall', floor: 0, name: 'Uni-Mall Barrier-Free Ramp', code: 'MALL-G-RAMP', type: 'ramp', x: 210, y: 520, accessible: true });
  addBaseNode({ id: 'MALL-0-FC1', buildingId: 'uni-mall', floor: 0, name: 'Food Court 1 (MALL-GF)', code: 'MALL-GF', type: 'utility', x: 160, y: 350, accessible: true });
  addBaseNode({ id: 'MALL-0-BANK', buildingId: 'uni-mall', floor: 0, name: 'SBI/HDFC ATMs & Mart (MALL-002)', code: 'MALL-002', type: 'utility', x: 840, y: 350, accessible: true });
  addBaseNode({ id: 'MALL-1-TECH', buildingId: 'uni-mall', floor: 1, name: 'Fashion & Tech Store (MALL-1F)', code: 'MALL-1F', type: 'room', x: 160, y: 350, accessible: true });
  addBaseNode({ id: 'MALL-2-PRINT', buildingId: 'uni-mall', floor: 2, name: 'Printing & Stationery (MALL-2F)', code: 'MALL-2F', type: 'utility', x: 160, y: 350, accessible: true });
  addBaseNode({ id: 'MALL-3-TERRACE', buildingId: 'uni-mall', floor: 3, name: 'Sunset Food Terrace (MALL-3F)', code: 'MALL-3F', type: 'utility', x: 500, y: 145, accessible: true });
  addBaseEdge('emall', 'MALL-0-RAMP', 'MALL-0-COR-W', 15, 'ramp', true);
  addBaseEdge('emall', 'MALL-0-COR-W', 'MALL-0-FC1', 10, 'corridor', true);
  addBaseEdge('emall', 'MALL-0-COR-E', 'MALL-0-BANK', 10, 'corridor', true);
  addBaseEdge('emall', 'MALL-1-COR-W', 'MALL-1-TECH', 10, 'corridor', true);
  addBaseEdge('emall', 'MALL-2-COR-W', 'MALL-2-PRINT', 10, 'corridor', true);
  addBaseEdge('emall', 'MALL-3-LIFT', 'MALL-3-TERRACE', 11, 'corridor', true);
  addBaseEdge('emall', 'MALL-3-WC', 'MALL-3-TERRACE', 6, 'corridor', true);
  for (let fl = 0; fl < 3; fl++) {
    addBaseEdge('emall', `MALL-${fl}-LIFT`, `MALL-${fl + 1}-LIFT`, 5, 'elevator', true);
    addBaseEdge('emall', `MALL-${fl}-STAIR`, `MALL-${fl + 1}-STAIR`, 10, 'stairs', false);
  }

  // -------------------------------------------------------------------------
  // Persistent State & Adjacency Index
  // -------------------------------------------------------------------------
  function loadState() {
    const empty = { customNodes: [], customEdges: [], closedNodeIds: [], closedEdgeIds: [] };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return empty;
      const p = JSON.parse(raw);
      return {
        customNodes: Array.isArray(p.customNodes) ? p.customNodes : [],
        customEdges: Array.isArray(p.customEdges) ? p.customEdges : [],
        closedNodeIds: Array.isArray(p.closedNodeIds) ? p.closedNodeIds : [],
        closedEdgeIds: Array.isArray(p.closedEdgeIds) ? p.closedEdgeIds : []
      };
    } catch {
      return empty;
    }
  }

  function saveState(st) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch {
      // ignore
    }
  }

  let persisted = loadState();
  const nodes = [];
  const edges = [];
  const nodeMap = new Map();
  const adj = new Map();

  function rebuild() {
    const closedN = new Set(persisted.closedNodeIds);
    const closedE = new Set(persisted.closedEdgeIds);

    nodes.length = 0;
    baseNodes.forEach(n => nodes.push({ ...n, closed: closedN.has(n.id), isCustom: false }));
    persisted.customNodes.forEach(n => nodes.push({ ...n, closed: closedN.has(n.id), isCustom: true }));

    edges.length = 0;
    baseEdges.forEach(e => edges.push({ ...e, closed: closedE.has(e.id), isCustom: false }));
    persisted.customEdges.forEach(e => edges.push({ ...e, closed: closedE.has(e.id), isCustom: true }));

    nodeMap.clear();
    nodes.forEach(n => nodeMap.set(n.id, n));

    adj.clear();
    edges.forEach(e => {
      if (!adj.has(e.from)) adj.set(e.from, []);
      adj.get(e.from).push(e);
      if (e.bidirectional) {
        if (!adj.has(e.to)) adj.set(e.to, []);
        adj.get(e.to).push({ ...e, id: e.id + '-rev', from: e.to, to: e.from });
      }
    });
  }

  rebuild();

  function heuristic(a, b) {
    const dx = (a.x - b.x) * 0.1;
    const dy = (a.y - b.y) * 0.1;
    const df = (a.floor - b.floor) * 4.0;
    return Math.sqrt(dx * dx + dy * dy + df * df);
  }

  function buildSteps(pathIds, prev) {
    if (!pathIds.length) return [];
    const pathNodes = pathIds.map(id => nodeMap.get(id)).filter(Boolean);
    const steps = [];
    const first = pathNodes[0];
    steps.push({
      stepNumber: 1,
      instruction: `Start at ${first.name} (${first.floor === 0 ? 'Ground Floor' : 'Floor ' + first.floor})`,
      distanceMeters: 0,
      floor: first.floor,
      actionType: 'start',
      nodeId: first.id
    });

    for (let i = 1; i < pathNodes.length; i++) {
      const p = pathNodes[i - 1];
      const c = pathNodes[i];
      const edge = prev.get(c.id)?.edge;
      const dist = edge ? edge.weight : Math.round(Math.hypot(c.x - p.x, c.y - p.y) * 0.1);

      if (c.floor !== p.floor) {
        const isLift = c.type === 'elevator' || p.type === 'elevator';
        steps.push({
          stepNumber: steps.length + 1,
          instruction: isLift
            ? `Take Elevator to ${c.floor === 0 ? 'Ground Floor' : 'Floor ' + c.floor}`
            : `Take Stairs to ${c.floor === 0 ? 'Ground Floor' : 'Floor ' + c.floor}`,
          distanceMeters: dist,
          floor: c.floor,
          actionType: isLift ? 'elevator' : 'stairs',
          nodeId: c.id
        });
      } else if (i === pathNodes.length - 1) {
        steps.push({
          stepNumber: steps.length + 1,
          instruction: `Arrive at ${c.name} (${c.code})`,
          distanceMeters: dist,
          floor: c.floor,
          actionType: 'arrive',
          nodeId: c.id
        });
      } else if (c.type === 'corridor') {
        const dir = c.y < p.y ? 'straight north' : c.x < p.x ? 'left along corridor' : 'right along corridor';
        steps.push({
          stepNumber: steps.length + 1,
          instruction: `Walk ${dist}m ${dir} towards ${c.name}`,
          distanceMeters: dist,
          floor: c.floor,
          actionType: c.x < p.x ? 'turn-left' : 'turn-right',
          nodeId: c.id
        });
      } else {
        steps.push({
          stepNumber: steps.length + 1,
          instruction: `Proceed ${dist}m past ${c.name}`,
          distanceMeters: dist,
          floor: c.floor,
          actionType: 'walk',
          nodeId: c.id
        });
      }
    }
    return steps;
  }

  function reconstruct(prev, startId, destId) {
    if (!prev.has(destId)) return [];
    const path = [];
    let c = destId;
    while (c) {
      path.unshift(c);
      if (c === startId) break;
      const entry = prev.get(c);
      c = entry ? entry.nodeId : null;
    }
    return path[0] === startId ? path : [];
  }

  function dijkstra(startId, destId, accessibleOnly) {
    const t0 = performance.now();
    const startNode = nodeMap.get(startId);
    const destNode = nodeMap.get(destId);
    if (!startNode || !destNode) return null;

    if (startId === destId) {
      return {
        path: [startId],
        distance: 0,
        nodesExplored: 1,
        timeMs: 0.01,
        steps: [{ stepNumber: 1, instruction: `Already at ${startNode.name}`, distanceMeters: 0, floor: startNode.floor, actionType: 'arrive', nodeId: startId }],
        floorsTraversed: [startNode.floor]
      };
    }

    const dist = new Map();
    const prev = new Map();
    const visited = new Set();
    const pq = new PriorityQueue();
    let explored = 0;

    if (!startNode.closed && !destNode.closed) {
      dist.set(startId, 0);
      prev.set(startId, null);
      pq.push(startId, 0);

      while (!pq.isEmpty()) {
        const currId = pq.pop();
        if (visited.has(currId)) continue;
        visited.add(currId);
        explored++;

        if (currId === destId) break;
        const currDist = dist.get(currId) ?? Infinity;
        const neighbors = adj.get(currId) || [];

        for (const edge of neighbors) {
          if (edge.closed) continue;
          if (accessibleOnly && !edge.accessible) continue;
          const neighbor = nodeMap.get(edge.to);
          if (!neighbor || neighbor.closed) continue;

          const newD = currDist + edge.weight;
          if (newD < (dist.get(edge.to) ?? Infinity)) {
            dist.set(edge.to, newD);
            prev.set(edge.to, { nodeId: currId, edge });
            pq.push(edge.to, newD);
          }
        }
      }
    }

    const t1 = performance.now();
    const path = reconstruct(prev, startId, destId);
    const floorsTraversed = Array.from(new Set(path.map(id => nodeMap.get(id)?.floor).filter(f => f !== undefined))).sort((a, b) => a - b);

    return {
      path,
      distance: Math.round((dist.get(destId) || 0) * 10) / 10,
      nodesExplored: explored,
      timeMs: Math.round((t1 - t0) * 1000) / 1000,
      steps: buildSteps(path, prev),
      floorsTraversed,
      blockedReason: path.length === 0 ? 'Route blocked by maintenance closure or step-free constraint.' : undefined
    };
  }

  function aStar(startId, destId, accessibleOnly) {
    const t0 = performance.now();
    const startNode = nodeMap.get(startId);
    const destNode = nodeMap.get(destId);
    if (!startNode || !destNode) return null;

    if (startId === destId) {
      return {
        path: [startId],
        distance: 0,
        nodesExplored: 1,
        timeMs: 0.01,
        steps: [{ stepNumber: 1, instruction: `Already at ${startNode.name}`, distanceMeters: 0, floor: startNode.floor, actionType: 'arrive', nodeId: startId }],
        floorsTraversed: [startNode.floor]
      };
    }

    const gScore = new Map();
    const prev = new Map();
    const visited = new Set();
    const pq = new PriorityQueue();
    let explored = 0;

    if (!startNode.closed && !destNode.closed) {
      gScore.set(startId, 0);
      prev.set(startId, null);
      pq.push(startId, heuristic(startNode, destNode));

      while (!pq.isEmpty()) {
        const currId = pq.pop();
        if (visited.has(currId)) continue;
        visited.add(currId);
        explored++;

        if (currId === destId) break;
        const currG = gScore.get(currId) ?? Infinity;
        const neighbors = adj.get(currId) || [];

        for (const edge of neighbors) {
          if (edge.closed) continue;
          if (accessibleOnly && !edge.accessible) continue;
          const neighbor = nodeMap.get(edge.to);
          if (!neighbor || neighbor.closed) continue;

          const tentG = currG + edge.weight;
          if (tentG < (gScore.get(edge.to) ?? Infinity)) {
            gScore.set(edge.to, tentG);
            prev.set(edge.to, { nodeId: currId, edge });
            pq.push(edge.to, tentG + heuristic(neighbor, destNode));
          }
        }
      }
    }

    const t1 = performance.now();
    const path = reconstruct(prev, startId, destId);
    const floorsTraversed = Array.from(new Set(path.map(id => nodeMap.get(id)?.floor).filter(f => f !== undefined))).sort((a, b) => a - b);

    return {
      path,
      distance: Math.round((gScore.get(destId) || 0) * 10) / 10,
      nodesExplored: explored,
      timeMs: Math.round((t1 - t0) * 1000) / 1000,
      steps: buildSteps(path, prev),
      floorsTraversed,
      blockedReason: path.length === 0 ? 'Route blocked by maintenance closure or step-free constraint.' : undefined
    };
  }

  return {
    buildings: BUILDINGS,
    nodes,
    edges,
    nodeMap,
    dijkstra,
    aStar,
    findNode(code) {
      if (!code) return null;
      const clean = code.toLowerCase().trim();
      return (
        nodes.find(n => n.code.toLowerCase() === clean) ||
        nodes.find(n => n.id.toLowerCase() === clean) ||
        nodes.find(n => n.aliases && n.aliases.some(a => a.toLowerCase() === clean || clean.includes(a.toLowerCase()))) ||
        nodes.find(n => n.name.toLowerCase().includes(clean)) ||
        null
      );
    },
    getSnapshot() {
      return { buildings: BUILDINGS, nodes: [...nodes], edges: [...edges], ...persisted };
    },
    addCustomNode(node) {
      if (!node.id || !node.code || !node.name) throw new Error('Node id, code, and name required');
      if (nodeMap.has(node.id)) throw new Error('Duplicate node ID');
      persisted.customNodes.push({ ...node, isCustom: true });
      saveState(persisted);
      rebuild();
      return nodeMap.get(node.id);
    },
    deleteCustomNode(nodeId) {
      persisted.customNodes = persisted.customNodes.filter(n => n.id !== nodeId);
      persisted.customEdges = persisted.customEdges.filter(e => e.from !== nodeId && e.to !== nodeId);
      persisted.closedNodeIds = persisted.closedNodeIds.filter(id => id !== nodeId);
      saveState(persisted);
      rebuild();
    },
    addCustomEdge(edge) {
      const id = edge.id || 'ecust-' + Date.now();
      const newEdge = { id, ...edge, bidirectional: edge.bidirectional !== false, isCustom: true };
      persisted.customEdges.push(newEdge);
      saveState(persisted);
      rebuild();
      return newEdge;
    },
    deleteCustomEdge(edgeId) {
      persisted.customEdges = persisted.customEdges.filter(e => e.id !== edgeId);
      persisted.closedEdgeIds = persisted.closedEdgeIds.filter(id => id !== edgeId);
      saveState(persisted);
      rebuild();
    },
    toggleClosure(kind, id) {
      const arr = kind === 'node' ? persisted.closedNodeIds : persisted.closedEdgeIds;
      const idx = arr.indexOf(id);
      if (idx >= 0) arr.splice(idx, 1);
      else arr.push(id);
      saveState(persisted);
      rebuild();
      return idx < 0;
    },
    resetCustomGraph() {
      persisted = { customNodes: [], customEdges: [], closedNodeIds: [], closedEdgeIds: [] };
      try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
      rebuild();
    },
    generateDeepLink(buildingId, startId, destId) {
      const p = new URLSearchParams();
      p.set('section', 'indoor');
      p.set('building', buildingId);
      if (startId) p.set('from', startId);
      if (destId) p.set('to', destId);
      return `${window.location.origin}${window.location.pathname}?${p.toString()}`;
    }
  };
})();
