import React, { useEffect, useState } from 'react';
import { Shell } from './components/layout/Shell';
import type { NavTabId } from './components/layout/Sidebar';
import { UmsDashboard } from './components/academic/UmsDashboard';
import { FacultyDirectory } from './components/academic/FacultyDirectory';
import { IndoorMapView } from './components/indoor/IndoorMapView';
import { IndoorAdminModal } from './components/indoor/IndoorAdminModal';
import { CampusMap } from './components/map/CampusMap';
import SocialFeed from './components/social/SocialFeed';
import CampusMessenger from './components/chat/CampusMessenger';
import { CampusSearch } from './components/search/CampusSearch';
import {
  findNodeByCode,
  getBuildingDefaultNodes,
  parseIndoorDeepLink,
  type IndoorBuildingId
} from './services/indoorGraph';
import { parseMapDeepLink } from './services/routing';
import { currentStudent } from './data/lpuData';
import { getStorageItem, STORAGE_KEYS } from './lib/storage';
import type { AuthSession, FacultyMember } from './types';

const VALID_TABS: NavTabId[] = [
  'home',
  'map',
  'indoor',
  'social',
  'chat',
  'faculty',
  'search',
  'admin'
];

const INDOOR_BUILDING_MAP: Record<string, IndoorBuildingId> = {
  '38': 'block-38',
  'block-38': 'block-38',
  '34': 'block-34',
  'block-34': 'block-34',
  '32': 'block-32',
  'block-32': 'block-32',
  '35': 'block-35',
  'block-35': 'block-35',
  'lib': 'central-library',
  'central-library': 'central-library',
  'mall': 'uni-mall',
  'uni-mall': 'uni-mall'
};

const OUTDOOR_BLOCK_FALLBACK: Record<string, string> = {
  '14': 'central-library',
  'block-14': 'central-library',
  '28': 'robo-park',
  'block-28': 'robo-park',
  '55': 'block-32',
  'block-55': 'block-32'
};

function resolveIndoorBuildingId(raw?: string): IndoorBuildingId | null {
  if (!raw) return null;
  const key = raw.trim().toLowerCase();
  return INDOOR_BUILDING_MAP[key] || null;
}

const DEFAULT_AUTH_SESSION: AuthSession = {
  isAuthenticated: true,
  regNo: currentStudent.regNo,
  name: currentStudent.name,
  role: 'student',
  section: currentStudent.section,
  program: currentStudent.program,
  department: 'Computer Science & Engineering',
  avatar: currentStudent.avatar,
  loginAt: new Date().toISOString()
};

