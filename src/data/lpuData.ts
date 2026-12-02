/**
 * LPU Campus Connect - Master Dataset & Data Architecture
 * Authentic Lovely Professional University Phagwara campus data.
 * Covers: UMS Portal, Landmarks, Coordinates, Faculty Directory, Timetable, Attendance,
 * Social Posts, Messenger Threads, and Trilingual Dictionary.
 */

import type {
  CampusLandmark,
  CampusRoom,
  FacultyMember,
  StudentProfile,
  Course,
  TimetableSlot,
  AcademicNotice,
  DutyLeaveRequest,
  ExamSeat,
  RmsTicket,
  CampusStory,
  SocialPost,
  ChatGroup,
  DirectMessageThread,
  ChatMessage,
  CampusService,
  TranslationDictionary,
  AlgorithmBenchmark,
  IndoorBuilding
} from "../types";

// ==========================================
// 1. Brand Tokens & Campus Constants
// ==========================================

export const LPU_BRAND = {
  primaryOrange: "#F37021",
  primaryOrangeDark: "#EA580C",
  primaryOrangeLight: "#FFF7ED",
  deepSlate: "#0F172A",
  slateLight: "#1E293B",
  slateMuted: "#64748B",
  cleanWhite: "#FFFFFF",
  amberAccent: "#F59E0B",
  emeraldSuccess: "#10B981",
  roseWarning: "#EF4444",
  blueInfo: "#3B82F6",
  purpleAccent: "#8B5CF6"
};

// Official Center Coordinate of Lovely Professional University (Phagwara, Punjab)
export const CAMPUS_CENTER: [number, number] = [31.253609, 75.70367];

export const CAMPUS_BOUNDS = {
  north: 31.263000,
  south: 31.249000,
  east: 75.710000,
  west: 75.698000
};

// ==========================================
// 2. Authentic Campus Landmarks (Outdoor Map)
// ==========================================

