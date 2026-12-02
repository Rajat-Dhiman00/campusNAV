/**
 * LPU Campus Connect - Outdoor Routing & Campus Landmark Navigation Engine
 * Integrates OSRM Public Walking Routing API with campus fallback graph and Geolocation API.
 * Center coordinates: Lovely Professional University, Phagwara, Punjab [31.253609, 75.70367]
 */

import { findRoomByCode } from '../data/lpuData';

export interface CampusLandmark {
  id: string;
  code: string;
  name: string;
  fullName: string;
  category: 'academic' | 'hostel-boys' | 'hostel-girls' | 'facility' | 'auditorium' | 'medical' | 'gate' | 'dining';
  lat: number;
  lng: number;
  entranceLat: number;
  entranceLng: number;
  description: string;
  departments?: string[];
  photos: string[];
  hasIndoorMap: boolean;
  indoorBuildingId?: string;
  floors?: number;
  openHours: string;
  badge?: string;
  keyRooms?: { code: string; name: string; floor: number }[];
}

export interface RouteStep {
  instruction: string;
  distance: number; // meters
  duration: number; // seconds
  modifier?: string; // 'left' | 'right' | 'slight left' | 'slight right' | 'straight' | 'uturn' | 'arrive'
  type?: string;
}

export interface RouteResult {
  coordinates: [number, number][]; // [lat, lng] array for Leaflet polyline
  distance: number; // total distance in meters
  duration: number; // total duration in seconds (walk time)
  steps: RouteStep[];
  isFallback: boolean;
  originName?: string;
  destinationName?: string;
}

// Campus Center: Lovely Professional University, Jalandhar - Delhi G.T. Road, Phagwara, Punjab 144411
export const LPU_CAMPUS_CENTER: [number, number] = [31.253609, 75.70367];
export const LPU_CAMPUS_BOUNDS: [[number, number], [number, number]] = [
  [31.2460, 75.6940], // Southwest
  [31.2640, 75.7140]  // Northeast
];

export const DEFAULT_LANDMARK_PHOTO_SVG =
  "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' stop-color='%231e293b'/%3E%3Cstop offset='100%25' stop-color='%230f172a'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='400' height='240' fill='url(%23g)'/%3E%3Crect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/%3E%3Cpolygon points='200,30 60,70 340,70' fill='%23ea580c'/%3E%3Ctext x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'%3ELPU CAMPUS LANDMARK%3C/text%3E%3C/svg%3E";

/**
 * Authentic LPU Campus Landmarks Directory
 */
