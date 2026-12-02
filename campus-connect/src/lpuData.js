/**
 * LPU Campus Connect - Standalone Vanilla JS Dataset
 * Authentic Lovely Professional University Phagwara campus data.
 * Compatible with zero-install browser bundle (campus-connect/desktop.html & index.html).
 */

const LPU_BRAND = {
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

const CAMPUS_CENTER = [31.253609, 75.70367];

const CAMPUS_BOUNDS = {
  north: 31.263000,
  south: 31.249000,
  east: 75.710000,
  west: 75.698000
};

const campusLandmarks = [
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
    tags: ["Amphitheatre", "Youth Vibe", "One World", "Fests", "Star Nights"],
    floors: 1,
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
    tags: ["Food Court", "Shopping", "Stationery", "LPU Store", "ATMs", "Salon"],
    floors: 4,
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
    tags: ["Library", "24/7 Reading Hall", "IEEE e-Journals", "Quiet Study"],
    floors: 4,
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
    tags: ["Hospital", "24/7 Emergency", "Pharmacy", "Doctor OPD", "Ambulance"],
    floors: 3,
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
    tags: ["Robotics", "Drones", "AI Rover", "Hardware Labs"],
    floors: 1,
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
    tags: ["Gym", "Swimming Pool", "Badminton", "Basketball"],
    floors: 2,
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
    tags: ["Main Entrance", "Security", "Visitor Desk", "Bus Stand", "E-Rickshaw Hub"],
    floors: 1,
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
    tags: ["Bus Terminal", "Logistics", "Parking"],
    floors: 1,
    hasIndoorMap: false,
    operatingHours: "05:30 AM – 11:00 PM",
    contactNumber: "+91 1824 517002"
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
    tags: ["Boys Hostel", "Alex Devgan Residence", "Mess 4"],
    floors: 8,
    popularRooms: ["BH4-312", "BH4-Mess", "BH4-Gym"],
    hasIndoorMap: false,
    operatingHours: "24/7 Security",
    contactNumber: "+91 1824 517804"
  },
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
    hasIndoorMap: false,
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
    hasIndoorMap: false,
    operatingHours: "24/7 Secured Entry",
    contactNumber: "+91 1824 517902"
  }
];

const campusRooms = [
  { id: "38-405", name: "Operating Systems & Systems Programming Lab (Room 405)", buildingCode: "38", buildingName: "Block 38 (CSE)", floor: 4, roomNumber: "405", type: "lab", landmarkId: "block-38", nodeId: "38-4-38-405" },
  { id: "38-402", name: "Dr. Anand Sharma Faculty Cabin (HOD & Dean Office)", buildingCode: "38", buildingName: "Block 38 (CSE)", floor: 4, roomNumber: "402", type: "faculty-cabin", landmarkId: "block-38", nodeId: "38-4-38-402" },
  { id: "38-405B", name: "Prof. Neha Kaur Faculty Cabin", buildingCode: "38", buildingName: "Block 38 (CSE)", floor: 4, roomNumber: "405B", type: "faculty-cabin", landmarkId: "block-38", nodeId: "38-4-38-405B" },
  { id: "38-301", name: "Cloud Computing & Distributed Systems Lab (Room 301)", buildingCode: "38", buildingName: "Block 38 (CSE)", floor: 3, roomNumber: "301", type: "lab", landmarkId: "block-38", nodeId: "38-3-38-301" },
  { id: "38-204", name: "Full Stack & Web Technologies Studio (Room 204)", buildingCode: "38", buildingName: "Block 38 (CSE)", floor: 2, roomNumber: "204", type: "lab", landmarkId: "block-38", nodeId: "38-2-38-204" },
  { id: "38-101", name: "Turing Lecture Hall 1 (Room 101)", buildingCode: "38", buildingName: "Block 38 (CSE)", floor: 1, roomNumber: "101", type: "classroom", landmarkId: "block-38", nodeId: "38-1-38-101" },
  { id: "38-G01", name: "Block 38 Main Reception & Student Helpdesk", buildingCode: "38", buildingName: "Block 38 (CSE)", floor: 0, roomNumber: "G01", type: "admin", landmarkId: "block-38", nodeId: "38-0-ENT-MAIN" },
  { id: "38-G02", name: "Robotics & Embedded Hardware Prototyping Lab", buildingCode: "38", buildingName: "Block 38 (CSE)", floor: 0, roomNumber: "G02", type: "lab", landmarkId: "block-38", nodeId: "38-0-SERVER" },
  { id: "34-201", name: "Design & Analysis of Algorithms Studio (Room 201)", buildingCode: "34", buildingName: "Block 34 (Technology)", floor: 2, roomNumber: "201", type: "lab", landmarkId: "block-34", nodeId: "34-2-201" },
  { id: "34-204", name: "Aryabhata Seminar Hall (Room 204)", buildingCode: "34", buildingName: "Block 34 (Technology)", floor: 2, roomNumber: "204", type: "auditorium", landmarkId: "block-34", nodeId: "34-2-201" },
  { id: "34-105", name: "Microprocessor & Interfacing Lab (Room 105)", buildingCode: "34", buildingName: "Block 34 (Technology)", floor: 1, roomNumber: "105", type: "lab", landmarkId: "block-34", nodeId: "34-1-104" },
  { id: "32-105", name: "Harvard Business Case Study Room (Room 105)", buildingCode: "32", buildingName: "Block 32 (Business)", floor: 1, roomNumber: "105", type: "classroom", landmarkId: "block-32", nodeId: "32-1-104" },
  { id: "32-304", name: "Marketing Analytics & Strategy Lab (Room 304)", buildingCode: "32", buildingName: "Block 32 (Business)", floor: 3, roomNumber: "304", type: "faculty-cabin", landmarkId: "block-32", nodeId: "32-3-302" },
  { id: "32-401", name: "Executive Dean Office & Boardroom (Room 401)", buildingCode: "32", buildingName: "Block 32 (Business)", floor: 4, roomNumber: "401", type: "admin", landmarkId: "block-32", nodeId: "32-3-302" },
  { id: "35-101", name: "Shanti Devi Mittal Exam & Convention Hall (Room 101)", buildingCode: "35", buildingName: "Block 35 (Auditorium)", floor: 1, roomNumber: "101", type: "auditorium", landmarkId: "block-35", nodeId: "35-1-101" },
  { id: "LIB-2F", name: "Central Library Digital & Quiet Study Hall (Floor 2)", buildingCode: "LIB", buildingName: "Central Library", floor: 2, roomNumber: "2F", type: "classroom", landmarkId: "central-library", nodeId: "lib-2-study" }
];