export const campusLandmarks: CampusLandmark[] = [
  {
    id: "block-38",
    name: "Block 38 (School of Computer Science & Engineering)",
    code: "BLK-38",
    category: "Academic",
    block: "Block 38",
    description: "Hub of B.Tech CSE, IT, AI/ML Labs, Cyber Security Wing, and Innovation Centers. Houses over 8,000 computing students.",
    lat: 31.2542,
    lng: 75.7052,
    distance: "180 m",
    walkTime: "2 min",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    tags: ["CSE", "IT", "Labs", "Robo Park", "Faculty Cabins", "Dean Office"],
    floors: 5,
    popularRooms: ["38-405 (OS Lab)", "38-402 (HOD Cabin)", "38-301 (Cloud Lab)", "38-204 (Web Lab)"],
    hasIndoorMap: true,
    operatingHours: "08:00 AM – 07:00 PM",
    contactNumber: "+91 1824 517380"
  },
  {
    id: "block-34",
    name: "Block 34 (School of Technology & Applied Sciences)",
    code: "BLK-34",
    category: "Academic",
    block: "Block 34",
    description: "Multidisciplinary engineering complex housing advanced software computing studios, IoT labs, and seminar halls.",
    lat: 31.2552,
    lng: 75.7028,
    distance: "420 m",
    walkTime: "5 min",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    tags: ["Engineering", "Computing Labs", "Seminar Hall", "IoT Center"],
    floors: 4,
    popularRooms: ["34-201 (Algorithms Lab)", "34-204 (Seminar Hall)", "34-105 (Circuits Lab)"],
    hasIndoorMap: true,
    operatingHours: "08:00 AM – 06:30 PM",
    contactNumber: "+91 1824 517340"
  },
  {
    id: "block-32",
    name: "Block 32 (Mittal School of Business & Management)",
    code: "BLK-32",
    category: "Academic",
    block: "Block 32",
    description: "Premier ACBSP-accredited business school block with simulated trading floor, Harvard case study rooms, and executive auditoriums.",
    lat: 31.2548,
    lng: 75.7032,
    distance: "390 m",
    walkTime: "5 min",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    tags: ["Business", "MBA", "Finance Lab", "Marketing", "Executive Boardroom"],
    floors: 4,
    popularRooms: ["32-105 (Case Study Hall)", "32-304 (Strategy Lab)", "32-401 (Dean Office)"],
    hasIndoorMap: true,
    operatingHours: "08:30 AM – 06:00 PM",
    contactNumber: "+91 1824 517320"
  },
  {
    id: "block-35",
    name: "Block 35 (Shanti Devi Mittal Auditorium)",
    code: "BLK-35",
    category: "Auditorium",
    block: "Block 35",
    description: "Iconic 3,500-seat acoustic concert auditorium hosting International Convocations, Nobel Laureate lectures, and mega national fests.",
    lat: 31.2532,
    lng: 75.7015,
    distance: "650 m",
    walkTime: "8 min",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    tags: ["Auditorium", "Convocations", "Celebrity Nights", "Mega Events"],
    floors: 3,
    popularRooms: ["35-101 (Exam Hall)", "35-AUD (Main Hall)", "35-BALC (Balcony Tier)"],
    hasIndoorMap: true,
    operatingHours: "Event Scheduled",
    contactNumber: "+91 1824 517350"
  },
  {
    id: "unipolis",
    name: "Baldev Raj Mittal Unipolis",
    code: "UNIPOLIS",
    category: "Auditorium",
    block: "Central Zone",
    description: "Asia's largest open-air tensile roof university amphitheatre accommodating 15,000+ students. Epicenter of Youth Vibe and One World.",
    lat: 31.2562,
    lng: 75.7031,
    distance: "210 m",
    walkTime: "3 min",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    tags: ["Amphitheatre", "Youth Vibe", "One World", "Fests", "Star Nights"],
    floors: 1,
    popularRooms: ["Unipolis Main Stage", "Sound Console Deck", "Dressing Rooms"],
    hasIndoorMap: false,
    operatingHours: "06:00 AM – 10:00 PM",
    contactNumber: "+91 1824 517005"
  },
  {
    id: "uni-mall",
    name: "Uni-Mall Shopping & Food Arcade",
    code: "MALL",
    category: "Retail",
    block: "Commercial Center",
    description: "State-of-the-art 4-story university shopping mall featuring Domino's, Subway, stationery printing hubs, beauty salons, and official LPU store.",
    lat: 31.2538,
    lng: 75.7038,
    distance: "150 m",
    walkTime: "2 min",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    tags: ["Food Court", "Shopping", "Stationery", "LPU Store", "ATMs", "Salon"],
    floors: 4,
    popularRooms: ["MALL-GF (Food Court 1)", "MALL-1F (Fashion & Tech)", "MALL-2F (Printing & Stationery)"],
    hasIndoorMap: true,
    operatingHours: "08:00 AM – 10:30 PM",
    contactNumber: "+91 1824 517400"
  },
  {
    id: "central-library",
    name: "Central Library (Dr. APJ Abdul Kalam Library)",
    code: "LIB",
    category: "Library",
    block: "Block 14 Zone",
    description: "Automated 4-floor digital library with over 1.5 million physical books, IEEE/Springer databases, 1,200 quiet study cubicles, and 24/7 reading hall.",
    lat: 31.2571,
    lng: 75.7042,
    distance: "380 m",
    walkTime: "5 min",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    tags: ["Library", "24/7 Reading Hall", "IEEE e-Journals", "Quiet Study", "Cyber Lab"],
    floors: 4,
    popularRooms: ["LIB-GF (Circulation)", "LIB-1F (CSE Section)", "LIB-2F (Digital Lab)", "LIB-3F (Theses)"],
    hasIndoorMap: true,
    operatingHours: "08:00 AM – 11:00 PM (Reading Hall 24/7 during exams)",
    contactNumber: "+91 1824 517101"
  },
  {
    id: "uni-hospital",
    name: "Uni-Hospital & Emergency Healthcare Centre",
    code: "HOSP",
    category: "Healthcare",
    block: "Medical Sector",
    description: "Fully equipped 24/7 multi-speciality university hospital with resident doctors, intensive care unit, digital X-Ray, ambulance fleet, and 24/7 pharmacy.",
    lat: 31.2541,
    lng: 75.7012,
    distance: "550 m",
    walkTime: "7 min",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    tags: ["Hospital", "24/7 Emergency", "Pharmacy", "Doctor OPD", "Ambulance"],
    floors: 3,
    popularRooms: ["HOSP-EMRG (Emergency Triage)", "HOSP-OPD (Doctor Cabins)", "HOSP-PHARM (24/7 Meds)"],
    hasIndoorMap: false,
    operatingHours: "24/7 Open",
    contactNumber: "+91 1824 517999"
  },
  {
    id: "robo-park",
    name: "Robo Park & Drone Arena",
    code: "ROBO-PARK",
    category: "Academic",
    block: "Block 38 East",
    description: "Outdoor dedicated testing field for robotics combat, autonomous rovers, agricultural drone flight trials, and AI embedded hardware testing.",
    lat: 31.2558,
    lng: 75.7045,
    distance: "230 m",
    walkTime: "3 min",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    tags: ["Robotics", "Drones", "AI Rover", "Hardware Labs"],
    floors: 1,
    popularRooms: ["Drone Flight Cage", "Robo Wars Arena", "Prototyping Shed"],
    hasIndoorMap: false,
    operatingHours: "09:00 AM – 08:00 PM",
    contactNumber: "+91 1824 517388"
  },
  {
    id: "sports-complex",
    name: "Indoor Sports Complex & Olympic Stadium",
    code: "SPORTS",
    category: "Sports",
    block: "Sports Zone",
    description: "Olympic-standard heated swimming pool, 12 badminton courts, indoor basketball arena, shooting range, bowling alley, and fitness gym.",
    lat: 31.2582,
    lng: 75.7021,
    distance: "720 m",
    walkTime: "9 min",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    tags: ["Gym", "Swimming Pool", "Badminton", "Basketball", "Squash"],
    floors: 2,
    popularRooms: ["Pool Deck", "Court 1-6", "Weight Room"],
    hasIndoorMap: false,
    operatingHours: "06:00 AM – 09:30 PM",
    contactNumber: "+91 1824 517700"
  },
  {
    id: "gate-1",
    name: "Main Gate 1 (Grand NH-44 Welcome Gate)",
    code: "GATE-1",
    category: "Gate",
    block: "Campus Entry South",
    description: "Primary grand entrance on National Highway 44 (GT Road). Features Visitor Helpdesk, Security Checkpoint, and Shuttle Pickup Point.",
    lat: 31.2515,
    lng: 75.7048,
    distance: "780 m",
    walkTime: "10 min",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    tags: ["Main Entrance", "Security", "Visitor Desk", "Bus Stand", "E-Rickshaw Hub"],
    floors: 1,
    popularRooms: ["Visitor Registration Counter", "Security Office 1"],
    hasIndoorMap: false,
    operatingHours: "24/7 Security",
    contactNumber: "+91 1824 517001"
  },
  {
    id: "gate-2",
    name: "Main Gate 2 (Eastern Terminal & Logistics Gate)",
    code: "GATE-2",
    category: "Gate",
    block: "Campus Entry East",
    description: "Eastern campus gateway catering to university bus fleets, delivery logistics, and parking complex access.",
    lat: 31.2565,
    lng: 75.6985,
    distance: "820 m",
    walkTime: "11 min",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    tags: ["Bus Terminal", "Logistics", "Parking", "Gate Pass"],
    floors: 1,
    popularRooms: ["Transport Dispatch Office", "Security Gate 2"],
    hasIndoorMap: false,
    operatingHours: "05:30 AM – 11:00 PM",
    contactNumber: "+91 1824 517002"
  },
  {
    id: "block-28",
    name: "Block 28 (School of Electronics & Electrical Engineering)",
    code: "BLK-28",
    category: "Academic",
    block: "Block 28",
    description: "Houses VLSI Design clean labs, Power Systems and Embedded Automation facilities, and telecom research centers.",
    lat: 31.253900,
    lng: 75.701500,
    distance: "510 m",
    walkTime: "6 min",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    tags: ["EEE", "ECE", "VLSI", "Embedded IoT", "Circuits"],
    floors: 4,
    popularRooms: ["28-302 (Dean Cabin)", "28-210 (IoT Lab)", "28-101 (Power Lab)"],
    hasIndoorMap: false,
    operatingHours: "08:30 AM – 06:00 PM",
    contactNumber: "+91 1824 517280"
  },
  {
    id: "block-14",
    name: "Block 14 (School of Pharmaceutical Sciences & Biotech)",
    code: "BLK-14",
    category: "Academic",
    block: "Block 14",
    description: "NIRF top-ranked pharmacy school with pharmacology wet labs, genomics synthesis rooms, and microbiology culture incubators.",
    lat: 31.256200,
    lng: 75.703500,
    distance: "410 m",
    walkTime: "5 min",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    tags: ["Pharmacy", "Biotechnology", "Genomics", "Pharmacology Labs"],
    floors: 4,
    popularRooms: ["14-105 (Genomics Lab)", "14-205 (HOD Cabin)", "14-312 (Organic Synthesis)"],
    hasIndoorMap: false,
    operatingHours: "08:30 AM – 06:00 PM",
    contactNumber: "+91 1824 517140"
  },
  {
    id: "block-55",
    name: "Block 55 (School of Law & Social Sciences)",
    code: "BLK-55",
    category: "Academic",
    block: "Block 55",
    description: "BCI-approved law school complete with a functional Moot Courtroom, Legal Aid Clinic, and Supreme Court jurisprudence archive.",
    lat: 31.257200,
    lng: 75.702100,
    distance: "620 m",
    walkTime: "8 min",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    tags: ["Law", "Moot Court", "Legal Aid", "Constitutional Law"],
    floors: 3,
    popularRooms: ["55-MootCourt (Bench A)", "55-201 (Dean Cabin)", "55-104 (Faculty Cabin)"],
    hasIndoorMap: false,
    operatingHours: "08:30 AM – 05:30 PM",
    contactNumber: "+91 1824 517550"
  },

  // Boys Hostels (BH-1 to BH-7)
  {
    id: "bh-1",
    name: "Boys Hostel 1 (BH-1 Shivalik)",
    code: "BH-1",
    category: "Hostel",
    block: "Hostel Sector East",
    description: "Multi-story residential complex for senior undergraduate engineering scholars with dining mess, gym, and Wi-Fi study lounges.",
    lat: 31.2595,
    lng: 75.7032,
    distance: "550 m",
    walkTime: "7 min",
    tags: ["Boys Hostel", "Mess", "Gym", "Wi-Fi Lounge"],
    floors: 6,
    operatingHours: "24/7 Security",
    contactNumber: "+91 1824 517801"
  },
  {
    id: "bh-2",
    name: "Boys Hostel 2 (BH-2 Nilgiri)",
    code: "BH-2",
    category: "Hostel",
    block: "Hostel Sector East",
    description: "Quiet residential hostel housing B.Tech CSE and Data Science cohorts, with indoor games room and night canteen.",
    lat: 31.2598,
    lng: 75.7040,
    distance: "620 m",
    walkTime: "8 min",
    tags: ["Boys Hostel", "Night Canteen", "Recreation"],
    floors: 6,
    operatingHours: "24/7 Security",
    contactNumber: "+91 1824 517802"
  },
  {
    id: "bh-3",
    name: "Boys Hostel 3 (BH-3 Aravali)",
    code: "BH-3",
    category: "Hostel",
    block: "Hostel Sector North",
    description: "Modern hostel equipped with laundry machines, indoor badminton facility, and cafeteria open till midnight.",
    lat: 31.2602,
    lng: 75.7048,
    distance: "690 m",
    walkTime: "9 min",
    tags: ["Boys Hostel", "Laundry", "Badminton"],
    floors: 7,
    operatingHours: "24/7 Security",
    contactNumber: "+91 1824 517803"
  },
  {
    id: "bh-4",
    name: "Boys Hostel 4 (BH-4 Himalaya)",
    code: "BH-4",
    category: "Hostel",
    block: "Hostel Sector North",
    description: "Premier boys hostel hosting Alex Devgan (Room 312). Features vibrant central courtyard, 400-seat mess hall, and automated gate-pass biometric kiosks.",
    lat: 31.2605,
    lng: 75.7056,
    distance: "740 m",
    walkTime: "10 min",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    tags: ["Boys Hostel", "Alex Devgan Residence", "Mess 4", "Biometrics"],
    floors: 8,
    popularRooms: ["BH4-312 (Alex Room)", "BH4-Mess", "BH4-Gym", "BH4-CommonRoom"],
    hasIndoorMap: false,
    operatingHours: "24/7 Security (Biometric In-Out)",
    contactNumber: "+91 1824 517804"
  },
  {
    id: "bh-5",
    name: "Boys Hostel 5 (BH-5 Vindhya)",
    code: "BH-5",
    category: "Hostel",
    block: "Hostel Sector North",
    description: "Residency for postgraduate scholars, research fellows, and international exchange students.",
    lat: 31.2610,
    lng: 75.7064,
    distance: "810 m",
    walkTime: "11 min",
    tags: ["Boys Hostel", "International Wing", "Research Scholars"],
    floors: 7,
    operatingHours: "24/7 Security",
    contactNumber: "+91 1824 517805"
  },
  {
    id: "bh-6",
    name: "Boys Hostel 6 (BH-6 Satpura)",
    code: "BH-6",
    category: "Hostel",
    block: "Hostel Sector North",
    description: "Affiliated residential building with air-conditioned study rooms, doctor consultation room, and indoor table tennis.",
    lat: 31.2614,
    lng: 75.7072,
    distance: "880 m",
    walkTime: "12 min",
    tags: ["Boys Hostel", "AC Rooms", "Study Hall"],
    floors: 7,
    operatingHours: "24/7 Security",
    contactNumber: "+91 1824 517806"
  },
  {
    id: "bh-7",
    name: "Boys Hostel 7 (BH-7 Karakoram)",
    code: "BH-7",
    category: "Hostel",
    block: "Hostel Sector North-East",
    description: "High-capacity residential tower with rooftop solar heating, laundry service, and 24-hour reading hall.",
    lat: 31.2618,
    lng: 75.7080,
    distance: "950 m",
    walkTime: "13 min",
    tags: ["Boys Hostel", "Reading Hall", "Green Campus"],
    floors: 8,
    operatingHours: "24/7 Security",
    contactNumber: "+91 1824 517807"
  },

  // Girls Hostels (GH-1 to GH-6)
  {
    id: "gh-1",
    name: "Girls Hostel 1 (GH-1 Mother Teresa)",
    code: "GH-1",
    category: "Hostel",
    block: "Hostel Sector West",
    description: "Dedicated residential hostel for female scholars with 24/7 female security staff, medical assistance desk, and modern kitchen mess.",
    lat: 31.2575,
    lng: 75.7065,
    distance: "580 m",
    walkTime: "7 min",
    tags: ["Girls Hostel", "Mess", "24/7 Warden", "Security"],
    floors: 6,
    operatingHours: "24/7 Secured Entry",
    contactNumber: "+91 1824 517901"
  },
  {
    id: "gh-2",
    name: "Girls Hostel 2 (GH-2 Kalpana Chawla)",
    code: "GH-2",
    category: "Hostel",
    block: "Hostel Sector West",
    description: "Popular girls hostel with garden courtyard, aerobics/yoga hall, reading library, and late-evening stationery kiosk.",
    lat: 31.2580,
    lng: 75.7072,
    distance: "640 m",
    walkTime: "8 min",
    tags: ["Girls Hostel", "Yoga Studio", "Reading Hall"],
    floors: 7,
    operatingHours: "24/7 Secured Entry",
    contactNumber: "+91 1824 517902"
  },
  {
    id: "gh-3",
    name: "Girls Hostel 3 (GH-3 Sarojini Naidu)",
    code: "GH-3",
    category: "Hostel",
    block: "Hostel Sector West",
    description: "Hostel for management and law students, featuring quiet study floors, Wi-Fi connectivity, and hygienic dining services.",
    lat: 31.2585,
    lng: 75.7080,
    distance: "710 m",
    walkTime: "9 min",
    tags: ["Girls Hostel", "Management Cohort", "Mess"],
    floors: 7,
    operatingHours: "24/7 Secured Entry",
    contactNumber: "+91 1824 517903"
  },
  {
    id: "gh-4",
    name: "Girls Hostel 4 (GH-4 Rani Laxmi Bai)",
    code: "GH-4",
    category: "Hostel",
    block: "Hostel Sector North-West",
    description: "Spacious hostel facility with dedicated dining hall, beauty salon services, and outdoor badminton court.",
    lat: 31.2590,
    lng: 75.7088,
    distance: "780 m",
    walkTime: "10 min",
    tags: ["Girls Hostel", "Salon", "Badminton"],
    floors: 7,
    operatingHours: "24/7 Secured Entry",
    contactNumber: "+91 1824 517904"
  },
  {
    id: "gh-5",
    name: "Girls Hostel 5 (GH-5 Gargi)",
    code: "GH-5",
    category: "Hostel",
    block: "Hostel Sector North-West",
    description: "Modern residential building equipped with air filtration systems, automatic laundry pods, and CCTV security corridors.",
    lat: 31.2595,
    lng: 75.7095,
    distance: "850 m",
    walkTime: "11 min",
    tags: ["Girls Hostel", "Laundry", "Study Lounge"],
    floors: 8,
    operatingHours: "24/7 Secured Entry",
    contactNumber: "+91 1824 517905"
  },
  {
    id: "gh-6",
    name: "Girls Hostel 6 (GH-6 Indira Gandhi)",
    code: "GH-6",
    category: "Hostel",
    block: "Hostel Sector North-West",
    description: "Advanced hostel block for postgraduate and international female students with kitchenettes and elevator access.",
    lat: 31.2600,
    lng: 75.7102,
    distance: "920 m",
    walkTime: "12 min",
    tags: ["Girls Hostel", "Elevators", "International Wing"],
    floors: 8,
    operatingHours: "24/7 Secured Entry",
    contactNumber: "+91 1824 517906"
  }
];