export const CAMPUS_LANDMARKS: CampusLandmark[] = [
  // Academic Blocks
  {
    id: 'block-38',
    code: '38',
    name: 'Block 38 (School of CSE)',
    fullName: 'Block 38 - School of Computer Science & Engineering',
    category: 'academic',
    lat: 31.2542,
    lng: 75.7052,
    entranceLat: 31.2541,
    entranceLng: 75.7049,
    description: 'Premier academic block housing CSE, AI, Data Science & Cyber Security departments, advanced cloud computing labs, and Dean & HOD cabins.',
    departments: ['Computer Science & Engg', 'AI & Machine Learning', 'Data Science & Cloud', 'Cyber Security'],
    photos: [
      DEFAULT_LANDMARK_PHOTO_SVG,
      DEFAULT_LANDMARK_PHOTO_SVG
    ],
    hasIndoorMap: true,
    indoorBuildingId: 'block-38',
    floors: 5,
    openHours: '08:00 AM – 06:00 PM',
    badge: 'CSE Hub',
    keyRooms: [
      { code: '38-405', name: 'Software Engg Lab 4', floor: 4 },
      { code: '38-402', name: 'Dr. A. Sharma Cabin (HOD CSE)', floor: 4 },
      { code: '38-301', name: 'AI & Robotics Lab', floor: 3 },
      { code: '38-204', name: 'CSE Seminar Hall', floor: 2 },
      { code: '38-101', name: 'Dean Office & Academic Foyer', floor: 1 },
      { code: '38-G02', name: 'Central Server Room', floor: 0 }
    ]
  },
  {
    id: 'block-34',
    code: '34',
    name: 'Block 34 (School of Business)',
    fullName: 'Block 34 - Mittal School of Business & Computer Applications',
    category: 'academic',
    lat: 31.2552,
    lng: 75.7028,
    entranceLat: 31.2550,
    entranceLng: 75.7029,
    description: 'Mittal School of Business (NIRF ranked) featuring executive lecture theaters, Bloomberg financial lab, and corporate placement wings.',
    departments: ['School of Business', 'Computer Applications (MCA/BCA)', 'Finance & Analytics', 'Management Studies'],
    photos: [
      DEFAULT_LANDMARK_PHOTO_SVG
    ],
    hasIndoorMap: true,
    indoorBuildingId: 'block-34',
    floors: 4,
    openHours: '08:30 AM – 05:30 PM',
    badge: 'Business School',
    keyRooms: [
      { code: '34-204', name: 'Prof. Neha Kaur Cabin', floor: 2 },
      { code: '34-118', name: 'Bloomberg Financial Terminal', floor: 1 },
      { code: '34-301', name: 'Executive MBA Lecture Hall', floor: 3 },
      { code: '34-G01', name: 'Business Incubation Center', floor: 0 }
    ]
  },
  {
    id: 'block-32',
    code: '32',
    name: 'Block 32 (Polytechnic & Mech)',
    fullName: 'Block 32 - Polytechnic & Mechanical Engineering Workshops',
    category: 'academic',
    lat: 31.2548,
    lng: 75.7032,
    entranceLat: 31.2546,
    entranceLng: 75.7033,
    description: 'Heavy workshops, CNC machine centers, automotive testing bays, and civil engineering design labs.',
    departments: ['Mechanical Engineering', 'Polytechnic Diploma', 'Civil Engineering', 'Automobile Engg'],
    photos: [
      DEFAULT_LANDMARK_PHOTO_SVG
    ],
    hasIndoorMap: true,
    indoorBuildingId: 'block-32',
    floors: 3,
    openHours: '08:30 AM – 05:00 PM',
    badge: 'Workshops',
    keyRooms: [
      { code: '32-108', name: 'CAD/CAM Simulation Lab', floor: 1 },
      { code: '32-205', name: 'Thermal Power Engineering Lab', floor: 2 },
      { code: '32-G04', name: 'Central CNC Bay', floor: 0 }
    ]
  },
  {
    id: 'block-35',
    code: '35',
    name: 'Block 35 (Auditorium)',
    fullName: 'Block 35 - Shanti Devi Mittal Auditorium',
    category: 'auditorium',
    lat: 31.2532,
    lng: 75.7015,
    entranceLat: 31.2533,
    entranceLng: 75.7018,
    description: 'Magnificent 3,500-capacity state-of-the-art convention hall hosting university convocations, national conferences, and international symposiums.',
    departments: ['University Events & Protocol', 'Cultural Affairs', 'Convocation Council'],
    photos: [
      DEFAULT_LANDMARK_PHOTO_SVG
    ],
    hasIndoorMap: true,
    indoorBuildingId: 'block-35',
    floors: 2,
    openHours: 'Event-based / 09:00 AM – 07:00 PM',
    badge: 'Grand Auditorium',
    keyRooms: [
      { code: '35-AUD', name: 'Main Auditorium Foyer', floor: 0 },
      { code: '35-BALC', name: 'VIP Balcony & Control Room', floor: 1 }
    ]
  },

  // Central Facilities & Amenities
  {
    id: 'uni-mall',
    code: 'MALL',
    name: 'Uni-Mall Shopping Centre',
    fullName: 'Uni-Mall - Multi-Storey Campus Shopping & Food Centre',
    category: 'dining',
    lat: 31.2538,
    lng: 75.7038,
    entranceLat: 31.2539,
    entranceLng: 75.7039,
    description: 'Heart of campus life! Features Domino’s, Subway, multi-cuisine food court, department store, bookshops, post office, banking branches, and salon.',
    departments: ['Retail & Commercial Services', 'Food Court & Dining', 'Banking & Postal'],
    photos: [
      DEFAULT_LANDMARK_PHOTO_SVG
    ],
    hasIndoorMap: false,
    floors: 3,
    openHours: '08:00 AM – 10:30 PM (Daily)',
    badge: 'Hub & Dining'
  },
  {
    id: 'unipolis',
    code: 'UNIPOLIS',
    name: 'Baldev Raj Mittal Unipolis',
    fullName: 'Baldev Raj Mittal Unipolis - Mega Open-Air Arena',
    category: 'auditorium',
    lat: 31.2562,
    lng: 75.7031,
    entranceLat: 31.2560,
    entranceLng: 75.7032,
    description: 'Asia’s largest open-air covered amphitheatre accommodating over 15,000 students for YouthVibe, One World Fest, and star concerts.',
    departments: ['Division of Student Welfare (DSW)', 'Student Clubs & Societies'],
    photos: [
      DEFAULT_LANDMARK_PHOTO_SVG
    ],
    hasIndoorMap: false,
    openHours: '06:00 AM – 10:00 PM',
    badge: 'Mega Arena'
  },
  {
    id: 'central-library',
    code: 'LIB',
    name: 'Central Library',
    fullName: 'LPU Central University Library (Block 14/15)',
    category: 'facility',
    lat: 31.2571,
    lng: 75.7042,
    entranceLat: 31.2569,
    entranceLng: 75.7042,
    description: '4-storey air-conditioned knowledge hub with 1.5 million+ physical & digital books, 24/7 reading halls, thesis archives, and research cubicles.',
    departments: ['Library & Information Sciences', 'Digital Repository', 'Research Reading Rooms'],
    photos: [
      DEFAULT_LANDMARK_PHOTO_SVG
    ],
    hasIndoorMap: true,
    indoorBuildingId: 'central-library',
    floors: 4,
    openHours: '08:00 AM – 12:00 Midnight (24/7 during exams)',
    badge: 'Knowledge Hub'
  },
  {
    id: 'uni-hospital',
    code: 'HOSP',
    name: 'Uni-Hospital & Healthcare',
    fullName: 'Uni-Hospital - 24/7 Multi-Specialty Health Centre',
    category: 'medical',
    lat: 31.2541,
    lng: 75.7012,
    entranceLat: 31.2542,
    entranceLng: 75.7014,
    description: '24/7 comprehensive on-campus hospital equipped with emergency trauma care, round-the-clock doctors, pharmacy, pathology lab, and ambulance service.',
    departments: ['Emergency Trauma Unit', 'General Medicine', 'Dental Care', '24/7 Pharmacy'],
    photos: [
      DEFAULT_LANDMARK_PHOTO_SVG
    ],
    hasIndoorMap: false,
    openHours: '24 Hours / 7 Days (Emergency: Ext 911)',
    badge: '24/7 Emergency'
  },
  {
    id: 'robo-park',
    code: 'ROBO',
    name: 'Robo Park & Innovation Zone',
    fullName: 'Robo Park - Robotics Arena & Student Innovation Pavilions',
    category: 'facility',
    lat: 31.2558,
    lng: 75.7045,
    entranceLat: 31.2556,
    entranceLng: 75.7044,
    description: 'Outdoor testing track for student autonomous rovers, drone racing cages, and electric vehicle prototypes.',
    departments: ['Robotics Club', 'Formula Student Team', 'Aeromodelling Society'],
    photos: [
      DEFAULT_LANDMARK_PHOTO_SVG
    ],
    hasIndoorMap: false,
    openHours: '09:00 AM – 08:00 PM',
    badge: 'Innovation Track'
  },
  {
    id: 'sports-complex',
    code: 'SPORTS',
    name: 'Indoor Sports Complex',
    fullName: 'Shanti Devi Mittal Indoor Sports Complex',
    category: 'facility',
    lat: 31.2582,
    lng: 75.7021,
    entranceLat: 31.2580,
    entranceLng: 75.7022,
    description: 'Olympic-size heated swimming pool, wooden squash & badminton courts, gymnasium, shooting range, and yoga studios.',
    departments: ['Physical Education & Sports', 'Fitness Academy'],
    photos: [
      DEFAULT_LANDMARK_PHOTO_SVG
    ],
    hasIndoorMap: false,
    openHours: '06:00 AM – 09:30 PM',
    badge: 'Sports Complex'
  },

  // Main Gates
  {
    id: 'gate-1',
    code: 'GATE-1',
    name: 'Main Gate 1 (GT Road NH-44)',
    fullName: 'Main Gate 1 - Grand Highway Entrance (NH-44)',
    category: 'gate',
    lat: 31.2515,
    lng: 75.7048,
    entranceLat: 31.2515,
    entranceLng: 75.7048,
    description: 'Main highway entry with university security reception, visitor pass counter, and university shuttle bus terminus.',
    departments: ['Campus Security Head Office', 'Visitor Pass Counter', 'Shuttle Bus Terminus'],
    photos: [
      DEFAULT_LANDMARK_PHOTO_SVG
    ],
    hasIndoorMap: false,
    openHours: '24/7 Security Regulated',
    badge: 'Main Gate'
  },
  {
    id: 'gate-2',
    code: 'GATE-2',
    name: 'Main Gate 2 (Law Gate / West)',
    fullName: 'Main Gate 2 - Law Gate Western Entrance',
    category: 'gate',
    lat: 31.2565,
    lng: 75.6985,
    entranceLat: 31.2565,
    entranceLng: 75.6985,
    description: 'Popular western entrance adjacent to food stalls, local student transit, auto stand, and PG residential zone.',
    departments: ['Security Post 2', 'Bicycle Parking Point'],
    photos: [
      DEFAULT_LANDMARK_PHOTO_SVG
    ],
    hasIndoorMap: false,
    openHours: '06:00 AM – 10:30 PM',
    badge: 'Law Gate'
  },

  // Boys Hostels (BH-1 to BH-7)
  {
    id: 'bh-1',
    code: 'BH-1',
    name: 'Boys Hostel 1 (BH-1)',
    fullName: 'Boys Hostel 1 - Shivalik Residency',
    category: 'hostel-boys',
    lat: 31.2595,
    lng: 75.7032,
    entranceLat: 31.2593,
    entranceLng: 75.7032,
    description: 'Residential hostel with mess, indoor games room, laundry services, and high-speed Wi-Fi.',
    photos: [DEFAULT_LANDMARK_PHOTO_SVG],
    hasIndoorMap: false,
    openHours: 'Resident Access 24/7 (Turnstiles)',
    badge: 'Hostel'
  },
  {
    id: 'bh-2',
    code: 'BH-2',
    name: 'Boys Hostel 2 (BH-2)',
    fullName: 'Boys Hostel 2 - Nilgiri Residency',
    category: 'hostel-boys',
    lat: 31.2598,
    lng: 75.7040,
    entranceLat: 31.2596,
    entranceLng: 75.7040,
    description: 'Multi-storey hostel accommodation with modern study lounges and tuck shop.',
    photos: [DEFAULT_LANDMARK_PHOTO_SVG],
    hasIndoorMap: false,
    openHours: 'Resident Access 24/7',
    badge: 'Hostel'
  },
  {
    id: 'bh-3',
    code: 'BH-3',
    name: 'Boys Hostel 3 (BH-3)',
    fullName: 'Boys Hostel 3 - Aravalli Residency',
    category: 'hostel-boys',
    lat: 31.2602,
    lng: 75.7048,
    entranceLat: 31.2600,
    entranceLng: 75.7048,
    description: 'Hostel block equipped with student recreation zone, gym facility, and reading halls.',
    photos: [DEFAULT_LANDMARK_PHOTO_SVG],
    hasIndoorMap: false,
    openHours: 'Resident Access 24/7',
    badge: 'Hostel'
  },
  {
    id: 'bh-4',
    code: 'BH-4',
    name: 'Boys Hostel 4 (BH-4)',
    fullName: 'Boys Hostel 4 - Himalaya Residency (Sector B)',
    category: 'hostel-boys',
    lat: 31.2605,
    lng: 75.7056,
    entranceLat: 31.2603,
    entranceLng: 75.7056,
    description: 'Major residential sector for senior engineering students with internal cafeteria, salon, and sports courtyard.',
    photos: [DEFAULT_LANDMARK_PHOTO_SVG],
    hasIndoorMap: false,
    openHours: 'Resident Access 24/7',
    badge: 'Hostel Sector B'
  },
  {
    id: 'bh-5',
    code: 'BH-5',
    name: 'Boys Hostel 5 (BH-5)',
    fullName: 'Boys Hostel 5 - Satpura Residency',
    category: 'hostel-boys',
    lat: 31.2610,
    lng: 75.7064,
    entranceLat: 31.2608,
    entranceLng: 75.7064,
    description: 'Quiet hostel sector adjacent to north sports fields with solar water heaters and lift access.',
    photos: [DEFAULT_LANDMARK_PHOTO_SVG],
    hasIndoorMap: false,
    openHours: 'Resident Access 24/7',
    badge: 'Hostel'
  },
  {
    id: 'bh-6',
    code: 'BH-6',
    name: 'Boys Hostel 6 (BH-6)',
    fullName: 'Boys Hostel 6 - Vindhyachal Residency',
    category: 'hostel-boys',
    lat: 31.2614,
    lng: 75.7072,
    entranceLat: 31.2612,
    entranceLng: 75.7072,
    description: 'Spacious residential tower with dedicated laundry stations and medical first-aid room.',
    photos: [DEFAULT_LANDMARK_PHOTO_SVG],
    hasIndoorMap: false,
    openHours: 'Resident Access 24/7',
    badge: 'Hostel'
  },
  {
    id: 'bh-7',
    code: 'BH-7',
    name: 'Boys Hostel 7 (BH-7)',
    fullName: 'Boys Hostel 7 - Karakoram Residency',
    category: 'hostel-boys',
    lat: 31.2618,
    lng: 75.7080,
    entranceLat: 31.2616,
    entranceLng: 75.7080,
    description: 'Modern residential tower with air-conditioned room options, high-speed fiber internet, and indoor table tennis.',
    photos: [DEFAULT_LANDMARK_PHOTO_SVG],
    hasIndoorMap: false,
    openHours: 'Resident Access 24/7',
    badge: 'Hostel'
  },

  // Girls Hostels (GH-1 to GH-6)
  {
    id: 'gh-1',
    code: 'GH-1',
    name: 'Girls Hostel 1 (GH-1)',
    fullName: 'Girls Hostel 1 - Saraswati Residency',
    category: 'hostel-girls',
    lat: 31.2575,
    lng: 75.7065,
    entranceLat: 31.2574,
    entranceLng: 75.7063,
    description: 'Secure biometric-access female residency with 24/7 warden supervision, cafeteria, and beauty parlour.',
    photos: [DEFAULT_LANDMARK_PHOTO_SVG],
    hasIndoorMap: false,
    openHours: 'Curfew & Biometric 07:30 PM',
    badge: 'Girls Residency'
  },
  {
    id: 'gh-2',
    code: 'GH-2',
    name: 'Girls Hostel 2 (GH-2)',
    fullName: 'Girls Hostel 2 - Ganga Residency',
    category: 'hostel-girls',
    lat: 31.2580,
    lng: 75.7072,
    entranceLat: 31.2579,
    entranceLng: 75.7070,
    description: 'Multi-storey hostel complex featuring badminton courts, department tuck shop, and modern dining mess.',
    photos: [DEFAULT_LANDMARK_PHOTO_SVG],
    hasIndoorMap: false,
    openHours: 'Curfew & Biometric 07:30 PM',
    badge: 'Girls Residency'
  },
  {
    id: 'gh-3',
    code: 'GH-3',
    name: 'Girls Hostel 3 (GH-3)',
    fullName: 'Girls Hostel 3 - Yamuna Residency',
    category: 'hostel-girls',
    lat: 31.2585,
    lng: 75.7080,
    entranceLat: 31.2584,
    entranceLng: 75.7078,
    description: 'Residency tower with dedicated reading lounges, music room, and round-the-clock female security personnel.',
    photos: [DEFAULT_LANDMARK_PHOTO_SVG],
    hasIndoorMap: false,
    openHours: 'Curfew & Biometric 07:30 PM',
    badge: 'Girls Residency'
  },
  {
    id: 'gh-4',
    code: 'GH-4',
    name: 'Girls Hostel 4 (GH-4)',
    fullName: 'Girls Hostel 4 - Kaveri Residency',
    category: 'hostel-girls',
    lat: 31.2590,
    lng: 75.7088,
    entranceLat: 31.2589,
    entranceLng: 75.7086,
    description: 'Modern residential facilities with attached washrooms, air conditioning options, and laundry.',
    photos: [DEFAULT_LANDMARK_PHOTO_SVG],
    hasIndoorMap: false,
    openHours: 'Curfew & Biometric 07:30 PM',
    badge: 'Girls Residency'
  },
  {
    id: 'gh-5',
    code: 'GH-5',
    name: 'Girls Hostel 5 (GH-5)',
    fullName: 'Girls Hostel 5 - Godavari Residency',
    category: 'hostel-girls',
    lat: 31.2595,
    lng: 75.7095,
    entranceLat: 31.2594,
    entranceLng: 75.7093,
    description: 'Spacious girls hostel block with landscaped garden courtyard and study rooms.',
    photos: [DEFAULT_LANDMARK_PHOTO_SVG],
    hasIndoorMap: false,
    openHours: 'Curfew & Biometric 07:30 PM',
    badge: 'Girls Residency'
  },
  {
    id: 'gh-6',
    code: 'GH-6',
    name: 'Girls Hostel 6 (GH-6)',
    fullName: 'Girls Hostel 6 - Narmada Residency',
    category: 'hostel-girls',
    lat: 31.2600,
    lng: 75.7102,
    entranceLat: 31.2599,
    entranceLng: 75.7100,
    description: 'Modern girls residence tower with gymnasium, salon services, and 24-hour health assistance.',
    photos: [DEFAULT_LANDMARK_PHOTO_SVG],
    hasIndoorMap: false,
    openHours: 'Curfew & Biometric 07:30 PM',
    badge: 'Girls Residency'
  }
];