function findRoomByCode(roomCode) {
  if (!roomCode) return undefined;
  const normalized = String(roomCode).trim().toUpperCase().replace(/\s+/g, "");
  return campusRooms.find((r) => r.id.toUpperCase().replace(/\s+/g, "") === normalized);
}

const facultyDirectory = [
  {
    id: 1,
    name: "Dr. Anand Sharma",
    designation: "Professor & Head of Department (HOD)",
    department: "Computer Science & Engineering",
    school: "School of Computer Science & Engineering (Block 38)",
    cabinCode: "38-402",
    office: "Block 38 · 4th Floor · Cabin 402",
    email: "anand.sharma@lpu.co.in",
    officeHours: "Mon & Thu, 02:00 PM – 04:00 PM",
    qualifications: "Ph.D. Computer Engineering (IIT Delhi)",
    specialization: ["Distributed Systems", "Cloud Computing Architectures", "Graph Algorithms"],
    avatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F37021'/><text x='50' y='58' fill='%23ffffff' font-family='sans-serif' font-size='32' font-weight='bold' text-anchor='middle'>AS</text></svg>",
    avatarColor: "linear-gradient(135deg, #F37021, #EA580C)",
    landmarkId: "block-38",
    nodeId: "38-4-38-402"
  },
  {
    id: 2,
    name: "Prof. Neha Kaur",
    designation: "Associate Professor & Research Lead",
    department: "Computer Science & Engineering",
    school: "School of Computer Science & Engineering (Block 38)",
    cabinCode: "38-405B",
    office: "Block 38 · 4th Floor · Cabin 405B",
    email: "neha.kaur@lpu.co.in",
    officeHours: "Tue & Fri, 10:00 AM – 12:30 PM",
    qualifications: "Ph.D. Artificial Intelligence (BITS Pilani)",
    specialization: ["Deep Learning", "Computer Vision", "NLP"],
    avatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%238B5CF6'/><text x='50' y='58' fill='%23ffffff' font-family='sans-serif' font-size='32' font-weight='bold' text-anchor='middle'>NK</text></svg>",
    avatarColor: "linear-gradient(135deg, #8B5CF6, #6D28D9)",
    landmarkId: "block-38",
    nodeId: "38-4-38-405B"
  },
  {
    id: 5,
    name: "Dr. Neha Duggal",
    designation: "Professor & Head of Marketing",
    department: "Mittal School of Business",
    school: "Mittal School of Business (Block 32)",
    cabinCode: "32-304",
    office: "Block 32 · 3rd Floor · Cabin 304",
    email: "neha.duggal@lpu.co.in",
    officeHours: "Mon & Wed, 03:00 PM – 05:00 PM",
    qualifications: "Ph.D. Consumer Behaviour (IIM Ahmedabad)",
    specialization: ["Digital Marketing Strategies", "Consumer Psychology"],
    avatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F59E0B'/><text x='50' y='58' fill='%23ffffff' font-family='sans-serif' font-size='32' font-weight='bold' text-anchor='middle'>ND</text></svg>",
    avatarColor: "linear-gradient(135deg, #F59E0B, #B45309)",
    landmarkId: "block-32",
    nodeId: "32-3-302"
  },
  {
    id: 9,
    name: "Dr. Rajesh Mehta",
    designation: "Professor & Dean, School of Electronics",
    department: "Electronics & Electrical Engineering",
    school: "School of Electronics (Block 28)",
    cabinCode: "28-302",
    office: "Block 28 · 3rd Floor · Cabin 302",
    email: "rajesh.mehta@lpu.co.in",
    officeHours: "Mon & Thu, 03:00 PM – 05:00 PM",
    qualifications: "Ph.D. Microelectronics (IISc Bangalore)",
    specialization: ["VLSI Chip Design", "Embedded IoT Systems"],
    avatar: "data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%230EA5E9'/><text x='50' y='58' fill='%23ffffff' font-family='sans-serif' font-size='32' font-weight='bold' text-anchor='middle'>RM</text></svg>",
    avatarColor: "linear-gradient(135deg, #0EA5E9, #0369A1)",
    landmarkId: "block-28"
  }
];