export const landmarks = campusLandmarks;

// Backward-compatible Place list for legacy components
export const places = campusLandmarks.map((lm) => ({
  id: lm.id,
  name: lm.name,
  category: lm.category,
  description: lm.description,
  lat: lm.lat,
  lng: lm.lng,
  block: lm.block,
  distance: lm.distance,
  walkTime: lm.walkTime,
  code: lm.code,
  hasIndoorMap: lm.hasIndoorMap
}));

export const campusCenter = CAMPUS_CENTER;

// ==========================================
// 3. Room Directory (Bridge from Room Code to Map)
// ==========================================

export const campusRooms: CampusRoom[] = [
  // Block 38 (CSE)
  {
    id: "38-405",
    name: "Operating Systems & Systems Programming Lab (Room 405)",
    buildingCode: "38",
    buildingName: "Block 38 (School of Computer Science & Engineering)",
    floor: 4,
    roomNumber: "405",
    type: "lab",
    capacity: 70,
    occupant: "Prof. Neha Kaur / CSE Department",
    equipment: ["Linux Workstations (i7 13th Gen, 32GB RAM)", "Gigabit LAN", "Dual Monitors"],
    landmarkId: "block-38",
    nodeId: "38-4-38-405"
  },
  {
    id: "38-402",
    name: "Dr. Anand Sharma Faculty Cabin (HOD & Dean Office)",
    buildingCode: "38",
    buildingName: "Block 38 (School of Computer Science & Engineering)",
    floor: 4,
    roomNumber: "402",
    type: "faculty-cabin",
    capacity: 6,
    occupant: "Dr. Anand Sharma (Professor & HOD, CSE)",
    equipment: ["Office Desk", "Meeting Table", "Direct Phone Line"],
    landmarkId: "block-38",
    nodeId: "38-4-38-402"
  },
  {
    id: "38-405B",
    name: "Prof. Neha Kaur Faculty Cabin",
    buildingCode: "38",
    buildingName: "Block 38 (School of Computer Science & Engineering)",
    floor: 4,
    roomNumber: "405B",
    type: "faculty-cabin",
    capacity: 4,
    occupant: "Prof. Neha Kaur (Associate Professor, AI/ML)",
    equipment: ["Office Desk", "Research Library Shelf"],
    landmarkId: "block-38",
    nodeId: "38-4-38-405B"
  },
  {
    id: "38-301",
    name: "Cloud Computing & Distributed Systems Lab (Room 301)",
    buildingCode: "38",
    buildingName: "Block 38 (School of Computer Science & Engineering)",
    floor: 3,
    roomNumber: "301",
    type: "lab",
    capacity: 65,
    occupant: "Dr. Gurpreet Singh / Cloud Cohort",
    equipment: ["AWS Cloud Terminal", "Docker/K8s Node Cluster"],
    landmarkId: "block-38",
    nodeId: "38-3-38-301"
  },
  {
    id: "38-204",
    name: "Full Stack & Web Technologies Studio (Room 204)",
    buildingCode: "38",
    buildingName: "Block 38 (School of Computer Science & Engineering)",
    floor: 2,
    roomNumber: "204",
    type: "lab",
    capacity: 75,
    occupant: "Prof. Sunita Verma",
    equipment: ["Figma / React Testbeds", "UltraWide Displays"],
    landmarkId: "block-38",
    nodeId: "38-2-38-204"
  },
  {
    id: "38-101",
    name: "Turing Lecture Hall 1 (Room 101)",
    buildingCode: "38",
    buildingName: "Block 38 (School of Computer Science & Engineering)",
    floor: 1,
    roomNumber: "101",
    type: "classroom",
    capacity: 180,
    occupant: "General CSE Lectures",
    equipment: ["4K Projector", "Wireless Mic System", "Stepped Seating"],
    landmarkId: "block-38",
    nodeId: "38-1-38-101"
  },
  {
    id: "38-G01",
    name: "Block 38 Main Reception & Student Helpdesk",
    buildingCode: "38",
    buildingName: "Block 38 (School of Computer Science & Engineering)",
    floor: 0,
    roomNumber: "G01",
    type: "admin",
    capacity: 30,
    occupant: "CSE Academic Affairs Desk",
    landmarkId: "block-38",
    nodeId: "38-0-ENT-MAIN"
  },
  {
    id: "38-G02",
    name: "Robotics & Embedded Hardware Prototyping Lab",
    buildingCode: "38",
    buildingName: "Block 38 (School of Computer Science & Engineering)",
    floor: 0,
    roomNumber: "G02",
    type: "lab",
    capacity: 45,
    occupant: "Robotics Club & Drone Research Wing",
    equipment: ["3D Printers", "Soldering Stations", "Oscilloscopes", "Drone Kits"],
    landmarkId: "block-38",
    nodeId: "38-0-SERVER"
  },

  // Block 34 (Technology & Business)
  {
    id: "34-201",
    name: "Design & Analysis of Algorithms Studio (Room 201)",
    buildingCode: "34",
    buildingName: "Block 34 (School of Technology & Applied Sciences)",
    floor: 2,
    roomNumber: "201",
    type: "lab",
    capacity: 60,
    occupant: "Algorithms & Competitive Programming Wing",
    equipment: ["Dual-Boot Linux/Windows Terminals"],
    landmarkId: "block-34",
    nodeId: "34-2-201"
  },
  {
    id: "34-204",
    name: "Aryabhata Seminar Hall (Room 204)",
    buildingCode: "34",
    buildingName: "Block 34 (School of Technology & Applied Sciences)",
    floor: 2,
    roomNumber: "204",
    type: "auditorium",
    capacity: 220,
    occupant: "Guest Lectures & Research Symposia",
    equipment: ["Dolby Sound", "Dual Laser Projectors", "Video Conference System"],
    landmarkId: "block-34",
    nodeId: "34-2-201"
  },
  {
    id: "34-105",
    name: "Microprocessor & Interfacing Lab (Room 105)",
    buildingCode: "34",
    buildingName: "Block 34 (School of Technology & Applied Sciences)",
    floor: 1,
    roomNumber: "105",
    type: "lab",
    capacity: 60,
    occupant: "ECE & CSE325 Hardware Practical Cohort",
    equipment: ["8085/8086 Trainer Kits", "ARM Cortex M4 Kits", "Logic Analyzers"],
    landmarkId: "block-34",
    nodeId: "34-1-104"
  },

  // Block 32 (Business)
  {
    id: "32-105",
    name: "Harvard Business Case Study Room (Room 105)",
    buildingCode: "32",
    buildingName: "Block 32 (Mittal School of Business & Management)",
    floor: 1,
    roomNumber: "105",
    type: "classroom",
    capacity: 90,
    occupant: "Management & MBA Cohorts",
    equipment: ["U-Shaped Amphitheatre Seating", "Interactive Smart Boards"],
    landmarkId: "block-32",
    nodeId: "32-1-104"
  },
  {
    id: "32-304",
    name: "Marketing Analytics & Strategy Lab (Room 304)",
    buildingCode: "32",
    buildingName: "Block 32 (Mittal School of Business & Management)",
    floor: 3,
    roomNumber: "304",
    type: "faculty-cabin",
    capacity: 6,
    occupant: "Dr. Neha Duggal (Head of Marketing)",
    landmarkId: "block-32",
    nodeId: "32-3-302"
  },
  {
    id: "32-401",
    name: "Executive Dean Office & Boardroom (Room 401)",
    buildingCode: "32",
    buildingName: "Block 32 (Mittal School of Business & Management)",
    floor: 4,
    roomNumber: "401",
    type: "admin",
    capacity: 25,
    occupant: "Dr. Rajiv Malhotra (Dean, MSB)",
    landmarkId: "block-32",
    nodeId: "32-3-302"
  },

  // Block 35 (Shanti Devi Mittal Auditorium) & Library
  {
    id: "35-101",
    name: "Shanti Devi Mittal Exam & Convention Hall (Room 101)",
    buildingCode: "35",
    buildingName: "Block 35 (Shanti Devi Mittal Auditorium)",
    floor: 1,
    roomNumber: "101",
    type: "auditorium",
    capacity: 300,
    occupant: "University Examination Wing",
    equipment: ["CCTV Monitoring", "Acoustic Hall", "Biometric Check-in"],
    landmarkId: "block-35",
    nodeId: "35-1-101"
  },
  {
    id: "LIB-2F",
    name: "Central Library Digital & Quiet Study Hall (Floor 2)",
    buildingCode: "LIB",
    buildingName: "Central Library (Dr. APJ Abdul Kalam Library)",
    floor: 2,
    roomNumber: "2F",
    type: "classroom",
    capacity: 400,
    occupant: "24/7 Reading Hall",
    equipment: ["High-Speed Wi-Fi", "Power Pods", "IEEE Terminals"],
    landmarkId: "central-library",
    nodeId: "lib-2-study"
  }
];

// Helper to look up room details by room code (e.g. "38-405")
export function findRoomByCode(roomCode: string): CampusRoom | undefined {
  const normalized = roomCode.trim().toUpperCase().replace(/\s+/g, "");
  return campusRooms.find((r) => r.id.toUpperCase().replace(/\s+/g, "") === normalized);
}

// ==========================================
// 4. Multi-School Faculty Directory
// ==========================================