/**
 * Campus Road Network Waypoints for Offline / Precision Campus Fallback Routing
 */
interface CampusNode {
  id: string;
  name: string;
  lat: number;
  lng: number;
  neighbors: string[];
}

const CAMPUS_GRAPH: CampusNode[] = [
  { id: 'gw-gate1', name: 'Gate 1 Entrance', lat: 31.2515, lng: 75.7048, neighbors: ['cw-south-boulevard'] },
  { id: 'cw-south-boulevard', name: 'South Campus Avenue', lat: 31.2526, lng: 75.7045, neighbors: ['gw-gate1', 'cw-unimall-cross', 'cw-hospital-junction'] },
  { id: 'cw-hospital-junction', name: 'Uni-Hospital Junction', lat: 31.2536, lng: 75.7018, neighbors: ['cw-south-boulevard', 'cw-auditorium-lane', 'cw-block34-junction'] },
  { id: 'cw-auditorium-lane', name: 'Block 35 Auditorium Lane', lat: 31.2533, lng: 75.7016, neighbors: ['cw-hospital-junction'] },
  { id: 'cw-unimall-cross', name: 'Uni-Mall Central Cross', lat: 31.2539, lng: 75.7043, neighbors: ['cw-south-boulevard', 'cw-block38-junction', 'cw-central-spine'] },
  { id: 'cw-block38-junction', name: 'Block 38 CSE Foyer Junction', lat: 31.2541, lng: 75.7049, neighbors: ['cw-unimall-cross', 'cw-robopark-lane'] },
  { id: 'cw-central-spine', name: 'LPU Central Spine Roundabout', lat: 31.2552, lng: 75.7038, neighbors: ['cw-unimall-cross', 'cw-block34-junction', 'cw-unipolis-junction', 'cw-library-plaza'] },
  { id: 'cw-block34-junction', name: 'Block 32 & 34 Promenade', lat: 31.2550, lng: 75.7030, neighbors: ['cw-hospital-junction', 'cw-central-spine', 'cw-lawgate-boulevard'] },
  { id: 'cw-lawgate-boulevard', name: 'Law Gate Western Avenue', lat: 31.2560, lng: 75.7005, neighbors: ['cw-block34-junction', 'gw-gate2'] },
  { id: 'gw-gate2', name: 'Gate 2 (Law Gate)', lat: 31.2565, lng: 75.6985, neighbors: ['cw-lawgate-boulevard'] },
  { id: 'cw-unipolis-junction', name: 'Unipolis Promenade', lat: 31.2560, lng: 75.7032, neighbors: ['cw-central-spine', 'cw-library-plaza', 'cw-sports-junction'] },
  { id: 'cw-robopark-lane', name: 'Robo Park Lane', lat: 31.2556, lng: 75.7044, neighbors: ['cw-block38-junction', 'cw-central-spine', 'cw-library-plaza'] },
  { id: 'cw-library-plaza', name: 'Central Library Plaza', lat: 31.2569, lng: 75.7042, neighbors: ['cw-central-spine', 'cw-unipolis-junction', 'cw-robopark-lane', 'cw-hostel-north-spine', 'cw-girlshostel-lane'] },
  { id: 'cw-sports-junction', name: 'Sports Complex Junction', lat: 31.2578, lng: 75.7024, neighbors: ['cw-unipolis-junction', 'cw-hostel-north-spine'] },
  { id: 'cw-hostel-north-spine', name: 'North Hostel Spine (BH Sector)', lat: 31.2590, lng: 75.7038, neighbors: ['cw-library-plaza', 'cw-sports-junction', 'cw-bh-cluster-1', 'cw-bh-cluster-2'] },
  { id: 'cw-bh-cluster-1', name: 'BH-1, 2, 3 Courtyard', lat: 31.2599, lng: 75.7044, neighbors: ['cw-hostel-north-spine', 'cw-bh-cluster-2'] },
  { id: 'cw-bh-cluster-2', name: 'BH-4, 5, 6, 7 Avenue', lat: 31.2610, lng: 75.7065, neighbors: ['cw-bh-cluster-1'] },
  { id: 'cw-girlshostel-lane', name: 'Girls Hostel East Lane (GH Sector)', lat: 31.2582, lng: 75.7068, neighbors: ['cw-library-plaza', 'cw-gh-cluster-1'] },
  { id: 'cw-gh-cluster-1', name: 'GH-1 to GH-6 Courtyard', lat: 31.2592, lng: 75.7085, neighbors: ['cw-girlshostel-lane'] }
];

