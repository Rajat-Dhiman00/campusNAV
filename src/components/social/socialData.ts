import { Story, Post, UserProfile } from './types';

function toSvgDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

export function makeAvatarSvg(initials: string, c1: string, c2: string, emoji?: string): string {
  const label = emoji || initials;
  return toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      <rect width="120" height="120" rx="60" fill="url(#g)"/>
      <circle cx="96" cy="24" r="18" fill="rgba(255,255,255,0.14)"/>
      <circle cx="24" cy="96" r="24" fill="rgba(255,255,255,0.10)"/>
      <text x="60" y="68" text-anchor="middle" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="${emoji ? '44' : '38'}" font-weight="800" fill="#ffffff">${label}</text>
    </svg>
  `);
}

export function makeSceneSvg(
  title: string,
  subtitle: string,
  c1: string,
  c2: string,
  accent: string,
  motif: 'fest' | 'code' | 'sunset' | 'drone' | 'library' | 'auditorium' | 'campus'
): string {
  let shapes = '';
  if (motif === 'fest') {
    shapes = `
      <circle cx="140" cy="110" r="95" fill="rgba(255,255,255,0.12)"/>
      <circle cx="660" cy="95" r="75" fill="rgba(255,255,255,0.10)"/>
      <path d="M0 320 Q 200 240 400 300 T 800 280 L 800 450 L 0 450 Z" fill="rgba(15,23,42,0.35)"/>
      <polygon points="400,70 422,126 480,126 434,160 452,216 400,182 348,216 366,160 320,126 378,126" fill="${accent}" opacity="0.9"/>
      <rect x="110" y="295" width="72" height="110" rx="8" fill="rgba(255,255,255,0.18)"/>
      <rect x="615" y="285" width="72" height="120" rx="8" fill="rgba(255,255,255,0.18)"/>
    `;
  } else if (motif === 'code') {
    shapes = `
      <rect x="90" y="70" width="620" height="300" rx="18" fill="rgba(15,23,42,0.78)" stroke="rgba(255,255,255,0.18)" stroke-width="2"/>
      <circle cx="122" cy="98" r="7" fill="#ef4444"/>
      <circle cx="146" cy="98" r="7" fill="#f59e0b"/>
      <circle cx="170" cy="98" r="7" fill="#10b981"/>
      <rect x="122" y="132" width="180" height="14" rx="7" fill="${accent}"/>
      <rect x="148" y="164" width="290" height="12" rx="6" fill="rgba(255,255,255,0.65)"/>
      <rect x="148" y="192" width="220" height="12" rx="6" fill="#38bdf8"/>
      <rect x="148" y="220" width="340" height="12" rx="6" fill="rgba(255,255,255,0.45)"/>
      <rect x="122" y="254" width="140" height="14" rx="7" fill="#34d399"/>
      <rect x="520" y="130" width="150" height="150" rx="16" fill="rgba(249,115,22,0.2)" stroke="${accent}" stroke-width="2"/>
      <text x="595" y="216" text-anchor="middle" font-family="monospace" font-size="36" font-weight="800" fill="${accent}">&lt;/&gt;</text>
    `;
  } else if (motif === 'sunset') {
    shapes = `
      <circle cx="560" cy="145" r="78" fill="#fde047" opacity="0.9"/>
      <circle cx="560" cy="145" r="108" fill="#fde047" opacity="0.22"/>
      <path d="M0 290 L180 230 L320 275 L520 220 L800 285 L800 450 L0 450 Z" fill="rgba(15,23,42,0.45)"/>
      <rect x="90" y="240" width="90" height="140" rx="6" fill="rgba(15,23,42,0.65)"/>
      <rect x="200" y="260" width="110" height="120" rx="6" fill="rgba(15,23,42,0.58)"/>
      <rect x="610" y="250" width="105" height="130" rx="6" fill="rgba(15,23,42,0.65)"/>
    `;
  } else if (motif === 'drone') {
    shapes = `
      <circle cx="400" cy="190" r="130" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)" stroke-dasharray="8 8" stroke-width="2"/>
      <line x1="280" y1="150" x2="520" y2="230" stroke="#e2e8f0" stroke-width="8" stroke-linecap="round"/>
      <line x1="280" y1="230" x2="520" y2="150" stroke="#e2e8f0" stroke-width="8" stroke-linecap="round"/>
      <ellipse cx="280" cy="150" rx="46" ry="12" fill="${accent}" opacity="0.85"/>
      <ellipse cx="520" cy="150" rx="46" ry="12" fill="${accent}" opacity="0.85"/>
      <ellipse cx="280" cy="230" rx="46" ry="12" fill="${accent}" opacity="0.85"/>
      <ellipse cx="520" cy="230" rx="46" ry="12" fill="${accent}" opacity="0.85"/>
      <rect x="366" y="166" width="68" height="48" rx="14" fill="#0f172a" stroke="#ffffff" stroke-width="3"/>
      <circle cx="400" cy="190" r="10" fill="#38bdf8"/>
    `;
  } else if (motif === 'library') {
    shapes = `
      <rect x="110" y="80" width="580" height="270" rx="16" fill="rgba(15,23,42,0.38)"/>
      <rect x="145" y="120" width="38" height="160" rx="5" fill="#f97316"/>
      <rect x="192" y="135" width="34" height="145" rx="5" fill="#38bdf8"/>
      <rect x="235" y="110" width="42" height="170" rx="5" fill="#facc15"/>
      <rect x="286" y="140" width="36" height="140" rx="5" fill="#34d399"/>
      <rect x="331" y="125" width="40" height="155" rx="5" fill="#fb7185"/>
      <rect x="430" y="130" width="220" height="150" rx="12" fill="rgba(255,255,255,0.16)"/>
      <line x1="460" y1="170" x2="620" y2="170" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
      <line x1="460" y1="200" x2="590" y2="200" stroke="rgba(255,255,255,0.7)" stroke-width="6" stroke-linecap="round"/>
      <line x1="460" y1="230" x2="560" y2="230" stroke="rgba(255,255,255,0.5)" stroke-width="6" stroke-linecap="round"/>
    `;
  } else {
    shapes = `
      <circle cx="640" cy="100" r="90" fill="rgba(255,255,255,0.12)"/>
      <rect x="140" y="120" width="520" height="210" rx="16" fill="rgba(15,23,42,0.38)"/>
      <polygon points="400,70 620,145 180,145" fill="${accent}" opacity="0.88"/>
      <rect x="220" y="165" width="75" height="125" rx="6" fill="rgba(255,255,255,0.22)"/>
      <rect x="362" y="165" width="75" height="125" rx="6" fill="rgba(255,255,255,0.28)"/>
      <rect x="505" y="165" width="75" height="125" rx="6" fill="rgba(255,255,255,0.22)"/>
    `;
  }

  return toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#bg)"/>
      ${shapes}
      <rect x="0" y="340" width="800" height="110" fill="rgba(15,23,42,0.72)"/>
      <text x="40" y="388" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="26" font-weight="800" fill="#ffffff">${title}</text>
      <text x="40" y="420" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="16" font-weight="500" fill="#fdba74">${subtitle}</text>
    </svg>
  `);
}

