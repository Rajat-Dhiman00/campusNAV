/**
 * LPU Campus Connect - Global Type Definitions
 * Covers Academic UMS, Indoor/Outdoor Navigation, Social Feed, Messenger, and Multilingual Engine.
 */

// ==========================================
// 1. Navigation & App Shell
// ==========================================

export type Page =
  | "home"
  | "map"
  | "indoor"
  | "academic"
  | "social"
  | "groups"
  | "directory"
  | "services"
  | "profile"
  | "notices"
  | "admin";

export type LanguageCode = "en" | "hi" | "pa";

export interface Coordinates {
  lat: number;
  lng: number;
}

export type LandmarkCategory =
  | "Academic"
  | "Hostel"
  | "Dining"
  | "Auditorium"
  | "Library"
  | "Healthcare"
  | "Sports"
  | "Administrative"
  | "Retail"
  | "Gate"
  | "Study";

export interface CampusLandmark {
  id: string;
  name: string;
  code: string;
  category: LandmarkCategory;
  block: string;
  description: string;
  lat: number;
  lng: number;
  distance?: string;
  walkTime?: string;
  imageUrl?: string;
  tags: string[];
  floors?: number;
  popularRooms?: string[];
  hasIndoorMap?: boolean;
  operatingHours?: string;
  contactNumber?: string;
}

// Backward-compatible Place type
export interface Place {
  id: string;
  name: string;
  category: string;
  description: string;
  lat: number;
  lng: number;
  block?: string;
  distance?: string;
  walkTime?: string;
  code?: string;
  hasIndoorMap?: boolean;
}

// ==========================================
// 2. Indoor Navigation & Floor Graph
// ==========================================

export type IndoorNodeType =
  | "entrance"
  | "corridor"
  | "classroom"
  | "lab"
  | "faculty-cabin"
  | "stair"
  | "elevator"
  | "ramp"
  | "washroom"
  | "water"
  | "auditorium"
  | "cafeteria";

export interface IndoorNode {
  id: string;
  buildingId: string;
  floor: number;
  x: number;
  y: number;
  type: IndoorNodeType;
  label: string;
  roomId?: string;
  accessible: boolean;
  description?: string;
}

export type MovementType = "corridor" | "stairs" | "elevator" | "ramp";

export interface IndoorEdge {
  from: string;
  to: string;
  distance: number; // in meters
  type: MovementType;
  accessible: boolean;
  bidirectional?: boolean;
}

export interface IndoorBuilding {
  id: string;
  name: string;
  code: string;
  landmarkId: string;
  floors: {
    floorNumber: number;
    name: string;
    description: string;
  }[];
  defaultStartNodeId: string;
}

export interface NavigationRouteStep {
  instruction: string;
  floor: number;
  fromNode: string;
  toNode: string;
  distance: number;
  type: MovementType;
  icon?: string;
}

export interface PathfindingResult {
  algorithm: "dijkstra" | "astar";
  path: string[];
  nodesExplored: number;
  totalDistance: number;
  executionTimeMs: number;
  steps: NavigationRouteStep[];
  floorTransitions: {
    fromFloor: number;
    toFloor: number;
    atNode: string;
    via: "stairs" | "elevator";
  }[];
}

export interface AlgorithmBenchmark {
  algorithm: "Dijkstra" | "A* (A-Star)";
  pathLength: number;
  nodesVisited: number;
  computationTimeMs: number;
  optimality: "Optimal (100%)" | "Heuristic Optimal";
  notes: string;
}

export interface CampusRoom {
  id: string; // e.g. "38-405"
  name: string; // e.g. "Operating Systems Lab / Rm 405"
  buildingCode: string; // "38"
  buildingName: string; // "Block 38 (School of CSE)"
  floor: number; // 4
  roomNumber: string; // "405"
  type: "classroom" | "lab" | "faculty-cabin" | "auditorium" | "washroom" | "admin";
  capacity?: number;
  occupant?: string;
  equipment?: string[];
  landmarkId: string;
  nodeId: string;
}

// ==========================================
// 3. Faculty Directory
// ==========================================

export interface FacultyMember {
  id: string | number;
  name: string;
  designation: string;
  role: string;
  department: string;
  school: string;
  cabinCode: string; // e.g. "38-402"
  office: string; // e.g. "Block 38 · Cabin 402"
  email: string;
  phone?: string;
  officeHours: string;
  hours: string; // backward compat
  qualifications: string;
  specialization: string[];
  researchAreas?: string[];
  avatar: string;
  avatarColor: string;
  lat: number;
  lng: number;
  landmarkId: string;
  nodeId?: string;
}

// Backward-compatible Profile
export interface FacultyProfile extends FacultyMember {
  dept?: string;
  degree?: string;
  initials?: string;
}

// ==========================================
// 4. Academic Hub & UMS (ums.lpu.in)
// ==========================================

export interface StudentProfile {
  regNo: string; // e.g. "12204892"
  name: string;
  program: string;
  specialization?: string;
  section: string; // e.g. "K22GF"
  rollNo: string; // e.g. "RK22GFB42"
  currentSemester: number;
  batch: string;
  cgpa: number;
  tgpa: number;
  overallAttendance: number;
  hostel: string;
  mentorName: string;
  mentorCabin: string;
  avatar: string;
}

