// Campus Connect - Mobile Prototype Interactive Engine (Wired to LPURouter, IndoorEngine & LPU_DATA)
(function() {
  'use strict';

  const state = {
    activeScreen: 'home',
    campusIndex: 0,
    campuses: [
      'Lovely Professional Univ...',
      'LPU North Campus Sector...',
      'LPU City Campus Hub...'
    ],
    transitSpeedMps: 1.2,
    mobIndoorBuilding: 'block-38',
    mobIndoorAlgo: 'a-star',
    lastDistanceMeters: 310
  };

  function showScreen(screenId) {
    state.activeScreen = screenId;
    const screens = {
      home: document.getElementById('screenHome'),
      circle: document.getElementById('screenCircle'),
      map: document.getElementById('screenMap'),
      indoor: document.getElementById('screenIndoor'),
      chat: document.getElementById('screenChat'),
      faculty: document.getElementById('screenFaculty')
    };

    Object.keys(screens).forEach(key => {
      if (screens[key]) {
        screens[key].style.display = '';
        screens[key].classList.toggle('active', key === screenId);
      }
    });

    document.querySelectorAll('.studio-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.screen === screenId);
    });
    document.querySelectorAll('.nav-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === screenId);
    });

    if (screenId === 'map') calculateMobileRoute();
    if (screenId === 'indoor') renderMobileIndoor();

    const activeScreenEl = screens[screenId];
    if (activeScreenEl) {
      activeScreenEl.scrollTop = 0;
      const content = activeScreenEl.querySelector('.device-content');
      if (content) content.scrollTop = 0;
    }
  }

  function renderMobileUms() {
    const lpu = window.LPU_DATA;
    if (!lpu) return;
    const nameEl = document.getElementById('mobStudentName');
    if (nameEl && lpu.currentStudent) nameEl.textContent = lpu.currentStudent.name;

    const listEl = document.getElementById('mobTimetableList');
    if (listEl && lpu.studentTimetable && lpu.studentTimetable.Monday) {
      listEl.innerHTML = lpu.studentTimetable.Monday.slice(0, 3).map(slot => `
        <div onclick="CampusApp.openIndoorRoom('${slot.roomCode}')" style="background:rgba(255,255,255,0.08);border-radius:10px;padding:7px 10px;display:flex;justify-content:space-between;align-items:center;cursor:pointer;">
          <div>
            <div style="font-size:11.5px;font-weight:700;">${slot.courseCode} · ${slot.courseName}</div>
            <div style="font-size:10px;color:#94a3b8;">${slot.timeFormatted}</div>
          </div>
          <span style="background:#ea580c;color:#fff;font-size:10px;font-weight:800;padding:3px 7px;border-radius:6px;">${slot.roomCode} →</span>
        </div>
      `).join('');
    }
  }

  function resolveCoord(query) {
    const q = (query || '').toLowerCase().trim();
    if (state.gpsCoords && (q === 'my gps location' || q === 'gps location' || q === 'current location')) {
      return { name: 'My GPS Location', lat: state.gpsCoords[0], lng: state.gpsCoords[1] };
    }
    const lpu = window.LPU_DATA;
    if (lpu && lpu.campusLandmarks) {
      if (lpu.findRoomByCode) {
        const rm = lpu.findRoomByCode(query.split(' ')[0]);
        if (rm) {
          const lm = lpu.campusLandmarks.find(l => l.id === rm.landmarkId) || lpu.campusLandmarks[0];
          return { name: `${rm.id} (${lm.name})`, lat: lm.lat, lng: lm.lng, roomCode: rm.id, landmarkId: lm.id };
        }
      }
      const found = lpu.campusLandmarks.find(l => l.name.toLowerCase().includes(q) || l.code.toLowerCase() === q || l.id.toLowerCase() === q);
      if (found) return { name: found.name, lat: found.lat, lng: found.lng, landmarkId: found.id };
    }
    return { name: 'Main Gate 1', lat: 31.2515, lng: 75.7048, landmarkId: 'gate-1' };
  }

  function renderMobileMapSvg(coords, startName, destName) {
    const svg = document.getElementById('mobMapSvg');
    if (!svg) return;
    const pts = (coords && coords.length >= 2)
      ? coords
      : [[31.2515, 75.7048], [31.2539, 75.7043], [31.2542, 75.7052]];

    const minLat = 31.2500, maxLat = 31.2625;
    const minLng = 75.6980, maxLng = 75.7105;
    const toSvg = ([lat, lng]) => {
      const x = Math.max(24, Math.min(388, 24 + ((lng - minLng) / (maxLng - minLng)) * 364));
      const y = Math.max(24, Math.min(210, 210 - ((lat - minLat) / (maxLat - minLat)) * 186));
      return [Math.round(x), Math.round(y)];
    };

    const mapped = pts.map(toSvg);
    const polyPts = mapped.map(p => p.join(',')).join(' ');
    const sPt = mapped[0];
    const ePt = mapped[mapped.length - 1];
    const shortS = (startName || 'Start').slice(0, 14);
    const shortE = (destName || 'Dest').slice(0, 14);

    svg.innerHTML = `
      <rect width="412" height="235" fill="#f1f5f9"/>
      <path d="M-20 55 Q 200 72, 430 35" stroke="#ffffff" stroke-width="22" stroke-linecap="round"/>
      <path d="M80 0 Q 100 120, 140 235" stroke="#ffffff" stroke-width="18" stroke-linecap="round"/>
      <path d="M300 0 Q 280 110, 320 235" stroke="#ffffff" stroke-width="16" stroke-linecap="round"/>
      <polyline points="${polyPts}" fill="none" stroke="#fed7aa" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline points="${polyPts}" fill="none" stroke="#ea580c" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="7 5"/>
      <circle cx="${sPt[0]}" cy="${sPt[1]}" r="8" fill="#1c64f2" stroke="#ffffff" stroke-width="2.5"/>
      <rect x="${Math.min(310, Math.max(6, sPt[0] - 32))}" y="${Math.min(215, sPt[1] + 10)}" width="84" height="16" rx="8" fill="#0f172a"/>
      <text x="${Math.min(352, Math.max(48, sPt[0] + 10))}" y="${Math.min(226, sPt[1] + 21)}" fill="#fff" font-size="9" font-weight="700" text-anchor="middle">${shortS}</text>
      <circle cx="${ePt[0]}" cy="${ePt[1]}" r="10" fill="#f43f5e" stroke="#ffffff" stroke-width="2.5"/>
      <rect x="${Math.min(310, Math.max(6, ePt[0] - 42))}" y="${Math.max(4, ePt[1] - 26)}" width="92" height="16" rx="8" fill="#ea580c"/>
      <text x="${Math.min(356, Math.max(52, ePt[0] + 4))}" y="${Math.max(15, ePt[1] - 15)}" fill="#fff" font-size="9" font-weight="700" text-anchor="middle">${shortE}</text>
    `;
  }

  function locateMobileUser() {
    if (!navigator.geolocation) {
      notify('Geolocation not supported in this browser.');
      return;
    }
    notify('Requesting GPS coordinates...');
    navigator.geolocation.getCurrentPosition(
      pos => {
        state.gpsCoords = [pos.coords.latitude, pos.coords.longitude];
        const orig = document.getElementById('mapOriginField');
        if (orig) orig.value = 'My GPS Location';
        calculateMobileRoute();
        notify('GPS location locked!');
      },
      () => notify('GPS permission denied. Using Main Gate 1 fallback.'),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  async function calculateMobileRoute() {
    const origTxt = document.getElementById('mapOriginField')?.value || 'Main Gate 1';
    const destTxt = document.getElementById('mapDestField')?.value || '38-405';
    const start = resolveCoord(origTxt);
    const end = resolveCoord(destTxt);

    let routeRes = null;
    if (window.LPURouter && window.LPURouter.getWalkingRoute) {
      routeRes = await window.LPURouter.getWalkingRoute([start.lat, start.lng], [end.lat, end.lng], start.name, end.name);
    }
    const dist = routeRes ? routeRes.distance : 310;
    state.lastDistanceMeters = dist;

    renderMobileMapSvg(routeRes ? routeRes.coordinates : null, origTxt, destTxt);

    const walkMin = Math.max(1, Math.ceil(dist / (1.2 * 60)));
    const cycMin = Math.max(1, Math.ceil(dist / (3.5 * 60)));
    const busMin = Math.max(1, Math.ceil(dist / (6.0 * 60)));
    const activeMin = Math.max(1, Math.ceil(dist / (state.transitSpeedMps * 60)));

    const wEl = document.getElementById('mobWalkEta');
    const cEl = document.getElementById('mobCycleEta');
    const sEl = document.getElementById('mobShuttleEta');
    const dEl = document.getElementById('transitDisplayTime');
    const sumEl = document.getElementById('mobRouteSummary');
    const stepsEl = document.getElementById('mobRouteSteps');

    if (wEl) wEl.textContent = `${walkMin} min`;
    if (cEl) cEl.textContent = `${cycMin} min`;
    if (sEl) sEl.textContent = `${busMin} min`;
    if (dEl) dEl.textContent = `${activeMin} min`;
    if (sumEl) sumEl.textContent = `${dist >= 1000 ? (dist / 1000).toFixed(1) + ' km' : dist + ' m'} (${origTxt} → ${destTxt})`;
    if (stepsEl && routeRes && routeRes.steps) {
      stepsEl.innerHTML = routeRes.steps.slice(0, 4).map((s, i) => `<div>${i + 1}. ${s.instruction}</div>`).join('');
    }
  }

  function populateMobileIndoorDropdown() {
    const engine = window.IndoorEngine;
    const sel = document.getElementById('mobIndDest');
    if (!engine || !sel) return;
    const nodes = engine.nodes.filter(n => n.buildingId === state.mobIndoorBuilding && (n.type === 'room' || n.type === 'lab' || n.type === 'faculty' || n.type === 'utility'));
    sel.innerHTML = nodes.map(n => `<option value="${n.id}">[Fl ${n.floor}] ${n.code} - ${n.name}</option>`).join('');
  }

  function onMobBuildingChange(bId) {
    state.mobIndoorBuilding = bId;
    populateMobileIndoorDropdown();
    renderMobileIndoor();
  }

  function toggleMobileAlgo() {
    state.mobIndoorAlgo = state.mobIndoorAlgo === 'a-star' ? 'dijkstra' : 'a-star';
    const btn = document.getElementById('mobAlgoToggle');
    if (btn) btn.textContent = state.mobIndoorAlgo === 'a-star' ? 'A*' : 'Dijkstra';
    renderMobileIndoor();
  }

  function renderMobileIndoor(explicitDestId) {
    const engine = window.IndoorEngine;
    if (!engine) return;
    const bSel = document.getElementById('mobIndBuilding');
    if (bSel && bSel.value !== state.mobIndoorBuilding) bSel.value = state.mobIndoorBuilding;

    const dSel = document.getElementById('mobIndDest');
    if (dSel && !dSel.options.length) populateMobileIndoorDropdown();
    if (explicitDestId && dSel) dSel.value = explicitDestId;

    const bNodes = engine.nodes.filter(n => n.buildingId === state.mobIndoorBuilding);
    const startNode = bNodes.find(n => n.type === 'entrance') || bNodes[0];
    const destId = explicitDestId || dSel?.value || bNodes[bNodes.length - 1]?.id;
    const destNode = engine.nodeMap.get(destId);
    if (!startNode || !destNode) return;

    const dRes = engine.dijkstra(startNode.id, destNode.id, false);
    const aRes = engine.aStar(startNode.id, destNode.id, false);
    const active = state.mobIndoorAlgo === 'a-star' ? aRes : dRes;

    const metricsEl = document.getElementById('mobIndMetrics');
    if (metricsEl && dRes && aRes) {
      const red = dRes.nodesExplored > 0 ? Math.round(((dRes.nodesExplored - aRes.nodesExplored) / dRes.nodesExplored) * 100) : 0;
      metricsEl.textContent = `Dist: ${active.distance}m (Fl ${destNode.floor}) · A*: ${aRes.nodesExplored} nodes vs Dijkstra: ${dRes.nodesExplored} (${red}% pruned)`;
    }

    const stepsEl = document.getElementById('mobIndSteps');
    if (stepsEl && active?.steps) {
      stepsEl.innerHTML = active.steps.map(s => `<div><strong>${s.stepNumber}.</strong> ${s.instruction}</div>`).join('');
    }

    const svgWrap = document.getElementById('mobIndSvgWrap');
    if (svgWrap) {
      const floorNodes = bNodes.filter(n => n.floor === destNode.floor);
      const ids = new Set(floorNodes.map(n => n.id));
      let lines = '';
      for (let i = 0; i < (active.path || []).length - 1; i++) {
        if (ids.has(active.path[i]) && ids.has(active.path[i + 1])) {
          const n1 = engine.nodeMap.get(active.path[i]);
          const n2 = engine.nodeMap.get(active.path[i + 1]);
          if (n1 && n2) lines += `<line x1="${n1.x}" y1="${n1.y}" x2="${n2.x}" y2="${n2.y}" stroke="#f97316" stroke-width="8" stroke-linecap="round"/>`;
        }
      }
      const dots = floorNodes.map(n => `
        <circle cx="${n.x}" cy="${n.y}" r="${n.id === destNode.id ? 14 : 8}" fill="${n.id === destNode.id ? '#f97316' : '#3b82f6'}" stroke="#fff" stroke-width="2"/>
        <text x="${n.x}" y="${n.y - 14}" fill="#f8fafc" font-size="14" font-weight="700" text-anchor="middle">${n.code}</text>
      `).join('');
      svgWrap.innerHTML = `<svg viewBox="0 0 1000 650" width="100%" height="100%"><rect x="40" y="50" width="920" height="550" rx="18" fill="#131b2e"/>${lines}${dots}</svg>`;
    }
  }

  function openIndoorRoom(roomCode) {
    const engine = window.IndoorEngine;
    const node = engine ? engine.findNode(roomCode) : null;
    if (node) {
      state.mobIndoorBuilding = node.buildingId;
      populateMobileIndoorDropdown();
      showScreen('indoor');
      renderMobileIndoor(node.id);
      notify(`Indoor route plotted to ${roomCode}`);
    } else {
      showScreen('indoor');
    }
  }

  function openIndoorFromMap() {
    const dest = document.getElementById('mapDestField')?.value || '38-405';
    const resolved = resolveCoord(dest);
    const engine = window.IndoorEngine;
    const supported = ['block-38', 'block-34', 'block-32', 'block-35', 'central-library', 'uni-mall'];
    if (resolved.roomCode) {
      openIndoorRoom(resolved.roomCode);
    } else if (resolved.landmarkId && supported.includes(resolved.landmarkId) && engine) {
      onMobBuildingChange(resolved.landmarkId);
      showScreen('indoor');
    } else {
      openIndoorRoom(dest.split(' ')[0]);
    }
  }

  function toggleFollow(btn) {
    if (btn.textContent === 'Follow') {
      btn.textContent = 'Following';
      btn.style.background = '#e2e8f0';
      btn.style.color = '#0f172a';
    } else {
      btn.textContent = 'Follow';
      btn.style.background = '#1c64f2';
      btn.style.color = '#ffffff';
    }
  }

  function playPostVideo() {
    notify('🎵 Playing YouthVibe Star Night rehearsal clip...');
  }

  function setTransitMode(pill, mode, speedMps) {
    document.querySelectorAll('.transit-pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    state.transitSpeedMps = Number(speedMps) || 1.2;
    const mins = Math.max(1, Math.ceil(state.lastDistanceMeters / (state.transitSpeedMps * 60)));
    const displayTime = document.getElementById('transitDisplayTime');
    if (displayTime) displayTime.textContent = `${mins} min`;
    notify(`Route recalculated for ${mode} (${mins} min)`);
  }

  function swapDestinations() {
    const orig = document.getElementById('mapOriginField');
    const dest = document.getElementById('mapDestField');
    if (orig && dest) {
      const tmp = orig.value;
      orig.value = dest.value;
      dest.value = tmp;
      calculateMobileRoute();
      notify('Swapped origin & destination');
    }
  }

  function sendLiveMessage() {
    const input = document.getElementById('chatMessageInput');
    const container = document.getElementById('chatBubbleHistory');
    if (!input || !container) return;

    const val = input.value.trim() || 'You are most welcome. 😊';
    input.value = '';

    const newBubble = document.createElement('div');
    newBubble.className = 'bubble outgoing';
    newBubble.innerHTML = `<div>${val}</div><div style="font-size:9.5px;opacity:0.8;text-align:right;margin-top:4px;">Just now</div>`;
    container.appendChild(newBubble);
    container.scrollTop = container.scrollHeight;

    setTimeout(() => {
      const reply = document.createElement('div');
      reply.className = 'bubble incoming';
      reply.innerHTML = `<div>Sounds great, see you near Block 38-405! 🎉</div><div style="font-size:9.5px;color:#64748b;margin-top:4px;">Just now</div>`;
      container.appendChild(reply);
      container.scrollTop = container.scrollHeight;
    }, 900);
  }

  function switchCampus() {
    state.campusIndex = (state.campusIndex + 1) % state.campuses.length;
    const nameEl = document.getElementById('homeCampusName');
    if (nameEl) nameEl.textContent = state.campuses[state.campusIndex];
    notify(`Switched campus to ${state.campuses[state.campusIndex]}`);
  }

  function notify(text) {
    let toast = document.querySelector('.toast-notice');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast-notice';
      document.body.appendChild(toast);
    }
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), 2400);
  }

  function setupStudioSwitcher() {
    document.querySelectorAll('.studio-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.dataset.screen) showScreen(btn.dataset.screen);
      });
    });
  }

  window.CampusApp = {
    showScreen,
    toggleFollow,
    playPostVideo,
    setTransitMode,
    swapDestinations,
    sendLiveMessage,
    switchCampus,
    calculateMobileRoute,
    locateMobileUser,
    openIndoorRoom,
    openIndoorFromMap,
    onMobBuildingChange,
    toggleMobileAlgo,
    renderMobileIndoor,
    notify
  };

  document.addEventListener('DOMContentLoaded', () => {
    setupStudioSwitcher();
    renderMobileUms();
    populateMobileIndoorDropdown();
    const chatInput = document.getElementById('chatMessageInput');
    if (chatInput) {
      chatInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') sendLiveMessage();
      });
    }
  });
})();