export const AVATARS = {
  alex: makeAvatarSvg('AD', '#F37021', '#EA580C'),
  oneWorld: makeAvatarSvg('OW', '#EC4899', '#F97316', '🌍'),
  codingClub: makeAvatarSvg('CC', '#2563EB', '#4F46E5', '💻'),
  youthVibe: makeAvatarSvg('YV', '#8B5CF6', '#EC4899', '✨'),
  oasis: makeAvatarSvg('OA', '#0EA5E9', '#6366F1', '🎭'),
  council: makeAvatarSvg('SC', '#0F172A', '#EA580C', '📢'),
  robotics: makeAvatarSvg('RC', '#10B981', '#0D9488', '🤖'),
  aman: makeAvatarSvg('AV', '#0284C7', '#2563EB'),
  simran: makeAvatarSvg('SS', '#059669', '#10B981'),
  priya: makeAvatarSvg('PP', '#D946EF', '#9333EA'),
  rohan: makeAvatarSvg('RD', '#EA580C', '#D97706'),
  tanya: makeAvatarSvg('TG', '#E11D48', '#FB7185')
};

export const SCENES = {
  unipolis: makeSceneSvg('One World Fest 2026', 'Baldev Raj Mittal Unipolis · 50+ Cultural Pavilions', '#9A3412', '#EC4899', '#FACC15', 'fest'),
  block38: makeSceneSvg('Block 38 · School of CSE', 'CodeSprint 24h Hackathon · Mac & AI Labs', '#1E3A8A', '#0F172A', '#F97316', 'code'),
  uniMall: makeSceneSvg('Uni-Mall Rooftop Sunset', 'LPU Shopping Arcade & Food Court Terrace', '#7C2D12', '#DB2777', '#FDE047', 'sunset'),
  roboPark: makeSceneSvg('Robo Park Drone Trials', 'Autonomous Quadcopter & Rover Arena', '#064E3B', '#0F766E', '#38BDF8', 'drone'),
  library: makeSceneSvg('Central Library · Floor 2', '24x7 Digital Reading Hall & Study Pods', '#312E81', '#1E293B', '#F97316', 'library'),
  auditorium: makeSceneSvg('Shanti Devi Mittal Auditorium', 'Block 35 · OASIS Theatre & Cultural Night', '#4C1D95', '#BE185D', '#FBBF24', 'auditorium'),
  campusPlaza: makeSceneSvg('Student Council Lounge', 'Uni-Mall Wi-Fi 6 Hub & Charging Docks', '#0F172A', '#EA580C', '#38BDF8', 'campus')
};