const currentStudent = {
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
  mentorName: "Dr. Anand Sharma (Cabin 38-402)"
};

const enrolledCourses = [
  { code: "CSE316", name: "Operating Systems & Concurrency", credits: 4, facultyName: "Dr. Anand Sharma", facultyCabin: "38-402", attendance: { attended: 42, total: 50, percentage: 84.0, status: "safe", classesNeededFor75: 0 } },
  { code: "INT219", name: "Front End Web Technologies & React", credits: 3, facultyName: "Prof. Sunita Verma", facultyCabin: "38-204", attendance: { attended: 36, total: 50, percentage: 72.0, status: "warning", classesNeededFor75: 6 } },
  { code: "CSE325", name: "Microprocessor & Embedded Interfacing", credits: 3, facultyName: "Dr. Rajesh Mehta", facultyCabin: "28-302", attendance: { attended: 41, total: 45, percentage: 91.1, status: "safe", classesNeededFor75: 0 } },
  { code: "PEA305", name: "Analytical Skills & Quantitative Aptitude", credits: 2, facultyName: "Prof. Harish Kapoor", facultyCabin: "32-105", attendance: { attended: 31, total: 40, percentage: 77.5, status: "safe", classesNeededFor75: 0 } },
  { code: "CSE205", name: "Data Structures & Algorithm Optimization", credits: 4, facultyName: "Prof. Neha Kaur", facultyCabin: "38-405B", attendance: { attended: 44, total: 50, percentage: 88.0, status: "safe", classesNeededFor75: 0 } },
  { code: "MTH401", name: "Discrete Mathematics & Graph Theory", credits: 4, facultyName: "Dr. Gurpreet Singh", facultyCabin: "38-301", attendance: { attended: 37, total: 50, percentage: 74.0, status: "warning", classesNeededFor75: 2 } }
];