export interface CourseAttendance {
  attended: number;
  total: number;
  percentage: number;
  status: "safe" | "warning" | "critical";
  classesNeededFor75: number;
}

export interface Course {
  code: string; // e.g. "CSE316"
  name: string; // e.g. "Operating Systems"
  credits: number;
  type: "Theory" | "Practical" | "Elective" | "Soft Skills";
  facultyName: string;
  facultyCabin: string;
  attendance: CourseAttendance;
  syllabusUrl?: string;
}

export interface TimetableSlot {
  id: string;
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday";
  startTime: string; // "09:00 AM"
  endTime: string; // "10:00 AM"
  timeFormatted: string; // "09:00 - 10:00 AM"
  courseCode: string; // "CSE316"
  courseName: string; // "Operating Systems"
  type: "lecture" | "lab" | "tutorial";
  roomCode: string; // "38-405"
  buildingCode: string; // "38"
  facultyName: string;
  facultyCabin: string;
  attendancePct: number;
}

export interface AcademicNotice {
  id: string;
  title: string;
  category: "Examination" | "Academic" | "Placement" | "Events" | "Hostel" | "General";
  publishedBy: string;
  date: string;
  urgency: "high" | "medium" | "low";
  content: string;
  attachmentUrl?: string;
  isPinned?: boolean;
}

export interface DutyLeaveRequest {
  id: string;
  date: string;
  reason: string;
  eventName: string;
  status: "approved" | "pending" | "rejected";
  courseCodes: string[];
  appliedDate: string;
}

export interface ExamSeat {
  id: string;
  courseCode: string;
  courseName: string;
  examType: "Mid-Term" | "End-Term" | "Practical";
  examDate: string;
  examTime: string;
  roomCode: string; // e.g. "38-405", "34-201", "35-101"
  buildingCode: string; // e.g. "38", "34", "35"
  buildingName: string;
  floor: number;
  seatNumber: string; // e.g. "Row B · Seat 14"
  reportingTime: string;
  invigilator?: string;
}

export interface RmsTicket {
  id: string; // e.g. "RMS-2026-1042"
  category: "Academic" | "Hostel" | "IT & Wi-Fi" | "Examination" | "Accounts & Fee" | "Transport";
  subject: string;
  description: string;
  status: "Open" | "In Progress" | "Resolved";
  priority: "Normal" | "High" | "Urgent";
  createdAt: string;
  updatedAt: string;
  assignedTo: string;
  responseNote?: string;
}

export interface AuthSession {
  isAuthenticated: boolean;
  regNo: string;
  name: string;
  role: "student" | "faculty" | "admin";
  section?: string;
  program?: string;
  department?: string;
  avatar: string;
  loginAt: string;
}

export interface IndoorClosure {
  id: string;
  targetType: "node" | "edge";
  targetId: string;
  buildingId: string;
  reason: string;
  isClosed: boolean;
  updatedAt: string;
}

// ==========================================
// 5. Social Feed & Stories
// ==========================================

export interface CampusStory {
  id: string;
  title: string;
  author: string;
  avatar: string;
  avatarColor: string;
  category: string;
  timeAgo: string;
  imageUrl?: string;
  description: string;
  locationName: string;
  likesCount: number;
  isViewed?: boolean;
}

export interface PostComment {
  id: string;
  author: string;
  avatar: string;
  text: string;
  time: string;
}

export interface SocialPost {
  id: string;
  authorName: string;
  authorRegNo?: string;
  authorAvatar: string;
  authorRole: string;
  timeAgo: string;
  location: string;
  content: string;
  imageUrl?: string;
  tags: string[];
  likes: number;
  commentsCount: number;
  shares: number;
  isLiked?: boolean;
  isSaved?: boolean;
  comments: PostComment[];
}

// ==========================================
// 6. Messenger & Chat Groups
// ==========================================

export interface ChatGroup {
  id: string;
  name: string;
  category: "Batch" | "Club" | "Hostel" | "Department" | "Project";
  description: string;
  avatar: string;
  color: string;
  membersCount: number;
  members?: number; // backward compat
  unreadCount: number;
  unread?: number; // backward compat
  tag: string;
  lastMessage: string;
  lastMessageTime: string;
  badge?: string;
}

export type CampusGroup = ChatGroup;

export interface DirectMessageThread {
  id: string;
  participant: {
    id: string;
    name: string;
    regNo?: string;
    role: string;
    avatar: string;
    status: "online" | "offline" | "busy";
  };
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
}

export interface ChatMessage {
  id: string | number;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  time: string;
  isIncoming: boolean;
  incoming?: boolean; // backward compat
  attachment?: {
    type: "image" | "file" | "location";
    url?: string;
    name?: string;
    roomCode?: string;
    landmarkId?: string;
  };
}

// ==========================================
// 7. Campus Services & Amenities
// ==========================================

export interface CampusService {
  id: string;
  name: string;
  category: string;
  icon: string;
  description: string;
  operatingHours: string;
  hours?: string; // backward compat
  location: string;
  loc?: string; // backward compat
  landmarkId: string;
  contactNumber: string;
  contact?: string; // backward compat
  email?: string;
  emergencyLevel?: "emergency" | "standard";
}

// ==========================================
// 8. Trilingual UI Dictionary
// ==========================================

export interface TranslationDictionary {
  [key: string]: {
    en: string;
    hi: string;
    pa: string;
  };
}