/**
 * Calculates straight-line Haversine distance in meters between two lat/lng coordinates.
 */
export function calculateHaversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000; // Earth radius in meters
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Estimate walking duration in seconds (average campus walking pace = 1.2 m/s or ~4.3 km/h).
 */
export function estimateWalkDuration(distanceInMeters: number): number {
  return Math.max(30, Math.round(distanceInMeters / 1.2));
}

/**
 * Format meters to human readable distance string
 */
export function formatDistance(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(1)} km`;
  }
  return `${Math.round(meters)} m`;
}

/**
 * Format duration in seconds to human readable walking time
 */
export function formatWalkTime(seconds: number): string {
  const mins = Math.ceil(seconds / 60);
  if (mins <= 1) return '1 min walk';
  return `${mins} mins walk`;
}

/**
 * Find the closest graph node to a given coordinate
 */
function findClosestNode(lat: number, lng: number): CampusNode {
  let closest = CAMPUS_GRAPH[0];
  let minDistance = Infinity;

  for (const node of CAMPUS_GRAPH) {
    const d = calculateHaversineDistance(lat, lng, node.lat, node.lng);
    if (d < minDistance) {
      minDistance = d;
      closest = node;
    }
  }

  return closest;
}

/**
 * Dijkstra / Breadth-first shortest path on campus road network for realistic offline fallback
 */
function findCampusShortestPath(startNodeId: string, endNodeId: string): CampusNode[] {
  if (startNodeId === endNodeId) {
    const node = CAMPUS_GRAPH.find(n => n.id === startNodeId);
    return node ? [node] : [];
  }

  const distances: Record<string, number> = {};
  const previous: Record<string, string | null> = {};
  const unvisited = new Set<string>();

  for (const node of CAMPUS_GRAPH) {
    distances[node.id] = Infinity;
    previous[node.id] = null;
    unvisited.add(node.id);
  }
  distances[startNodeId] = 0;

  const nodeMap = new Map(CAMPUS_GRAPH.map(n => [n.id, n]));

  while (unvisited.size > 0) {
    let currentId: string | null = null;
    let shortest = Infinity;

    for (const id of unvisited) {
      if (distances[id] < shortest) {
        shortest = distances[id];
        currentId = id;
      }
    }

    if (!currentId || shortest === Infinity) break;
    if (currentId === endNodeId) break;

    unvisited.delete(currentId);
    const currentNode = nodeMap.get(currentId)!;

    for (const neighborId of currentNode.neighbors) {
      if (!unvisited.has(neighborId)) continue;
      const neighborNode = nodeMap.get(neighborId);
      if (!neighborNode) continue;

      const edgeDist = calculateHaversineDistance(
        currentNode.lat, currentNode.lng,
        neighborNode.lat, neighborNode.lng
      );
      const alt = distances[currentId] + edgeDist;

      if (alt < distances[neighborId]) {
        distances[neighborId] = alt;
        previous[neighborId] = currentId;
      }
    }
  }

  const path: CampusNode[] = [];
  let curr: string | null = endNodeId;

  while (curr) {
    const node = nodeMap.get(curr);
    if (node) path.unshift(node);
    curr = previous[curr];
  }

  return path;
}

/**
 * Generate simulated turn-by-turn guidance steps from path coordinates
 */
function generateFallbackSteps(points: [number, number][], originName = 'Starting point', destName = 'Destination'): RouteStep[] {
  if (points.length < 2) {
    return [
      { instruction: `Start at ${originName}`, distance: 0, duration: 0, modifier: 'straight' },
      { instruction: `Arrive at ${destName}`, distance: 0, duration: 0, modifier: 'arrive' }
    ];
  }

  const steps: RouteStep[] = [];
  let totalDist = 0;

  steps.push({
    instruction: `Head out from ${originName} onto campus walkway`,
    distance: calculateHaversineDistance(points[0][0], points[0][1], points[1][0], points[1][1]),
    duration: estimateWalkDuration(calculateHaversineDistance(points[0][0], points[0][1], points[1][0], points[1][1])),
    modifier: 'straight'
  });

  for (let i = 1; i < points.length - 1; i++) {
    const d = calculateHaversineDistance(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1]);
    totalDist += d;

    // Approximate direction change using cross-product / bearing
    const angle1 = Math.atan2(points[i][1] - points[i - 1][1], points[i][0] - points[i - 1][0]);
    const angle2 = Math.atan2(points[i + 1][1] - points[i][1], points[i + 1][0] - points[i][0]);
    let diff = (angle2 - angle1) * 180 / Math.PI;
    while (diff < -180) diff += 360;
    while (diff > 180) diff -= 360;

    let modifier = 'straight';
    let turnName = 'Continue straight along the central campus path';

    if (diff > 35) {
      modifier = 'right';
      turnName = 'Turn right at the junction';
    } else if (diff < -35) {
      modifier = 'left';
      turnName = 'Turn left at the junction';
    }

    steps.push({
      instruction: `${turnName} (${formatDistance(d)})`,
      distance: d,
      duration: estimateWalkDuration(d),
      modifier
    });
  }

  const lastDist = calculateHaversineDistance(
    points[points.length - 2][0], points[points.length - 2][1],
    points[points.length - 1][0], points[points.length - 1][1]
  );

  steps.push({
    instruction: `Arrive at entrance of ${destName}`,
    distance: lastDist,
    duration: estimateWalkDuration(lastDist),
    modifier: 'arrive'
  });

  return steps;
}

/**
 * Fallback route generator using internal campus graph network
 */
export function generateCampusWalkingFallback(
  start: [number, number],
  end: [number, number],
  originName = 'Current Location',
  destName = 'Destination Landmark'
): RouteResult {
  const startNode = findClosestNode(start[0], start[1]);
  const endNode = findClosestNode(end[0], end[1]);

  const internalPath = findCampusShortestPath(startNode.id, endNode.id);

  // Build complete coordinate polyline [lat, lng]
  const coordinates: [number, number][] = [start];

  for (const node of internalPath) {
    coordinates.push([node.lat, node.lng]);
  }
  coordinates.push(end);

  // Compute total distance
  let totalDistance = 0;
  for (let i = 0; i < coordinates.length - 1; i++) {
    totalDistance += calculateHaversineDistance(
      coordinates[i][0], coordinates[i][1],
      coordinates[i + 1][0], coordinates[i + 1][1]
    );
  }

  const duration = estimateWalkDuration(totalDistance);
  const steps = generateFallbackSteps(coordinates, originName, destName);

  return {
    coordinates,
    distance: totalDistance,
    duration,
    steps,
    isFallback: true,
    originName,
    destinationName: destName
  };
}

/**
 * Live Walking Navigation integrating OSRM Public Routing API:
 * https://router.project-osrm.org/route/v1/foot/${lon1},${lat1};${lon2},${lat2}?overview=full&geometries=geojson&steps=true
 * Falls back to precision campus walking graph when offline or rate-limited.
 */
export async function fetchWalkingRoute(
  start: [number, number],
  end: [number, number],
  originName?: string,
  destName?: string
): Promise<RouteResult> {
  const [lat1, lon1] = start;
  const [lat2, lon2] = end;

  // Zero-external-dependency / Offline Mode: Instant local graph route
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return generateCampusWalkingFallback(start, end, originName, destName);
  }

  // Format OSRM query: {lon1},{lat1};{lon2},{lat2}
  const osrmUrl = `https://router.project-osrm.org/route/v1/foot/${lon1},${lat1};${lon2},${lat2}?overview=full&geometries=geojson&steps=true`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 7000); // 7 sec timeout

  try {
    const res = await fetch(osrmUrl, {
      signal: controller.signal,
      headers: { 'Accept': 'application/json' }
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      console.warn(`[OSRM] HTTP status ${res.status}. Falling back to internal campus route.`);
      return generateCampusWalkingFallback(start, end, originName, destName);
    }

    const data = await res.json();
    if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
      console.warn('[OSRM] Response code not Ok. Falling back to internal campus route.');
      return generateCampusWalkingFallback(start, end, originName, destName);
    }

    const route = data.routes[0];
    // OSRM returns coordinates as [lon, lat]. Invert to [lat, lng] for Leaflet!
    const coordinates: [number, number][] = route.geometry.coordinates.map(
      ([lon, lat]: [number, number]) => [lat, lon]
    );

    // Parse step instructions
    const steps: RouteStep[] = [];
    if (route.legs && route.legs[0] && route.legs[0].steps) {
      for (const st of route.legs[0].steps) {
        let modifier = st.maneuver?.modifier || 'straight';
        if (st.maneuver?.type === 'arrive') modifier = 'arrive';
        if (st.maneuver?.type === 'depart') modifier = 'straight';

        let name = st.name ? ` onto ${st.name}` : '';
        let instruction = '';

        switch (st.maneuver?.type) {
          case 'depart':
            instruction = `Head ${st.maneuver?.modifier || ''}${name || ' along campus path'}`;
            break;
          case 'arrive':
            instruction = `Arrive at ${destName || 'destination'}`;
            break;
          case 'turn':
            instruction = `Turn ${st.maneuver?.modifier || 'right'}${name}`;
            break;
          case 'new name':
          case 'continue':
            instruction = `Continue straight${name}`;
            break;
          default:
            instruction = `${st.maneuver?.type || 'Proceed'} ${st.maneuver?.modifier || ''}${name}`.trim();
        }

        steps.push({
          instruction: instruction.charAt(0).toUpperCase() + instruction.slice(1),
          distance: Math.round(st.distance),
          duration: Math.round(st.duration),
          modifier,
          type: st.maneuver?.type
        });
      }
    }

    if (steps.length === 0) {
      steps.push(...generateFallbackSteps(coordinates, originName, destName));
    }

    return {
      coordinates,
      distance: Math.round(route.distance),
      duration: Math.round(route.duration),
      steps,
      isFallback: false,
      originName,
      destinationName: destName
    };
  } catch (err: unknown) {
    clearTimeout(timeoutId);
    console.warn('[OSRM Router] Public API unavailable or timed out. Using campus offline fallback:', err);
    return generateCampusWalkingFallback(start, end, originName, destName);
  }
}

