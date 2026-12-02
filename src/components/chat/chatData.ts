import { ChatThread, CampusContact, LocationCardPayload } from './types';
import { makeAvatarSvg, AVATARS } from '../social/socialData';

export const CHAT_AVATARS = {
  alex: AVATARS.alex,
  drSharma: makeAvatarSvg('AS', '#0F172A', '#EA580C'),
  profNeha: makeAvatarSvg('NK', '#7C3AED', '#DB2777'),
  aman: AVATARS.aman,
  simran: AVATARS.simran,
  priya: AVATARS.priya,
  rohan: AVATARS.rohan,
  groupK22GF: makeAvatarSvg('GF', '#EA580C', '#F59E0B', '💻'),
  groupAlpha: makeAvatarSvg('PA', '#2563EB', '#4F46E5', '🚀'),
  groupBH4: makeAvatarSvg('BH4', '#059669', '#0D9488', '🏠'),
  groupRobo: AVATARS.robotics
};

export const CHAT_PRESET_AVATARS = [
  CHAT_AVATARS.groupK22GF,
  CHAT_AVATARS.groupAlpha,
  CHAT_AVATARS.groupRobo,
  CHAT_AVATARS.groupBH4
];

export const CAMPUS_LOCATIONS_LIST: LocationCardPayload[] = [
  {
    title: 'Block 38 (School of CSE)',
    subtitle: 'Main Computing Labs, AI Research Hub & CSE HOD Cabins',
    coordinates: [31.2542, 75.7052],
    category: 'Academic'
  },
  {
    title: 'Uni-Mall Food Court',
    subtitle: 'Rooftop Cafeteria, Student Stationery & Essentials',
    coordinates: [31.2538, 75.7038],
    category: 'Shopping & Dining'
  },
  {
    title: 'Baldev Raj Mittal Unipolis',
    subtitle: 'Grand Open-Air Amphitheater • One World & Youth Vibe Arena',
    coordinates: [31.2545, 75.7028],
    category: 'Event Landmark'
  },
  {
    title: 'Robo Park',
    subtitle: 'Outdoor Robotics Testing Terrain & Drone Flight Zone',
    coordinates: [31.2555, 75.7045],
    category: 'Engineering Labs'
  },
  {
    title: 'Central Library',
    subtitle: '4-Storey Reading Hall, Digital E-Library & Discussion Rooms',
    coordinates: [31.2570, 75.7041],
    category: 'Study'
  },
  {
    title: 'Shanti Devi Mittal Auditorium',
    subtitle: '2500-Seater World-Class Acoustic Auditorium (Block 35)',
    coordinates: [31.2562, 75.7015],
    category: 'Auditorium'
  },
  {
    title: 'Boys Hostel BH-4',
    subtitle: 'Residential Complex, Sports Court & Night Canteen',
    coordinates: [31.2605, 75.7056],
    category: 'Residential'
  }
];

export const CAMPUS_CONTACTS: CampusContact[] = [
  {
    id: 'contact-hod',
    name: 'Dr. A. Sharma',
    role: 'Professor & HOD, School of CSE',
    department: 'School of Computer Science & Engineering',
    avatar: CHAT_AVATARS.drSharma,
    status: 'Available for student office hours (Cabin 38-402)',
    isFaculty: true,
    cabin: '38-402'
  },
  {
    id: 'contact-prof-neha',
    name: 'Prof. Neha Kaur',
    role: 'Assistant Professor, CSE',
    department: 'School of Computer Science & Engineering',
    avatar: CHAT_AVATARS.profNeha,
    status: 'Evaluating INT219 web projects',
    isFaculty: true,
    cabin: '38-314'
  },
  {
    id: 'contact-aman',
    name: 'Aman Verma',
    role: 'B.Tech CSE Year 3 • Sec K22GF',
    department: 'CSE',
    avatar: CHAT_AVATARS.aman,
    status: 'Working in Block 38 Mac Lab 405'
  },
  {
    id: 'contact-simran',
    name: 'Simranjit Singh',
    role: 'Robotics Club Lead • CSE Year 4',
    department: 'CSE & Robotics',
    avatar: CHAT_AVATARS.simran,
    status: 'Testing rover at Robo Park'
  },
  {
    id: 'contact-priya',
    name: 'Priya Patel',
    role: 'Class Representative • Sec K22GF',
    department: 'CSE',
    avatar: CHAT_AVATARS.priya,
    status: 'At Central Library 2nd Floor'
  },
  {
    id: 'contact-rohan',
    name: 'Rohan Deshmukh',
    role: 'Hostel Representative • BH-4',
    department: 'Mechanical',
    avatar: CHAT_AVATARS.rohan,
    status: 'BH-4 Table Tennis Room'
  }
];