export const facultyDirectory: FacultyMember[] = [
  // School of Computer Science & Engineering (CSE)
  {
    id: 1,
    name: "Dr. Anand Sharma",
    designation: "Professor & Head of Department (HOD)",
    role: "Professor & HOD",
    department: "Computer Science & Engineering",
    school: "School of Computer Science & Engineering (Block 38)",
    cabinCode: "38-402",
    office: "Block 38 · 4th Floor · Cabin 402",
    email: "anand.sharma@lpu.co.in",
    phone: "+91 1824 517402",
    officeHours: "Mon & Thu, 02:00 PM – 04:00 PM",
    hours: "Mon & Thu, 02:00 PM – 04:00 PM",
    qualifications: "Ph.D. Computer Engineering (IIT Delhi), M.Tech (IIT Roorkee)",
    specialization: ["Distributed Systems", "Cloud Computing Architectures", "Graph Algorithms"],
    researchAreas: ["High Performance Computing", "Edge-Fog Orchestration", "Next-Gen Networking"],
    avatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
    avatarColor: "linear-gradient(135deg, #F37021, #EA580C)",
    lat: 31.2542,
    lng: 75.7052,
    landmarkId: "block-38",
    nodeId: "38-4-38-402"
  },
  {
    id: 2,
    name: "Prof. Neha Kaur",
    designation: "Associate Professor & Research Lead",
    role: "Associate Professor",
    department: "Computer Science & Engineering",
    school: "School of Computer Science & Engineering (Block 38)",
    cabinCode: "38-405B",
    office: "Block 38 · 4th Floor · Cabin 405B",
    email: "neha.kaur@lpu.co.in",
    phone: "+91 1824 517405",
    officeHours: "Tue & Fri, 10:00 AM – 12:30 PM",
    hours: "Tue & Fri, 10:00 AM – 12:30 PM",
    qualifications: "Ph.D. Artificial Intelligence (BITS Pilani), M.Tech (LPU)",
    specialization: ["Deep Learning", "Computer Vision", "Natural Language Processing"],
    researchAreas: ["Medical Imaging Diagnosis", "Multimodal Transformers", "Edge AI"],
    avatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
    avatarColor: "linear-gradient(135deg, #8B5CF6, #6D28D9)",
    lat: 31.2542,
    lng: 75.7052,
    landmarkId: "block-38",
    nodeId: "38-4-38-405B"
  },
  {
    id: 3,
    name: "Dr. Gurpreet Singh",
    designation: "Assistant Professor & Cloud Computing Lab In-Charge",
    role: "Assistant Professor",
    department: "Computer Science & Engineering",
    school: "School of Computer Science & Engineering (Block 38)",
    cabinCode: "38-301",
    office: "Block 38 · 3rd Floor · Cabin 301",
    email: "gurpreet.cse@lpu.co.in",
    phone: "+91 1824 517301",
    officeHours: "Wed & Fri, 03:00 PM – 05:00 PM",
    hours: "Wed & Fri, 03:00 PM – 05:00 PM",
    qualifications: "Ph.D. Cloud Security (NIT Jalandhar), AWS Certified Solutions Architect",
    specialization: ["DevOps & SRE", "Kubernetes", "Microservices Architecture"],
    researchAreas: ["Serverless Security", "Zero Trust Cloud Frameworks"],
    avatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
    avatarColor: "linear-gradient(135deg, #3B82F6, #1D4ED8)",
    lat: 31.2542,
    lng: 75.7052,
    landmarkId: "block-38",
    nodeId: "38-3-38-301"
  },
  {
    id: 4,
    name: "Prof. Sunita Verma",
    designation: "Associate Professor & Full-Stack Course Mentor",
    role: "Associate Professor",
    department: "Computer Science & Engineering",
    school: "School of Computer Science & Engineering (Block 38)",
    cabinCode: "38-204",
    office: "Block 38 · 2nd Floor · Cabin 204",
    email: "sunita.v@lpu.co.in",
    phone: "+91 1824 517204",
    officeHours: "Mon & Wed, 11:00 AM – 01:00 PM",
    hours: "Mon & Wed, 11:00 AM – 01:00 PM",
    qualifications: "M.Tech Software Engineering (Thapar University)",
    specialization: ["Modern Web Architectures", "React / Next.js", "Human-Computer Interaction"],
    researchAreas: ["Progressive Web Apps", "Accessible UI Systems"],
    avatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
    avatarColor: "linear-gradient(135deg, #EC4899, #BE185D)",
    lat: 31.2542,
    lng: 75.7052,
    landmarkId: "block-38",
    nodeId: "38-2-38-204"
  },

  // Mittal School of Business (Management)
  {
    id: 5,
    name: "Dr. Neha Duggal",
    designation: "Professor & Head of Marketing",
    role: "Professor & Head",
    department: "Mittal School of Business",
    school: "Mittal School of Business (Block 32)",
    cabinCode: "32-304",
    office: "Block 32 · 3rd Floor · Cabin 304",
    email: "neha.duggal@lpu.co.in",
    phone: "+91 1824 517324",
    officeHours: "Mon & Wed, 03:00 PM – 05:00 PM",
    hours: "Mon & Wed, 03:00 PM – 05:00 PM",
    qualifications: "Ph.D. Consumer Behaviour (IIM Ahmedabad)",
    specialization: ["Digital Marketing Strategies", "Consumer Psychology", "Brand Analytics"],
    researchAreas: ["Neuromarketing", "Omnichannel Retail Systems"],
    avatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
    avatarColor: "linear-gradient(135deg, #F59E0B, #B45309)",
    lat: 31.2548,
    lng: 75.7032,
    landmarkId: "block-32",
    nodeId: "32-3-302"
  },
  {
    id: 6,
    name: "Dr. Rajiv Malhotra",
    designation: "Senior Dean, Mittal School of Business",
    role: "Senior Dean",
    department: "Mittal School of Business",
    school: "Mittal School of Business (Block 32)",
    cabinCode: "32-401",
    office: "Block 32 · 4th Floor · Cabin 401",
    email: "rajiv.malhotra@lpu.co.in",
    phone: "+91 1824 517321",
    officeHours: "Tue, 02:00 PM – 04:00 PM",
    hours: "Tue, 02:00 PM – 04:00 PM",
    qualifications: "Ph.D. International Finance (FMS Delhi)",
    specialization: ["Financial Econometrics", "Mergers & Acquisitions", "Corporate Governance"],
    researchAreas: ["Fintech Ecosystems in Emerging Markets"],
    avatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
    avatarColor: "linear-gradient(135deg, #10B981, #047857)",
    lat: 31.2548,
    lng: 75.7032,
    landmarkId: "block-32",
    nodeId: "32-3-302"
  },

  // School of Law
  {
    id: 7,
    name: "Dr. Harpreet Kaur",
    designation: "Professor & Dean, School of Law",
    role: "Dean & Professor",
    department: "School of Law",
    school: "School of Law (Block 55)",
    cabinCode: "55-201",
    office: "Block 55 · 2nd Floor · Cabin 201",
    email: "harpreet.law@lpu.co.in",
    phone: "+91 1824 517551",
    officeHours: "Wed & Fri, 02:00 PM – 04:00 PM",
    hours: "Wed & Fri, 02:00 PM – 04:00 PM",
    qualifications: "LL.D., Ph.D. Constitutional Law (NLSIU Bengaluru)",
    specialization: ["Constitutional Law", "Cyber Law & Intellectual Property", "Human Rights"],
    researchAreas: ["AI Ethics & Jurisprudence", "Digital Privacy Frameworks"],
    avatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
    avatarColor: "linear-gradient(135deg, #6366F1, #4338CA)",
    lat: 31.257200,
    lng: 75.702100,
    landmarkId: "block-55"
  },
  {
    id: 8,
    name: "Adv. Vikramjit Singh",
    designation: "Associate Professor & Moot Court Convener",
    role: "Associate Professor",
    department: "School of Law",
    school: "School of Law (Block 55)",
    cabinCode: "55-104",
    office: "Block 55 · 1st Floor · Cabin 104",
    email: "vikramjit.s@lpu.co.in",
    phone: "+91 1824 517554",
    officeHours: "Tue & Thu, 11:30 AM – 01:30 PM",
    hours: "Tue & Thu, 11:30 AM – 01:30 PM",
    qualifications: "LL.M. Criminal Law (Panjab University)",
    specialization: ["Criminal Jurisprudence", "Trial Advocacy", "Arbitration"],
    researchAreas: ["Comparative Criminal Justice Systems"],
    avatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
    avatarColor: "linear-gradient(135deg, #14B8A6, #0F766E)",
    lat: 31.257200,
    lng: 75.702100,
    landmarkId: "block-55"
  },

  // School of Electronics and Electrical Engineering (EEE)
  {
    id: 9,
    name: "Dr. Rajesh Mehta",
    designation: "Professor & Dean, School of Electronics",
    role: "Dean & Professor",
    department: "Electronics & Electrical Engineering",
    school: "School of Electronics (Block 28)",
    cabinCode: "28-302",
    office: "Block 28 · 3rd Floor · Cabin 302",
    email: "rajesh.mehta@lpu.co.in",
    phone: "+91 1824 517282",
    officeHours: "Mon & Thu, 03:00 PM – 05:00 PM",
    hours: "Mon & Thu, 03:00 PM – 05:00 PM",
    qualifications: "Ph.D. Microelectronics (IISc Bangalore)",
    specialization: ["VLSI Chip Design", "Embedded IoT Systems", "Signal Processing"],
    researchAreas: ["Low-Power Semiconductor Design", "Biomedical Sensor Interfaces"],
    avatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
    avatarColor: "linear-gradient(135deg, #0EA5E9, #0369A1)",
    lat: 31.253900,
    lng: 75.701500,
    landmarkId: "block-28"
  },
  {
    id: 10,
    name: "Dr. Amit Kumar",
    designation: "Assistant Professor & Robotics In-Charge",
    role: "Assistant Professor",
    department: "Electronics & Electrical Engineering",
    school: "School of Electronics (Block 28)",
    cabinCode: "28-210",
    office: "Block 28 · 2nd Floor · Cabin 210",
    email: "amit.kumar@lpu.co.in",
    phone: "+91 1824 517285",
    officeHours: "Wed & Fri, 10:00 AM – 12:00 PM",
    hours: "Wed & Fri, 10:00 AM – 12:00 PM",
    qualifications: "Ph.D. Control Systems (IIT Roorkee)",
    specialization: ["Autonomous Navigation", "Drones", "Embedded Firmware"],
    researchAreas: ["ROS2 Autonomous Mobile Robots", "Sensor Fusion"],
    avatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
    avatarColor: "linear-gradient(135deg, #F97316, #C2410C)",
    lat: 31.253900,
    lng: 75.701500,
    landmarkId: "block-28"
  },

  // School of Pharmaceutical Sciences (Pharmacy)
  {
    id: 11,
    name: "Dr. Monica Chawla",
    designation: "Professor & Head of Pharmacology",
    role: "Professor & Head",
    department: "Pharmaceutical Sciences",
    school: "School of Pharmaceutical Sciences (Block 14)",
    cabinCode: "14-205",
    office: "Block 14 · 2nd Floor · Cabin 205",
    email: "monica.c@lpu.co.in",
    phone: "+91 1824 517145",
    officeHours: "Tue & Fri, 02:00 PM – 04:00 PM",
    hours: "Tue & Fri, 02:00 PM – 04:00 PM",
    qualifications: "Ph.D. Pharmacology (NIPER Mohali)",
    specialization: ["Neuropharmacology", "Targeted Drug Delivery Systems", "Toxicology"],
    researchAreas: ["Nanocarrier Systems for Blood-Brain Barrier Penetration"],
    avatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
    avatarColor: "linear-gradient(135deg, #D946EF, #A21CAF)",
    lat: 31.256200,
    lng: 75.703500,
    landmarkId: "block-14"
  },

  // School of Bioengineering & Biosciences (Biotech)
  {
    id: 12,
    name: "Dr. Priya Patel",
    designation: "Assistant Professor, Computational Genomics",
    role: "Assistant Professor",
    department: "Bioengineering & Biosciences",
    school: "School of Bioengineering & Biosciences (Block 14)",
    cabinCode: "14-105",
    office: "Block 14 · 1st Floor · Cabin 105",
    email: "priya.patel@lpu.co.in",
    phone: "+91 1824 517148",
    officeHours: "Mon & Wed, 11:00 AM – 01:00 PM",
    hours: "Mon & Wed, 11:00 AM – 01:00 PM",
    qualifications: "Ph.D. Genomics (AIIMS New Delhi), Postdoc (Oxford)",
    specialization: ["Bioinformatics", "CRISPR-Cas Gene Editing", "Computational Proteomics"],
    researchAreas: ["Cancer Biomarker Discovery", "Synthetic Biology"],
    avatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
    avatarColor: "linear-gradient(135deg, #10B981, #047857)",
    lat: 31.256200,
    lng: 75.703500,
    landmarkId: "block-14"
  }
];