/**
 * Browser Geolocation API integration with permission prompt
 */
export function getCurrentUserLocation(): Promise<{ coords: [number, number]; accuracy: number }> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          coords: [pos.coords.latitude, pos.coords.longitude],
          accuracy: pos.coords.accuracy
        });
      },
      (err) => {
        let message = 'Location access failed.';
        switch (err.code) {
          case err.PERMISSION_DENIED:
            message = 'Location permission was denied. Please allow location access in your browser settings or select a starting block manually.';
            break;
          case err.POSITION_UNAVAILABLE:
            message = 'Location information is currently unavailable.';
            break;
          case err.TIMEOUT:
            message = 'The request to obtain your location timed out.';
            break;
        }
        reject(new Error(message));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000
      }
    );
  });
}

/**
 * Parse room number e.g. "38-405", "34-118", "32-108", "38-G02"
 * and resolve building landmark, floor, and room code.
 */
export interface RoomSearchResult {
  rawQuery: string;
  blockNumber: string;
  floorNumber: number;
  roomNumber: string;
  landmark: CampusLandmark | null;
  roomName: string;
  displayLabel: string;
  isDirectMatch: boolean;
  indoorBuildingId?: string;
  indoorNodeId?: string;
}

export function parseRoomQuery(query: string): RoomSearchResult | null {
  const q = query.trim().toUpperCase();
  if (!q) return null;

  // Pattern 0: Direct match in Master LPU Room Directory (via findRoomByCode)
  try {
    const directMasterRoom = findRoomByCode(query);
    if (directMasterRoom) {
      const landmark = CAMPUS_LANDMARKS.find(
        l => l.id === directMasterRoom.landmarkId || l.code === directMasterRoom.buildingCode
      ) || null;

      return {
        rawQuery: query,
        blockNumber: directMasterRoom.buildingCode,
        floorNumber: directMasterRoom.floor,
        roomNumber: directMasterRoom.roomNumber,
        landmark,
        roomName: directMasterRoom.name,
        displayLabel: `${directMasterRoom.name} (${directMasterRoom.buildingName}, Floor ${directMasterRoom.floor})`,
        isDirectMatch: true,
        indoorBuildingId: directMasterRoom.landmarkId,
        indoorNodeId: directMasterRoom.nodeId
      };
    }
  } catch (err) {
    // Graceful fallback to regex pattern matcher if dataset is not yet loaded
  }

  // Pattern 1: Standard format e.g. "38-405", "34-118", "32-108", "35-AUD", "38 405", "38/405"
  const standardMatch = q.match(/^(\d{2})[-/\s]?([G\d]\d{2,3}|AUD|BALC)$/i);
  if (standardMatch) {
    const blockCode = standardMatch[1];
    const roomPart = standardMatch[2];
    const landmark = CAMPUS_LANDMARKS.find(l => l.code === blockCode) || null;

    let floor = 0;
    if (roomPart.startsWith('G')) {
      floor = 0;
    } else if (/^\d/.test(roomPart)) {
      floor = parseInt(roomPart[0], 10);
    }

    // Check if room has known title in landmark's keyRooms
    const knownRoom = landmark?.keyRooms?.find(r => r.code.toUpperCase().includes(roomPart));

    return {
      rawQuery: query,
      blockNumber: blockCode,
      floorNumber: floor,
      roomNumber: roomPart,
      landmark,
      roomName: knownRoom ? knownRoom.name : `Room ${blockCode}-${roomPart}`,
      displayLabel: knownRoom ? `${knownRoom.name} (Block ${blockCode}, Floor ${floor})` : `Room ${blockCode}-${roomPart} (Block ${blockCode}, Floor ${floor})`,
      isDirectMatch: true,
      indoorBuildingId: landmark?.indoorBuildingId,
      indoorNodeId: `b${blockCode}-f${floor}-rm-${roomPart.toLowerCase()}`
    };
  }

  // Pattern 2: Search by landmark name, category, or department (e.g. "Library", "Hostel 4", "CSE", "Hospital")
  const lowerQ = query.toLowerCase();
  const matchedLandmark = CAMPUS_LANDMARKS.find(l =>
    l.name.toLowerCase().includes(lowerQ) ||
    l.fullName.toLowerCase().includes(lowerQ) ||
    l.code.toLowerCase() === lowerQ ||
    l.departments?.some(d => d.toLowerCase().includes(lowerQ)) ||
    l.keyRooms?.some(r => r.name.toLowerCase().includes(lowerQ) || r.code.toLowerCase().includes(lowerQ))
  );

  if (matchedLandmark) {
    const matchedRoom = matchedLandmark.keyRooms?.find(r =>
      r.name.toLowerCase().includes(lowerQ) || r.code.toLowerCase().includes(lowerQ)
    );

    return {
      rawQuery: query,
      blockNumber: matchedLandmark.code,
      floorNumber: matchedRoom ? matchedRoom.floor : 0,
      roomNumber: matchedRoom ? matchedRoom.code : matchedLandmark.name,
      landmark: matchedLandmark,
      roomName: matchedRoom ? matchedRoom.name : matchedLandmark.name,
      displayLabel: matchedRoom
        ? `${matchedRoom.name} (${matchedLandmark.name}, Floor ${matchedRoom.floor})`
        : matchedLandmark.fullName,
      isDirectMatch: false
    };
  }

  return null;
}