export const INITIAL_CHAT_THREADS: ChatThread[] = [
  {
    id: 'chat-k22gf',
    type: 'group',
    name: 'CSE Sec K22GF',
    avatar: CHAT_AVATARS.groupK22GF,
    category: 'Academic',
    membersCount: 68,
    members: ['Alex Devgan', 'Priya Patel', 'Aman Verma', 'Prof. Neha Kaur', 'Dr. A. Sharma'],
    unreadCount: 3,
    isPinned: true,
    isMuted: false,
    statusText: '68 members • 4 online',
    lastMessage: {
      text: 'Tomorrow lecture for INT219 is shifted to Room 38-405.',
      timestamp: '11:42 AM',
      senderName: 'Priya Patel'
    },
    messages: [
      {
        id: 'm1',
        senderId: 'contact-priya',
        senderName: 'Priya Patel (CR)',
        senderAvatar: CHAT_AVATARS.priya,
        timestamp: '11:20 AM',
        rawTime: Date.now() - 3600000 * 2,
        text: 'Good morning everyone! Please check UMS timetable updates for PEA305 and INT219.',
        status: 'read',
        isOutgoing: false,
        reactions: { '👍': ['Alex Devgan', 'Aman Verma'] }
      },
      {
        id: 'm2',
        senderId: 'contact-aman',
        senderName: 'Aman Verma',
        senderAvatar: CHAT_AVATARS.aman,
        timestamp: '11:35 AM',
        rawTime: Date.now() - 3600000,
        text: 'Where is the presentation taking place? Block 38 or Block 34?',
        status: 'read',
        isOutgoing: false
      },
      {
        id: 'm3',
        senderId: 'user-alex',
        senderName: 'Alex Devgan',
        senderAvatar: CHAT_AVATARS.alex,
        timestamp: '11:38 AM',
        rawTime: Date.now() - 2400000,
        text: 'It is at Block 38 4th Floor! Here is the exact campus pin:',
        status: 'read',
        isOutgoing: true,
        locationPayload: {
          title: 'Block 38 (School of CSE)',
          subtitle: 'Room 38-405 • Mac & AI Research Lab',
          category: 'Academic'
        }
      },
      {
        id: 'm4',
        senderId: 'contact-priya',
        senderName: 'Priya Patel (CR)',
        senderAvatar: CHAT_AVATARS.priya,
        timestamp: '11:42 AM',
        rawTime: Date.now() - 1200000,
        text: 'Tomorrow lecture for INT219 is shifted to Room 38-405.',
        status: 'read',
        isOutgoing: false,
        reactions: { '🔥': ['Aman Verma'] }
      }
    ]
  },
  {
    id: 'chat-project-alpha',
    type: 'group',
    name: 'Project Team Alpha - Capstone',
    avatar: CHAT_AVATARS.groupAlpha,
    category: 'Project',
    membersCount: 4,
    members: ['Alex Devgan', 'Aman Verma', 'Simranjit Singh', 'Dr. A. Sharma'],
    unreadCount: 0,
    isPinned: true,
    isMuted: false,
    statusText: 'Alex, Aman, Simran, Dr. Sharma',
    lastMessage: {
      text: 'Dijkstra and A* benchmarks are looking great! 12ms computation time.',
      timestamp: '10:15 AM',
      senderName: 'Alex Devgan'
    },
    messages: [
      {
        id: 'p1',
        senderId: 'contact-hod',
        senderName: 'Dr. A. Sharma (Mentor)',
        senderAvatar: CHAT_AVATARS.drSharma,
        timestamp: '09:45 AM',
        rawTime: Date.now() - 7200000,
        text: 'Team, please ensure Section V of the B.Tech CSE Project Report includes the comparison table between Dijkstra and A* Search for multi-floor navigation.',
        status: 'read',
        isOutgoing: false,
        facultyPayload: {
          name: 'Dr. A. Sharma',
          designation: 'Professor & HOD, School of CSE',
          cabin: '38-402',
          block: 'Block 38',
          email: 'hod.cse@lpu.co.in'
        }
      },
      {
        id: 'p2',
        senderId: 'user-alex',
        senderName: 'Alex Devgan',
        senderAvatar: CHAT_AVATARS.alex,
        timestamp: '10:15 AM',
        rawTime: Date.now() - 3600000,
        text: 'Dijkstra and A* benchmarks are looking great! 12ms computation time with Euclidean distance heuristic.',
        status: 'read',
        isOutgoing: true
      }
    ]
  },
  {
    id: 'chat-bh4',
    type: 'group',
    name: 'Hostel BH-4 Boys',
    avatar: CHAT_AVATARS.groupBH4,
    category: 'Hostel',
    membersCount: 240,
    members: ['Alex Devgan', 'Rohan Deshmukh', 'Aman Verma'],
    unreadCount: 1,
    isPinned: false,
    isMuted: false,
    statusText: '240 residents • Active',
    lastMessage: {
      text: 'Night canteen special rolls are open till 1:30 AM tonight.',
      timestamp: 'Yesterday',
      senderName: 'Rohan Deshmukh'
    },
    messages: [
      {
        id: 'b1',
        senderId: 'contact-rohan',
        senderName: 'Rohan Deshmukh',
        senderAvatar: CHAT_AVATARS.rohan,
        timestamp: '11:10 PM',
        rawTime: Date.now() - 48000000,
        text: 'Night canteen special rolls are open till 1:30 AM tonight.',
        status: 'read',
        isOutgoing: false
      }
    ]
  },
  {
    id: 'chat-robotics',
    type: 'group',
    name: 'Robotics Club LPU',
    avatar: CHAT_AVATARS.groupRobo,
    category: 'Club',
    membersCount: 115,
    members: ['Alex Devgan', 'Simranjit Singh'],
    unreadCount: 0,
    isPinned: false,
    isMuted: false,
    statusText: '115 members • Robo Park Arena',
    lastMessage: {
      text: 'Meeting at Robo Park test arena at 4 PM for drone calibrations.',
      timestamp: 'Yesterday',
      senderName: 'Simranjit Singh'
    },
    messages: [
      {
        id: 'r1',
        senderId: 'contact-simran',
        senderName: 'Simranjit Singh',
        senderAvatar: CHAT_AVATARS.simran,
        timestamp: '04:15 PM',
        rawTime: Date.now() - 86400000,
        text: 'Meeting at Robo Park test arena at 4 PM for drone calibrations.',
        status: 'read',
        isOutgoing: false,
        locationPayload: {
          title: 'Robo Park',
          subtitle: 'Outdoor Robotics Testing Ground & Flight Zone',
          category: 'Engineering Labs'
        }
      }
    ]
  },
  {
    id: 'chat-dr-sharma',
    type: 'dm',
    name: 'Dr. A. Sharma (CSE HOD)',
    avatar: CHAT_AVATARS.drSharma,
    category: 'Direct',
    online: true,
    statusText: 'Online • Office Hours: 2:00 PM - 4:00 PM',
    unreadCount: 0,
    isPinned: true,
    isMuted: false,
    lastMessage: {
      text: 'Come to Cabin 38-402 at 2:30 PM with the project deck.',
      timestamp: '09:05 AM',
      senderName: 'Dr. A. Sharma'
    },
    messages: [
      {
        id: 's1',
        senderId: 'user-alex',
        senderName: 'Alex Devgan',
        senderAvatar: CHAT_AVATARS.alex,
        timestamp: '08:50 AM',
        rawTime: Date.now() - 14400000,
        text: 'Respected Sir, could we review the multi-floor graph traversal and indoor campus model during your office hours today?',
        status: 'read',
        isOutgoing: true
      },
      {
        id: 's2',
        senderId: 'contact-hod',
        senderName: 'Dr. A. Sharma',
        senderAvatar: CHAT_AVATARS.drSharma,
        timestamp: '09:05 AM',
        rawTime: Date.now() - 13200000,
        text: 'Come to Cabin 38-402 at 2:30 PM with the project deck.',
        status: 'read',
        isOutgoing: false,
        facultyPayload: {
          name: 'Dr. A. Sharma',
          designation: 'Professor & HOD, School of CSE',
          cabin: '38-402',
          block: 'Block 38',
          email: 'hod.cse@lpu.co.in'
        }
      }
    ]
  },
  {
    id: 'chat-prof-neha',
    type: 'dm',
    name: 'Prof. Neha Kaur',
    avatar: CHAT_AVATARS.profNeha,
    category: 'Direct',
    online: false,
    statusText: 'Last seen today at 11:30 AM',
    unreadCount: 0,
    isPinned: false,
    isMuted: false,
    lastMessage: {
      text: 'Good job on the INT219 frontend milestone Alex!',
      timestamp: 'Yesterday',
      senderName: 'Prof. Neha Kaur'
    },
    messages: [
      {
        id: 'n1',
        senderId: 'contact-prof-neha',
        senderName: 'Prof. Neha Kaur',
        senderAvatar: CHAT_AVATARS.profNeha,
        timestamp: '02:40 PM',
        rawTime: Date.now() - 86400000,
        text: 'Good job on the INT219 frontend milestone Alex! The UI adheres to clean Figma specs.',
        status: 'read',
        isOutgoing: false
      }
    ]
  },
  {
    id: 'chat-aman',
    type: 'dm',
    name: 'Aman Verma',
    avatar: CHAT_AVATARS.aman,
    category: 'Direct',
    online: true,
    statusText: 'Online',
    unreadCount: 0,
    isPinned: false,
    isMuted: false,
    lastMessage: {
      text: 'Let us grab lunch at Uni-Mall after lab!',
      timestamp: '12:05 PM',
      senderName: 'Aman Verma'
    },
    messages: [
      {
        id: 'a1',
        senderId: 'contact-aman',
        senderName: 'Aman Verma',
        senderAvatar: CHAT_AVATARS.aman,
        timestamp: '12:05 PM',
        rawTime: Date.now() - 1800000,
        text: 'Let us grab lunch at Uni-Mall after lab!',
        status: 'read',
        isOutgoing: false
      }
    ]
  }
];