export function App() {
  // Parse initial URL deep-links (?tab=&building=&from=&to=&room=)
  const initialDeep = React.useMemo(() => {
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const rawTab = params?.get('tab') as NavTabId | null;
    const indoorDeep = parseIndoorDeepLink();
    const mapDeep = parseMapDeepLink();

    let startTab: NavTabId = 'home';
    if (rawTab && VALID_TABS.includes(rawTab)) {
      startTab = rawTab;
    } else if (indoorDeep.buildingId || indoorDeep.destId) {
      startTab = 'indoor';
    } else if (mapDeep.from || mapDeep.to || mapDeep.room) {
      startTab = 'map';
    }

    return {
      startTab,
      indoorDeep,
      mapDeep
    };
  }, []);

  const [currentTab, setCurrentTab] = useState<NavTabId>(initialDeep.startTab);
  const [toast, setToast] = useState<string>('');

  // Auth & Notification State
  const [currentUser, setCurrentUser] = useState<AuthSession | null>(() =>
    getStorageItem<AuthSession | null>(STORAGE_KEYS.AUTH_SESSION, DEFAULT_AUTH_SESSION)
  );
  const [unreadMessagesCount, setUnreadMessagesCount] = useState<number>(4);

  // Cross-module Indoor Navigation State
  const [indoorBuilding, setIndoorBuilding] = useState<IndoorBuildingId>(
    initialDeep.indoorDeep.buildingId || 'block-38'
  );
  const [indoorStartNodeId, setIndoorStartNodeId] = useState<string | undefined>(
    initialDeep.indoorDeep.startId
  );
  const [indoorDestNodeId, setIndoorDestNodeId] = useState<string>(
    initialDeep.indoorDeep.destId || '38-4-38-405'
  );

  // Cross-module Outdoor Navigation State
  const [outdoorDestinationId, setOutdoorDestinationId] = useState<string | undefined>(
    initialDeep.mapDeep.to
  );
  const [outdoorRoomCode, setOutdoorRoomCode] = useState<string | undefined>(
    initialDeep.mapDeep.room
  );

  // Cross-module Search, Faculty Filter, & UMS Notice State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [facultyFilter, setFacultyFilter] = useState<string>('');
  const [initialNoticeId, setInitialNoticeId] = useState<string | null>(null);

  // Cross-module Quick Share to Messenger
  const [quickShare, setQuickShare] = useState<{
    type: 'location' | 'faculty' | 'post';
    title: string;
    subtitle: string;
    details: any;
  } | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3000);
  };

  // Sync URL query params lightly when deep-linked tabs change
  useEffect(() => {
    if (typeof window === 'undefined' || !window.history?.replaceState) return;
    if (currentTab === 'home' && !window.location.search) return;
  }, [currentTab]);

  // Cross-module: Room Click in Timetable, Exam Seating, or Search -> Indoor or Outdoor Navigation
  const handleNavigateRoom = (roomCode: string, buildingCode?: string) => {
    const node = findNodeByCode(roomCode);
    const prefix = roomCode.split('-')[0];
    const resolvedBuilding =
      node?.buildingId || resolveIndoorBuildingId(buildingCode) || resolveIndoorBuildingId(prefix);

    if (resolvedBuilding) {
      const defaults = getBuildingDefaultNodes(resolvedBuilding);
      setIndoorBuilding(resolvedBuilding);
      setIndoorStartNodeId(defaults.startId);
      if (node) {
        setIndoorDestNodeId(node.id);
      } else {
        const parts = roomCode.split('-');
        const floor = parts[1] ? parts[1].charAt(0) : '0';
        setIndoorDestNodeId(`${parts[0] || '38'}-${floor}-${roomCode}`);
      }
      setCurrentTab('indoor');
      notify(`Opening Indoor Navigation for Room ${roomCode} (${resolvedBuilding.toUpperCase()})...`);
    } else {
      const outdoorTarget = OUTDOOR_BLOCK_FALLBACK[prefix] || OUTDOOR_BLOCK_FALLBACK[buildingCode || ''] || 'block-38';
      setOutdoorDestinationId(outdoorTarget);
      setOutdoorRoomCode(roomCode);
      setCurrentTab('map');
      notify(`Routing on Campus Map to Block ${buildingCode || prefix} (Room ${roomCode})...`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cross-module: Navigate to Faculty Cabin (routes 38/34/32/35/LIB/MALL indoor, 55/28/14 outdoor)
  const handleNavigateCabin = (cabinCode: string, block?: string, nodeId?: string) => {
    const prefix = cabinCode.split('-')[0] || '';
    const blockPrefix = block?.replace(/[^0-9a-zA-Z-]/g, '').toLowerCase() || '';
    const resolvedBuilding =
      (nodeId ? findNodeByCode(nodeId)?.buildingId : undefined) ||
      findNodeByCode(cabinCode)?.buildingId ||
      resolveIndoorBuildingId(prefix) ||
      resolveIndoorBuildingId(block) ||
      resolveIndoorBuildingId(blockPrefix);

    if (resolvedBuilding) {
      const defaults = getBuildingDefaultNodes(resolvedBuilding);
      setIndoorBuilding(resolvedBuilding);
      setIndoorStartNodeId(defaults.startId);
      if (nodeId) {
        setIndoorDestNodeId(nodeId);
      } else {
        const node = findNodeByCode(cabinCode);
        setIndoorDestNodeId(node ? node.id : defaults.destId);
      }
      setCurrentTab('indoor');
      notify(`Plotting indoor route to Cabin ${cabinCode} (${resolvedBuilding.toUpperCase()})...`);
    } else {
      const landmarkId =
        OUTDOOR_BLOCK_FALLBACK[prefix] ||
        OUTDOOR_BLOCK_FALLBACK[`block-${prefix}`] ||
        OUTDOOR_BLOCK_FALLBACK[blockPrefix] ||
        'block-34';
      setOutdoorDestinationId(landmarkId);
      setOutdoorRoomCode(cabinCode);
      setCurrentTab('map');
      notify(`Routing to ${block || `Block ${prefix}`} (Cabin ${cabinCode}) on Campus Map...`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cross-module: Share Cabin to Messenger
  const handleShareCabin = (faculty: FacultyMember) => {
    setQuickShare({
      type: 'faculty',
      title: `${faculty.name} (Cabin ${faculty.cabinCode})`,
      subtitle: `${faculty.department} · ${faculty.school}`,
      details: {
        cabin: faculty.cabinCode,
        block: faculty.office.split('·')[0]?.trim() || `Block ${faculty.cabinCode.split('-')[0] || '38'}`,
        office: faculty.office,
        email: faculty.email,
        phone: faculty.phone,
        officeHours: faculty.officeHours
      }
    });
    setCurrentTab('chat');
    notify(`Cabin pin for ${faculty.name} shared to Messenger!`);
  };

  // Cross-module: Share Location to Messenger
  const handleShareLocation = (loc: any) => {
    setQuickShare({
      type: 'location',
      title: loc.name || 'Campus Location Pin',
      subtitle: loc.block || 'Lovely Professional University',
      details: loc
    });
    setCurrentTab('chat');
    notify(`Location pin shared to Messenger!`);
  };

  return (
    <Shell
      currentTab={currentTab}
      onSelectTab={(tab) => {
        if (tab === 'faculty') {
          setFacultyFilter('');
        }
        setCurrentTab(tab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      onSearchSubmit={(q) => {
        setSearchQuery(q);
        setCurrentTab('search');
        notify(`Searching campus for "${q}"...`);
      }}
      onNavigateNotice={(noticeId) => {
        setInitialNoticeId(noticeId || null);
        setCurrentTab('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      unreadMessagesCount={unreadMessagesCount}
      currentUser={currentUser}
      onAuthChange={(session) => {
        setCurrentUser(session);
        notify(session ? `Signed in as ${session.name} (${session.regNo})` : 'Signed out of UMS session');
      }}
    >
      {/* 1. UMS Academic Dashboard */}
      {currentTab === 'home' && (
        <UmsDashboard
          onNavigateRoom={handleNavigateRoom}
          onNavigateFaculty={(facName) => {
            setFacultyFilter(facName);
            setCurrentTab('faculty');
            notify(`Filtering faculty directory for ${facName}...`);
          }}
          onNavigateMap={() => setCurrentTab('map')}
          initialNoticeId={initialNoticeId}
          onNoticeOpened={() => setInitialNoticeId(null)}
          currentUser={currentUser}
        />
      )}

      {/* 2. Interactive Outdoor Campus Map */}
      {currentTab === 'map' && (
        <div className="space-y-4">
          <CampusMap
            initialDestinationId={outdoorDestinationId}
            initialRoomCode={outdoorRoomCode}
            onNavigateIndoor={(buildingId, roomId) => {
              const resolved = resolveIndoorBuildingId(buildingId) || 'block-38';
              const defaults = getBuildingDefaultNodes(resolved);
              setIndoorBuilding(resolved);
              setIndoorStartNodeId(defaults.startId);
              if (roomId) {
                const node = findNodeByCode(roomId);
                setIndoorDestNodeId(node ? node.id : defaults.destId);
              } else {
                setIndoorDestNodeId(defaults.destId);
              }
              setCurrentTab('indoor');
              notify(`Transitioned to Indoor Map for ${resolved.toUpperCase()}!`);
            }}
            onShareLocation={handleShareLocation}
          />
        </div>
      )}

      {/* 3. High-Fidelity Indoor Vector Navigation (Dijkstra + A*) */}
      {currentTab === 'indoor' && (
        <div className="space-y-4">
          <IndoorMapView
            initialBuilding={indoorBuilding}
            initialStartNodeId={indoorStartNodeId}
            initialDestNodeId={indoorDestNodeId}
            onShareToChat={(text) => {
              setQuickShare({
                type: 'location',
                title: 'Indoor Navigation Route',
                subtitle: text,
                details: { text }
              });
              setCurrentTab('chat');
              notify(`Indoor navigation route shared to Messenger!`);
            }}
          />
        </div>
      )}

      {/* 4. Campus Social Feed & Stories (Kept mounted to preserve state & filters) */}
      <div className={currentTab === 'social' ? 'block' : 'hidden'}>
        <SocialFeed
          onNavigateToLocation={(loc) => {
            setOutdoorDestinationId(undefined);
            setOutdoorRoomCode(loc);
            setCurrentTab('map');
            notify(`Opening outdoor map for ${loc}...`);
          }}
          onShareToMessenger={(shareData) => {
            setQuickShare(shareData);
            setCurrentTab('chat');
            notify(`Post shared to Messenger!`);
          }}
        />
      </div>

      {/* 5. Campus Messenger (Kept mounted to preserve threads, unread counts, & drafts) */}
      <div className={currentTab === 'chat' ? 'block' : 'hidden'}>
        <CampusMessenger
          quickSharePayload={quickShare}
          onQuickShareConsumed={() => setQuickShare(null)}
          onUnreadCountChange={(count) => setUnreadMessagesCount(count)}
          onNavigateToLocation={(loc) => {
            setOutdoorDestinationId(undefined);
            setOutdoorRoomCode(loc);
            setCurrentTab('map');
            notify(`Opening map for ${loc}...`);
          }}
          onNavigateToCabin={(block, cabin) => {
            handleNavigateCabin(cabin, block);
          }}
        />
      </div>

      {/* 6. Multi-School Faculty Directory */}
      {currentTab === 'faculty' && (
        <FacultyDirectory
          initialFilter={facultyFilter}
          onNavigateCabin={handleNavigateCabin}
          onShareCabin={handleShareCabin}
        />
      )}

      {/* 7. Universal Campus Search */}
      {currentTab === 'search' && (
        <CampusSearch
          initialQuery={searchQuery}
          onNavigateIndoor={(bId, nodeId, roomCode) => {
            const building = resolveIndoorBuildingId(bId);
            if (building) {
              const defaults = getBuildingDefaultNodes(building);
              setIndoorBuilding(building);
              setIndoorStartNodeId(defaults.startId);
              if (nodeId) {
                setIndoorDestNodeId(nodeId);
              } else if (roomCode) {
                const node = findNodeByCode(roomCode);
                setIndoorDestNodeId(node ? node.id : defaults.destId);
              } else {
                setIndoorDestNodeId(defaults.destId);
              }
              setCurrentTab('indoor');
              notify(`Opening Indoor Map for ${roomCode || building.toUpperCase()}...`);
            } else {
              const fallbackOutdoor = OUTDOOR_BLOCK_FALLBACK[bId] || 'block-38';
              setOutdoorDestinationId(fallbackOutdoor);
              setOutdoorRoomCode(roomCode);
              setCurrentTab('map');
              notify(`Routing to ${roomCode || bId} on Campus Map...`);
            }
          }}
          onNavigateOutdoor={(landmarkId) => {
            const resolvedOutdoor = OUTDOOR_BLOCK_FALLBACK[landmarkId] || landmarkId;
            setOutdoorDestinationId(resolvedOutdoor);
            setOutdoorRoomCode(undefined);
            setCurrentTab('map');
            notify(`Routing to landmark on outdoor map...`);
          }}
          onNavigateFaculty={(facultyName) => {
            setFacultyFilter(facultyName);
            setCurrentTab('faculty');
          }}
        />
      )}

      {/* 8. Indoor Navigation Graph Admin */}
      {currentTab === 'admin' && (
        <IndoorAdminModal
          currentBuildingId={indoorBuilding}
          onClose={() => setCurrentTab('home')}
        />
      )}

      {/* Toast Notification Pill */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-8 right-6 z-50 bg-slate-900/95 text-white px-4 py-3 rounded-2xl shadow-2xl border border-orange-500/40 text-xs font-semibold flex items-center gap-2 animate-bounce">
          <span className="w-2 h-2 rounded-full bg-orange-500" />
          <span>{toast}</span>
        </div>
      )}
    </Shell>
  );
}

export default App;
