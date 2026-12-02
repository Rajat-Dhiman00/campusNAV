/**
 * LPU Campus Connect — Standalone Full-Parity Desktop & Web Application Controller
 * Zero-install offline-capable build syncing all P0+P1 modules:
 * - Auth / Role Switcher & Dark Mode + EN/HI/PA Trilingual Engine
 * - UMS Academic Hub (Timetable, Attendance + Recovery Simulator, Exam Seating, RMS Tickets, Duty Leave, Printable Docs)
 * - Faculty Directory (Searchable + Indoor/Outdoor Cabin Handoff + Share Pin)
 * - Outdoor Campus Map (Leaflet + Building Polygons + 19-Node Dijkstra LPURouter + OSRM + Searchable Planner)
 * - Indoor Navigation Engine (6 Buildings + Binary Min-Heap Dijkstra/A* + Dynamic SVG + TTS Voice + QR + Admin CRUD)
 * - Instagram-style Campus Social Feed (Stories, Posts, FileReader Upload, Likes, Comments, Bookmarks, Hashtags, Edit/Delete)
 * - Rich Campus Messenger (DMs + Groups, New DM Picker, Create Group, In-Chat Search, Reactions, Reply Quote, Pins, Attachments, Voice Note)
 */

const LS = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem('lpu_connect_' + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, val) {
    try {
      localStorage.setItem('lpu_connect_' + key, JSON.stringify(val));
    } catch {
      // ignore quota errors
    }
  }
};

function makeLocalSvgBanner(title, subtitle, colorA, colorB) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" viewBox="0 0 800 420"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${colorA}"/><stop offset="100%" stop-color="${colorB}"/></linearGradient></defs><rect width="800" height="420" fill="url(#g)"/><circle cx="680" cy="90" r="130" fill="#ffffff" fill-opacity="0.08"/><circle cx="120" cy="340" r="95" fill="#ffffff" fill-opacity="0.08"/><text x="50%" y="46%" fill="#ffffff" font-family="sans-serif" font-size="34" font-weight="800" text-anchor="middle">${title}</text><text x="50%" y="58%" fill="#ffedd5" font-family="sans-serif" font-size="18" font-weight="600" text-anchor="middle">${subtitle}</text></svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

const AppData = {
  currentCampus: 'LPU Main Campus',
  campuses: ['LPU Main Campus', 'LPU North Campus', 'LPU City Campus'],
  stories: [
    { id: 1, name: 'YouthVibe', avatar: '🎉', author: 'Cultural Affairs', time: '1h ago', title: 'YouthVibe 2026', desc: 'Star night passes out now at Baldev Raj Mittal Unipolis!' },
    { id: 2, name: 'Hackathon', avatar: '💻', author: 'Google DSC LPU', time: '2h ago', title: 'CodeSprint 24h', desc: 'Over 120 teams competing in Block 38 Lab 38-405.' },
    { id: 3, name: 'Uni-Mall', avatar: '🛍️', author: 'Campus Retail', time: '4h ago', title: 'Food Street Fest', desc: 'Special student offers across Uni-Mall Food Court tonight.' },
    { id: 4, name: 'Sports', avatar: '⚽', author: 'Sports Council', time: '5h ago', title: 'Inter-Hostel Cup', desc: 'BH-4 vs BH-2 football finals today at 4:30 PM.' },
    { id: 5, name: 'Placement', avatar: '💼', author: 'Career Services', time: '6h ago', title: 'Dream Packages', desc: 'Tier-1 drive registrations open for batch 2026-27.' },
    { id: 6, name: 'Library', avatar: '📚', author: 'Central Library', time: '8h ago', title: '24/7 Reading Hall', desc: 'Extended library hours started for upcoming midterms.' }
  ],
  destinations: [
    { id: 'block-38', name: 'Block 38 (School of CSE)', block: 'Block 38', dist: '220m · 3 min', icon: '💻', lat: 31.2542, lng: 75.7052, hasIndoor: true },
    { id: 'central-library', name: 'Central Library', block: 'Block 14', dist: '350m · 4 min', icon: '📚', lat: 31.2571, lng: 75.7042, hasIndoor: true },
    { id: 'block-34', name: 'Block 34 (Business & Tech)', block: 'Block 34', dist: '550m · 7 min', icon: '🏛️', lat: 31.2552, lng: 75.7028, hasIndoor: true },
    { id: 'uni-mall', name: 'Uni-Mall & Food Court', block: 'Uni-Mall', dist: '200m · 2 min', icon: '🛍️', lat: 31.2538, lng: 75.7038, hasIndoor: true },
    { id: 'bh-4', name: 'Boys Hostel 4 (BH-4)', block: 'BH-4', dist: '800m · 10 min', icon: '🏠', lat: 31.2605, lng: 75.7056, hasIndoor: false },
    { id: 'gh-1', name: 'Girls Hostel 1 (GH-1)', block: 'GH-1', dist: '650m · 8 min', icon: '🏡', lat: 31.2575, lng: 75.7065, hasIndoor: false },
    { id: 'block-35', name: 'Shanti Devi Auditorium', block: 'Block 35', dist: '400m · 5 min', icon: '🎭', lat: 31.2532, lng: 75.7015, hasIndoor: true },
    { id: 'unipolis', name: 'Baldev Raj Mittal Unipolis', block: 'Unipolis', dist: '300m · 4 min', icon: '🎪', lat: 31.2562, lng: 75.7031, hasIndoor: false },
    { id: 'uni-hospital', name: 'Uni-Hospital & Healthcare', block: 'Uni-Health', dist: '500m · 6 min', icon: '🏥', lat: 31.2541, lng: 75.7012, hasIndoor: false },
    { id: 'sports-complex', name: 'Indoor Sports Complex', block: 'Sports Wing', dist: '650m · 8 min', icon: '🏀', lat: 31.2582, lng: 75.7021, hasIndoor: false }
  ],
  defaultThreads: [
    {
      id: 'cse-y3', type: 'group', name: 'CSE Sec K22GF Official', avatar: '💻', color: '#ea580c',
      unread: 3, lastMsg: 'Dr. Anand Sharma: Capstone review in 38-402 at 2 PM.', time: '10:24 AM', members: '64 members',
      messages: [
        { id: 'm1', sender: 'Dr. Anand Sharma', text: 'Reminder: Bring your Dijkstra vs A* benchmark sheet to Room 38-405.', time: '09:40 AM', self: false, reactions: { '👍': 5 } },
        { id: 'm2', sender: 'Priya Verma (CR)', text: 'Uploaded the Section V report template!', time: '10:12 AM', self: false, pin: { type: 'room', title: 'Room 38-405 (OS Lab)', block: 'Block 38', code: '38-405' } }
      ]
    },
    {
      id: 'dm-sharma', type: 'dm', name: 'Dr. Anand Sharma (HOD)', avatar: 'AS', color: '#3b82f6',
      unread: 1, lastMsg: 'Meet me at Cabin 38-402 after the 11 AM slot.', time: '09:50 AM', members: 'Online · Block 38-402',
      messages: [
        { id: 'm3', sender: 'Dr. Anand Sharma', text: 'Alex, meet me at Cabin 38-402 after your Operating Systems lecture.', time: '09:50 AM', self: false, pin: { type: 'cabin', title: 'Cabin 38-402', block: 'Block 38', code: '38-402' } }
      ]
    },
    {
      id: 'bh4-hostel', type: 'group', name: 'BH-4 Hostelites Wing B', avatar: '🏠', color: '#10b981',
      unread: 2, lastMsg: 'Weekend gate pass approvals synced on UMS.', time: 'Yesterday', members: '310 members',
      messages: [
        { id: 'm4', sender: 'Rohan Mehta', text: 'Anyone heading to Uni-Mall food court?', time: 'Yesterday', self: false }
      ]
    },
    {
      id: 'dm-neha', type: 'dm', name: 'Prof. Neha Kaur', avatar: 'NK', color: '#8b5cf6',
      unread: 0, lastMsg: 'AI/ML Lab dataset shared for 38-405B.', time: 'Yesterday', members: 'Faculty · Cabin 38-405B',
      messages: [
        { id: 'm5', sender: 'Prof. Neha Kaur', text: 'Your team can collect lab sheets from Cabin 38-405B.', time: 'Yesterday', self: false }
      ]
    }
  ],
  contacts: [
    { id: 'c-sharma', name: 'Dr. Anand Sharma (HOD)', avatar: 'AS', role: 'HOD CSE · Cabin 38-402', color: '#3b82f6' },
    { id: 'c-neha', name: 'Prof. Neha Kaur', avatar: 'NK', role: 'AI/ML Faculty · Cabin 38-405B', color: '#8b5cf6' },
    { id: 'c-priya', name: 'Priya Verma (CR K22GF)', avatar: 'PV', role: 'Class Representative', color: '#ec4899' },
    { id: 'c-aman', name: 'Aman Verma', avatar: 'AV', role: 'B.Tech CSE · BH-4 Room 312', color: '#10b981' },
    { id: 'c-duggal', name: 'Dr. Neha Duggal', avatar: 'ND', role: 'Mittal Business · Cabin 32-304', color: '#f59e0b' }
  ],
  defaultPosts: [
    {
      id: 'post-1',
      author: 'Coding Club LPU',
      authorAvatar: '💻',
      authorRole: 'Official Student Club · Block 38',
      location: 'Block 38 (CSE)',
      category: 'Clubs',
      time: '1h ago',
      caption: '24-Hour CodeSprint Hackathon kicked off in Room 38-405! Building indoor shortest-path engines with Dijkstra & A*. #LPU #CodeSprint #CSE316',
      image: makeLocalSvgBanner('CodeSprint 24h @ Block 38', '120+ Teams • Room 38-405 & 38-408', '#ea580c', '#0f172a'),
      likes: 184,
      liked: false,
      bookmarked: false,
      comments: [
        { id: 'cm1', author: 'Alex Devgan', text: 'Benchmarking A* vs Dijkstra right now!', likes: 4, liked: false }
      ],
      isSelf: false
    },
    {
      id: 'post-2',
      author: 'YouthVibe Cultural Council',
      authorAvatar: '🎪',
      authorRole: 'Division of Student Welfare',
      location: 'Baldev Raj Mittal Unipolis',
      category: 'Fests',
      time: '3h ago',
      caption: 'Stage checks complete at Unipolis for One World & YouthVibe 2026! Grab your student passes early. #OneWorld #YouthVibe #CampusLife',
      image: makeLocalSvgBanner('One World & YouthVibe 2026', 'Baldev Raj Mittal Unipolis Amphitheatre', '#7c3aed', '#ea580c'),
      likes: 412,
      liked: true,
      bookmarked: false,
      comments: [],
      isSelf: false
    },
    {
      id: 'post-3',
      author: 'Alex Devgan',
      authorAvatar: 'AD',
      authorRole: 'B.Tech CSE · Sec K22GF (12204892)',
      location: 'Uni-Mall',
      category: 'Hostels',
      time: '5h ago',
      caption: 'Evening coffee study break at Uni-Mall before hitting Central Library 24/7 reading hall. #LPU #CampusLife #Midterms',
      image: makeLocalSvgBanner('Uni-Mall & Central Library', 'Evening Study Session • LPU Phagwara', '#0284c7', '#0f172a'),
      likes: 67,
      liked: false,
      bookmarked: true,
      comments: [],
      isSelf: true
    }
  ],
  events: [
    { month: 'NOV', day: '24', title: 'YouthVibe 2026 Opening Night', desc: 'Live concert, cultural showcase & food carnival at Unipolis.', loc: 'Baldev Raj Mittal Unipolis' },
    { month: 'DEC', day: '02', title: 'LPU CodeSprint 24h Hackathon', desc: 'Build smart campus & AI solutions for ₹1,50,000 prize pool.', loc: 'Block 38, Lab 38-405' },
    { month: 'DEC', day: '08', title: 'One World International Fest', desc: 'Cultural pavilions representing 50+ countries across campus.', loc: 'Block 35 Auditorium & Unipolis' }
  ]
};