// Re-export as faculty for backward compatibility
export const faculty = facultyDirectory;

// ==========================================
// 5. UMS Academic Dashboard & Student Profile
// ==========================================

export const currentStudent: StudentProfile = {
  regNo: "12204892",
  name: "Alex Devgan",
  program: "Bachelor of Technology (Computer Science and Engineering)",
  specialization: "Artificial Intelligence & Distributed Systems",
  section: "K22GF",
  rollNo: "RK22GFB42",
  currentSemester: 6,
  batch: "2022 – 2026",
  cgpa: 8.84,
  tgpa: 9.10,
  overallAttendance: 83.5,
  hostel: "Boys Hostel 4 (BH-4), Room 312",
  mentorName: "Dr. Anand Sharma",
  mentorCabin: "Block 38 · Cabin 402",
  avatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>"
};

export const studentProfile = currentStudent;

// Course-wise attendance with threshold analytics (<75% triggers alert)
export const enrolledCourses: Course[] = [
  {
    code: "CSE316",
    name: "Operating Systems & Concurrency",
    credits: 4,
    type: "Theory",
    facultyName: "Dr. Anand Sharma",
    facultyCabin: "38-402",
    attendance: {
      attended: 42,
      total: 50,
      percentage: 84.0,
      status: "safe",
      classesNeededFor75: 0
    }
  },
  {
    code: "INT219",
    name: "Front End Web Technologies & React",
    credits: 3,
    type: "Practical",
    facultyName: "Prof. Sunita Verma",
    facultyCabin: "38-204",
    attendance: {
      attended: 36,
      total: 50,
      percentage: 72.0, // WARNING: < 75%
      status: "warning",
      classesNeededFor75: 6 // Need 6 consecutive classes to cross 75%
    }
  },
  {
    code: "CSE325",
    name: "Microprocessor & Embedded Interfacing",
    credits: 3,
    type: "Theory",
    facultyName: "Dr. Rajesh Mehta",
    facultyCabin: "28-302",
    attendance: {
      attended: 41,
      total: 45,
      percentage: 91.1,
      status: "safe",
      classesNeededFor75: 0
    }
  },
  {
    code: "PEA305",
    name: "Analytical Skills & Quantitative Aptitude",
    credits: 2,
    type: "Soft Skills",
    facultyName: "Prof. Harish Kapoor",
    facultyCabin: "32-105",
    attendance: {
      attended: 31,
      total: 40,
      percentage: 77.5,
      status: "safe",
      classesNeededFor75: 0
    }
  },
  {
    code: "CSE205",
    name: "Data Structures & Algorithm Optimization",
    credits: 4,
    type: "Theory",
    facultyName: "Prof. Neha Kaur",
    facultyCabin: "38-405B",
    attendance: {
      attended: 44,
      total: 50,
      percentage: 88.0,
      status: "safe",
      classesNeededFor75: 0
    }
  },
  {
    code: "MTH401",
    name: "Discrete Mathematics & Graph Theory",
    credits: 4,
    type: "Theory",
    facultyName: "Dr. Gurpreet Singh",
    facultyCabin: "38-301",
    attendance: {
      attended: 37,
      total: 50,
      percentage: 74.0, // WARNING: < 75%
      status: "warning",
      classesNeededFor75: 2
    }
  }
];

// Student Timetable Slots (Monday to Saturday) with clickable room codes
export const studentTimetable: Record<string, TimetableSlot[]> = {
  Monday: [
    {
      id: "mon-1",
      day: "Monday",
      startTime: "09:00 AM",
      endTime: "10:00 AM",
      timeFormatted: "09:00 – 10:00 AM",
      courseCode: "CSE316",
      courseName: "Operating Systems Lecture",
      type: "lecture",
      roomCode: "38-101",
      buildingCode: "38",
      facultyName: "Dr. Anand Sharma",
      facultyCabin: "38-402",
      attendancePct: 84.0
    },
    {
      id: "mon-2",
      day: "Monday",
      startTime: "10:00 AM",
      endTime: "12:00 PM",
      timeFormatted: "10:00 AM – 12:00 PM",
      courseCode: "CSE316",
      courseName: "Operating Systems Practical Lab",
      type: "lab",
      roomCode: "38-405",
      buildingCode: "38",
      facultyName: "Prof. Neha Kaur",
      facultyCabin: "38-405B",
      attendancePct: 84.0
    },
    {
      id: "mon-3",
      day: "Monday",
      startTime: "01:00 PM",
      endTime: "02:00 PM",
      timeFormatted: "01:00 – 02:00 PM",
      courseCode: "CSE205",
      courseName: "Data Structures Lecture",
      type: "lecture",
      roomCode: "34-201",
      buildingCode: "34",
      facultyName: "Prof. Neha Kaur",
      facultyCabin: "38-405B",
      attendancePct: 88.0
    },
    {
      id: "mon-4",
      day: "Monday",
      startTime: "03:00 PM",
      endTime: "04:00 PM",
      timeFormatted: "03:00 – 04:00 PM",
      courseCode: "INT219",
      courseName: "Front End Web Technologies",
      type: "lecture",
      roomCode: "38-204",
      buildingCode: "38",
      facultyName: "Prof. Sunita Verma",
      facultyCabin: "38-204",
      attendancePct: 72.0
    }
  ],
  Tuesday: [
    {
      id: "tue-1",
      day: "Tuesday",
      startTime: "09:00 AM",
      endTime: "10:00 AM",
      timeFormatted: "09:00 – 10:00 AM",
      courseCode: "CSE325",
      courseName: "Microprocessor & Interfacing",
      type: "lecture",
      roomCode: "34-105",
      buildingCode: "34",
      facultyName: "Dr. Rajesh Mehta",
      facultyCabin: "28-302",
      attendancePct: 91.1
    },
    {
      id: "tue-2",
      day: "Tuesday",
      startTime: "10:00 AM",
      endTime: "11:00 AM",
      timeFormatted: "10:00 – 11:00 AM",
      courseCode: "MTH401",
      courseName: "Discrete Mathematics",
      type: "lecture",
      roomCode: "38-301",
      buildingCode: "38",
      facultyName: "Dr. Gurpreet Singh",
      facultyCabin: "38-301",
      attendancePct: 74.0
    },
    {
      id: "tue-3",
      day: "Tuesday",
      startTime: "02:00 PM",
      endTime: "04:00 PM",
      timeFormatted: "02:00 – 04:00 PM",
      courseCode: "INT219",
      courseName: "Full Stack Lab Session",
      type: "lab",
      roomCode: "38-204",
      buildingCode: "38",
      facultyName: "Prof. Sunita Verma",
      facultyCabin: "38-204",
      attendancePct: 72.0
    }
  ],
  Wednesday: [
    {
      id: "wed-1",
      day: "Wednesday",
      startTime: "09:00 AM",
      endTime: "10:00 AM",
      timeFormatted: "09:00 – 10:00 AM",
      courseCode: "CSE316",
      courseName: "Operating Systems Seminar",
      type: "lecture",
      roomCode: "38-101",
      buildingCode: "38",
      facultyName: "Dr. Anand Sharma",
      facultyCabin: "38-402",
      attendancePct: 84.0
    },
    {
      id: "wed-2",
      day: "Wednesday",
      startTime: "11:00 AM",
      endTime: "01:00 PM",
      timeFormatted: "11:00 AM – 01:00 PM",
      courseCode: "CSE325",
      courseName: "Microprocessor Hardware Lab",
      type: "lab",
      roomCode: "34-105",
      buildingCode: "34",
      facultyName: "Dr. Rajesh Mehta",
      facultyCabin: "28-302",
      attendancePct: 91.1
    },
    {
      id: "wed-3",
      day: "Wednesday",
      startTime: "02:00 PM",
      endTime: "03:00 PM",
      timeFormatted: "02:00 – 03:00 PM",
      courseCode: "PEA305",
      courseName: "Aptitude & Logical Reasoning",
      type: "tutorial",
      roomCode: "32-105",
      buildingCode: "32",
      facultyName: "Prof. Harish Kapoor",
      facultyCabin: "32-105",
      attendancePct: 77.5
    }
  ],
  Thursday: [
    {
      id: "thu-1",
      day: "Thursday",
      startTime: "09:00 AM",
      endTime: "11:00 AM",
      timeFormatted: "09:00 – 11:00 AM",
      courseCode: "CSE205",
      courseName: "Algorithm Design & Benchmark Lab",
      type: "lab",
      roomCode: "34-201",
      buildingCode: "34",
      facultyName: "Prof. Neha Kaur",
      facultyCabin: "38-405B",
      attendancePct: 88.0
    },
    {
      id: "thu-2",
      day: "Thursday",
      startTime: "11:30 AM",
      endTime: "12:30 PM",
      timeFormatted: "11:30 AM – 12:30 PM",
      courseCode: "MTH401",
      courseName: "Graph Theory & Combinatorics",
      type: "lecture",
      roomCode: "38-301",
      buildingCode: "38",
      facultyName: "Dr. Gurpreet Singh",
      facultyCabin: "38-301",
      attendancePct: 74.0
    },
    {
      id: "thu-3",
      day: "Thursday",
      startTime: "03:00 PM",
      endTime: "04:30 PM",
      timeFormatted: "03:00 – 04:30 PM",
      courseCode: "INT219",
      courseName: "Web App UI Component Design",
      type: "lecture",
      roomCode: "38-204",
      buildingCode: "38",
      facultyName: "Prof. Sunita Verma",
      facultyCabin: "38-204",
      attendancePct: 72.0
    }
  ],
  Friday: [
    {
      id: "fri-1",
      day: "Friday",
      startTime: "09:00 AM",
      endTime: "10:00 AM",
      timeFormatted: "09:00 – 10:00 AM",
      courseCode: "CSE316",
      courseName: "Distributed Systems & IPC",
      type: "lecture",
      roomCode: "38-101",
      buildingCode: "38",
      facultyName: "Dr. Anand Sharma",
      facultyCabin: "38-402",
      attendancePct: 84.0
    },
    {
      id: "fri-2",
      day: "Friday",
      startTime: "10:30 AM",
      endTime: "12:00 PM",
      timeFormatted: "10:30 AM – 12:00 PM",
      courseCode: "PEA305",
      courseName: "Interview Communication & GD Prep",
      type: "tutorial",
      roomCode: "32-105",
      buildingCode: "32",
      facultyName: "Prof. Harish Kapoor",
      facultyCabin: "32-105",
      attendancePct: 77.5
    },
    {
      id: "fri-3",
      day: "Friday",
      startTime: "02:00 PM",
      endTime: "04:00 PM",
      timeFormatted: "02:00 – 04:00 PM",
      courseCode: "CSE325",
      courseName: "Embedded Controller Workshop",
      type: "lab",
      roomCode: "34-105",
      buildingCode: "34",
      facultyName: "Dr. Rajesh Mehta",
      facultyCabin: "28-302",
      attendancePct: 91.1
    }
  ],
  Saturday: [
    {
      id: "sat-1",
      day: "Saturday",
      startTime: "10:00 AM",
      endTime: "01:00 PM",
      timeFormatted: "10:00 AM – 01:00 PM",
      courseCode: "CSE399",
      courseName: "Capstone Project Review & Mentorship",
      type: "lab",
      roomCode: "38-405",
      buildingCode: "38",
      facultyName: "Dr. Anand Sharma",
      facultyCabin: "38-402",
      attendancePct: 100.0
    }
  ]
};