// ==========================================
// Offline Campus Vector Footprints (GeoJSON-style Polygons & Corridors)
// ==========================================

export interface CampusFootprintFeature {
  id: string;
  name: string;
  kind: 'perimeter' | 'highway' | 'spine' | 'building';
  landmarkId?: string;
  geometryType: 'Polygon' | 'LineString';
  positions: [number, number][]; // [lat, lng] for Leaflet Polygon / Polyline
  geoJsonCoordinates: [number, number][] | [number, number][][]; // [lng, lat] GeoJSON spec
  color: string;
  fillColor?: string;
  fillOpacity?: number;
  weight: number;
  dashArray?: string;
}

function makeBuildingFootprint(
  id: string,
  name: string,
  landmarkId: string,
  centerLat: number,
  centerLng: number,
  halfLat: number,
  halfLng: number,
  color = '#EA580C'
): CampusFootprintFeature {
  const ring: [number, number][] = [
    [centerLat - halfLat, centerLng - halfLng],
    [centerLat + halfLat, centerLng - halfLng],
    [centerLat + halfLat, centerLng + halfLng],
    [centerLat - halfLat, centerLng + halfLng]
  ];
  const geoRing: [number, number][] = [...ring, ring[0]].map(([lat, lng]) => [lng, lat]);
  return {
    id,
    name,
    kind: 'building',
    landmarkId,
    geometryType: 'Polygon',
    positions: ring,
    geoJsonCoordinates: [geoRing],
    color,
    fillColor: color,
    fillOpacity: 0.22,
    weight: 2
  };
}