export const PRESET_CAMPUS_PHOTOS = [
  {
    label: 'One World Fest',
    url: SCENES.unipolis,
    location: 'Baldev Raj Mittal Unipolis'
  },
  {
    label: 'Block 38 Tech Lab',
    url: SCENES.block38,
    location: 'Block 38 (School of CSE)'
  },
  {
    label: 'Uni-Mall Rooftop',
    url: SCENES.uniMall,
    location: 'Uni-Mall'
  },
  {
    label: 'Robo Park Arena',
    url: SCENES.roboPark,
    location: 'Robo Park'
  },
  {
    label: 'Central Library',
    url: SCENES.library,
    location: 'Central Library'
  }
];

export const LPU_LOCATIONS = [
  'Uni-Mall',
  'Block 38 (School of CSE)',
  'Baldev Raj Mittal Unipolis',
  'Robo Park',
  'Central Library',
  'Block 34 (Academic Block)',
  'Shanti Devi Mittal Auditorium',
  'Boys Hostel BH-4',
  'Main Gate 1',
  'University Hospital'
];

export const POPULAR_HASHTAGS = [
  '#LPU',
  '#OneWorld',
  '#YouthVibe',
  '#CampusLife',
  '#Block38',
  '#UniMall',
  '#CodingClub',
  '#RoboPark',
  '#HostelDiaries',
  '#EngineeringVibes'
];