// ==========================================
// 6. UMS Campus e-Notices & Announcements
// ==========================================

export const campusNotices: AcademicNotice[] = [
  {
    id: "not-1",
    title: "Mid-Term Examination Seating Plan & Hall Ticket Available on UMS",
    category: "Examination",
    publishedBy: "Office of the Controller of Examinations (COE)",
    date: "Today, 08:30 AM",
    urgency: "high",
    content: "The Mid-Term Examination seating plan for B.Tech Semester 6 has been published on UMS. Students having attendance below 75% in INT219 or MTH401 must clear Duty Leave (DL) or Medical submissions before Friday 05:00 PM to download the admit card.",
    isPinned: true
  },
  {
    id: "not-2",
    title: "Youth Vibe 2026 Mega Cultural Fest: Auditions Open at Unipolis",
    category: "Events",
    publishedBy: "Division of Student Welfare (DSW)",
    date: "Yesterday",
    urgency: "medium",
    content: "Registrations are now open for Western Solo Singing, Battle of Bands, and Street Play at Baldev Raj Mittal Unipolis. Selected performers will share the stage with national headline artists.",
    isPinned: true
  },
  {
    id: "not-3",
    title: "Google Summer of Code & Hackathon Briefing Session in Block 38",
    category: "Academic",
    publishedBy: "School of Computer Science & Engineering",
    date: "28 Nov 2026",
    urgency: "medium",
    content: "Google DSC LPU is organizing a 2-hour orientation on Open Source contributions and proposal writing in Block 38 Turing Hall (Room 101) at 04:30 PM this Wednesday.",
    isPinned: false
  },
  {
    id: "not-4",
    title: "Central Library Extended 24/7 Hours for Reading Hall 2 & 3",
    category: "General",
    publishedBy: "Chief Librarian, Central Library",
    date: "27 Nov 2026",
    urgency: "low",
    content: "In view of upcoming evaluations, the 1,200-seat reading halls in the Central Library will remain open 24 hours a day with high-speed Wi-Fi and power outlets.",
    isPinned: false
  },
  {
    id: "not-5",
    title: "Tier-1 Placement Drive: Microsoft & Amazon OA Registrations",
    category: "Placement",
    publishedBy: "Division of Career Services & Corporate Relations",
    date: "26 Nov 2026",
    urgency: "high",
    content: "Eligible B.Tech CSE/IT students with CGPA >= 8.0 and zero standing backlogs must verify their resume on the placement portal before midnight.",
    isPinned: false
  }
];

export const academicNotices = campusNotices;

export const dutyLeaveRequests: DutyLeaveRequest[] = [
  {
    id: "dl-101",
    date: "24 Nov 2026",
    reason: "Smart India Hackathon Zonal Finals",
    eventName: "SIH Grand Finale Prototype Presentation",
    status: "approved",
    courseCodes: ["CSE316", "INT219"],
    appliedDate: "20 Nov 2026"
  },
  {
    id: "dl-102",
    date: "29 Nov 2026",
    reason: "Robotics Rover Field Trials at Robo Park",
    eventName: "National Autonomous Drone Challenge",
    status: "pending",
    courseCodes: ["MTH401"],
    appliedDate: "27 Nov 2026"
  }
];

// ==========================================
// 6B. Exam Seating Plan & RMS Ticketing
// ==========================================

export const examSeatingPlan: ExamSeat[] = [
  {
    id: "exam-cse316",
    courseCode: "CSE316",
    courseName: "Operating Systems & Concurrency",
    examType: "End-Term",
    examDate: "10 Dec 2026",
    examTime: "09:30 AM – 12:30 PM",
    roomCode: "38-405",
    buildingCode: "38",
    buildingName: "Block 38 (School of CSE)",
    floor: 4,
    seatNumber: "Row B · Seat 14",
    reportingTime: "09:00 AM",
    invigilator: "Dr. Anand Sharma"
  },
  {
    id: "exam-int219",
    courseCode: "INT219",
    courseName: "Front End Web Technologies & React",
    examType: "Practical",
    examDate: "12 Dec 2026",
    examTime: "01:30 PM – 04:30 PM",
    roomCode: "38-204",
    buildingCode: "38",
    buildingName: "Block 38 (School of CSE)",
    floor: 2,
    seatNumber: "Workstation #22",
    reportingTime: "01:10 PM",
    invigilator: "Prof. Sunita Verma"
  },
  {
    id: "exam-cse325",
    courseCode: "CSE325",
    courseName: "Microprocessor & Embedded Interfacing",
    examType: "End-Term",
    examDate: "15 Dec 2026",
    examTime: "09:30 AM – 12:30 PM",
    roomCode: "34-201",
    buildingCode: "34",
    buildingName: "Block 34 (School of Technology)",
    floor: 2,
    seatNumber: "Row D · Seat 08",
    reportingTime: "09:00 AM",
    invigilator: "Dr. Rajesh Mehta"
  },
  {
    id: "exam-pea305",
    courseCode: "PEA305",
    courseName: "Analytical Skills & Quantitative Aptitude",
    examType: "End-Term",
    examDate: "18 Dec 2026",
    examTime: "09:30 AM – 11:30 AM",
    roomCode: "35-101",
    buildingCode: "35",
    buildingName: "Block 35 (Shanti Devi Mittal Auditorium)",
    floor: 1,
    seatNumber: "Zone East · Seat C-112",
    reportingTime: "08:50 AM",
    invigilator: "Prof. Harish Kapoor"
  },
  {
    id: "exam-mth401",
    courseCode: "MTH401",
    courseName: "Discrete Mathematics & Graph Theory",
    examType: "Mid-Term",
    examDate: "20 Dec 2026",
    examTime: "02:00 PM – 03:30 PM",
    roomCode: "38-101",
    buildingCode: "38",
    buildingName: "Block 38 (School of CSE)",
    floor: 1,
    seatNumber: "Row A · Seat 04",
    reportingTime: "01:30 PM",
    invigilator: "Dr. Gurpreet Singh"
  }
];

export const initialRmsTickets: RmsTicket[] = [
  {
    id: "RMS-2026-1042",
    category: "Academic",
    subject: "Duty Leave attendance reflection for INT219",
    description: "Participated in Smart India Hackathon Zonal Finals on 24 Nov 2026 (DL-101 approved). Requesting UMS attendance sync for 2 missed practical sessions.",
    status: "In Progress",
    priority: "High",
    createdAt: "25 Nov 2026",
    updatedAt: "Today, 09:15 AM",
    assignedTo: "CSE Academic Coordinator (Cabin 38-110)",
    responseNote: "Verified event certificate. Sync scheduled in tonight's UMS batch update."
  },
  {
    id: "RMS-2026-0988",
    category: "Hostel",
    subject: "BH-4 Room 312 Study Lamp & LAN Port Check",
    description: "Ethernet wall port B in BH-4 Room 312 intermittently drops speed during evening hours.",
    status: "Resolved",
    priority: "Normal",
    createdAt: "18 Nov 2026",
    updatedAt: "20 Nov 2026",
    assignedTo: "Hostel IT Maintenance (BH-4)",
    responseNote: "Replaced RJ45 keystone module and verified 300 Mbps link."
  },
  {
    id: "RMS-2026-1091",
    category: "IT & Wi-Fi",
    subject: "LPU-Campus-5G Eduroam Certificate Renewal",
    description: "Need renewed RADIUS profile instructions for Ubuntu 24.04 laptop in Block 38 labs.",
    status: "Open",
    priority: "Normal",
    createdAt: "Yesterday",
    updatedAt: "Yesterday",
    assignedTo: "Central IT Helpdesk (Block 38 GF)"
  }
];

// ==========================================
// 7. Social Stories & Campus Feed
// ==========================================

export const campusStories: CampusStory[] = [
  {
    id: "story-1",
    title: "Youth Vibe '26",
    author: "Cultural Affairs",
    avatar: "🎉",
    avatarColor: "linear-gradient(135deg, #F37021, #EA580C)",
    category: "Fest",
    timeAgo: "1h ago",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    description: "Stage setups underway at Baldev Raj Mittal Unipolis for the 3-day cultural extravaganza!",
    locationName: "Baldev Raj Mittal Unipolis",
    likesCount: 1420
  },
  {
    id: "story-2",
    title: "CodeSprint 24h",
    author: "Google DSC LPU",
    avatar: "💻",
    avatarColor: "linear-gradient(135deg, #3B82F6, #1D4ED8)",
    category: "Tech",
    timeAgo: "2h ago",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    description: "120 teams hacking away at Block 38, Floor 4 Labs. Pizza delivered at 2 AM!",
    locationName: "Block 38 (CSE Labs)",
    likesCount: 890
  },
  {
    id: "story-3",
    title: "Food Street Fest",
    author: "Uni-Mall Eats",
    avatar: "🍕",
    avatarColor: "linear-gradient(135deg, #F59E0B, #B45309)",
    category: "Food",
    timeAgo: "3h ago",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    description: "Waffle and Boba tea pop-up open tonight at Uni-Mall ground terrace till 10:30 PM.",
    locationName: "Uni-Mall Shopping Arcade",
    likesCount: 654
  },
  {
    id: "story-4",
    title: "Inter-Hostel Derby",
    author: "Sports Council",
    avatar: "⚽",
    avatarColor: "linear-gradient(135deg, #10B981, #047857)",
    category: "Sports",
    timeAgo: "5h ago",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    description: "BH-4 vs BH-2 football semi-finals at Olympic Stadium. Massive crowd turnout!",
    locationName: "Indoor Sports Complex & Stadium",
    likesCount: 1120
  },
  {
    id: "story-5",
    title: "Robo Park Trials",
    author: "Robotics Club",
    avatar: "🤖",
    avatarColor: "linear-gradient(135deg, #8B5CF6, #6D28D9)",
    category: "Innovation",
    timeAgo: "6h ago",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    description: "Autonomous obstacle avoidance rover completed 5 consecutive laps without collision.",
    locationName: "Robo Park & Drone Arena",
    likesCount: 432
  }
];