const PERIMETER_RING: [number, number][] = [
  [31.2500, 75.6980],
  [31.2580, 75.6990],
  [31.2625, 75.7088],
  [31.2595, 75.7110],
  [31.2495, 75.7075]
];

const NH44_LINE: [number, number][] = [
  [31.2490, 75.7010],
  [31.2515, 75.7048],
  [31.2540, 75.7090]
];

const SPINE_LINE: [number, number][] = [
  [31.2515, 75.7048],
  [31.2526, 75.7045],
  [31.2539, 75.7043],
  [31.2552, 75.7038],
  [31.2569, 75.7042],
  [31.2590, 75.7038]
];

export const CAMPUS_BUILDING_FOOTPRINTS: CampusFootprintFeature[] = [
  {
    id: 'campus-perimeter',
    name: 'Lovely Professional University Campus Perimeter',
    kind: 'perimeter',
    geometryType: 'Polygon',
    positions: PERIMETER_RING,
    geoJsonCoordinates: [[...PERIMETER_RING, PERIMETER_RING[0]].map(([lat, lng]) => [lng, lat])],
    color: '#F37021',
    fillColor: '#EA580C',
    fillOpacity: 0.04,
    weight: 2,
    dashArray: '6, 6'
  },
  {
    id: 'nh-44',
    name: 'Jalandhar - Delhi G.T. Road (NH-44)',
    kind: 'highway',
    geometryType: 'LineString',
    positions: NH44_LINE,
    geoJsonCoordinates: NH44_LINE.map(([lat, lng]) => [lng, lat]),
    color: '#64748B',
    weight: 7
  },
  {
    id: 'central-spine',
    name: 'LPU Central Academic Spine Boulevard',
    kind: 'spine',
    geometryType: 'LineString',
    positions: SPINE_LINE,
    geoJsonCoordinates: SPINE_LINE.map(([lat, lng]) => [lng, lat]),
    color: '#3B82F6',
    weight: 4,
    dashArray: '8, 6'
  },
  makeBuildingFootprint('fp-block-38', 'Block 38 (School of CSE)', 'block-38', 31.2542, 75.7052, 0.00032, 0.00042, '#EA580C'),
  makeBuildingFootprint('fp-block-34', 'Block 34 (School of Business)', 'block-34', 31.2552, 75.7028, 0.00030, 0.00038, '#EA580C'),
  makeBuildingFootprint('fp-block-32', 'Block 32 (Polytechnic & Mech)', 'block-32', 31.2548, 75.7032, 0.00028, 0.00034, '#EA580C'),
  makeBuildingFootprint('fp-block-35', 'Block 35 (Shanti Devi Mittal Auditorium)', 'block-35', 31.2532, 75.7015, 0.00034, 0.00040, '#7C3AED'),
  makeBuildingFootprint('fp-uni-mall', 'Uni-Mall Shopping Centre', 'uni-mall', 31.2538, 75.7038, 0.00026, 0.00036, '#D97706'),
  makeBuildingFootprint('fp-unipolis', 'Baldev Raj Mittal Unipolis', 'unipolis', 31.2562, 75.7031, 0.00038, 0.00046, '#7C3AED'),
  makeBuildingFootprint('fp-central-library', 'Central Library', 'central-library', 31.2571, 75.7042, 0.00030, 0.00038, '#0284C7'),
  makeBuildingFootprint('fp-uni-hospital', 'Uni-Hospital & Healthcare', 'uni-hospital', 31.2541, 75.7012, 0.00026, 0.00032, '#DC2626')
];