export const INITIAL_STORIES: Story[] = [
  {
    id: 'story-1',
    clubName: 'One World Fest',
    clubHandle: 'oneworld.lpu',
    avatar: AVATARS.oneWorld,
    verified: true,
    hasUnseen: true,
    timestamp: '2h ago',
    mediaUrl: SCENES.unipolis,
    caption: '🌍 Flags of 50+ nations dancing together at Baldev Raj Mittal Unipolis! The grand One World 2026 rehearsal is underway!',
    badge: 'Mega Fest'
  },
  {
    id: 'story-2',
    clubName: 'Coding Club LPU',
    clubHandle: 'codingclub_lpu',
    avatar: AVATARS.codingClub,
    verified: true,
    hasUnseen: true,
    timestamp: '4h ago',
    mediaUrl: SCENES.block38,
    caption: '💻 24-Hour Campus Hackathon starting this Saturday at Block 38 Mac Labs! 500+ participants registered!',
    badge: 'Club Lead'
  },
  {
    id: 'story-3',
    clubName: 'Youth Vibe',
    clubHandle: 'youthvibe.official',
    avatar: AVATARS.youthVibe,
    verified: true,
    hasUnseen: true,
    timestamp: '5h ago',
    mediaUrl: SCENES.auditorium,
    caption: '✨ The stage is set! Star night artist reveals coming tomorrow at 6 PM. Guess who is coming?',
    badge: 'Cultural'
  },
  {
    id: 'story-4',
    clubName: 'OASIS Cultural',
    clubHandle: 'oasis_lpu',
    avatar: AVATARS.oasis,
    verified: true,
    hasUnseen: false,
    timestamp: '7h ago',
    mediaUrl: SCENES.auditorium,
    caption: '🎭 Shanti Devi Mittal Auditorium theatre night auditions wrapped up! Congratulations to the shortlisted cast!',
    badge: 'Arts'
  },
  {
    id: 'story-5',
    clubName: 'Student Council',
    clubHandle: 'studentcouncil.lpu',
    avatar: AVATARS.council,
    verified: true,
    hasUnseen: false,
    timestamp: '9h ago',
    mediaUrl: SCENES.campusPlaza,
    caption: '📢 Uni-Mall student lounge renovated with 40 new charging docks and high-speed Wi-Fi 6 access points.',
    badge: 'Official'
  },
  {
    id: 'story-6',
    clubName: 'Robotics Club',
    clubHandle: 'robotics_lpu',
    avatar: AVATARS.robotics,
    verified: true,
    hasUnseen: false,
    timestamp: '11h ago',
    mediaUrl: SCENES.roboPark,
    caption: '🤖 Testing our all-terrain rover at Robo Park today! Obstacle detection running with 99.4% precision!',
    badge: 'Tech'
  }
];