export const socialPosts: SocialPost[] = [
  {
    id: "post-1",
    authorName: "Aarav Sharma",
    authorRegNo: "12204892",
    authorAvatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
    authorRole: "B.Tech CSE '26 · Coding Club Lead",
    timeAgo: "2 hours ago",
    location: "Block 38, Floor 4 (OS Lab)",
    content: "36 hours of relentless debugging, 4 cups of Nescafe from FC-3, and our real-time Campus Indoor Nav engine is finally rendering vector floor plans with Dijkstra and A* pathfinding! Huge shoutout to my lab partners. Check out the demo in Room 38-405 tomorrow!",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    tags: ["#LPUCampusConnect", "#CSE316", "#Block38", "#HackathonSprint", "#Algorithms"],
    likes: 184,
    commentsCount: 28,
    shares: 12,
    isLiked: true,
    isSaved: true,
    comments: [
      {
        id: "c-1",
        author: "Prof. Neha Kaur",
        avatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
        text: "Outstanding work team! Present the benchmark metrics during Wednesday's lab review.",
        time: "1 hour ago"
      },
      {
        id: "c-2",
        author: "Kavya Patel",
        avatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
        text: "Can we use this to find Cabin 38-402? So many corridors in Block 38!",
        time: "45 min ago"
      }
    ]
  },
  {
    id: "post-2",
    authorName: "LPU Cultural Council",
    authorAvatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
    authorRole: "Official Student Affairs Handle",
    timeAgo: "4 hours ago",
    location: "Baldev Raj Mittal Unipolis",
    content: "The colors of over 50 countries come alive at Lovely Professional University! One World 2026 parade rehearsals kicked off today at Unipolis. Grab your festival passes from the Uni-Mall kiosk before early bird closes.",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    tags: ["#OneWorld2026", "#LPU", "#DiversityInUnity", "#Unipolis", "#CampusVibes"],
    likes: 642,
    commentsCount: 51,
    shares: 88,
    isLiked: false,
    comments: [
      {
        id: "c-3",
        author: "Rohan Varma",
        avatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
        text: "The stage lighting this year is insane! Unipolis looking grand as ever.",
        time: "2 hours ago"
      }
    ]
  },
  {
    id: "post-3",
    authorName: "Divyansh Gupta",
    authorRegNo: "12208114",
    authorAvatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
    authorRole: "Hostel BH-4 Resident · Tech Society",
    timeAgo: "6 hours ago",
    location: "Uni-Mall Food Terrace",
    content: "Golden hour sunset from Uni-Mall Level 3 overlooking Unipolis and the grand GT Road entrance. LPU campus hits different in late November breeze.",
    imageUrl: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e293b'/><stop offset='100%' stop-color='%230f172a'/></linearGradient></defs><rect width='400' height='240' fill='url(%23g)'/><rect x='80' y='60' width='240' height='140' rx='8' fill='%23334155'/><polygon points='200,30 60,70 340,70' fill='%23ea580c'/><text x='200' y='140' fill='%23ffffff' font-family='sans-serif' font-size='16' font-weight='bold' text-anchor='middle'>LPU CAMPUS LANDMARK</text></svg>",
    tags: ["#UniMall", "#CampusSunset", "#LPUPhagwara", "#HostelLife"],
    likes: 319,
    commentsCount: 16,
    shares: 5,
    isLiked: false,
    comments: []
  }
];

// ==========================================
// 8. Messenger Groups & Chat Threads
// ==========================================

export const chatGroups: ChatGroup[] = [
  {
    id: "cse-k22gf",
    name: "CSE Sec K22GF Official",
    category: "Batch",
    description: "Official Section K22GF announcements, assignment submissions, class notes, and CR broadcasts.",
    avatar: "💻",
    color: "#F37021",
    membersCount: 72,
    members: 72,
    unreadCount: 3,
    unread: 3,
    tag: "Section K22GF",
    badge: "K22",
    lastMessage: "Prof. Sharma uploaded Unit 4 slides on Cloud IPC for CSE316.",
    lastMessageTime: "10:14 AM"
  },
  {
    id: "coding-club",
    name: "LPU Coding Club & Devs",
    category: "Club",
    description: "LeetCode daily discussions, open-source projects, Hackathon team formation, and Git workshops.",
    avatar: "🚀",
    color: "#3B82F6",
    membersCount: 1450,
    members: 1450,
    unreadCount: 1,
    unread: 1,
    tag: "Technology",
    badge: "DEV",
    lastMessage: "Smart India Hackathon internal shortlist is out! Check team IDs in discord.",
    lastMessageTime: "09:42 AM"
  },
  {
    id: "bh4-boys",
    name: "BH-4 Boys Hostelites Wing B",
    category: "Hostel",
    description: "Himalaya Hostel residents: Mess menu feedback, warden gate-pass updates, and badminton court bookings.",
    avatar: "🏠",
    color: "#10B981",
    membersCount: 310,
    members: 310,
    unreadCount: 5,
    unread: 5,
    tag: "Hostel Life",
    badge: "BH4",
    lastMessage: "Warden verified weekend gate pass approvals on UMS portal.",
    lastMessageTime: "Yesterday"
  },
  {
    id: "youthvibe-team",
    name: "Youth Vibe 2026 Core Volunteers",
    category: "Club",
    description: "Event operations, stage sound coordination, artist hospitality, and Unipolis seating.",
    avatar: "🎪",
    color: "#F59E0B",
    membersCount: 140,
    members: 140,
    unreadCount: 0,
    unread: 0,
    tag: "Cultural Fest",
    badge: "YV",
    lastMessage: "Sound check scheduled at Unipolis tomorrow at 07:00 AM sharp.",
    lastMessageTime: "Yesterday"
  },
  {
    id: "robotics-drone",
    name: "Robo Park & Drone Guild",
    category: "Project",
    description: "Autonomous rover prototyping, ROS2 simulations, sensor calibration, and battery charging.",
    avatar: "🤖",
    color: "#8B5CF6",
    membersCount: 88,
    members: 88,
    unreadCount: 0,
    unread: 0,
    tag: "Hardware",
    badge: "ROBO",
    lastMessage: "New LiDAR sensor arrived at Block 38 Ground Lab G02.",
    lastMessageTime: "2 days ago"
  }
];

export const groups = chatGroups; // Backward compat

export const directMessages: DirectMessageThread[] = [
  {
    id: "dm-sharma",
    participant: {
      id: "f-1",
      name: "Dr. Anand Sharma",
      role: "HOD & Capstone Mentor · CSE",
      avatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
      status: "online"
    },
    lastMessage: "Please submit your Dijkstra vs A* benchmark report by Thursday.",
    lastMessageTime: "10:20 AM",
    unreadCount: 1
  },
  {
    id: "dm-kavya",
    participant: {
      id: "s-2",
      name: "Kavya Patel",
      regNo: "12204910",
      role: "Classmate · CSE Sec K22GF",
      avatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
      status: "online"
    },
    lastMessage: "Are you attending the OS lab in Room 38-405 right now?",
    lastMessageTime: "09:55 AM",
    unreadCount: 0
  },
  {
    id: "dm-warden",
    participant: {
      id: "w-bh4",
      name: "Chief Warden (BH-4)",
      role: "Hostel Administration",
      avatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
      status: "offline"
    },
    lastMessage: "Your out-of-station leave request for this weekend is approved.",
    lastMessageTime: "Yesterday",
    unreadCount: 0
  }
];

// Pre-seeded message exchange history for active conversation
export const sampleChatMessages: ChatMessage[] = [
  {
    id: 1,
    conversationId: "cse-k22gf",
    senderId: "u-cr",
    senderName: "Rohan Verma (CR)",
    senderAvatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
    text: "Good morning everyone. Remember our CSE316 lab is in Block 38, Room 405 today at 10:00 AM.",
    time: "09:15 AM",
    isIncoming: true
  },
  {
    id: 2,
    conversationId: "cse-k22gf",
    senderId: "u-kavya",
    senderName: "Kavya Patel",
    senderAvatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
    text: "Is Prof. Neha taking the lab or Dr. Anand?",
    time: "09:18 AM",
    isIncoming: true
  },
  {
    id: 3,
    conversationId: "cse-k22gf",
    senderId: "u-me",
    senderName: "Alex Devgan (You)",
    senderAvatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
    text: "Prof. Neha is taking the practicals. Here is the pin to Room 38-405 on 4th floor.",
    time: "09:22 AM",
    isIncoming: false,
    attachment: {
      type: "location",
      name: "Block 38 · Room 405 (OS Lab)",
      roomCode: "38-405",
      landmarkId: "block-38"
    }
  },
  {
    id: 4,
    conversationId: "cse-k22gf",
    senderId: "u-cr",
    senderName: "Rohan Verma (CR)",
    senderAvatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><circle cx='50' cy='40' r='20' fill='%23ffffff'/><path d='M20 90 A30 30 0 0 1 80 90 Z' fill='%23ffffff'/></svg>",
    text: "Awesome pin share! Also don't forget your printed code files for Unit 3 concurrency.",
    time: "09:25 AM",
    isIncoming: true
  }
];

// ==========================================
// 9. Campus Services & Facilities
// ==========================================