const studentTimetable = {
  Monday: [
    { id: "mon-1", day: "Monday", timeFormatted: "09:00 – 10:00 AM", courseCode: "CSE316", courseName: "Operating Systems Lecture", type: "lecture", roomCode: "38-101", buildingCode: "38", facultyName: "Dr. Anand Sharma", facultyCabin: "38-402", attendancePct: 84.0 },
    { id: "mon-2", day: "Monday", timeFormatted: "10:00 AM – 12:00 PM", courseCode: "CSE316", courseName: "Operating Systems Practical Lab", type: "lab", roomCode: "38-405", buildingCode: "38", facultyName: "Prof. Neha Kaur", facultyCabin: "38-405B", attendancePct: 84.0 },
    { id: "mon-3", day: "Monday", timeFormatted: "01:00 – 02:00 PM", courseCode: "CSE205", courseName: "Data Structures Lecture", type: "lecture", roomCode: "34-201", buildingCode: "34", facultyName: "Prof. Neha Kaur", facultyCabin: "38-405B", attendancePct: 88.0 },
    { id: "mon-4", day: "Monday", timeFormatted: "03:00 – 04:00 PM", courseCode: "INT219", courseName: "Front End Web Technologies", type: "lecture", roomCode: "38-204", buildingCode: "38", facultyName: "Prof. Sunita Verma", facultyCabin: "38-204", attendancePct: 72.0 }
  ],
  Tuesday: [
    { id: "tue-1", day: "Tuesday", timeFormatted: "09:00 – 10:00 AM", courseCode: "CSE325", courseName: "Microprocessor & Interfacing", type: "lecture", roomCode: "34-105", buildingCode: "34", facultyName: "Dr. Rajesh Mehta", facultyCabin: "28-302", attendancePct: 91.1 },
    { id: "tue-2", day: "Tuesday", timeFormatted: "10:00 – 11:00 AM", courseCode: "MTH401", courseName: "Discrete Mathematics", type: "lecture", roomCode: "38-301", buildingCode: "38", facultyName: "Dr. Gurpreet Singh", facultyCabin: "38-301", attendancePct: 74.0 },
    { id: "tue-3", day: "Tuesday", timeFormatted: "02:00 – 04:00 PM", courseCode: "INT219", courseName: "Full Stack Lab Session", type: "lab", roomCode: "38-204", buildingCode: "38", facultyName: "Prof. Sunita Verma", facultyCabin: "38-204", attendancePct: 72.0 }
  ]
};

const dutyLeaveRequests = [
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

const examSeatingPlan = [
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
  }
];