export const INITIAL_POSTS: Post[] = [
  {
    id: 'post-1',
    authorName: 'One World Fest 2026',
    authorHandle: 'oneworld.lpu',
    authorAvatar: AVATARS.oneWorld,
    badge: 'Annual Fest',
    verified: true,
    timestamp: '25m ago',
    location: 'Baldev Raj Mittal Unipolis',
    caption: 'Over 50 international cultural pavilions are taking shape across the Unipolis! Witness world cuisines, traditional apparel, and live acoustic music all under one roof this week! 🌍✨ Drop a comment if your department has a stall ready! #OneWorld #LPU #CampusLife',
    hashtags: ['#OneWorld', '#LPU', '#CampusLife', '#Unipolis'],
    imageUrl: SCENES.unipolis,
    imageAlt: 'One World cultural festival stage at LPU Unipolis',
    likesCount: 342,
    commentsCount: 2,
    isLiked: false,
    isSaved: false,
    comments: [
      {
        id: 'c1-1',
        authorName: 'Aman Verma',
        authorHandle: 'aman.cse',
        authorAvatar: AVATARS.aman,
        timestamp: '18m ago',
        text: 'The Bhutan and African pavilions look breathtaking! Setting up our CSE AI kiosk right next to Pavilion B.',
        likes: 14,
        isLiked: false
      },
      {
        id: 'c1-2',
        authorName: 'Simranjit Singh',
        authorHandle: 'simran.robo',
        authorAvatar: AVATARS.simran,
        timestamp: '12m ago',
        text: 'Robo Club will be conducting live drone photography over the main amphitheater! See you all there.',
        likes: 8,
        isLiked: false
      }
    ]
  },
  {
    id: 'post-2',
    authorName: 'Coding Club LPU',
    authorHandle: 'codingclub_lpu',
    authorAvatar: AVATARS.codingClub,
    badge: 'Club Lead',
    verified: true,
    timestamp: '1h ago',
    location: 'Block 38 (School of CSE)',
    caption: 'Late night sprint at Block 38 4th Floor labs! Preparing the evaluation sandbox for CodeSprint 2026. Free pizza for participants sponsored by Uni-Mall food court! 🍕💻 Join via Campus Connect! #Block38 #CodingClub #LPU',
    hashtags: ['#Block38', '#CodingClub', '#LPU', '#HackathonLPU'],
    imageUrl: SCENES.block38,
    imageAlt: 'Students coding together in Block 38 computer lab',
    likesCount: 519,
    commentsCount: 2,
    isLiked: true,
    isSaved: true,
    comments: [
      {
        id: 'c2-1',
        authorName: 'Priya Patel',
        authorHandle: 'priya_k22',
        authorAvatar: AVATARS.priya,
        timestamp: '45m ago',
        text: 'Are the Mac labs open throughout the night for teams?',
        likes: 5,
        isLiked: false
      },
      {
        id: 'c2-2',
        authorName: 'Coding Club LPU',
        authorHandle: 'codingclub_lpu',
        authorAvatar: AVATARS.codingClub,
        timestamp: '30m ago',
        text: '@priya_k22 Yes! HOD CSE Dr. Sharma approved special night pass access for all registered teams.',
        likes: 19,
        isLiked: true
      }
    ]
  },
  {
    id: 'post-3',
    authorName: 'Alex Devgan',
    authorHandle: 'alex.devgan',
    authorAvatar: AVATARS.alex,
    badge: 'CSE Sec K22GF',
    verified: true,
    timestamp: '3h ago',
    location: 'Uni-Mall',
    caption: 'Golden hour rooftop views from Uni-Mall after submitting INT219 web dev assignments! The campus breeze is unmatched today. 🌅 Anyone heading to Central Library for PEA305 prep? #UniMall #CampusLife #LPU',
    hashtags: ['#UniMall', '#CampusLife', '#SunsetVibes', '#LPU'],
    imageUrl: SCENES.uniMall,
    imageAlt: 'Sunset view over LPU Uni-Mall terrace',
    likesCount: 184,
    commentsCount: 1,
    isLiked: false,
    isSaved: false,
    comments: [
      {
        id: 'c3-1',
        authorName: 'Tanya Gupta',
        authorHandle: 'tanya_g',
        authorAvatar: AVATARS.tanya,
        timestamp: '2h ago',
        text: 'Save a table on 2nd floor library! We will be there by 5:30 PM.',
        likes: 3,
        isLiked: false
      }
    ]
  },
  {
    id: 'post-4',
    authorName: 'Robotics Club LPU',
    authorHandle: 'robotics_lpu',
    authorAvatar: AVATARS.robotics,
    badge: 'Tech Society',
    verified: true,
    timestamp: '6h ago',
    location: 'Robo Park',
    caption: 'First test drive of our quadcopter drone prototype completed with autonomous waypoint navigation at Robo Park! Thanks to EEE & Mechanical depts for fabrication lab support! 🚀🔥 #RoboPark #RoboticsClub #EngineeringVibes',
    hashtags: ['#RoboPark', '#RoboticsClub', '#EngineeringVibes', '#LPU'],
    imageUrl: SCENES.roboPark,
    imageAlt: 'Drone testing flight at LPU Robo Park',
    likesCount: 420,
    commentsCount: 0,
    isLiked: false,
    isSaved: false,
    comments: []
  }
];

export const CURRENT_USER: UserProfile = {
  id: 'user-alex',
  name: 'Alex Devgan',
  handle: 'alex.devgan',
  avatar: AVATARS.alex,
  regNo: '12204892',
  department: 'B.Tech Computer Science & Engineering (Sec K22GF)',
  hostel: 'Boys Hostel BH-4 (Room 412)',
  bio: "B.Tech CSE '26 | Full-Stack & Indoor Graphs 🚀 | Lead Developer for LPU Connect | Robotics & Photography enthusiast | Meet me at Block 38 or Uni-Mall! 📍",
  followersCount: 842,
  followingCount: 430,
  postsCount: 1,
  posts: [INITIAL_POSTS[2]],
  savedPostIds: ['post-2']
};