export const campusServicesList: CampusService[] = [
  {
    id: "serv-lib",
    name: "Central Library & Digital Repository",
    category: "Academic",
    icon: "📚",
    description: "Physical & digital book lending, IEEE database access, private study cubicles, and 24/7 reading hall.",
    operatingHours: "08:00 AM – 11:00 PM (Reading Hall 24/7 during exams)",
    location: "Block 14 Zone · Dr. APJ Abdul Kalam Library",
    landmarkId: "central-library",
    contactNumber: "+91 1824 517101",
    email: "library@lpu.co.in"
  },
  {
    id: "serv-health",
    name: "Uni-Hospital & Emergency Unit",
    category: "Medical",
    icon: "🏥",
    description: "24/7 emergency care, free student outpatient consultation, on-site pharmacy, and ambulance service.",
    operatingHours: "24 Hours / 7 Days",
    location: "Medical Sector · Uni-Hospital",
    landmarkId: "uni-hospital",
    contactNumber: "+91 1824 517999",
    email: "hospital@lpu.co.in",
    emergencyLevel: "emergency"
  },
  {
    id: "serv-transport",
    name: "Campus Shuttle & E-Rickshaw Fleet",
    category: "Transport",
    icon: "🚌",
    description: "Free internal electric shuttles connecting Gate 1, Unipolis, Block 38, Uni-Mall, and Hostel Sectors every 10 mins.",
    operatingHours: "06:30 AM – 10:00 PM",
    location: "Gate 1 Bus Terminus & Campus Stops",
    landmarkId: "gate-1",
    contactNumber: "+91 1824 517102"
  },
  {
    id: "serv-warden",
    name: "Chief Warden Office & Housing Support",
    category: "Residential",
    icon: "🏠",
    description: "Hostel room allotments, biometric attendance issues, leave applications, mess queries, and maintenance.",
    operatingHours: "09:00 AM – 06:00 PM (24/7 Helpdesk)",
    location: "Student Resource Center Level 1",
    landmarkId: "bh-4",
    contactNumber: "+91 1824 517103",
    email: "warden@lpu.co.in"
  },
  {
    id: "serv-dsw",
    name: "Division of Student Welfare (DSW)",
    category: "Student Support",
    icon: "🎓",
    description: "Club registrations, cultural fests, national competitions, student grievances, and mentorship programs.",
    operatingHours: "09:00 AM – 05:30 PM",
    location: "Block 30 Ground Floor",
    landmarkId: "unipolis",
    contactNumber: "+91 1824 517005",
    email: "dsw@lpu.co.in"
  },
  {
    id: "serv-security",
    name: "Campus Security & Lost and Found",
    category: "Security",
    icon: "🛡️",
    description: "24/7 security surveillance, emergency response patrol, visitor verification, and lost & found registry.",
    operatingHours: "24 Hours / 7 Days",
    location: "Main Gate 1 Control Center",
    landmarkId: "gate-1",
    contactNumber: "+91 1824 517000",
    emergencyLevel: "emergency"
  }
];

// ==========================================
// 10. Dijkstra vs A* Benchmarking Dataset
// (From Section V of B.Tech CSE Project Report)
// ==========================================

export const algorithmBenchmarks: AlgorithmBenchmark[] = [
  {
    algorithm: "A* (A-Star)",
    pathLength: 142.5, // meters
    nodesVisited: 14,
    computationTimeMs: 1.2,
    optimality: "Optimal (100%)",
    notes: "Guided by Euclidean distance heuristic h(n). Explores significantly fewer corridor states, resulting in instant path generation."
  },
  {
    algorithm: "Dijkstra",
    pathLength: 142.5, // meters
    nodesVisited: 48,
    computationTimeMs: 3.8,
    optimality: "Optimal (100%)",
    notes: "Exhaustive uniform-cost search. Guarantees shortest path but visits all equidistant nodes in radial directions before reaching destination."
  }
];

// Sample multi-floor indoor buildings modeled for graph navigation
export const indoorBuildings: IndoorBuilding[] = [
  {
    id: "block-38",
    name: "Block 38 (School of Computer Science & Engineering)",
    code: "38",
    landmarkId: "block-38",
    defaultStartNodeId: "node-38-entrance",
    floors: [
      { floorNumber: 0, name: "Ground Floor", description: "Main Entrance, Student Reception, Robo Park Lab (G02)" },
      { floorNumber: 1, name: "1st Floor", description: "Turing Lecture Halls 101-108, Restrooms, Water Cooler" },
      { floorNumber: 2, name: "2nd Floor", description: "Full Stack Lab 204, Prof. Sunita Verma Cabin, Seminar Rooms" },
      { floorNumber: 3, name: "3rd Floor", description: "Cloud Computing Lab 301, Dr. Gurpreet Singh Cabin, Server Room" },
      { floorNumber: 4, name: "4th Floor", description: "Operating Systems Lab 405, Dr. Anand Sharma HOD Cabin 402, AI Lab" }
    ]
  },
  {
    id: "block-34",
    name: "Block 34 (School of Technology)",
    code: "34",
    landmarkId: "block-34",
    defaultStartNodeId: "node-34-entrance",
    floors: [
      { floorNumber: 0, name: "Ground Floor", description: "Atrium, Robotics Storage, Engineering Helpdesk" },
      { floorNumber: 1, name: "1st Floor", description: "Microprocessor Lab 105, Electronics Testing" },
      { floorNumber: 2, name: "2nd Floor", description: "Algorithms Studio 201, Aryabhata Seminar Hall 204" },
      { floorNumber: 3, name: "3rd Floor", description: "Faculty Chambers & Research Labs" }
    ]
  },
  {
    id: "block-32",
    name: "Block 32 (Mittal School of Business)",
    code: "32",
    landmarkId: "block-32",
    defaultStartNodeId: "node-32-entrance",
    floors: [
      { floorNumber: 0, name: "Ground Floor", description: "Business Lobby, Cafeteria, Reception" },
      { floorNumber: 1, name: "1st Floor", description: "Harvard Case Study Room 105, Discussion Rooms" },
      { floorNumber: 3, name: "3rd Floor", description: "Marketing Analytics Lab 304, Dr. Neha Duggal Cabin" },
      { floorNumber: 4, name: "4th Floor", description: "Dean Office & Executive Boardroom 401" }
    ]
  }
];

// ==========================================
// 11. Trilingual Translation Dictionary (EN / HI / PA)
// ==========================================

export const translations: TranslationDictionary = {
  // Navigation & Shell
  dashboard: {
    en: "Dashboard",
    hi: "डैशबोर्ड",
    pa: "ਡੈਸ਼ਬੋਰਡ"
  },
  campusMap: {
    en: "Campus Map",
    hi: "परिसर नक्शा",
    pa: "ਕੈਂਪਸ ਨਕਸ਼ਾ"
  },
  indoorNav: {
    en: "Indoor Navigation",
    hi: "इनडोर नेविगेशन",
    pa: "ਇਨਡੋਰ ਨੇਵੀਗੇਸ਼ਨ"
  },
  socialFeed: {
    en: "Campus Social",
    hi: "कैंपस सोशल",
    pa: "ਕੈਂਪਸ ਸੋਸ਼ਲ"
  },
  messenger: {
    en: "Messenger",
    hi: "संदेशवाहक",
    pa: "ਸੁਨੇਹਾ"
  },
  facultyDir: {
    en: "Faculty Directory",
    hi: "संकाय निर्देशिका",
    pa: "ਫੈਕਲਟੀ ਡਾਇਰੈਕਟਰੀ"
  },
  notices: {
    en: "e-Notices",
    hi: "सूचनाएं",
    pa: "ਨੋਟਿਸ"
  },
  services: {
    en: "Services",
    hi: "सुविधाएं",
    pa: "ਸੇਵਾਵਾਂ"
  },
  // UMS & Academic
  timetable: {
    en: "Student Timetable",
    hi: "छात्र समय सारणी",
    pa: "ਵਿਦਿਆਰਥੀ ਸਮਾਂ-ਸਾਰਣੀ"
  },
  attendance: {
    en: "Attendance Status",
    hi: "उपस्थिति स्थिति",
    pa: "ਹਾਜ਼ਰੀ ਸਥਿਤੀ"
  },
  attendanceWarning: {
    en: "Warning: Below 75% Mandatory Attendance",
    hi: "चेतावनी: अनिवार्य 75% उपस्थिति से कम",
    pa: "ਚੇਤਾਵਨੀ: ਲਾਜ਼ਮੀ 75% ਹਾਜ਼ਰੀ ਤੋਂ ਘੱਟ"
  },
  classesNeeded: {
    en: "classes needed to reach 75%",
    hi: "75% तक पहुँचने के लिए आवश्यक कक्षाएं",
    pa: "75% ਤੱਕ ਪਹੁੰਚਣ ਲਈ ਲੋੜੀਂਦੀਆਂ ਕਲਾਸਾਂ"
  },
  overallAttendance: {
    en: "Overall Attendance",
    hi: "कुल उपस्थिति",
    pa: "ਕੁੱਲ ਹਾਜ਼ਰੀ"
  },
  cgpa: {
    en: "Cumulative CGPA",
    hi: "संचयी सीजीपीए",
    pa: "ਕੁੱਲ ਸੀਜੀਪੀਏ"
  },
  tgpa: {
    en: "Current TGPA",
    hi: "वर्तमान टीजीपीए",
    pa: "ਮੌਜੂਦਾ ਟੀਜੀਪੀਏ"
  },
  registrationNo: {
    en: "Registration No.",
    hi: "पंजीकरण संख्या",
    pa: "ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਨੰਬਰ"
  },
  section: {
    en: "Section",
    hi: "अनुभाग",
    pa: "ਸੈਕਸ਼ਨ"
  },
  roomCode: {
    en: "Room",
    hi: "कमरा",
    pa: "ਕਮਰਾ"
  },
  // Actions & Buttons
  navigateToRoom: {
    en: "Navigate to Room",
    hi: "कमरे का रास्ता देखें",
    pa: "ਕਮਰੇ ਦਾ ਰਸਤਾ ਵੇਖੋ"
  },
  walkHere: {
    en: "Walk Here",
    hi: "यहाँ पैदल चलें",
    pa: "ਇੱਥੇ ਪੈਦਲ ਚੱਲੋ"
  },
  enterIndoor: {
    en: "Enter Building Indoor Map",
    hi: "भवन के अंदर का नक्शा देखें",
    pa: "ਇਮਾਰਤ ਦਾ ਅੰਦਰੂਨੀ ਨਕਸ਼ਾ ਵੇਖੋ"
  },
  searchPlaceholder: {
    en: "Search buildings, rooms (e.g. 38-405), faculty...",
    hi: "भवन, कमरे (उदा. 38-405), संकाय खोजें...",
    pa: "ਇਮਾਰਤਾਂ, ਕਮਰੇ (ਜਿਵੇਂ 38-405), ਫੈਕਲਟੀ ਖੋਜੋ..."
  },
  stepFreeToggle: {
    en: "Accessible / Step-Free Route",
    hi: "सुगम / सीढ़ी-रहित मार्ग",
    pa: "ਪਹੁੰਚਯੋਗ / ਪੌੜੀਆਂ-ਮੁਕਤ ਰਸਤਾ"
  },
  sharePin: {
    en: "Share Location Pin",
    hi: "स्थान पिन साझा करें",
    pa: "ਸਥਾਨ ਪਿੰਨ ਸਾਂਝਾ ਕਰੋ"
  },
  // Days of Week
  monday: {
    en: "Monday",
    hi: "सोमवार",
    pa: "ਸੋਮਵਾਰ"
  },
  tuesday: {
    en: "Tuesday",
    hi: "मंगलवार",
    pa: "ਮੰਗਲਵਾਰ"
  },
  wednesday: {
    en: "Wednesday",
    hi: "बुधवार",
    pa: "ਬੁੱਧਵਾਰ"
  },
  thursday: {
    en: "Thursday",
    hi: "गुरुवार",
    pa: "ਵੀਰਵਾਰ"
  },
  friday: {
    en: "Friday",
    hi: "शुक्रवार",
    pa: "ਸ਼ੁੱਕਰਵਾਰ"
  },
  saturday: {
    en: "Saturday",
    hi: "शनिवार",
    pa: "ਸ਼ਨਿੱਚਰਵਾਰ"
  }
};