// ==========================================
// Outdoor + Indoor Unified Journey Summary & Deep-Link Helpers
// ==========================================

export interface CombinedRouteSummary {
  outdoorDistanceMeters: number;
  outdoorDurationSeconds: number;
  indoorDistanceMeters: number;
  indoorDurationSeconds: number;
  totalDistanceMeters: number;
  totalDurationSeconds: number;
  buildingId: string;
  buildingName: string;
  floorNumber: number;
  roomCode?: string;
  roomName?: string;
  steps: { phase: 'outdoor' | 'transition' | 'indoor'; instruction: string; distance: number; duration: number }[];
}

export function combineOutdoorIndoorSummary(
  outdoorRoute: RouteResult,
  target: {
    buildingId: string;
    buildingName: string;
    floorNumber: number;
    roomCode?: string;
    roomName?: string;
    indoorDistanceMeters?: number;
    indoorDurationSeconds?: number;
  }
): CombinedRouteSummary {
  const floor = Math.max(0, target.floorNumber || 0);
  const indoorDistanceMeters =
    typeof target.indoorDistanceMeters === 'number'
      ? target.indoorDistanceMeters
      : 22 + floor * 18;
  const indoorDurationSeconds =
    typeof target.indoorDurationSeconds === 'number'
      ? target.indoorDurationSeconds
      : estimateWalkDuration(indoorDistanceMeters) + floor * 15;

  const outdoorSteps = outdoorRoute.steps.map((s) => ({
    phase: 'outdoor' as const,
    instruction: s.instruction,
    distance: s.distance,
    duration: s.duration
  }));

  const indoorSteps: { phase: 'outdoor' | 'transition' | 'indoor'; instruction: string; distance: number; duration: number }[] = [
    {
      phase: 'transition',
      instruction: `Enter ${target.buildingName} main foyer & check indoor kiosk`,
      distance: 10,
      duration: 15
    }
  ];

  if (floor > 0) {
    indoorSteps.push({
      phase: 'indoor',
      instruction: `Take elevator or central staircase up to Floor ${floor}`,
      distance: floor * 12,
      duration: floor * 22
    });
  }

  indoorSteps.push({
    phase: 'indoor',
    instruction: `Follow Floor ${floor} corridor to ${target.roomCode ? `${target.roomCode}${target.roomName ? ` (${target.roomName})` : ''}` : target.buildingName}`,
    distance: Math.max(12, indoorDistanceMeters - (floor > 0 ? floor * 12 + 10 : 10)),
    duration: Math.max(15, indoorDurationSeconds - (floor > 0 ? floor * 22 + 15 : 15))
  });

  return {
    outdoorDistanceMeters: outdoorRoute.distance,
    outdoorDurationSeconds: outdoorRoute.duration,
    indoorDistanceMeters,
    indoorDurationSeconds,
    totalDistanceMeters: outdoorRoute.distance + indoorDistanceMeters,
    totalDurationSeconds: outdoorRoute.duration + indoorDurationSeconds,
    buildingId: target.buildingId,
    buildingName: target.buildingName,
    floorNumber: floor,
    roomCode: target.roomCode,
    roomName: target.roomName,
    steps: [...outdoorSteps, ...indoorSteps]
  };
}

export function generateMapDeepLink(params: {
  from?: string;
  to?: string;
  room?: string;
  baseUrl?: string;
}): string {
  const search = new URLSearchParams();
  search.set('tab', 'map');
  if (params.from) search.set('from', params.from);
  if (params.to) search.set('to', params.to);
  if (params.room) search.set('room', params.room);

  if (params.baseUrl) {
    return `${params.baseUrl}?${search.toString()}`;
  }
  if (typeof window !== 'undefined') {
    return `${window.location.origin}${window.location.pathname}?${search.toString()}`;
  }
  return `?${search.toString()}`;
}

export function parseMapDeepLink(searchStr?: string): {
  tab?: string;
  from?: string;
  to?: string;
  room?: string;
} {
  const raw = searchStr ?? (typeof window !== 'undefined' ? window.location.search : '');
  const params = new URLSearchParams(raw);
  return {
    tab: params.get('tab') || undefined,
    from: params.get('from') || undefined,
    to: params.get('to') || undefined,
    room: params.get('room') || undefined
  };
}