export const AUTHOR_DIRECTORY: Record<string, Omit<UserProfile, 'posts' | 'savedPostIds' | 'postsCount'>> = {
  'alex.devgan': {
    id: CURRENT_USER.id,
    name: CURRENT_USER.name,
    handle: CURRENT_USER.handle,
    avatar: CURRENT_USER.avatar,
    regNo: CURRENT_USER.regNo,
    department: CURRENT_USER.department,
    hostel: CURRENT_USER.hostel,
    bio: CURRENT_USER.bio,
    followersCount: CURRENT_USER.followersCount,
    followingCount: CURRENT_USER.followingCount
  },
  'oneworld.lpu': {
    id: 'club-oneworld',
    name: 'One World Fest 2026',
    handle: 'oneworld.lpu',
    avatar: AVATARS.oneWorld,
    regNo: 'ORG-LPU-01',
    department: 'Division of International Affairs & Cultural Societies',
    hostel: 'Baldev Raj Mittal Unipolis',
    bio: 'Official handle for LPU One World — celebrating 50+ nations, cultures, cuisines, and performances on campus.',
    followersCount: 14200,
    followingCount: 64
  },
  'codingclub_lpu': {
    id: 'club-coding',
    name: 'Coding Club LPU',
    handle: 'codingclub_lpu',
    avatar: AVATARS.codingClub,
    regNo: 'TECH-CSE-38',
    department: 'School of Computer Science & Engineering',
    hostel: 'Block 38 · Innovation Studio',
    bio: 'Official developer & competitive programming collective at Block 38. Weekly contests, CodeSprint hackathons & open-source.',
    followersCount: 5420,
    followingCount: 120
  },
  'robotics_lpu': {
    id: 'club-robotics',
    name: 'Robotics Club LPU',
    handle: 'robotics_lpu',
    avatar: AVATARS.robotics,
    regNo: 'ROBO-LAB-09',
    department: 'School of Electronics & Mechanical Engineering',
    hostel: 'Robo Park & Fabrication Lab',
    bio: 'Autonomous drones, Mars rovers, ROS2 navigation, and hardware tinkering at LPU Robo Park.',
    followersCount: 3180,
    followingCount: 92
  },
  'rohan_d': {
    id: 'user-rohan',
    name: 'Rohan Deshmukh',
    handle: 'rohan_d',
    avatar: AVATARS.rohan,
    regNo: '12206341',
    department: 'B.Tech Mechanical Engineering',
    hostel: 'Boys Hostel BH-4',
    bio: 'BH-4 Hostel Representative | Formula Student chassis builder & campus photographer.',
    followersCount: 615,
    followingCount: 380
  }
};

export function getProfileForAuthor(
  handle: string,
  fallbackPost: Post | undefined,
  allPosts: Post[]
): UserProfile {
  const authorPosts = allPosts.filter((p) => p.authorHandle === handle);
  const directoryEntry = AUTHOR_DIRECTORY[handle];
  if (directoryEntry) {
    return {
      ...directoryEntry,
      postsCount: authorPosts.length,
      posts: authorPosts,
      savedPostIds: handle === CURRENT_USER.handle ? allPosts.filter((p) => p.isSaved).map((p) => p.id) : []
    };
  }
  return {
    id: `author-${handle}`,
    name: fallbackPost?.authorName || handle,
    handle,
    avatar: fallbackPost?.authorAvatar || AVATARS.alex,
    regNo: fallbackPost?.badge || 'LPU Member',
    department: fallbackPost?.location || 'Lovely Professional University',
    hostel: 'LPU Campus Community',
    bio: `Active contributor on LPU Connect (${fallbackPost?.badge || 'Campus Member'}).`,
    followersCount: 280,
    followingCount: 195,
    postsCount: authorPosts.length,
    posts: authorPosts,
    savedPostIds: []
  };
}