const initialRmsTickets = [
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

// Complete EN / HI / PA Dictionary for Standalone & UI Parity
const translations = {
  en: {
    dashboard: "Dashboard",
    outdoorMap: "Campus Map",
    indoorNav: "Indoor Nav",
    socialFeed: "Campus Social",
    messenger: "Messenger",
    facultyDirectory: "Faculty Directory",
    umsPortal: "UMS Portal",
    searchPlaceholder: "Search destinations, blocks, rooms (e.g. 38-405)...",
    welcome: "Good morning, Alex",
    attendance: "Attendance Overview",
    attendanceWarning: "Warning: Below 75% Mandatory Attendance",
    timetable: "Student Timetable",
    examSeating: "Exam Seating Plan",
    rmsTickets: "RMS Support Tickets",
    dutyLeave: "Duty Leave Tracker",
    notices: "Campus e-Notices",
    navigateToRoom: "Navigate to Room",
    navigateToCabin: "Navigate to Cabin",
    walkHere: "Walk Here",
    enterIndoor: "Enter Building Indoor Map",
    stepFree: "Wheelchair / Step-Free Route",
    voiceGuide: "Voice Guidance",
    darkMode: "Dark Mode",
    loginTitle: "LPU UMS Sign In",
    logout: "Sign Out",
    createPost: "Create Post",
    newGroup: "New Group",
    sharePin: "Share Location Pin",
    send: "Send"
  },
  hi: {
    dashboard: "डैशबोर्ड",
    outdoorMap: "कैंपस नक्शा",
    indoorNav: "इनडोर नेविगेशन",
    socialFeed: "कैंपस सोशल",
    messenger: "मैसेंजर",
    facultyDirectory: "संकाय निर्देशिका",
    umsPortal: "यूएमएस पोर्टल",
    searchPlaceholder: "भवन, ब्लॉक या कमरा खोजें (उदा. 38-405)...",
    welcome: "नमस्ते, एलेक्स देवगन",
    attendance: "उपस्थिति विवरण",
    attendanceWarning: "चेतावनी: अनिवार्य 75% उपस्थिति से कम",
    timetable: "छात्र समय सारणी",
    examSeating: "परीक्षा सीटिंग प्लान",
    rmsTickets: "आरएमएस सहायता टिकट",
    dutyLeave: "ड्यूटी लीव ट्रैकर",
    notices: "परिसर ई-सूचनाएं",
    navigateToRoom: "कमरे का रास्ता देखें",
    navigateToCabin: "केबिन का रास्ता देखें",
    walkHere: "यहाँ पैदल चलें",
    enterIndoor: "इनडोर नक्शा खोलें",
    stepFree: "सीढ़ी-रहित / व्हीलचेयर मार्ग",
    voiceGuide: "वॉयस गाइडेंस",
    darkMode: "डार्क मोड",
    loginTitle: "एलपीयू यूएमएस लॉगिन",
    logout: "लॉग आउट",
    createPost: "नई पोस्ट बनाएं",
    newGroup: "नया ग्रुप",
    sharePin: "लोकेशन पिन साझा करें",
    send: "भेजें"
  },
  pa: {
    dashboard: "ਡੈਸ਼ਬੋਰਡ",
    outdoorMap: "ਕੈਂਪਸ ਨਕਸ਼ਾ",
    indoorNav: "ਇਨਡੋਰ ਨੇਵੀਗੇਸ਼ਨ",
    socialFeed: "ਕੈਂਪਸ ਸੋਸ਼ਲ",
    messenger: "ਮੈਸੇਂਜਰ",
    facultyDirectory: "ਫੈਕਲਟੀ ਡਾਇਰੈਕਟਰੀ",
    umsPortal: "ਯੂਐਮਐਸ ਪੋਰਟਲ",
    searchPlaceholder: "ਮੰਜ਼ਿਲ, ਬਲਾਕ ਜਾਂ ਕਮਰਾ ਖੋਜੋ (ਜਿਵੇਂ 38-405)...",
    welcome: "ਸਤਿ ਸ਼੍ਰੀ ਅਕਾਲ, ਐਲੈਕਸ ਦੇਵਗਨ",
    attendance: "ਹਾਜ਼ਰੀ ਵੇਰਵਾ",
    attendanceWarning: "ਚੇਤਾਵਨੀ: ਲਾਜ਼ਮੀ 75% ਹਾਜ਼ਰੀ ਤੋਂ ਘੱਟ",
    timetable: "ਵਿਦਿਆਰਥੀ ਸਮਾਂ-ਸਾਰਣੀ",
    examSeating: "ਪ੍ਰੀਖਿਆ ਸੀਟਿੰਗ ਪਲਾਨ",
    rmsTickets: "ਆਰਐਮਐਸ ਸਹਾਇਤਾ ਟਿਕਟਾਂ",
    dutyLeave: "ਡਿਊਟੀ ਲੀਵ ਟਰੈਕਰ",
    notices: "ਕੈਂਪਸ ਈ-ਨੋਟਿਸ",
    navigateToRoom: "ਕਮਰੇ ਦਾ ਰਸਤਾ ਵੇਖੋ",
    navigateToCabin: "ਕੈਬਿਨ ਦਾ ਰਸਤਾ ਵੇਖੋ",
    walkHere: "ਇੱਥੇ ਪੈਦਲ ਚੱਲੋ",
    enterIndoor: "ਇਨਡੋਰ ਨਕਸ਼ਾ ਖੋਲ੍ਹੋ",
    stepFree: "ਪੌੜੀਆਂ-ਮੁਕਤ / ਵ੍ਹੀਲਚੇਅਰ ਰਸਤਾ",
    voiceGuide: "ਵੌਇਸ ਗਾਈਡੈਂਸ",
    darkMode: "ਡਾਰਕ ਮੋਡ",
    loginTitle: "ਐਲਪੀਯੂ ਯੂਐਮਐਸ ਲੌਗਇਨ",
    logout: "ਲੌਗ ਆਉਟ",
    createPost: "ਨਵੀਂ ਪੋਸਟ ਬਣਾਓ",
    newGroup: "ਨਵਾਂ ਗਰੁੱਪ",
    sharePin: "ਲੋਕੇਸ਼ਨ ਪਿੰਨ ਸਾਂਝਾ ਕਰੋ",
    send: "ਭੇਜੋ"
  }
};

// Export to window for browser access or Node export if present
if (typeof window !== "undefined") {
  window.LPU_DATA = {
    LPU_BRAND,
    CAMPUS_CENTER,
    CAMPUS_BOUNDS,
    campusLandmarks,
    campusRooms,
    findRoomByCode,
    facultyDirectory,
    currentStudent,
    enrolledCourses,
    studentTimetable,
    dutyLeaveRequests,
    examSeatingPlan,
    initialRmsTickets,
    translations
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    LPU_BRAND,
    CAMPUS_CENTER,
    CAMPUS_BOUNDS,
    campusLandmarks,
    campusRooms,
    findRoomByCode,
    facultyDirectory,
    currentStudent,
    enrolledCourses,
    studentTimetable,
    dutyLeaveRequests,
    examSeatingPlan,
    initialRmsTickets,
    translations
  };
}