const App = {
  currentStoryIdx: 0,
  activeGroupId: 'cse-y3',
  activeDay: 'Mon',
  currentLang: 'en',
  darkMode: false,
  umsSubtab: 'overview',
  simAttend: 0,
  simMiss: 0,
  socialFilter: 'All',
  socialHashtag: '',
  editingPostId: null,
  chatListTab: 'all',
  replyingToMsg: null,

  // Runtime persisted collections
  authSession: null,
  threads: [],
  posts: [],
  rmsTickets: [],
  dutyLeaves: [],

  init() {
    this.loadPersistedState();
    this.applyDarkMode(this.darkMode, false);
    this.updateAuthUI();
    this.updateGreeting();
    this.renderStories();
    this.renderGroups();
    this.renderFacultySpotlight();
    this.renderDestinations();
    this.populatePlannerDatalist();
    this.renderFullGroups();
    this.openGroupChat(this.activeGroupId, false);
    this.renderDirectory();
    this.renderUmsOverview();
    this.renderTimetableTabs();
    this.renderTimetable('Mon');
    this.renderEvents();
    this.renderServices();
    this.renderRightPanelClasses();
    this.renderSocialFeed();
    this.initIndoor();
    this.setLanguage(this.currentLang, true);
    this.handleUrlDeepLink();
  },

  loadPersistedState() {
    const lpu = window.LPU_DATA || {};
    this.darkMode = LS.get('theme', 'light') === 'dark';
    this.currentLang = LS.get('lang', 'en');
    this.authSession = LS.get('auth_session', {
      regNo: '12204892',
      name: 'Alex Devgan',
      role: 'student',
      section: 'K22GF',
      avatar: 'AD'
    });
    this.threads = LS.get('desktop_chats', AppData.defaultThreads);
    this.posts = LS.get('social_posts', AppData.defaultPosts);
    this.rmsTickets = LS.get('rms_tickets', lpu.initialRmsTickets || [
      { id: 'RMS-2026-1042', category: 'Academic', subject: 'INT219 Duty Leave Attendance Sync', description: 'Hackathon duty leave reflection pending.', status: 'In Progress', createdAt: 'Nov 28, 2026' }
    ]);
    this.dutyLeaves = LS.get('duty_leaves', lpu.dutyLeaveRequests || [
      { id: 'DL-2026-88', eventName: 'Smart India Hackathon Prelims', date: '2026-11-18', courseCodes: ['INT219', 'CSE316'], status: 'approved' }
    ]);
  },

  handleUrlDeepLink() {
    try {
      const p = new URLSearchParams(window.location.search);
      const sec = p.get('section') || p.get('tab');
      const building = p.get('building');
      const from = p.get('from');
      const to = p.get('to') || p.get('room');

      if (sec === 'indoor' || building || (to && window.IndoorEngine?.findNode(to))) {
        this.navigateTo('indoor');
        if (building && window.IndoorEngine?.buildings.some(b => b.id === building)) {
          this.indoorBuilding = building;
          const bSel = document.getElementById('indoorBuildingSelect');
          if (bSel) bSel.value = building;
          this.populateIndoorDropdowns();
          this.renderIndoorFloorTabs();
        }
        if (from && window.IndoorEngine?.nodeMap.has(from)) {
          this.indoorStartId = from;
          const sSel = document.getElementById('indoorStartSelect');
          if (sSel) sSel.value = from;
        }
        if (to) {
          const n = window.IndoorEngine?.findNode(to);
          if (n) {
            this.indoorBuilding = n.buildingId;
            this.indoorDestId = n.id;
            const bSel = document.getElementById('indoorBuildingSelect');
            if (bSel) bSel.value = n.buildingId;
            this.populateIndoorDropdowns();
            this.renderIndoorFloorTabs();
          }
        }
        this.runIndoorRoute();
      } else if (sec === 'map' || from || to) {
        this.navigateTo('map');
        const origEl = document.getElementById('routeOriginInput');
        const destEl = document.getElementById('routeDestInput');
        if (origEl && from) origEl.value = from;
        if (destEl && to) destEl.value = to;
        this.handlePlannerChange();
        setTimeout(() => this.routePlannerOnMap(), 350);
      } else if (sec && document.getElementById('section' + sec.charAt(0).toUpperCase() + sec.slice(1))) {
        this.navigateTo(sec);
      }
    } catch {
      // ignore invalid query params
    }
  },

  /* ══════════════════════════════════════════════════════════════
     THEME, AUTH, LANGUAGE ENGINE
     ══════════════════════════════════════════════════════════════ */
  toggleDarkMode() {
    this.darkMode = !this.darkMode;
    this.applyDarkMode(this.darkMode, true);
  },

  applyDarkMode(isDark, announce) {
    document.body.classList.toggle('dark-mode', isDark);
    const btn = document.getElementById('darkModeBtn');
    if (btn) btn.textContent = isDark ? '☀️ Light' : '🌙 Dark';
    LS.set('theme', isDark ? 'dark' : 'light');
    if (announce) this.notify(isDark ? 'Dark Mode enabled' : 'Light Mode enabled');
  },

  openLoginModal() {
    this.openModal('login');
  },

  quickFillLogin(role) {
    const regEl = document.getElementById('loginRegInput');
    const passEl = document.getElementById('loginPassInput');
    const roleEl = document.getElementById('loginRoleSelect');
    if (role === 'student') {
      if (regEl) regEl.value = '12204892';
      if (roleEl) roleEl.value = 'student';
    } else if (role === 'faculty') {
      if (regEl) regEl.value = 'FAC-38402';
      if (roleEl) roleEl.value = 'faculty';
    } else {
      if (regEl) regEl.value = 'ADMIN-01';
      if (roleEl) roleEl.value = 'admin';
    }
    if (passEl) passEl.value = 'lpu@demo2026';
  },

  submitLogin() {
    const reg = (document.getElementById('loginRegInput')?.value || '12204892').trim();
    const role = document.getElementById('loginRoleSelect')?.value || 'student';
    const profileMap = {
      student: { name: 'Alex Devgan', section: 'K22GF', avatar: 'AD' },
      faculty: { name: 'Dr. Anand Sharma', section: 'CSE HOD · 38-402', avatar: 'AS' },
      admin: { name: 'Campus Admin', section: 'Division of IT', avatar: 'CA' }
    };
    const meta = profileMap[role] || profileMap.student;
    this.authSession = { regNo: reg, role, name: meta.name, section: meta.section, avatar: meta.avatar };
    LS.set('auth_session', this.authSession);
    this.updateAuthUI();
    this.updateGreeting();
    this.closeModal();
    this.notify(`Signed in as ${meta.name} (${reg})`);
  },

  logoutSession() {
    this.closeProfile();
    this.openLoginModal();
    this.notify('Session locked — sign in or choose demo role');
  },

  updateAuthUI() {
    const s = this.authSession || { regNo: '12204892', name: 'Alex Devgan', section: 'K22GF', avatar: 'AD', role: 'student' };
    const badge = document.getElementById('authUserBadge');
    if (badge) badge.textContent = `🔐 ${s.regNo}`;
    const topAv = document.getElementById('topbarAvatarInitials');
    if (topAv) topAv.textContent = s.avatar;
    const sbAv = document.getElementById('sidebarAvatarInitials');
    if (sbAv) sbAv.textContent = s.avatar;
    const sbName = document.getElementById('sidebarUserName');
    if (sbName) sbName.textContent = s.name;
    const sbMeta = document.getElementById('sidebarUserMeta');
    if (sbMeta) sbMeta.textContent = `${s.regNo} · ${s.section}`;
    const umsAv = document.getElementById('umsCardAvatar');
    if (umsAv) umsAv.textContent = s.avatar;
    const umsName = document.getElementById('umsCardName');
    if (umsName) umsName.textContent = s.name;
    const umsReg = document.getElementById('umsCardReg');
    if (umsReg) umsReg.textContent = s.regNo;
  },

  updateGreeting() {
    const d = new Date();
    const hrs = d.getHours();
    let greet = 'Good morning';
    if (hrs >= 12 && hrs < 17) greet = 'Good afternoon';
    else if (hrs >= 17) greet = 'Good evening';
    const first = (this.authSession?.name || 'Alex').split(' ')[0];

    const el = document.getElementById('greetingTitle');
    if (el) {
      if (this.currentLang === 'hi') el.textContent = `नमस्ते, ${this.authSession?.name || 'Alex Devgan'} 👋`;
      else if (this.currentLang === 'pa') el.textContent = `ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ, ${this.authSession?.name || 'Alex Devgan'} 👋`;
      else el.textContent = `${greet}, ${first} 👋`;
    }

    const dateEl = document.getElementById('greetingDate');
    if (dateEl) {
      dateEl.textContent = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    }
  },

  setLanguage(lang, silent) {
    this.currentLang = lang;
    LS.set('lang', lang);
    ['en', 'hi', 'pa'].forEach(l => {
      const btn = document.getElementById(`lang-${l}`);
      if (btn) {
        btn.style.background = l === lang ? '#ea580c' : 'transparent';
        btn.style.color = l === lang ? '#fff' : (this.darkMode ? '#cbd5e1' : '#475569');
      }
    });

    const dict = (window.LPU_DATA && window.LPU_DATA.translations && window.LPU_DATA.translations[lang]) || {};
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    });

    const sf = document.getElementById('searchField');
    if (sf && dict.searchPlaceholder) sf.placeholder = dict.searchPlaceholder;
    this.updateGreeting();

    if (!silent) {
      this.notify(`Language switched to ${lang === 'hi' ? 'Hindi (हिंदी)' : lang === 'pa' ? 'Punjabi (ਪੰਜਾਬੀ)' : 'English'}`);
    }
  },

  /* Navigation */
  navigateTo(sectionId) {
    document.querySelectorAll('.section-view').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(`section${sectionId.charAt(0).toUpperCase() + sectionId.slice(1)}`);
    if (target) target.classList.add('active');

    document.querySelectorAll('.sidebar-item').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-section') === sectionId);
    });
    document.querySelectorAll('.mob-nav-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-section') === sectionId);
    });

    if (sectionId === 'map') {
      this.initMap();
      setTimeout(() => {
        if (this.leafletMap) this.leafletMap.invalidateSize();
      }, 220);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  /* Campus Switcher, Notifications, Profile, Modals */
  toggleCampusSwitcher() {
    document.getElementById('campusSwitcher')?.classList.toggle('open');
  },
  setCampus(name) {
    AppData.currentCampus = name;
    const el = document.getElementById('currentCampusName');
    if (el) el.textContent = name;
    document.querySelectorAll('.cs-option').forEach(opt => opt.classList.toggle('active', opt.textContent.trim().includes(name)));
    this.toggleCampusSwitcher();
    this.notify(`Switched to ${name}`);
  },
  toggleNotifications() {
    document.getElementById('notificationsPanel')?.classList.toggle('open');
  },
  closeNotifications() {
    document.getElementById('notificationsPanel')?.classList.remove('open');
  },
  markAllRead() {
    document.querySelectorAll('.notif-item.unread').forEach(i => i.classList.remove('unread'));
    document.getElementById('notifDot')?.classList.add('hidden');
    this.notify('All notifications marked as read');
  },
  toggleProfile() {
    document.getElementById('profilePanel')?.classList.toggle('open');
  },
  closeProfile() {
    document.getElementById('profilePanel')?.classList.remove('open');
  },
  openModal(modalKey) {
    const overlay = document.getElementById('modalOverlay');
    const cap = modalKey.charAt(0).toUpperCase() + modalKey.slice(1);
    const modal = document.getElementById(`modal${cap}`) || document.getElementById(`modal${modalKey}`);
    if (overlay && modal) {
      overlay.classList.add('open');
      modal.classList.add('open');
    }
  },
  closeModal() {
    document.getElementById('modalOverlay')?.classList.remove('open');
    document.querySelectorAll('.modal-sheet').forEach(m => m.classList.remove('open'));
  },

  /* Stories */
  renderStories() {
    const html = AppData.stories.map((s, idx) => `
      <div class="story-item" onclick="App.openStory(${idx})">
        <div class="story-ring" id="storyRing-${idx}"><div class="story-avatar">${s.avatar}</div></div>
        <span class="story-name">${s.name}</span>
      </div>
    `).join('');
    ['storiesScroll', 'socialStoriesScroll'].forEach(id => {
      const wrap = document.getElementById(id);
      if (wrap) wrap.innerHTML = html;
    });
  },
  openStory(idx) {
    this.currentStoryIdx = idx;
    const v = document.getElementById('storyViewer');
    if (!v) return;
    v.classList.add('open');
    this.renderStoryContent();
    document.getElementById(`storyRing-${idx}`)?.classList.add('viewed');
  },
  renderStoryContent() {
    const s = AppData.stories[this.currentStoryIdx];
    const prog = document.getElementById('svProgress');
    if (prog) {
      prog.innerHTML = AppData.stories.map((_, i) => `<div class="sv-progress-segment ${i === this.currentStoryIdx ? 'active' : (i < this.currentStoryIdx ? 'viewed' : '')}"></div>`).join('');
    }
    const auth = document.getElementById('svAuthor');
    if (auth) {
      auth.innerHTML = `<div class="sv-author-avatar">${s.avatar}</div><div><div class="sv-author-name">${s.author}</div><div class="sv-author-time">${s.time}</div></div>`;
    }
    const cont = document.getElementById('svContent');
    if (cont) {
      cont.innerHTML = `<div><div style="font-size:64px;margin-bottom:16px;">${s.avatar}</div><h2>${s.title}</h2><p>${s.desc}</p></div>`;
    }
  },
  nextStory() {
    if (this.currentStoryIdx < AppData.stories.length - 1) { this.currentStoryIdx++; this.renderStoryContent(); }
    else this.closeStory();
  },
  prevStory() {
    if (this.currentStoryIdx > 0) { this.currentStoryIdx--; this.renderStoryContent(); }
  },
  closeStory() {
    document.getElementById('storyViewer')?.classList.remove('open');
  },

  /* Dashboard Search */
  showSearchResults(show) {
    document.getElementById('searchResults')?.classList.toggle('open', !!show);
  },
  filterDestinations() {
    const query = (document.getElementById('searchField')?.value || '').toLowerCase().trim();
    const res = document.getElementById('searchResults');
    if (!res) return;
    if (!query) { this.showSearchResults(false); return; }

    const lpu = window.LPU_DATA || {};
    const landmarks = lpu.campusLandmarks || AppData.destinations;
    const rooms = lpu.campusRooms || [];

    const matchedRooms = rooms.filter(r => r.id.toLowerCase().includes(query) || r.name.toLowerCase().includes(query)).slice(0, 4);
    const matchedPlaces = landmarks.filter(d => d.name.toLowerCase().includes(query) || (d.block || '').toLowerCase().includes(query)).slice(0, 4);

    if (matchedRooms.length === 0 && matchedPlaces.length === 0) {
      res.innerHTML = `<div class="search-no-results">No campus places or rooms matching "${query}"</div>`;
    } else {
      res.innerHTML = [
        ...matchedRooms.map(r => `
          <div class="search-result-item" onclick="App.navigateToIndoorRoom('${r.id}')">
            <span class="sr-icon">🚪</span>
            <div><div><strong>${r.id}</strong> — ${r.name}</div><div style="font-size:11px;color:#ea580c;">Indoor Floor ${r.floor} · Click for Indoor Nav</div></div>
            <span class="sr-dist">Indoor →</span>
          </div>
        `),
        ...matchedPlaces.map(m => `
          <div class="search-result-item" onclick="App.selectDestination('${m.name.replace(/'/g, "\\'")}')">
            <span class="sr-icon">📍</span>
            <div><div>${m.name}</div><div style="font-size:11px;color:#64748b;">${m.block || m.category}</div></div>
            <span class="sr-dist">${m.dist || 'Map →'}</span>
          </div>
        `)
      ].join('');
    }
    this.showSearchResults(true);
  },
  chipSearch(name) {
    const field = document.getElementById('searchField');
    if (field) { field.value = name; this.filterDestinations(); }
  },
  selectDestination(name) {
    this.showSearchResults(false);
    this.navigateTo('map');
    const destEl = document.getElementById('routeDestInput');
    if (destEl) destEl.value = name;
    this.handlePlannerChange();
    setTimeout(() => this.routePlannerOnMap(), 300);
  },

  /* ══════════════════════════════════════════════════════════════
     CAMPUS SOCIAL FEED (INSTAGRAM-STYLE + PERSISTENT)
     ══════════════════════════════════════════════════════════════ */
  setSocialFilter(cat) {
    this.socialFilter = cat;
    ['All', 'Fests', 'Clubs', 'Hostels', 'Saved'].forEach(c => {
      const btn = document.getElementById(`socCat-${c}`);
      if (btn) {
        btn.style.background = c === cat ? '#ea580c' : '';
        btn.style.color = c === cat ? '#fff' : '';
      }
    });
    this.renderSocialFeed();
  },
  filterByHashtag(tag) {
    this.socialHashtag = tag;
    const banner = document.getElementById('socialHashtagBanner');
    const label = document.getElementById('socialHashtagLabel');
    if (banner && label) {
      banner.style.display = 'inline-flex';
      label.textContent = `Filtered: ${tag}`;
    }
    this.renderSocialFeed();
  },
  clearSocialHashtag() {
    this.socialHashtag = '';
    const banner = document.getElementById('socialHashtagBanner');
    if (banner) banner.style.display = 'none';
    this.renderSocialFeed();
  },
  formatPostCaption(text) {
    return text.replace(/(#[a-zA-Z0-9_]+)/g, '<span class="social-hashtag" onclick="App.filterByHashtag(\'$1\')">$1</span>');
  },
  renderSocialFeed() {
    const el = document.getElementById('socialFeedList');
    if (!el) return;
    let list = [...this.posts];
    if (this.socialFilter === 'Saved') list = list.filter(p => p.bookmarked);
    else if (this.socialFilter !== 'All') list = list.filter(p => p.category === this.socialFilter);
    if (this.socialHashtag) {
      const ht = this.socialHashtag.toLowerCase();
      list = list.filter(p => p.caption.toLowerCase().includes(ht));
    }

    if (list.length === 0) {
      el.innerHTML = `<div class="content-card" style="text-align:center;padding:30px;color:#64748b;">No posts match this filter yet. Create one!</div>`;
      return;
    }

    el.innerHTML = list.map(p => `
      <div class="social-post-card">
        <div class="social-post-header">
          <div style="display:flex;align-items:center;gap:10px;cursor:pointer;" onclick="App.openAuthorProfile('${p.author.replace(/'/g, "\\'")}')">
            <div style="width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#ea580c,#f59e0b);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;">${p.authorAvatar}</div>
            <div>
              <div style="font-size:13px;font-weight:800;">${p.author}</div>
              <div style="font-size:11px;color:#64748b;">${p.authorRole} · ${p.time}</div>
            </div>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <span class="chip" onclick="App.selectDestination('${p.location.replace(/'/g, "\\'")}')" style="font-size:11px;padding:3px 8px;">📍 ${p.location}</span>
            ${p.isSelf ? `
              <button class="social-action-btn" onclick="App.openEditPostModal('${p.id}')" title="Edit">✏️</button>
              <button class="social-action-btn" onclick="App.deleteSocialPost('${p.id}')" title="Delete">🗑️</button>
            ` : ''}
          </div>
        </div>
        <div class="social-post-body">${this.formatPostCaption(p.caption)}</div>
        ${p.image ? `<img src="${p.image}" alt="Post media" style="width:100%;max-height:320px;object-fit:cover;display:block;" />` : ''}
        <div class="social-post-actions">
          <button class="social-action-btn ${p.liked ? 'liked' : ''}" onclick="App.togglePostLike('${p.id}')">${p.liked ? '❤️' : '🤍'} ${p.likes}</button>
          <button class="social-action-btn" onclick="App.toggleCommentBox('${p.id}')">💬 ${p.comments.length}</button>
          <button class="social-action-btn" onclick="App.sharePostToMessenger('${p.id}')">📤 Messenger</button>
          <button class="social-action-btn ${p.bookmarked ? 'bookmarked' : ''}" style="margin-left:auto;" onclick="App.togglePostBookmark('${p.id}')">${p.bookmarked ? '🔖 Saved' : '📑 Save'}</button>
        </div>
        <div id="postComments-${p.id}" style="padding:0 16px 12px;border-top:1px solid rgba(148,163,184,0.15);">
          ${p.comments.map(c => `
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;padding:6px 0;">
              <div><strong>${c.author}:</strong> ${c.text}</div>
              <button onclick="App.toggleCommentLike('${p.id}','${c.id}')" style="background:none;border:none;cursor:pointer;font-size:11px;">${c.liked ? '❤️' : '🤍'} ${c.likes || 0}</button>
            </div>
          `).join('')}
          <div style="display:flex;gap:6px;margin-top:6px;">
            <input type="text" id="commentInput-${p.id}" placeholder="Add a comment..." onkeydown="if(event.key==='Enter')App.addPostComment('${p.id}')" style="flex:1;padding:6px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;" />
            <button onclick="App.addPostComment('${p.id}')" style="background:#ea580c;color:#fff;border:none;border-radius:8px;padding:6px 12px;font-weight:700;font-size:11px;cursor:pointer;">Post</button>
          </div>
        </div>
      </div>
    `).join('');
  },
  togglePostLike(id) {
    const p = this.posts.find(x => x.id === id);
    if (!p) return;
    p.liked = !p.liked;
    p.likes += p.liked ? 1 : -1;
    LS.set('social_posts', this.posts);
    this.renderSocialFeed();
  },
  togglePostBookmark(id) {
    const p = this.posts.find(x => x.id === id);
    if (!p) return;
    p.bookmarked = !p.bookmarked;
    LS.set('social_posts', this.posts);
    this.renderSocialFeed();
  },
  toggleCommentBox(id) {
    document.getElementById(`commentInput-${id}`)?.focus();
  },
  addPostComment(postId) {
    const inp = document.getElementById(`commentInput-${postId}`);
    const txt = inp?.value.trim();
    if (!txt) return;
    const p = this.posts.find(x => x.id === postId);
    if (!p) return;
    p.comments.push({ id: 'cm-' + Date.now(), author: this.authSession?.name || 'Alex Devgan', text: txt, likes: 0, liked: false });
    LS.set('social_posts', this.posts);
    this.renderSocialFeed();
  },
  toggleCommentLike(postId, cmId) {
    const p = this.posts.find(x => x.id === postId);
    const c = p?.comments.find(x => x.id === cmId);
    if (!c) return;
    c.liked = !c.liked;
    c.likes = (c.likes || 0) + (c.liked ? 1 : -1);
    LS.set('social_posts', this.posts);
    this.renderSocialFeed();
  },
  openCreatePostModal() {
    this.editingPostId = null;
    const t = document.getElementById('createPostModalTitle');
    if (t) t.textContent = '📸 Create Campus Post';
    const cap = document.getElementById('postCaptionInput');
    if (cap) cap.value = '';
    this.openModal('createPost');
  },
  openEditPostModal(postId) {
    const p = this.posts.find(x => x.id === postId);
    if (!p) return;
    this.editingPostId = postId;
    const t = document.getElementById('createPostModalTitle');
    if (t) t.textContent = '✏️ Edit Campus Post';
    const cap = document.getElementById('postCaptionInput');
    if (cap) cap.value = p.caption;
    this.openModal('createPost');
  },
  deleteSocialPost(postId) {
    this.posts = this.posts.filter(p => p.id !== postId);
    LS.set('social_posts', this.posts);
    this.renderSocialFeed();
    this.notify('Post deleted');
  },
  submitSocialPost() {
    const caption = (document.getElementById('postCaptionInput')?.value || '').trim();
    if (!caption) { this.notify('Please write a caption'); return; }
    const loc = document.getElementById('postLocationSelect')?.value || 'Uni-Mall';
    const cat = document.getElementById('postCategorySelect')?.value || 'Clubs';
    const fileInput = document.getElementById('postImageInput');

    const savePost = (imgDataUrl) => {
      if (this.editingPostId) {
        const existing = this.posts.find(p => p.id === this.editingPostId);
        if (existing) {
          existing.caption = caption;
          existing.location = loc;
          existing.category = cat;
          if (imgDataUrl) existing.image = imgDataUrl;
        }
        this.notify('Post updated!');
      } else {
        this.posts.unshift({
          id: 'post-' + Date.now(),
          author: this.authSession?.name || 'Alex Devgan',
          authorAvatar: this.authSession?.avatar || 'AD',
          authorRole: `${this.authSession?.section || 'K22GF'} · ${this.authSession?.regNo || '12204892'}`,
          location: loc,
          category: cat,
          time: 'Just now',
          caption,
          image: imgDataUrl || makeLocalSvgBanner(loc, caption.slice(0, 48), '#ea580c', '#1e293b'),
          likes: 1,
          liked: true,
          bookmarked: false,
          comments: [],
          isSelf: true
        });
        this.notify('Post published to Campus Social Feed!');
      }
      LS.set('social_posts', this.posts);
      if (fileInput) fileInput.value = '';
      this.closeModal();
      this.renderSocialFeed();
    };

    if (fileInput && fileInput.files && fileInput.files[0]) {
      const reader = new FileReader();
      reader.onload = e => savePost(e.target?.result);
      reader.readAsDataURL(fileInput.files[0]);
    } else {
      savePost(null);
    }
  },
  openAuthorProfile(authorName) {
    const body = document.getElementById('authorProfileBody');
    if (!body) return;
    const authorPosts = this.posts.filter(p => p.author === authorName);
    const first = authorPosts[0];
    body.innerHTML = `
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px;">
        <div style="width:54px;height:54px;border-radius:50%;background:linear-gradient(135deg,#ea580c,#f59e0b);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:20px;">${first?.authorAvatar || '🎓'}</div>
        <div>
          <h4 style="margin:0;font-size:16px;">${authorName}</h4>
          <div style="font-size:12px;color:#64748b;">${first?.authorRole || 'LPU Campus Community'}</div>
          <div style="font-size:11px;color:#ea580c;font-weight:700;margin-top:2px;">${authorPosts.length} Posts</div>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;max-height:240px;overflow-y:auto;">
        ${authorPosts.map(p => `<div style="padding:10px;border:1px solid #e2e8f0;border-radius:10px;font-size:12px;"><strong>📍 ${p.location}</strong> — ${p.caption}</div>`).join('')}
      </div>
    `;
    this.openModal('authorProfile');
  },
  sharePostToMessenger(postId) {
    const p = this.posts.find(x => x.id === postId);
    if (!p) return;
    const t = this.threads.find(x => x.id === this.activeGroupId) || this.threads[0];
    t.messages.push({
      id: 'm-' + Date.now(),
      sender: this.authSession?.name || 'Alex Devgan',
      text: `📸 Shared post by ${p.author}: "${p.caption.slice(0, 90)}..."`,
      time: 'Just now',
      self: true,
      pin: { type: 'place', title: p.location, block: p.location }
    });
    t.lastMsg = `Shared post from ${p.author}`;
    t.time = 'Just now';
    LS.set('desktop_chats', this.threads);
    this.navigateTo('groups');
    this.openGroupChat(t.id);
    this.notify('Post shared into Messenger!');
  },

  /* ══════════════════════════════════════════════════════════════
     RICH CAMPUS MESSENGER (DMs + GROUPS + PERSISTENT)
     ══════════════════════════════════════════════════════════════ */
  renderGroups() {
    const el = document.getElementById('groupsList');
    if (!el) return;
    el.innerHTML = this.threads.slice(0, 3).map(g => `
      <div class="group-row" onclick="App.openGroupChat('${g.id}')">
        <div class="group-avatar" style="background:${g.color}15;color:${g.color};">${g.avatar}</div>
        <div class="group-info">
          <div class="group-name">${g.name}</div>
          <div class="group-last-msg">${g.lastMsg}</div>
        </div>
        <div class="group-meta">
          <span class="group-time">${g.time}</span>
          ${g.unread > 0 ? `<span class="group-unread">${g.unread}</span>` : ''}
        </div>
      </div>
    `).join('');
    this.updateUnreadBadge();
  },
  updateUnreadBadge() {
    const total = this.threads.reduce((acc, t) => acc + (t.unread || 0), 0);
    const badge = document.getElementById('sidebarUnreadBadge');
    if (badge) {
      badge.textContent = total;
      badge.style.display = total > 0 ? 'inline-block' : 'none';
    }
  },
  setChatListTab(tab) {
    this.chatListTab = tab;
    ['all', 'dm', 'group'].forEach(k => {
      const btn = document.getElementById(`chatTab-${k}`);
      if (btn) {
        btn.style.background = k === tab ? '#ea580c' : '';
        btn.style.color = k === tab ? '#fff' : '';
      }
    });
    this.renderFullGroups();
  },
  renderFullGroups() {
    const el = document.getElementById('fullGroupsList');
    if (!el) return;
    const q = (document.getElementById('chatThreadSearch')?.value || '').toLowerCase().trim();
    const list = this.threads.filter(t => {
      if (this.chatListTab !== 'all' && t.type !== this.chatListTab) return false;
      if (!q) return true;
      return t.name.toLowerCase().includes(q) || t.lastMsg.toLowerCase().includes(q);
    });
    el.innerHTML = list.map(g => `
      <div class="group-row" onclick="App.openGroupChat('${g.id}')" style="border:1px solid ${g.id === this.activeGroupId ? '#ea580c' : '#e2e8f0'};border-radius:12px;margin-bottom:8px;">
        <div class="group-avatar" style="background:${g.color}15;color:${g.color};">${g.avatar}</div>
        <div class="group-info">
          <div class="group-name">${g.name}</div>
          <div class="group-last-msg">${g.lastMsg}</div>
          <div style="font-size:10px;color:#94a3b8;margin-top:2px;">${g.type === 'dm' ? 'DM' : 'Group'} · ${g.members}</div>
        </div>
        <div class="group-meta">
          <span class="group-time">${g.time}</span>
          ${g.unread > 0 ? `<span class="group-unread">${g.unread}</span>` : ''}
        </div>
      </div>
    `).join('');
  },
  openGroupChat(groupId, shouldNavigate = true) {
    this.activeGroupId = groupId;
    const g = this.threads.find(x => x.id === groupId);
    if (!g) return;
    if (shouldNavigate) this.navigateTo('groups');
    if (g.unread > 0) {
      g.unread = 0;
      LS.set('desktop_chats', this.threads);
      this.renderGroups();
      this.renderFullGroups();
    }
    const titleEl = document.getElementById('gcpTitle');
    const memEl = document.getElementById('gcpMembers');
    if (titleEl) titleEl.textContent = g.name;
    if (memEl) memEl.textContent = g.members;
    this.renderGroupMessages(groupId);
  },
  closeGroupChat() {
    this.navigateTo('dashboard');
  },
  renderGroupMessages(groupId) {
    const el = document.getElementById('gcpMessages');
    if (!el) return;
    const g = this.threads.find(x => x.id === groupId);
    const q = (document.getElementById('chatMsgSearch')?.value || '').toLowerCase().trim();
    const msgs = (g?.messages || []).filter(m => !q || m.text.toLowerCase().includes(q) || m.sender.toLowerCase().includes(q));

    el.innerHTML = msgs.map(m => {
      const reactionsHtml = m.reactions ? Object.entries(m.reactions).map(([em, cnt]) =>
        `<span class="msg-reaction-pill" onclick="App.reactToMessage('${m.id}','${em}')">${em} ${cnt}</span>`
      ).join('') : '';

      const pinHtml = m.pin ? `
        <div class="msg-pin-card">
          <div><strong>📍 ${m.pin.title}</strong> (${m.pin.block || 'LPU'})</div>
          ${m.pin.code ? `<button onclick="App.navigateToIndoorRoom('${m.pin.code}')" style="margin-top:4px;background:#ea580c;color:#fff;border:none;border-radius:6px;padding:3px 8px;font-size:10px;font-weight:700;cursor:pointer;">🧭 Navigate Indoor</button>` : `<button onclick="App.selectDestination('${m.pin.title.replace(/'/g, "\\'")}')" style="margin-top:4px;background:#0f172a;color:#fff;border:none;border-radius:6px;padding:3px 8px;font-size:10px;font-weight:700;cursor:pointer;">🗺️ View on Map</button>`}
        </div>
      ` : '';

      return `
        <div class="gcp-msg ${m.self ? 'self' : ''}">
          ${!m.self ? `<span class="gcp-msg-sender">${m.sender}</span>` : ''}
          ${m.replyTo ? `<div style="font-size:10px;opacity:0.75;border-left:2px solid #ea580c;padding-left:6px;margin-bottom:4px;">↩ ${m.replyTo}</div>` : ''}
          <div class="gcp-msg-text">${m.text.replace(/\n/g, '<br/>')}</div>
          ${pinHtml}
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px;">
            <div>${reactionsHtml}</div>
            <div style="display:flex;gap:4px;align-items:center;">
              <button onclick="App.reactToMessage('${m.id}','👍')" style="background:none;border:none;cursor:pointer;font-size:10px;opacity:0.7;" title="React 👍">👍</button>
              <button onclick="App.startReplyTo('${m.id}')" style="background:none;border:none;cursor:pointer;font-size:10px;opacity:0.7;" title="Reply">↩</button>
              <span class="gcp-msg-time">${m.time} ${m.self ? '✓✓' : ''}</span>
            </div>
          </div>
        </div>
      `;
    }).join('') || `<div style="text-align:center;color:#94a3b8;padding:30px;font-size:12px;">No messages found</div>`;
    el.scrollTop = el.scrollHeight;
  },
  reactToMessage(msgId, emoji) {
    const g = this.threads.find(x => x.id === this.activeGroupId);
    const m = g?.messages.find(x => x.id === msgId);
    if (!m) return;
    m.reactions = m.reactions || {};
    m.reactions[emoji] = (m.reactions[emoji] || 0) + 1;
    LS.set('desktop_chats', this.threads);
    this.renderGroupMessages(this.activeGroupId);
  },
  startReplyTo(msgId) {
    const g = this.threads.find(x => x.id === this.activeGroupId);
    const m = g?.messages.find(x => x.id === msgId);
    if (!m) return;
    this.replyingToMsg = `${m.sender}: ${m.text.slice(0, 40)}`;
    const bar = document.getElementById('chatReplyPreview');
    const txt = document.getElementById('chatReplyText');
    if (bar && txt) {
      bar.style.display = 'flex';
      txt.textContent = `Replying to ${this.replyingToMsg}`;
    }
    document.getElementById('gcpInput')?.focus();
  },
  cancelReply() {
    this.replyingToMsg = null;
    const bar = document.getElementById('chatReplyPreview');
    if (bar) bar.style.display = 'none';
  },
  toggleEmojiBar() {
    const bar = document.getElementById('chatEmojiBar');
    if (bar) bar.style.display = bar.style.display === 'flex' ? 'none' : 'flex';
  },
  appendChatEmoji(em) {
    const inp = document.getElementById('gcpInput');
    if (inp) { inp.value += em; inp.focus(); }
  },
  attachChatFile(inputEl) {
    const file = inputEl?.files?.[0];
    if (!file) return;
    const g = this.threads.find(x => x.id === this.activeGroupId);
    if (!g) return;
    g.messages.push({
      id: 'm-' + Date.now(),
      sender: this.authSession?.name || 'Alex Devgan',
      text: `📎 Shared attachment: ${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      self: true
    });
    g.lastMsg = `📎 ${file.name}`;
    g.time = 'Just now';
    LS.set('desktop_chats', this.threads);
    inputEl.value = '';
    this.renderGroupMessages(this.activeGroupId);
    this.renderGroups();
    this.renderFullGroups();
    this.notify(`Sent attachment: ${file.name}`);
  },
  sendVoiceNoteMock() {
    const g = this.threads.find(x => x.id === this.activeGroupId);
    if (!g) return;
    g.messages.push({
      id: 'm-' + Date.now(),
      sender: this.authSession?.name || 'Alex Devgan',
      text: `🎙️ Voice Note (0:08) ılılılılılılılı`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      self: true
    });
    g.lastMsg = '🎙️ Voice Note (0:08)';
    g.time = 'Just now';
    LS.set('desktop_chats', this.threads);
    this.renderGroupMessages(this.activeGroupId);
    this.renderGroups();
    this.renderFullGroups();
    this.notify('Voice note sent');
  },
  sendGroupMessage() {
    const inp = document.getElementById('gcpInput');
    const txt = inp?.value.trim();
    if (!txt) return;
    const g = this.threads.find(x => x.id === this.activeGroupId);
    if (!g) return;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    g.messages.push({
      id: 'm-' + Date.now(),
      sender: this.authSession?.name || 'Alex Devgan',
      text: txt,
      time: nowTime,
      self: true,
      replyTo: this.replyingToMsg || undefined
    });
    g.lastMsg = txt;
    g.time = nowTime;
    inp.value = '';
    this.cancelReply();
    LS.set('desktop_chats', this.threads);
    this.renderGroupMessages(this.activeGroupId);
    this.renderGroups();
    this.renderFullGroups();
  },
  openCreateGroupModal() {
    this.openModal('createGroup');
  },
  submitCreateGroup() {
    const name = (document.getElementById('newGroupNameInput')?.value || '').trim();
    const cat = document.getElementById('newGroupCatSelect')?.value || 'Academic';
    if (!name) { this.notify('Enter a group name'); return; }
    const newId = 'grp-' + Date.now();
    this.threads.unshift({
      id: newId, type: 'group', name, avatar: '👥', color: '#ea580c',
      unread: 0, lastMsg: `${cat} group created`, time: 'Just now', members: '1 member',
      messages: [{ id: 'm-init-' + Date.now(), sender: 'System', text: `Created ${cat} group "${name}".`, time: 'Just now', self: false }]
    });
    LS.set('desktop_chats', this.threads);
    this.closeModal();
    this.renderFullGroups();
    this.openGroupChat(newId);
    this.notify(`Group "${name}" created!`);
  },
  openNewDmModal() {
    const list = document.getElementById('newDmContactList');
    if (list) {
      list.innerHTML = AppData.contacts.map(c => `
        <div onclick="App.startDmWith('${c.id}')" style="display:flex;align-items:center;gap:10px;padding:10px;border:1px solid #e2e8f0;border-radius:10px;cursor:pointer;">
          <div style="width:36px;height:36px;border-radius:50%;background:${c.color};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;">${c.avatar}</div>
          <div><div style="font-weight:800;font-size:13px;">${c.name}</div><div style="font-size:11px;color:#64748b;">${c.role}</div></div>
        </div>
      `).join('');
    }
    this.openModal('newDm');
  },
  startDmWith(contactId) {
    const c = AppData.contacts.find(x => x.id === contactId);
    if (!c) return;
    let existing = this.threads.find(t => t.name === c.name);
    if (!existing) {
      existing = {
        id: 'dm-' + c.id, type: 'dm', name: c.name, avatar: c.avatar, color: c.color,
        unread: 0, lastMsg: 'Started direct message', time: 'Just now', members: c.role,
        messages: [{ id: 'm-' + Date.now(), sender: c.name, text: `Hello! Let me know how I can help.`, time: 'Just now', self: false }]
      };
      this.threads.unshift(existing);
      LS.set('desktop_chats', this.threads);
    }
    this.closeModal();
    this.renderFullGroups();
    this.openGroupChat(existing.id);
  },
  openSharePinModal() {
    const list = document.getElementById('sharePinList');
    const items = (window.LPU_DATA?.campusLandmarks || AppData.destinations).slice(0, 10);
    if (list) {
      list.innerHTML = items.map(lm => `
        <div onclick="App.sendLocationPinToActiveChat('${lm.name.replace(/'/g, "\\'")}', '${lm.block || lm.category}')" style="display:flex;justify-content:space-between;align-items:center;padding:10px;border:1px solid #e2e8f0;border-radius:10px;cursor:pointer;">
          <div><div style="font-weight:800;font-size:13px;">📍 ${lm.name}</div><div style="font-size:11px;color:#64748b;">${lm.block || lm.category}</div></div>
          <span style="color:#ea580c;font-weight:800;font-size:11px;">Send Pin →</span>
        </div>
      `).join('');
    }
    this.openModal('sharePin');
  },
  sendLocationPinToActiveChat(name, block) {
    this.closeModal();
    this.shareLocationToChat(name, block);
  },

  /* ══════════════════════════════════════════════════════════════
     FACULTY DIRECTORY & UMS ACADEMIC HUB
     ══════════════════════════════════════════════════════════════ */
  getFacultyList() {
    return (window.LPU_DATA && window.LPU_DATA.facultyDirectory) || [];
  },
  renderFacultySpotlight() {
    const el = document.getElementById('facultySpotlight');
    if (!el) return;
    el.innerHTML = this.getFacultyList().slice(0, 4).map(f => `
      <div class="faculty-card" onclick="App.viewFacultyDetail('${f.name.replace(/'/g, "\\'")}')">
        <div class="faculty-card-avatar" style="background:${f.avatarColor || '#ea580c'};">${f.avatar}</div>
        <div class="faculty-card-name">${f.name}</div>
        <div class="faculty-card-dept">${f.department}</div>
        <div class="faculty-card-role">${f.designation}</div>
        <div class="faculty-card-office">📍 ${f.office}</div>
      </div>
    `).join('');
  },
  renderDirectory() {
    const el = document.getElementById('directoryGrid');
    if (!el) return;
    el.innerHTML = this.getFacultyList().map(f => `
      <div class="faculty-card" onclick="App.viewFacultyDetail('${f.name.replace(/'/g, "\\'")}')">
        <div class="faculty-card-avatar" style="background:${f.avatarColor || '#ea580c'};">${f.avatar}</div>
        <div class="faculty-card-name">${f.name}</div>
        <div class="faculty-card-dept">${f.department}</div>
        <div class="faculty-card-role">${f.designation}</div>
        <div class="faculty-card-office">📍 ${f.office}</div>
      </div>
    `).join('');
  },
  filterDirectory() {
    const q = (document.getElementById('directorySearch')?.value || '').toLowerCase().trim();
    const el = document.getElementById('directoryGrid');
    if (!el) return;
    const matched = this.getFacultyList().filter(f =>
      f.name.toLowerCase().includes(q) || f.department.toLowerCase().includes(q) || f.cabinCode.toLowerCase().includes(q) || f.designation.toLowerCase().includes(q)
    );
    el.innerHTML = matched.map(f => `
      <div class="faculty-card" onclick="App.viewFacultyDetail('${f.name.replace(/'/g, "\\'")}')">
        <div class="faculty-card-avatar" style="background:${f.avatarColor || '#ea580c'};">${f.avatar}</div>
        <div class="faculty-card-name">${f.name}</div>
        <div class="faculty-card-dept">${f.department}</div>
        <div class="faculty-card-role">${f.designation}</div>
        <div class="faculty-card-office">📍 ${f.office}</div>
      </div>
    `).join('');
  },
  viewFacultyDetail(name) {
    const f = this.getFacultyList().find(x => x.name === name);
    if (!f) return;
    this.navigateTo('directory');
    const p = document.getElementById('facultyDetailPanel');
    const cont = document.getElementById('fdpContent');
    if (p && cont) {
      p.style.display = 'block';
      const safeName = f.name.replace(/'/g, "\\'");
      const safeDept = f.department.replace(/'/g, "\\'");
      cont.innerHTML = `
        <div class="fdp-profile-header">
          <div class="fdp-avatar" style="background:${f.avatarColor || '#ea580c'};">${f.avatar}</div>
          <div>
            <div class="fdp-name">${f.name}</div>
            <div class="fdp-role">${f.designation}</div>
            <div class="fdp-dept">${f.department}</div>
          </div>
        </div>
        <div class="fdp-info-table">
          <div class="fdp-row"><span class="fdp-label">School</span><span class="fdp-val">${f.school}</span></div>
          <div class="fdp-row"><span class="fdp-label">Cabin Location</span><span class="fdp-val">${f.office} (${f.cabinCode})</span></div>
          <div class="fdp-row"><span class="fdp-label">Office Hours</span><span class="fdp-val" style="color:#ea580c;">${f.officeHours}</span></div>
          <div class="fdp-row"><span class="fdp-label">Email</span><span class="fdp-val">${f.email}</span></div>
        </div>
        <div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap;">
          <button style="flex:1;padding:10px 14px;border-radius:10px;background:#ea580c;color:#fff;border:none;font-weight:700;font-size:12px;cursor:pointer;" onclick="App.navigateToIndoorCabin('${safeName}', '${f.cabinCode}', '${f.landmarkId}')">
            🧭 Navigate to Cabin (${f.cabinCode})
          </button>
          <button style="padding:10px 14px;border-radius:10px;background:#0284c7;color:#fff;border:none;font-weight:700;font-size:12px;cursor:pointer;" onclick="App.shareCabinToChat('${safeName}', '${f.cabinCode}', '${safeDept}')">
            💬 Share Cabin
          </button>
          <button style="padding:10px 14px;border-radius:10px;background:#0f172a;color:#fff;border:none;font-weight:700;font-size:12px;cursor:pointer;" onclick="App.notify('Email copied: ${f.email}')">
            ✉️ Copy Email
          </button>
        </div>
      `;
    }
  },
  closeFacultyDetail() {
    const p = document.getElementById('facultyDetailPanel');
    if (p) p.style.display = 'none';
  },

  /* UMS Subtabs & Workflows */
  switchUmsSubtab(tab) {
    this.umsSubtab = tab;
    ['overview', 'exams', 'rms', 'duty'].forEach(t => {
      const panel = document.getElementById(`umsSub-${t}`);
      const btn = document.getElementById(`umsTabBtn-${t}`);
      if (panel) panel.style.display = t === tab ? 'block' : 'none';
      if (btn) btn.classList.toggle('active', t === tab);
    });
    if (tab === 'exams') this.renderExamSeating();
    if (tab === 'rms') this.renderRmsTickets();
    if (tab === 'duty') this.renderDutyLeaves();
  },
  renderUmsOverview() {
    const courses = (window.LPU_DATA && window.LPU_DATA.enrolledCourses) || [];
    const grid = document.getElementById('umsCourseAttendanceGrid');
    if (grid && courses.length) {
      grid.innerHTML = courses.map(c => {
        const warn = c.attendance.percentage < 75;
        return `
          <div style="background:${warn ? '#fff1f2' : '#fff'};border:1px solid ${warn ? '#fecdd3' : '#e2e8f0'};border-radius:12px;padding:14px;" class="${warn ? '' : 'lpu-card-surface'}">
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
              <strong style="font-size:12px;color:${warn ? '#be123c' : ''};">${c.code}</strong>
              <span style="font-size:12px;font-weight:800;color:${warn ? '#e11d48' : '#059669'};">${c.attendance.percentage}% ${warn ? '⚠️' : ''}</span>
            </div>
            <div style="font-size:11px;color:#64748b;margin-bottom:6px;">${c.name}</div>
            <div style="background:#f1f5f9;height:6px;border-radius:999px;overflow:hidden;">
              <div style="background:${warn ? '#e11d48' : '#10b981'};height:100%;width:${c.attendance.percentage}%;"></div>
            </div>
            <span style="font-size:11px;color:${warn ? '#9f1239' : '#64748b'};margin-top:6px;display:block;">${c.attendance.attended}/${c.attendance.total} Lectures</span>
          </div>
        `;
      }).join('');
    }
    this.updateSim('init', 0);
  },
  updateSim(kind, delta) {
    if (kind === 'attend') this.simAttend = Math.max(0, this.simAttend + delta);
    if (kind === 'miss') this.simMiss = Math.max(0, this.simMiss + delta);
    const att = 36 + this.simAttend;
    const tot = 50 + this.simAttend + this.simMiss;
    const pct = ((att / tot) * 100).toFixed(1);
    const aEl = document.getElementById('simAttendVal');
    const mEl = document.getElementById('simMissVal');
    const rEl = document.getElementById('simResultPct');
    if (aEl) aEl.textContent = this.simAttend;
    if (mEl) mEl.textContent = this.simMiss;
    if (rEl) {
      rEl.textContent = `${pct}% ${Number(pct) >= 75 ? '✅ Eligible' : '⚠️ Shortfall'}`;
      rEl.style.color = Number(pct) >= 75 ? '#059669' : '#e11d48';
    }
  },
  renderExamSeating() {
    const el = document.getElementById('umsExamSeatingList');
    if (!el) return;
    const seats = (window.LPU_DATA && window.LPU_DATA.examSeatingPlan) || [];
    el.innerHTML = seats.map(s => `
      <div class="lpu-card-surface" style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <span style="font-size:11px;font-weight:800;background:#fff7ed;color:#c2410c;padding:2px 8px;border-radius:6px;">${s.courseCode}</span>
          <span style="font-size:11px;color:#64748b;">${s.date}</span>
        </div>
        <div style="font-weight:800;font-size:14px;margin-bottom:4px;">${s.courseName}</div>
        <div style="font-size:12px;color:#475569;margin-bottom:8px;">🕒 ${s.timeSlot} · Room <strong>${s.roomCode}</strong> · Seat <strong style="color:#ea580c;">${s.seatNumber}</strong></div>
        <button onclick="App.navigateToIndoorRoom('${s.roomCode}')" style="width:100%;padding:8px;background:#0f172a;color:#fff;border:none;border-radius:8px;font-weight:700;font-size:12px;cursor:pointer;">🧭 Navigate to Exam Hall (${s.roomCode})</button>
      </div>
    `).join('');
  },
  renderRmsTickets() {
    const el = document.getElementById('umsRmsList');
    if (!el) return;
    el.innerHTML = this.rmsTickets.map(t => `
      <div class="lpu-card-surface" style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;display:flex;justify-content:space-between;align-items:center;gap:12px;">
        <div>
          <div style="font-size:11px;color:#64748b;font-family:monospace;">${t.id} · ${t.category} · ${t.createdAt}</div>
          <div style="font-weight:800;font-size:13px;margin:2px 0;">${t.subject}</div>
          <div style="font-size:12px;color:#64748b;">${t.description}</div>
        </div>
        <span style="font-size:11px;font-weight:800;padding:4px 10px;border-radius:999px;background:#fef3c7;color:#b45309;white-space:nowrap;">${t.status}</span>
      </div>
    `).join('');
  },
  submitRmsTicket() {
    const subj = (document.getElementById('rmsSubjectInput')?.value || '').trim();
    const cat = document.getElementById('rmsCategorySelect')?.value || 'Academic';
    const desc = (document.getElementById('rmsDescInput')?.value || '').trim();
    if (!subj) { this.notify('Enter query subject'); return; }
    this.rmsTickets.unshift({
      id: 'RMS-2026-' + Math.floor(1100 + Math.random() * 8900),
      category: cat,
      subject: subj,
      description: desc || 'Submitted via LPU Connect RMS portal.',
      status: 'Open',
      createdAt: 'Just now'
    });
    LS.set('rms_tickets', this.rmsTickets);
    document.getElementById('rmsSubjectInput').value = '';
    document.getElementById('rmsDescInput').value = '';
    this.renderRmsTickets();
    this.notify('RMS Support Ticket submitted!');
  },
  renderDutyLeaves() {
    const el = document.getElementById('umsDutyLeaveList');
    if (!el) return;
    el.innerHTML = this.dutyLeaves.map(dl => `
      <div class="lpu-card-surface" style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;display:flex;justify-content:space-between;align-items:center;gap:12px;">
        <div>
          <div style="font-weight:800;font-size:13px;">${dl.eventName}</div>
          <div style="font-size:12px;color:#64748b;">Date: ${dl.date} · Courses: ${(dl.courseCodes || []).join(', ')}</div>
        </div>
        <span style="font-size:11px;font-weight:800;padding:4px 10px;border-radius:999px;background:${dl.status === 'approved' ? '#dcfce7' : '#fef3c7'};color:${dl.status === 'approved' ? '#166534' : '#b45309'};text-transform:uppercase;">${dl.status}</span>
      </div>
    `).join('');
  },
  submitDutyLeave() {
    const ev = (document.getElementById('dlEventInput')?.value || '').trim();
    const dt = document.getElementById('dlDateInput')?.value || new Date().toISOString().slice(0, 10);
    const courses = (document.getElementById('dlCoursesInput')?.value || 'INT219').split(',').map(s => s.trim()).filter(Boolean);
    if (!ev) { this.notify('Enter event name'); return; }
    this.dutyLeaves.unshift({ id: 'DL-' + Date.now(), eventName: ev, date: dt, courseCodes: courses, status: 'pending' });
    LS.set('duty_leaves', this.dutyLeaves);
    document.getElementById('dlEventInput').value = '';
    this.renderDutyLeaves();
    this.notify('Duty Leave request submitted!');
  },
  openAcademicDocModal(kind) {
    const titleEl = document.getElementById('academicDocTitle');
    const bodyEl = document.getElementById('academicDocBody');
    if (!titleEl || !bodyEl) return;
    const s = this.authSession || { name: 'Alex Devgan', regNo: '12204892', section: 'K22GF' };
    if (kind === 'gradecard') {
      titleEl.textContent = '🎓 Provisional Grade Card — Semester 6';
      bodyEl.innerHTML = `
        <div style="border:1px solid #e2e8f0;border-radius:12px;padding:16px;font-size:12px;">
          <div style="display:flex;justify-content:space-between;margin-bottom:10px;"><strong>${s.name} (${s.regNo})</strong><span>CGPA: <strong>8.84</strong> · TGPA: <strong>9.10</strong></span></div>
          <table style="width:100%;border-collapse:collapse;">
            <thead><tr style="border-bottom:1px solid #cbd5e1;"><th style="padding:6px;">Course</th><th style="padding:6px;">Credits</th><th style="padding:6px;">Grade</th></tr></thead>
            <tbody>
              <tr><td style="padding:6px;">CSE316 Operating Systems</td><td style="padding:6px;">4</td><td style="padding:6px;">A+</td></tr>
              <tr><td style="padding:6px;">CSE205 Data Structures</td><td style="padding:6px;">4</td><td style="padding:6px;">O</td></tr>
              <tr><td style="padding:6px;">INT219 Front End Web Tech</td><td style="padding:6px;">3</td><td style="padding:6px;">A</td></tr>
              <tr><td style="padding:6px;">MTH401 Discrete Math</td><td style="padding:6px;">4</td><td style="padding:6px;">A+</td></tr>
            </tbody>
          </table>
          <button onclick="window.print()" style="margin-top:14px;padding:8px 16px;background:#ea580c;color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;">🖨️ Print Grade Card</button>
        </div>
      `;
    } else if (kind === 'feereceipt') {
      titleEl.textContent = '🧾 LPU Semester Fee Receipt (2026-27)';
      bodyEl.innerHTML = `
        <div style="border:1px solid #e2e8f0;border-radius:12px;padding:16px;font-size:12px;">
          <p><strong>Receipt No:</strong> LPU-FEE-2026-88412 | <strong>Student:</strong> ${s.name} (${s.regNo})</p>
          <p><strong>Tuition & Hostel Fee Paid:</strong> ₹1,42,500.00 (Status: <span style="color:#059669;font-weight:800;">PAID ✓</span>)</p>
          <button onclick="window.print()" style="margin-top:10px;padding:8px 16px;background:#059669;color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;">🖨️ Print Receipt</button>
        </div>
      `;
    } else {
      const seats = (window.LPU_DATA && window.LPU_DATA.examSeatingPlan) || [];
      titleEl.textContent = '📝 End-Term Admit Card & Seating Slip';
      bodyEl.innerHTML = `
        <div style="border:1px solid #e2e8f0;border-radius:12px;padding:16px;font-size:12px;">
          <p><strong>Candidate:</strong> ${s.name} | <strong>Reg No:</strong> ${s.regNo} | <strong>Section:</strong> ${s.section}</p>
          ${seats.map(x => `<div style="padding:6px 0;border-bottom:1px solid #f1f5f9;"><strong>${x.courseCode}</strong> (${x.date}) — Room <strong>${x.roomCode}</strong> · Seat <strong>${x.seatNumber}</strong></div>`).join('')}
          <button onclick="window.print()" style="margin-top:12px;padding:8px 16px;background:#ea580c;color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;">🖨️ Print Admit Card</button>
        </div>
      `;
    }
    this.openModal('academicDoc');
  },

  /* Timetable */
  renderTimetableTabs() {
    const el = document.getElementById('ttDayTabs');
    if (!el) return;
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    el.innerHTML = days.map(d => `<div class="tt-day-tab ${d === this.activeDay ? 'active' : ''}" onclick="App.renderTimetable('${d}')">${d}</div>`).join('');
  },
  getDaySlots(shortDay) {
    const map = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday' };
    const full = map[shortDay] || 'Monday';
    const tt = window.LPU_DATA && window.LPU_DATA.studentTimetable;
    if (tt && tt[full]) {
      return tt[full].map(s => ({ time: s.timeFormatted, subject: `${s.courseCode}: ${s.courseName}`, room: s.roomCode, type: s.type }));
    }
    return [{ time: '09:00 - 10:00 AM', subject: 'CSE316: Operating Systems', room: '38-405', type: 'lecture' }];
  },
  renderTimetable(day) {
    this.activeDay = day;
    this.renderTimetableTabs();
    const el = document.getElementById('ttSchedule');
    if (!el) return;
    el.innerHTML = this.getDaySlots(day).map(c => `
      <div class="tt-class">
        <span class="tt-time">${c.time}</span>
        <div style="flex:1;">
          <div class="tt-subject">${c.subject}</div>
          <div class="tt-room" style="cursor:pointer;" onclick="App.navigateToIndoorRoom('${c.room}')">
            <span style="color:#ea580c;font-weight:700;">📍 ${c.room}</span>
            <span style="font-size:10px;background:#ffedd5;color:#c2410c;padding:2px 6px;border-radius:4px;margin-left:6px;font-weight:700;">Navigate Room →</span>
          </div>
        </div>
        <span class="tt-type ${c.type}">${c.type.toUpperCase()}</span>
      </div>
    `).join('');
  },
  renderRightPanelClasses() {
    const el = document.getElementById('rpClasses');
    if (!el) return;
    el.innerHTML = this.getDaySlots('Mon').slice(0, 3).map(c => `
      <div class="rp-class-item" style="cursor:pointer;" onclick="App.navigateToIndoorRoom('${c.room}')">
        <span class="rp-class-time">${c.time.split(' ')[0]}</span>
        <div><div class="rp-class-name">${c.subject}</div><div class="rp-class-room">📍 ${c.room}</div></div>
      </div>
    `).join('');
  },

  /* Events & Services */
  renderEvents() {
    const el = document.getElementById('eventsList');
    if (!el) return;
    el.innerHTML = AppData.events.map((e, idx) => `
      <div class="event-card">
        <div class="event-date-block"><div class="event-date-month">${e.month}</div><div class="event-date-day">${e.day}</div></div>
        <div class="event-info">
          <div class="event-title">${e.title}</div>
          <div class="event-desc">${e.desc}</div>
          <div class="event-location">📍 ${e.loc}</div>
          <button class="event-register-btn" id="regBtn-${idx}" onclick="App.registerEvent(${idx})">Register Pass</button>
        </div>
      </div>
    `).join('');
  },
  registerEvent(idx) {
    const btn = document.getElementById(`regBtn-${idx}`);
    if (btn) {
      btn.textContent = 'Registered ✓';
      btn.classList.add('registered');
      this.notify('Pass registered successfully!');
    }
  },
  renderServices() {
    const el = document.getElementById('servicesGrid');
    if (!el) return;
    const svcs = [
      { key: 'service-library', icon: '📚', title: 'Central Library', desc: '24/7 reading hall, RFID books & digital journals' },
      { key: 'service-transport', icon: '🚌', title: 'Campus Shuttle & Buses', desc: '50+ city routes & internal shuttle loop' },
      { key: 'service-hostel', icon: '🏠', title: 'Hostel & Gate Pass', desc: 'BH-4 Room 312, laundry & maintenance' },
      { key: 'service-canteen', icon: '🍽️', title: 'Uni-Mall & Mess', desc: 'Daily mess menu & 25+ campus outlets' },
      { key: 'service-emergency', icon: '🚨', title: '24/7 Emergency & Health', desc: 'Uni-Hospital ambulance, security & helpline' }
    ];
    el.innerHTML = svcs.map(s => `
      <div class="dest-card" onclick="App.openModal('${s.key}')">
        <span class="dest-icon">${s.icon}</span>
        <div><div class="dest-name">${s.title}</div><div class="dest-distance">${s.desc}</div></div>
      </div>
    `).join('');
  },

  /* ══════════════════════════════════════════════════════════════
     OUTDOOR LEAFLET MAP + BUILDING POLYGONS + 19-NODE DIJKSTRA LPURouter
     ══════════════════════════════════════════════════════════════ */
  leafletMap: null,
  mapMarkers: [],
  mapRouteLayer: null,
  userLocationMarker: null,
  currentMapLayer: 'streets',
  activeSearchedLandmark: null,
  activeSearchedRoom: null,

  renderDestinations() {
    const el = document.getElementById('destGrid');
    if (!el) return;
    el.innerHTML = AppData.destinations.map(d => `
      <div class="dest-card" onclick="App.selectDestination('${d.name.replace(/'/g, "\\'")}')">
        <span class="dest-icon">${d.icon}</span>
        <div>
          <div class="dest-name">${d.name}</div>
          <div class="dest-distance">📍 ${d.block} · ${d.dist}</div>
        </div>
      </div>
    `).join('');
  },

  populatePlannerDatalist() {
    const dl = document.getElementById('campusPlannerDatalist');
    if (!dl) return;
    const lpu = window.LPU_DATA || {};
    const landmarks = lpu.campusLandmarks || AppData.destinations;
    const rooms = lpu.campusRooms || [];
    const faculty = lpu.facultyDirectory || [];

    const options = [
      'My Current Location (GPS)',
      ...landmarks.map(l => l.name),
      ...rooms.map(r => `${r.id} (${r.name})`),
      ...faculty.map(f => `${f.cabinCode} (${f.name})`)
    ];
    dl.innerHTML = options.map(o => `<option value="${o.replace(/"/g, '&quot;')}"></option>`).join('');
  },

  resolvePlannerPlace(rawText) {
    const txt = (rawText || '').trim();
    const low = txt.toLowerCase();
    const lpu = window.LPU_DATA || {};
    const landmarks = lpu.campusLandmarks || AppData.destinations;

    if (!txt || low.includes('gps') || low.includes('current location')) {
      if (this.userLocationMarker) {
        const ll = this.userLocationMarker.getLatLng();
        return { name: 'My Current GPS Location', lat: ll.lat, lng: ll.lng };
      }
      return { name: 'Main Gate 1 (NH-44 GT Road)', lat: 31.2515, lng: 75.7048, id: 'gate-1' };
    }

    // 1. Check exact or prefix room code (e.g., "38-405" or "38-405 (Operating Systems...)")
    const codeToken = txt.split(' ')[0];
    const roomObj = lpu.findRoomByCode ? lpu.findRoomByCode(codeToken) : null;
    const indoorNode = window.IndoorEngine ? window.IndoorEngine.findNode(codeToken) : null;
    if (roomObj || indoorNode) {
      const bCode = roomObj ? roomObj.buildingCode : (indoorNode.buildingId.replace('block-', '').toUpperCase());
      const lm = landmarks.find(l => l.id === (indoorNode?.buildingId || `block-${bCode}`) || l.code === bCode) || landmarks[0];
      return {
        name: roomObj ? `${roomObj.id} (${roomObj.name})` : `${indoorNode.code} (${indoorNode.name})`,
        lat: lm.lat,
        lng: lm.lng,
        buildingId: indoorNode ? indoorNode.buildingId : lm.id,
        roomCode: roomObj ? roomObj.id : indoorNode.code,
        floor: roomObj ? roomObj.floor : indoorNode.floor
      };
    }

    // 2. Check faculty name or cabin
    const fac = (lpu.facultyDirectory || []).find(f => f.name.toLowerCase().includes(low) || f.cabinCode.toLowerCase() === low);
    if (fac) {
      const lm = landmarks.find(l => l.id === fac.landmarkId) || landmarks[0];
      return {
        name: `Cabin ${fac.cabinCode} (${fac.name})`,
        lat: fac.lat || lm.lat,
        lng: fac.lng || lm.lng,
        buildingId: fac.landmarkId,
        roomCode: fac.cabinCode
      };
    }

    // 3. Check landmarks
    const lmMatch = landmarks.find(l =>
      l.name.toLowerCase().includes(low) ||
      l.id.toLowerCase() === low ||
      (l.code && l.code.toLowerCase() === low)
    );
    if (lmMatch) {
      const indoorB = window.IndoorEngine?.buildings.find(b => b.id === lmMatch.id || b.code === lmMatch.code);
      return {
        name: lmMatch.name,
        lat: lmMatch.lat,
        lng: lmMatch.lng,
        id: lmMatch.id,
        buildingId: indoorB ? indoorB.id : undefined
      };
    }

    return { name: 'Block 38 (School of CSE)', lat: 31.2542, lng: 75.7052, buildingId: 'block-38' };
  },

  handlePlannerChange() {
    const destEl = document.getElementById('routeDestInput');
    const handoffDiv = document.getElementById('plannerIndoorHandoff');
    const uniCard = document.getElementById('unifiedJourneyCard');
    if (!destEl) return;
    const dest = this.resolvePlannerPlace(destEl.value);
    if (handoffDiv) handoffDiv.style.display = dest.buildingId ? 'flex' : 'none';
    if (uniCard && !dest.roomCode) uniCard.style.display = 'none';
  },

  swapPlannerLocations() {
    const origEl = document.getElementById('routeOriginInput');
    const destEl = document.getElementById('routeDestInput');
    if (!origEl || !destEl) return;
    const tmp = origEl.value;
    origEl.value = destEl.value;
    destEl.value = tmp;
    this.handlePlannerChange();
    this.routePlannerOnMap();
  },

  routePlannerOnMap() {
    const origEl = document.getElementById('routeOriginInput');
    const destEl = document.getElementById('routeDestInput');
    if (!origEl || !destEl) return;
    const start = this.resolvePlannerPlace(origEl.value);
    const end = this.resolvePlannerPlace(destEl.value);
    this.walkToCoord(end.lat, end.lng, end.name, start.lat, start.lng, start.name, end);
  },

  copyMapDeepLink() {
    const orig = encodeURIComponent(document.getElementById('routeOriginInput')?.value || 'Gate 1');
    const dest = encodeURIComponent(document.getElementById('routeDestInput')?.value || '38-405');
    const url = `${window.location.origin}${window.location.pathname}?section=map&from=${orig}&to=${dest}`;
    if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
    this.notify(`Copied shareable route link!`);
  },

  openGoogleMapsDirect() {
    const start = this.resolvePlannerPlace(document.getElementById('routeOriginInput')?.value);
    const end = this.resolvePlannerPlace(document.getElementById('routeDestInput')?.value);
    window.open(`https://www.google.com/maps/dir/?api=1&origin=${start.lat},${start.lng}&destination=${end.lat},${end.lng}&travelmode=walking`, '_blank', 'noopener,noreferrer');
  },

  openOpenStreetMapDirect() {
    const start = this.resolvePlannerPlace(document.getElementById('routeOriginInput')?.value);
    const end = this.resolvePlannerPlace(document.getElementById('routeDestInput')?.value);
    window.open(`https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&route=${start.lat}%2C${start.lng}%3B${end.lat}%2C${end.lng}`, '_blank', 'noopener,noreferrer');
  },

  plannerLaunchIndoor() {
    const dest = this.resolvePlannerPlace(document.getElementById('routeDestInput')?.value);
    if (dest.roomCode) {
      this.navigateToIndoorRoom(dest.roomCode);
    } else if (dest.buildingId) {
      this.onIndoorBuildingChange(dest.buildingId);
      this.navigateTo('indoor');
    } else {
      this.notify('Selected destination does not have an indoor floor map.');
    }
  },

  initMap() {
    const container = document.getElementById('campusLeafletMap');
    if (!container || typeof L === 'undefined' || this.leafletMap) return;

    this.leafletMap = L.map('campusLeafletMap', { center: [31.253609, 75.70367], zoom: 16, minZoom: 14, maxZoom: 19 });
    const offlineTile = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><rect width="256" height="256" fill="#f8fafc"/><path d="M0 64h256M0 128h256M0 192h256M64 0v256M128 0v256M192 0v256" stroke="#e2e8f0" stroke-width="0.75" stroke-dasharray="4,4"/></svg>');

    this.streetTiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap | LPU Campus Connect',
      errorTileUrl: offlineTile
    }).addTo(this.leafletMap);
    this.streetTiles.on('tileerror', e => { if (e && e.tile) e.tile.src = offlineTile; });

    this.satTiles = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri',
      errorTileUrl: offlineTile
    });

    this.renderOfflineCampusFootprints();
    this.renderMapMarkers();
  },

  renderOfflineCampusFootprints() {
    if (!this.leafletMap) return;
    // Campus perimeter
    L.polygon([[31.2500, 75.6980], [31.2625, 75.6985], [31.2625, 75.7095], [31.2495, 75.7085]], {
      color: '#F37021', weight: 1.5, dashArray: '6, 6', fillColor: '#ea580c', fillOpacity: 0.03
    }).addTo(this.leafletMap);

    // Building footprints (Offline GeoJSON-style polygons)
    const footprints = [
      { name: 'Block 38 (CSE)', color: '#ea580c', coords: [[31.2540, 75.7049], [31.2544, 75.7049], [31.2544, 75.7055], [31.2540, 75.7055]] },
      { name: 'Block 34 (Business)', color: '#ea580c', coords: [[31.2550, 75.7025], [31.2554, 75.7025], [31.2554, 75.7031], [31.2550, 75.7031]] },
      { name: 'Block 32 (Polytechnic)', color: '#ea580c', coords: [[31.2546, 75.7029], [31.2550, 75.7029], [31.2550, 75.7035], [31.2546, 75.7035]] },
      { name: 'Block 35 (Auditorium)', color: '#7c3aed', coords: [[31.2530, 75.7012], [31.2534, 75.7012], [31.2534, 75.7018], [31.2530, 75.7018]] },
      { name: 'Central Library', color: '#2563eb', coords: [[31.2569, 75.7039], [31.2573, 75.7039], [31.2573, 75.7045], [31.2569, 75.7045]] },
      { name: 'Uni-Mall', color: '#d97706', coords: [[31.2536, 75.7035], [31.2540, 75.7035], [31.2540, 75.7041], [31.2536, 75.7041]] }
    ];
    footprints.forEach(fp => {
      L.polygon(fp.coords, { color: fp.color, weight: 2, fillColor: fp.color, fillOpacity: 0.16 })
        .addTo(this.leafletMap)
        .bindTooltip(fp.name, { sticky: true });
    });

    // Central Spine Road
    L.polyline([[31.2515, 75.7048], [31.2539, 75.7043], [31.2552, 75.7038], [31.2569, 75.7042], [31.2590, 75.7038]], {
      color: '#3b82f6', weight: 4, opacity: 0.6, dashArray: '8, 6'
    }).addTo(this.leafletMap);
  },

  renderMapMarkers(category = 'all') {
    if (!this.leafletMap) return;
    this.mapMarkers.forEach(m => this.leafletMap.removeLayer(m));
    this.mapMarkers = [];
    const rawData = (window.LPU_DATA && window.LPU_DATA.campusLandmarks) || AppData.destinations;

    rawData.forEach(item => {
      const catLower = (item.category || '').toLowerCase();
      if (category === 'academic' && !catLower.includes('academic')) return;
      if (category === 'hostels' && !catLower.includes('hostel') && !item.id.startsWith('bh-') && !item.id.startsWith('gh-')) return;
      if (category === 'dining' && !catLower.includes('dining') && !catLower.includes('mall')) return;
      if (category === 'gates' && !catLower.includes('gate')) return;

      const color = catLower.includes('academic') ? '#ea580c' : catLower.includes('dining') ? '#d97706' : catLower.includes('hostel') ? '#2563eb' : catLower.includes('gate') ? '#059669' : '#7c3aed';
      const customIcon = L.divIcon({
        className: 'lpu-custom-pin',
        html: `<div style="display:flex;flex-direction:column;align-items:center;"><div style="width:28px;height:28px;border-radius:50%;background:${color};border:2px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;color:#fff;font-size:12px;">📍</div><div style="background:#0f172a;color:#fff;font-size:9px;font-weight:700;padding:1px 6px;border-radius:999px;margin-top:2px;white-space:nowrap;">${item.code || item.block || item.name.split(' ')[0]}</div></div>`,
        iconSize: [28, 44], iconAnchor: [14, 28], popupAnchor: [0, -28]
      });

      const safeName = item.name.replace(/'/g, "\\'");
      const safeBlock = (item.block || item.category || 'LPU').replace(/'/g, "\\'");
      const hasInd = item.hasIndoorMap || ['block-38', 'block-34', 'block-32', 'block-35', 'central-library', 'uni-mall'].includes(item.id);
      const popupHtml = `
        <div style="font-family:sans-serif;width:240px;padding:4px;">
          <h4 style="margin:0 0 4px 0;font-size:13px;font-weight:800;color:#0f172a;">${item.name}</h4>
          <p style="margin:0 0 8px 0;font-size:11px;color:#475569;">${item.description || 'LPU Campus Facility'}</p>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            <button onclick="App.walkToCoord(${item.lat}, ${item.lng}, '${safeName}')" style="flex:1;background:#ea580c;color:#fff;border:none;padding:6px 8px;border-radius:8px;font-weight:700;font-size:11px;cursor:pointer;">🚶 Walk</button>
            ${hasInd ? `<button onclick="App.onIndoorBuildingChange('${item.id}'); App.navigateTo('indoor');" style="background:#0f172a;color:#fff;border:none;padding:6px 8px;border-radius:8px;font-weight:700;font-size:11px;cursor:pointer;">🏢 Indoor</button>` : ''}
            <button onclick="App.shareLocationToChat('${safeName}', '${safeBlock}')" style="background:#0284c7;color:#fff;border:none;padding:6px 8px;border-radius:8px;font-weight:700;font-size:11px;cursor:pointer;">💬 Pin</button>
          </div>
        </div>
      `;

      const marker = L.marker([item.lat, item.lng], { icon: customIcon }).addTo(this.leafletMap).bindPopup(popupHtml);
      this.mapMarkers.push(marker);
    });
  },
  filterMapCategory(cat) {
    this.renderMapMarkers(cat);
    this.notify(`Map filter: ${cat.toUpperCase()}`);
  },
  toggleMapLayer() {
    if (!this.leafletMap) return;
    const btn = document.getElementById('mapLayerBtn');
    if (this.currentMapLayer === 'streets') {
      this.leafletMap.removeLayer(this.streetTiles);
      this.satTiles.addTo(this.leafletMap);
      this.currentMapLayer = 'satellite';
      if (btn) btn.textContent = '🗺️ Streets';
    } else {
      this.leafletMap.removeLayer(this.satTiles);
      this.streetTiles.addTo(this.leafletMap);
      this.currentMapLayer = 'streets';
      if (btn) btn.textContent = '🛰️ Satellite';
    }
  },
  locateUserOnMap() {
    if (!navigator.geolocation) { this.notify('Geolocation unavailable'); return; }
    navigator.geolocation.getCurrentPosition(pos => {
      const coords = [pos.coords.latitude, pos.coords.longitude];
      if (this.userLocationMarker && this.leafletMap) this.leafletMap.removeLayer(this.userLocationMarker);
      const userIcon = L.divIcon({ className: 'user-pin', html: '<div style="width:16px;height:16px;border-radius:50%;background:#2563eb;border:3px solid #fff;box-shadow:0 0 12px #2563eb;"></div>', iconSize: [16, 16], iconAnchor: [8, 8] });
      if (this.leafletMap) {
        this.userLocationMarker = L.marker(coords, { icon: userIcon }).addTo(this.leafletMap).bindPopup('You are here');
        this.leafletMap.flyTo(coords, 17);
      }
      this.notify('GPS pin updated');
    }, () => this.notify('Using Gate 1 fallback (GPS permission denied)'));
  },
  handleRoomSearch(val) {
    const q = (val || '').trim();
    const banner = document.getElementById('desktopRoomBanner');
    const title = document.getElementById('drbTitle');
    const desc = document.getElementById('drbDesc');
    if (!q || q.length < 2) { if (banner) banner.style.display = 'none'; return; }

    const resolved = this.resolvePlannerPlace(q);
    if (resolved && banner && title && desc) {
      this.activeSearchedLandmark = { id: resolved.buildingId || resolved.id || 'block-38', name: resolved.name, lat: resolved.lat, lng: resolved.lng };
      this.activeSearchedRoom = resolved.roomCode ? { code: resolved.roomCode, floor: resolved.floor || 0 } : null;
      banner.style.display = 'flex';
      title.textContent = `🎯 ${resolved.name}`;
      desc.textContent = resolved.roomCode
        ? `Indoor room verified in ${resolved.buildingId?.toUpperCase()} · Floor ${resolved.floor ?? 'N/A'}.`
        : `Campus landmark verified for walking navigation.`;
    }
  },
  routeToSearchedRoom() {
    if (this.activeSearchedLandmark) {
      this.walkToCoord(this.activeSearchedLandmark.lat, this.activeSearchedLandmark.lng, this.activeSearchedLandmark.name, null, null, null, { buildingId: this.activeSearchedLandmark.id, roomCode: this.activeSearchedRoom?.code });
    }
  },
  enterIndoorMapFromSearch() {
    if (this.activeSearchedRoom?.code) this.navigateToIndoorRoom(this.activeSearchedRoom.code);
    else if (this.activeSearchedLandmark?.id) {
      this.onIndoorBuildingChange(this.activeSearchedLandmark.id);
      this.navigateTo('indoor');
    }
  },
  async walkToCoord(destLat, destLng, destName, startLat, startLng, startName, destMeta) {
    if (!this.leafletMap) return;
    const start = (startLat && startLng) ? [startLat, startLng] : [31.2515, 75.7048];
    const end = [destLat, destLng];
    const originLabel = startName || 'Main Gate 1';

    const card = document.getElementById('desktopRouteCard');
    const drcDist = document.getElementById('drcDist');
    const drcTime = document.getElementById('drcTime');
    const drcSteps = document.getElementById('drcSteps');
    const drcEngine = document.getElementById('drcEngine');
    if (card) card.style.display = 'block';
    if (this.mapRouteLayer) { this.leafletMap.removeLayer(this.mapRouteLayer); this.mapRouteLayer = null; }

    let routeRes;
    if (window.LPURouter && window.LPURouter.getWalkingRoute) {
      routeRes = await window.LPURouter.getWalkingRoute(start, end, originLabel, destName);
    } else {
      routeRes = { coordinates: [start, end], distance: 320, duration: 270, steps: [{ instruction: `Walk to ${destName}` }], isFallback: true };
    }

    this.mapRouteLayer = L.polyline(routeRes.coordinates, { color: '#ea580c', weight: 5, opacity: 0.9, dashArray: '8, 6' }).addTo(this.leafletMap);
    this.leafletMap.fitBounds(this.mapRouteLayer.getBounds(), { padding: [50, 50] });

    if (drcDist) drcDist.textContent = routeRes.distance > 1000 ? `${(routeRes.distance / 1000).toFixed(1)} km` : `${routeRes.distance} m`;
    if (drcTime) drcTime.textContent = `${Math.ceil(routeRes.duration / 60)} min`;
    if (drcEngine) drcEngine.textContent = routeRes.isFallback ? 'Dijkstra Graph' : 'OSRM Foot';
    if (drcSteps) drcSteps.innerHTML = (routeRes.steps || []).map(s => `<div style="padding:4px 0;border-bottom:1px solid #f1f5f9;">• ${typeof s === 'string' ? s : s.instruction}</div>`).join('');

    // Unified Outdoor -> Indoor summary when targeting a room
    const uniCard = document.getElementById('unifiedJourneyCard');
    if (uniCard && destMeta && destMeta.roomCode && window.IndoorEngine) {
      const node = window.IndoorEngine.findNode(destMeta.roomCode);
      if (node) {
        const bDefaultStart = window.IndoorEngine.nodes.find(n => n.buildingId === node.buildingId && n.type === 'entrance');
        const indRoute = bDefaultStart ? window.IndoorEngine.aStar(bDefaultStart.id, node.id, false) : null;
        const indDist = indRoute ? indRoute.distance : 45;
        uniCard.style.display = 'block';
        uniCard.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <strong>🧭 Unified Outdoor → Indoor Route (${destMeta.roomCode}):</strong>
              <span>Outdoor walk <strong>${routeRes.distance}m</strong> (~${Math.ceil(routeRes.duration / 60)} min) + Indoor walk <strong>${indDist}m</strong> to Floor ${node.floor} (${node.name}).</span>
            </div>
            <button onclick="App.navigateToIndoorRoom('${destMeta.roomCode}')" style="background:#ea580c;color:#fff;border:none;border-radius:8px;padding:5px 12px;font-weight:700;font-size:11px;cursor:pointer;">Continue Inside →</button>
          </div>
        `;
      }
    } else if (uniCard) {
      uniCard.style.display = 'none';
    }
  },
  clearMapRoute() {
    if (this.mapRouteLayer && this.leafletMap) { this.leafletMap.removeLayer(this.mapRouteLayer); this.mapRouteLayer = null; }
    const card = document.getElementById('desktopRouteCard');
    if (card) card.style.display = 'none';
  },

  /* ══════════════════════════════════════════════════════════════
     INDOOR NAVIGATION ENGINE (6 BUILDINGS, SVG PAN/ZOOM, TTS, QR, ADMIN CRUD)
     ══════════════════════════════════════════════════════════════ */
  indoorBuilding: 'block-38',
  indoorFloor: 4,
  indoorStartId: '38-0-ENT-MAIN',
  indoorDestId: '38-4-38-405',
  indoorAlgorithm: 'a-star',
  indoorWheelchair: false,
  indoorCurrentRoute: null,
  indoorZoom: 1,
  indoorSpeaking: false,

  initIndoor() {
    this.populateIndoorDropdowns();
    this.renderIndoorFloorTabs();
    this.runIndoorRoute();
  },

  filterIndoorRooms(q) {
    const res = document.getElementById('indoorRoomSearchResults');
    if (!res) return;
    const clean = (q || '').toLowerCase().trim();
    if (!clean || !window.IndoorEngine) { res.style.display = 'none'; return; }
    const matches = window.IndoorEngine.nodes.filter(n =>
      (n.type === 'room' || n.type === 'lab' || n.type === 'faculty' || n.type === 'cabin' || n.type === 'utility') &&
      (n.code.toLowerCase().includes(clean) || n.name.toLowerCase().includes(clean))
    ).slice(0, 10);

    if (matches.length === 0) {
      res.innerHTML = `<div style="padding:10px;font-size:12px;color:#64748b;">No rooms matching "${q}"</div>`;
    } else {
      res.innerHTML = matches.map(n => `
        <div onclick="App.jumpToIndoorNode('${n.id}')" style="padding:9px 12px;border-bottom:1px solid #f1f5f9;cursor:pointer;display:flex;justify-content:space-between;align-items:center;font-size:12px;">
          <div><strong>${n.code}</strong> — ${n.name}</div>
          <span style="font-size:10px;color:#ea580c;font-weight:700;">${n.buildingId.toUpperCase()} · Fl ${n.floor}</span>
        </div>
      `).join('');
    }
    res.style.display = 'block';
  },

  jumpToIndoorNode(nodeId) {
    const res = document.getElementById('indoorRoomSearchResults');
    if (res) res.style.display = 'none';
    const node = window.IndoorEngine?.nodeMap.get(nodeId);
    if (!node) return;
    if (node.buildingId !== this.indoorBuilding) {
      this.onIndoorBuildingChange(node.buildingId, node.id);
    } else {
      this.indoorDestId = node.id;
      const destSel = document.getElementById('indoorDestSelect');
      if (destSel) destSel.value = node.id;
      this.runIndoorRoute();
    }
  },

  populateIndoorDropdowns() {
    const engine = window.IndoorEngine;
    if (!engine) return;
    const startSel = document.getElementById('indoorStartSelect');
    const destSel = document.getElementById('indoorDestSelect');
    if (!startSel || !destSel) return;

    const bNodes = engine.nodes.filter(n => n.buildingId === this.indoorBuilding);
    startSel.innerHTML = bNodes.map(n => `<option value="${n.id}" ${n.id === this.indoorStartId ? 'selected' : ''}>[Fl ${n.floor}] ${n.name} (${n.code})</option>`).join('');
    const destCandidates = bNodes.filter(n => n.type === 'room' || n.type === 'lab' || n.type === 'faculty' || n.type === 'cabin' || n.type === 'utility');
    destSel.innerHTML = (destCandidates.length ? destCandidates : bNodes).map(n => `<option value="${n.id}" ${n.id === this.indoorDestId ? 'selected' : ''}>[Fl ${n.floor}] ${n.name} (${n.code})</option>`).join('');
  },

  onIndoorBuildingChange(bId, explicitDestId) {
    const engine = window.IndoorEngine;
    this.indoorBuilding = bId;
    const bSel = document.getElementById('indoorBuildingSelect');
    if (bSel) bSel.value = bId;
    if (engine) {
      const bNodes = engine.nodes.filter(n => n.buildingId === bId);
      const ent = bNodes.find(n => n.type === 'entrance') || bNodes[0];
      const dest = explicitDestId ? engine.nodeMap.get(explicitDestId) : (bNodes.find(n => n.code === '38-405') || bNodes.find(n => n.type === 'room' || n.type === 'lab' || n.type === 'faculty' || n.type === 'utility') || bNodes[bNodes.length - 1]);
      if (ent) this.indoorStartId = ent.id;
      if (dest) {
        this.indoorDestId = dest.id;
        this.indoorFloor = dest.floor;
      } else {
        this.indoorFloor = 0;
      }
    }
    this.populateIndoorDropdowns();
    this.renderIndoorFloorTabs();
    this.runIndoorRoute();
  },

  setIndoorAlgorithm(algo) {
    this.indoorAlgorithm = algo;
    const btnA = document.getElementById('btnAlgoAStar');
    const btnD = document.getElementById('btnAlgoDijkstra');
    if (btnA && btnD) {
      btnA.style.background = algo === 'a-star' ? '#ea580c' : '#f1f5f9';
      btnA.style.color = algo === 'a-star' ? '#fff' : '#475569';
      btnD.style.background = algo === 'dijkstra' ? '#ea580c' : '#f1f5f9';
      btnD.style.color = algo === 'dijkstra' ? '#fff' : '#475569';
    }
    this.runIndoorRoute();
  },

  toggleIndoorWheelchair() {
    this.indoorWheelchair = !this.indoorWheelchair;
    const btn = document.getElementById('btnIndoorWheelchair');
    if (btn) {
      btn.style.background = this.indoorWheelchair ? '#0284c7' : '#f1f5f9';
      btn.style.color = this.indoorWheelchair ? '#fff' : '#475569';
    }
    this.notify(this.indoorWheelchair ? 'Step-Free Mode: Elevators & Ramps Only' : 'Standard Mode: All paths enabled');
    this.runIndoorRoute();
  },

  renderIndoorFloorTabs() {
    const container = document.getElementById('indoorFloorTabs');
    const engine = window.IndoorEngine;
    if (!container || !engine) return;
    const b = engine.buildings.find(x => x.id === this.indoorBuilding);
    const floors = b ? b.floors : [0, 1, 2, 3, 4];
    container.innerHTML = floors.map(fl => `
      <button class="chip ${fl === this.indoorFloor ? 'active' : ''}" style="${fl === this.indoorFloor ? 'background:#ea580c;color:#fff;font-weight:700;' : 'background:#f1f5f9;color:#475569;'}" onclick="App.switchIndoorFloor(${fl})">
        ${fl === 0 ? 'Ground Floor' : 'Floor ' + fl}
      </button>
    `).join('');
  },

  switchIndoorFloor(floor) {
    this.indoorFloor = floor;
    this.renderIndoorFloorTabs();
    this.renderIndoorSvg();
    const title = document.getElementById('indoorFloorTitle');
    if (title) title.textContent = `${this.indoorBuilding.toUpperCase()} • Floor ${floor} Vector Plan`;
  },

  zoomIndoorSvg(delta) {
    this.indoorZoom = Math.min(2.2, Math.max(0.6, +(this.indoorZoom + delta).toFixed(2)));
    this.renderIndoorSvg();
  },
  resetIndoorSvgZoom() {
    this.indoorZoom = 1;
    this.renderIndoorSvg();
  },

  toggleIndoorVoice() {
    if (!('speechSynthesis' in window)) { this.notify('Web Speech TTS not supported in this browser'); return; }
    const btn = document.getElementById('btnIndoorVoice');
    if (this.indoorSpeaking) {
      window.speechSynthesis.cancel();
      this.indoorSpeaking = false;
      if (btn) { btn.textContent = '🔊 Voice Guide'; btn.style.background = '#f1f5f9'; btn.style.color = '#475569'; }
      return;
    }
    const steps = this.indoorCurrentRoute?.steps || [];
    if (!steps.length) return;
    this.indoorSpeaking = true;
    if (btn) { btn.textContent = '⏹ Stop Voice'; btn.style.background = '#059669'; btn.style.color = '#fff'; }
    const fullText = steps.map(s => `Step ${s.stepNumber}. ${s.instruction}`).join('. ');
    const utter = new SpeechSynthesisUtterance(fullText);
    utter.onend = () => {
      this.indoorSpeaking = false;
      if (btn) { btn.textContent = '🔊 Voice Guide'; btn.style.background = '#f1f5f9'; btn.style.color = '#475569'; }
    };
    window.speechSynthesis.speak(utter);
  },

  runIndoorRoute() {
    const engine = window.IndoorEngine;
    if (!engine) return;
    const startSel = document.getElementById('indoorStartSelect');
    const destSel = document.getElementById('indoorDestSelect');
    if (startSel && startSel.value) this.indoorStartId = startSel.value;
    if (destSel && destSel.value) this.indoorDestId = destSel.value;

    const dRes = engine.dijkstra(this.indoorStartId, this.indoorDestId, this.indoorWheelchair);
    const aRes = engine.aStar(this.indoorStartId, this.indoorDestId, this.indoorWheelchair);
    if (!dRes || !aRes) return;

    this.indoorCurrentRoute = this.indoorAlgorithm === 'a-star' ? aRes : dRes;
    const nodeDiff = dRes.nodesExplored - aRes.nodesExplored;
    const reduction = dRes.nodesExplored > 0 ? ((nodeDiff / dRes.nodesExplored) * 100).toFixed(1) : '0.0';
    const distDiff = Math.abs(dRes.distance - aRes.distance).toFixed(2);

    const setTxt = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    setTxt('benchDijkstraNodes', `${dRes.nodesExplored} nodes`);
    setTxt('benchAStarNodes', `${aRes.nodesExplored} nodes`);
    setTxt('benchReduction', `${reduction}% reduction`);
    setTxt('benchDijkstraDist', `${dRes.distance.toFixed(1)} m`);
    setTxt('benchAStarDist', `${aRes.distance.toFixed(1)} m`);
    setTxt('benchDelta', `${distDiff} m (100% Optimal)`);
    setTxt('benchDijkstraTime', `${dRes.timeMs < 0.05 ? '< 0.1' : dRes.timeMs.toFixed(2)} ms`);
    setTxt('benchAStarTime', `${aRes.timeMs < 0.05 ? '< 0.08' : aRes.timeMs.toFixed(2)} ms`);

    const destNode = engine.nodeMap.get(this.indoorDestId);
    if (destNode && destNode.floor !== this.indoorFloor) {
      this.indoorFloor = destNode.floor;
      this.renderIndoorFloorTabs();
    }
    if (destNode) setTxt('indoorFloorTitle', `${destNode.buildingId.toUpperCase()} • Floor ${destNode.floor} (${destNode.name})`);
    const sNode = engine.nodeMap.get(this.indoorStartId);
    setTxt('indoorRouteSummary', `Route: ${sNode?.code || 'Start'} → ${destNode?.code || 'Dest'} (${this.indoorCurrentRoute.distance}m)`);

    // Render dynamic edge-by-edge steps from IndoorEngine
    const stepsList = document.getElementById('indoorStepsList');
    if (stepsList) {
      const steps = this.indoorCurrentRoute.steps || [];
      if (this.indoorCurrentRoute.blockedReason) {
        stepsList.innerHTML = `<div style="color:#e11d48;font-weight:700;">⚠️ ${this.indoorCurrentRoute.blockedReason}</div>`;
      } else {
        stepsList.innerHTML = steps.map(s => `
          <div style="display:flex;align-items:flex-start;gap:8px;padding:5px 0;border-bottom:1px solid rgba(148,163,184,0.2);cursor:pointer;" onclick="App.switchIndoorFloor(${s.floor})">
            <span style="background:#ea580c;color:#fff;border-radius:50%;width:18px;height:18px;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;flex-shrink:0;">${s.stepNumber}</span>
            <div><div>${s.instruction}</div><div style="font-size:10px;color:#64748b;">Floor ${s.floor}${s.distanceMeters ? ' · ' + s.distanceMeters + 'm' : ''}</div></div>
          </div>
        `).join('');
      }
    }

    this.renderIndoorSvg();
  },

  renderIndoorSvg() {
    const container = document.getElementById('indoorSvgContainer');
    const engine = window.IndoorEngine;
    if (!container || !engine) return;

    const floorNodes = engine.nodes.filter(n => n.buildingId === this.indoorBuilding && n.floor === this.indoorFloor);
    const floorNodeIds = new Set(floorNodes.map(n => n.id));
    const floorEdges = engine.edges.filter(e => floorNodeIds.has(e.from) && floorNodeIds.has(e.to));

    const path = this.indoorCurrentRoute?.path || [];
    const pathEdges = [];
    for (let i = 0; i < path.length - 1; i++) {
      if (floorNodeIds.has(path[i]) && floorNodeIds.has(path[i + 1])) {
        const n1 = engine.nodeMap.get(path[i]);
        const n2 = engine.nodeMap.get(path[i + 1]);
        if (n1 && n2) pathEdges.push({ x1: n1.x, y1: n1.y, x2: n2.x, y2: n2.y });
      }
    }

    const w = 1000 / this.indoorZoom;
    const h = 650 / this.indoorZoom;
    const vx = (1000 - w) / 2;
    const vy = (650 - h) / 2;

    let svg = `<svg viewBox="${vx} ${vy} ${w} ${h}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style="background:#090d16;border-radius:12px;">
      <defs>
        <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#f97316"/><stop offset="100%" stop-color="#fbbf24"/></linearGradient>
      </defs>
      <rect x="40" y="50" width="920" height="550" rx="16" fill="#131b2e" stroke="#1e293b" stroke-width="3"/>`;

    // Draw dynamic edges from graph
    for (const e of floorEdges) {
      const n1 = engine.nodeMap.get(e.from);
      const n2 = engine.nodeMap.get(e.to);
      if (n1 && n2) {
        svg += `<line x1="${n1.x}" y1="${n1.y}" x2="${n2.x}" y2="${n2.y}" stroke="${e.closed ? '#ef4444' : '#334155'}" stroke-width="${e.type === 'corridor' ? 14 : 3}" stroke-linecap="round" ${e.closed ? 'stroke-dasharray="6,6"' : ''}/>`;
      }
    }

    // Active Route Highlight
    for (const pe of pathEdges) {
      svg += `<line x1="${pe.x1}" y1="${pe.y1}" x2="${pe.x2}" y2="${pe.y2}" stroke="url(#pathGradient)" stroke-width="7" stroke-linecap="round"/>`;
    }

    // Nodes
    for (const n of floorNodes) {
      let color = '#3b82f6';
      let r = 9;
      if (n.type === 'faculty' || n.type === 'cabin') color = '#a855f7';
      else if (n.type === 'elevator') { color = '#10b981'; r = 10; }
      else if (n.type === 'stairs') { color = '#ef4444'; r = 9; }
      else if (n.type === 'entrance' || n.type === 'ramp') { color = '#f59e0b'; r = 10; }
      else if (n.type === 'corridor') { color = '#64748b'; r = 5; }
      if (n.closed) color = '#dc2626';

      const isStart = n.id === this.indoorStartId;
      const isDest = n.id === this.indoorDestId;
      if (isStart || isDest) { r = 13; color = isStart ? '#22c55e' : '#f97316'; }

      svg += `
        <g style="cursor:pointer;" onclick="App.onSvgNodeClick('${n.id}')">
          ${(isStart || isDest) ? `<circle cx="${n.x}" cy="${n.y}" r="${r + 6}" fill="${color}" opacity="0.3"/>` : ''}
          <circle cx="${n.x}" cy="${n.y}" r="${r}" fill="${color}" stroke="#fff" stroke-width="2"/>
          <text x="${n.x}" y="${n.y - 14}" fill="#f8fafc" font-size="11" font-weight="700" text-anchor="middle" font-family="sans-serif">${n.closed ? '🚫 ' : ''}${n.code || n.name}</text>
        </g>
      `;
    }
    svg += `</svg>`;
    container.innerHTML = svg;
  },

  onSvgNodeClick(nodeId) {
    const node = window.IndoorEngine?.nodeMap.get(nodeId);
    if (!node) return;
    this.indoorDestId = nodeId;
    const destSel = document.getElementById('indoorDestSelect');
    if (destSel) destSel.value = nodeId;
    this.notify(`Selected ${node.name} (${node.code})`);
    this.runIndoorRoute();
  },

  /* Indoor QR Modal & Admin CRUD Modal */
  openIndoorQrModal() {
    const engine = window.IndoorEngine;
    if (!engine) return;
    const url = engine.generateDeepLink(this.indoorBuilding, this.indoorStartId, this.indoorDestId);
    const linkEl = document.getElementById('qrDeepLinkText');
    const holder = document.getElementById('qrSvgHolder');
    if (linkEl) linkEl.textContent = url;
    if (holder) {
      let rects = '';
      for (let r = 0; r < 11; r++) {
        for (let c = 0; c < 11; c++) {
          const corner = (r < 3 && c < 3) || (r < 3 && c > 7) || (r > 7 && c < 3);
          const hash = ((url.charCodeAt((r * 11 + c) % url.length) + r * 7 + c * 13) % 2 === 0);
          if (corner || hash) rects += `<rect x="${c * 12}" y="${r * 12}" width="11" height="11" rx="2" fill="#0f172a"/>`;
        }
      }
      holder.innerHTML = `<svg width="132" height="132" viewBox="0 0 132 132">${rects}</svg>`;
    }
    this.openModal('indoorQr');
  },
  copyIndoorDeepLink() {
    const txt = document.getElementById('qrDeepLinkText')?.textContent;
    if (txt && navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
    this.notify('Deep-link URL copied!');
  },
  checkInAtAnchor(nodeId) {
    const node = window.IndoorEngine?.nodeMap.get(nodeId);
    if (!node) return;
    this.onIndoorBuildingChange(node.buildingId, this.indoorDestId);
    this.indoorStartId = node.id;
    const sSel = document.getElementById('indoorStartSelect');
    if (sSel) sSel.value = node.id;
    this.closeModal();
    this.runIndoorRoute();
    this.notify(`QR Check-in: Starting at ${node.name}`);
  },
  openIndoorAdminModal() {
    this.renderAdminNodeList();
    this.openModal('indoorAdmin');
  },
  renderAdminNodeList() {
    const engine = window.IndoorEngine;
    if (!engine) return;
    const snap = engine.getSnapshot();
    const stats = document.getElementById('adminGraphStats');
    if (stats) stats.textContent = `Buildings: ${snap.buildings.length} · Total Nodes: ${snap.nodes.length} · Edges: ${snap.edges.length} · Closed: ${snap.closedNodeIds.length}`;
    const list = document.getElementById('adminNodeList');
    if (list) {
      const bNodes = snap.nodes.filter(n => n.buildingId === this.indoorBuilding);
      list.innerHTML = bNodes.map(n => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border:1px solid ${n.closed ? '#fda4af' : '#e2e8f0'};border-radius:10px;font-size:12px;">
          <div><strong>[${n.code}]</strong> ${n.name} <span style="color:#64748b;">(Fl ${n.floor} · ${n.type})</span></div>
          <div style="display:flex;gap:6px;">
            <button onclick="App.adminToggleClosure('${n.id}')" style="background:${n.closed ? '#dcfce7' : '#fee2e2'};color:${n.closed ? '#166534' : '#b91c1c'};border:none;padding:4px 8px;border-radius:6px;font-weight:700;font-size:11px;cursor:pointer;">${n.closed ? 'Reopen' : 'Close'}</button>
            ${n.isCustom ? `<button onclick="App.adminDeleteNode('${n.id}')" style="background:#0f172a;color:#fff;border:none;padding:4px 8px;border-radius:6px;font-weight:700;font-size:11px;cursor:pointer;">Delete</button>` : ''}
          </div>
        </div>
      `).join('');
    }
  },
  adminAddNode() {
    const engine = window.IndoorEngine;
    if (!engine) return;
    const code = (document.getElementById('adminNodeCode')?.value || '').trim();
    const name = (document.getElementById('adminNodeName')?.value || '').trim();
    const floor = parseInt(document.getElementById('adminNodeFloor')?.value || '4', 10);
    if (!code || !name) { this.notify('Code and Name required'); return; }
    const newId = `${this.indoorBuilding}-${floor}-${code.replace(/[^a-zA-Z0-9-]/g, '')}`;
    try {
      engine.addCustomNode({ id: newId, buildingId: this.indoorBuilding, floor, name, code, type: 'room', x: 500, y: 120, accessible: true });
      const hub = engine.nodes.find(n => n.buildingId === this.indoorBuilding && n.floor === floor && (n.type === 'corridor' || n.type === 'entrance'));
      if (hub) engine.addCustomEdge({ from: hub.id, to: newId, weight: 10, type: 'corridor', accessible: true });
      document.getElementById('adminNodeCode').value = '';
      document.getElementById('adminNodeName').value = '';
      this.populateIndoorDropdowns();
      this.renderAdminNodeList();
      this.runIndoorRoute();
      this.notify(`Added custom room ${code}!`);
    } catch (err) {
      this.notify(err.message);
    }
  },
  adminToggleClosure(nodeId) {
    window.IndoorEngine?.toggleClosure('node', nodeId);
    this.renderAdminNodeList();
    this.runIndoorRoute();
    this.notify(`Updated closure status & recalculated route`);
  },
  adminDeleteNode(nodeId) {
    window.IndoorEngine?.deleteCustomNode(nodeId);
    this.populateIndoorDropdowns();
    this.renderAdminNodeList();
    this.runIndoorRoute();
  },
  adminResetGraph() {
    window.IndoorEngine?.resetCustomGraph();
    this.populateIndoorDropdowns();
    this.renderAdminNodeList();
    this.runIndoorRoute();
    this.notify('Graph reset to default LPU data');
  },

  /* ══════════════════════════════════════════════════════════════
     CROSS-MODULE HANDOFFS
     ══════════════════════════════════════════════════════════════ */
  navigateToIndoorRoom(roomCode) {
    const engine = window.IndoorEngine;
    const node = engine ? engine.findNode(roomCode) : null;
    if (node) {
      this.navigateTo('indoor');
      this.onIndoorBuildingChange(node.buildingId, node.id);
      this.notify(`Routed to Room ${roomCode} (${node.name}) on Floor ${node.floor}!`);
    } else {
      const prefix = (roomCode || '').split('-')[0];
      if (['38', '34', '32', '35', 'LIB', 'MALL'].includes(prefix)) {
        this.navigateTo('indoor');
        this.onIndoorBuildingChange(prefix === 'LIB' ? 'central-library' : prefix === 'MALL' ? 'uni-mall' : `block-${prefix}`);
      } else {
        this.navigateTo('map');
        const destEl = document.getElementById('routeDestInput');
        if (destEl) destEl.value = roomCode;
        setTimeout(() => this.routePlannerOnMap(), 250);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  navigateToIndoorCabin(facultyName, cabinCode, landmarkId) {
    const engine = window.IndoorEngine;
    const node = engine ? engine.findNode(cabinCode || facultyName) : null;
    if (node) {
      this.navigateTo('indoor');
      this.onIndoorBuildingChange(node.buildingId, node.id);
      this.notify(`Routed to ${facultyName}'s Cabin (${cabinCode}) on Floor ${node.floor}!`);
    } else {
      this.navigateTo('map');
      const destEl = document.getElementById('routeDestInput');
      if (destEl) destEl.value = facultyName;
      setTimeout(() => this.routePlannerOnMap(), 250);
      this.notify(`Routing on Campus Map to ${facultyName} (${cabinCode})`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  shareCabinToChat(facultyName, cabinCode, dept) {
    const g = this.threads.find(x => x.id === this.activeGroupId) || this.threads[0];
    if (!g) return;
    g.messages.push({
      id: 'm-' + Date.now(),
      sender: this.authSession?.name || 'Alex Devgan',
      time: 'Just now',
      text: `📍 Shared Faculty Cabin Card: ${facultyName} (${cabinCode}) · ${dept || 'LPU'}`,
      self: true,
      pin: { type: 'cabin', title: `${facultyName} (Cabin ${cabinCode})`, block: `Block ${cabinCode.split('-')[0]}`, code: cabinCode }
    });
    g.lastMsg = `📍 Cabin ${cabinCode}: ${facultyName}`;
    g.time = 'Just now';
    LS.set('desktop_chats', this.threads);
    this.navigateTo('groups');
    this.openGroupChat(g.id);
    this.notify(`Shared ${facultyName}'s Cabin Pin (${cabinCode})!`);
  },

  shareLocationToChat(name, block) {
    const g = this.threads.find(x => x.id === this.activeGroupId) || this.threads[0];
    if (!g) return;
    g.messages.push({
      id: 'm-' + Date.now(),
      sender: this.authSession?.name || 'Alex Devgan',
      time: 'Just now',
      text: `📍 Campus Location Pin: ${name}`,
      self: true,
      pin: { type: 'place', title: name, block: block || 'LPU Campus' }
    });
    g.lastMsg = `📍 ${name}`;
    g.time = 'Just now';
    LS.set('desktop_chats', this.threads);
    this.navigateTo('groups');
    this.openGroupChat(g.id);
    this.notify(`Shared location pin "${name}"!`);
  },

  shareIndoorRouteToChat() {
    const engine = window.IndoorEngine;
    const destNode = engine ? engine.nodeMap.get(this.indoorDestId) : null;
    const dist = this.indoorCurrentRoute?.distance || 120;
    const g = this.threads.find(x => x.id === this.activeGroupId) || this.threads[0];
    if (!g) return;
    g.messages.push({
      id: 'm-' + Date.now(),
      sender: this.authSession?.name || 'Alex Devgan',
      time: 'Just now',
      text: `🧭 Indoor Route to ${destNode?.name || 'Room 38-405'} (${destNode?.code || '38-405'}): ${dist}m · Floor ${destNode?.floor ?? 4} via ${this.indoorAlgorithm.toUpperCase()}`,
      self: true,
      pin: { type: 'room', title: destNode?.name || 'Room 38-405', block: this.indoorBuilding.toUpperCase(), code: destNode?.code || '38-405' }
    });
    g.lastMsg = `🧭 Route to ${destNode?.code || '38-405'}`;
    g.time = 'Just now';
    LS.set('desktop_chats', this.threads);
    this.navigateTo('groups');
    this.openGroupChat(g.id);
    this.notify(`Indoor route shared to Messenger!`);
  },

  /* Toast Notification */
  notify(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(this._toastTimeout);
    this._toastTimeout = setTimeout(() => t.classList.remove('show'), 2800);
  }
};

window.App = App;
document.addEventListener('DOMContentLoaded', () => App.init());
