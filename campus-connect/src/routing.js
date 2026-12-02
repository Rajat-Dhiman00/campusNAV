/**
 * LPU Campus Connect - Standalone Browser Routing Service
 * Provides OSRM Foot Walking Router & 19-Node Dijkstra Campus Graph Fallback
 * Center: Lovely Professional University, Phagwara, Punjab [31.253609, 75.70367]
 */

(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LPURouter = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const CAMPUS_CENTER = [31.253609, 75.70367];

  /**
   * 19-Node Campus Road Network Waypoints matching src/services/routing.ts
   */
  const CAMPUS_GRAPH = [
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

  function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  }

  function estimateWalkTime(distanceMeters) {
    return Math.max(30, Math.round(distanceMeters / 1.2)); // 1.2 m/s walk speed
  }

  function formatDistance(meters) {
    return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`;
  }

  function formatWalkTime(seconds) {
    const mins = Math.ceil(seconds / 60);
    return mins <= 1 ? '1 min walk' : `${mins} mins walk`;
  }

  function findClosestNode(lat, lng) {
    let closest = CAMPUS_GRAPH[0];
    let minDistance = Infinity;
    for (let i = 0; i < CAMPUS_GRAPH.length; i++) {
      const node = CAMPUS_GRAPH[i];
      const d = calculateDistance(lat, lng, node.lat, node.lng);
      if (d < minDistance) {
        minDistance = d;
        closest = node;
      }
    }
    return closest;
  }

  function findCampusShortestPath(startNodeId, endNodeId) {
    const nodeMap = new Map();
    for (let i = 0; i < CAMPUS_GRAPH.length; i++) {
      nodeMap.set(CAMPUS_GRAPH[i].id, CAMPUS_GRAPH[i]);
    }
    if (startNodeId === endNodeId) {
      const n = nodeMap.get(startNodeId);
      return n ? [n] : [];
    }

    const distances = {};
    const previous = {};
    const unvisited = new Set();

    for (let i = 0; i < CAMPUS_GRAPH.length; i++) {
      const id = CAMPUS_GRAPH[i].id;
      distances[id] = Infinity;
      previous[id] = null;
      unvisited.add(id);
    }
    distances[startNodeId] = 0;

    while (unvisited.size > 0) {
      let currentId = null;
      let shortest = Infinity;

      unvisited.forEach(function (id) {
        if (distances[id] < shortest) {
          shortest = distances[id];
          currentId = id;
        }
      });

      if (!currentId || shortest === Infinity) break;
      if (currentId === endNodeId) break;

      unvisited.delete(currentId);
      const currentNode = nodeMap.get(currentId);

      for (let j = 0; j < currentNode.neighbors.length; j++) {
        const neighborId = currentNode.neighbors[j];
        if (!unvisited.has(neighborId)) continue;
        const neighborNode = nodeMap.get(neighborId);
        if (!neighborNode) continue;

        const edgeDist = calculateDistance(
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

    const path = [];
    let curr = endNodeId;
    while (curr) {
      const node = nodeMap.get(curr);
      if (node) path.unshift(node);
      curr = previous[curr];
    }
    return path;
  }

  function generateFallbackSteps(points, originName, destName) {
    if (points.length < 2) {
      return [
        { instruction: `Start at ${originName || 'Starting point'}`, distance: 0, duration: 0, modifier: 'straight' },
        { instruction: `Arrive at ${destName || 'Destination'}`, distance: 0, duration: 0, modifier: 'arrive' }
      ];
    }

    const steps = [];
    const firstDist = calculateDistance(points[0][0], points[0][1], points[1][0], points[1][1]);
    steps.push({
      instruction: `Head out from ${originName || 'Starting point'} onto campus walkway`,
      distance: firstDist,
      duration: estimateWalkTime(firstDist),
      modifier: 'straight'
    });

    for (let i = 1; i < points.length - 1; i++) {
      const d = calculateDistance(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1]);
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
        duration: estimateWalkTime(d),
        modifier: modifier
      });
    }

    const lastDist = calculateDistance(
      points[points.length - 2][0], points[points.length - 2][1],
      points[points.length - 1][0], points[points.length - 1][1]
    );
    steps.push({
      instruction: `Arrive at entrance of ${destName || 'Destination'}`,
      distance: lastDist,
      duration: estimateWalkTime(lastDist),
      modifier: 'arrive'
    });

    return steps;
  }

  function getLocalCampusRoute(start, end, originName, destName) {
    const startNode = findClosestNode(start[0], start[1]);
    const endNode = findClosestNode(end[0], end[1]);
    const internalPath = findCampusShortestPath(startNode.id, endNode.id);

    const coordinates = [start];
    for (let i = 0; i < internalPath.length; i++) {
      coordinates.push([internalPath[i].lat, internalPath[i].lng]);
    }
    coordinates.push(end);

    let totalDist = 0;
    for (let i = 0; i < coordinates.length - 1; i++) {
      totalDist += calculateDistance(
        coordinates[i][0], coordinates[i][1],
        coordinates[i + 1][0], coordinates[i + 1][1]
      );
    }

    return {
      coordinates: coordinates,
      distance: Math.round(totalDist),
      duration: estimateWalkTime(totalDist),
      steps: generateFallbackSteps(coordinates, originName, destName),
      isFallback: true,
      originName: originName,
      destinationName: destName
    };
  }

  async function getWalkingRoute(start, end, originName, destName) {
    const [lat1, lon1] = start;
    const [lat2, lon2] = end;

    // Zero-external-dependency / Offline Mode: route instantly locally
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return getLocalCampusRoute(start, end, originName, destName);
    }

    const url = `https://router.project-osrm.org/route/v1/foot/${lon1},${lat1};${lon2},${lat2}?overview=full&geometries=geojson&steps=true`;

    try {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeoutId = controller ? setTimeout(() => controller.abort(), 1200) : null;
      const res = await fetch(url, controller ? { signal: controller.signal } : undefined);
      if (timeoutId) clearTimeout(timeoutId);

      if (res && res.ok) {
        const data = await res.json();
        if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
          const r = data.routes[0];
          const coordinates = r.geometry.coordinates.map(([lon, lat]) => [lat, lon]);
          const steps = (r.legs && r.legs[0] && r.legs[0].steps)
            ? r.legs[0].steps.map(s => ({
                instruction: `${s.maneuver.type} ${s.maneuver.modifier || ''} ${s.name ? 'onto ' + s.name : ''}`.trim(),
                distance: Math.round(s.distance),
                duration: Math.round(s.duration),
                modifier: s.maneuver.modifier || (s.maneuver.type === 'arrive' ? 'arrive' : 'straight')
              }))
            : generateFallbackSteps(coordinates, originName, destName);
          return {
            coordinates,
            distance: Math.round(r.distance),
            duration: Math.round(r.duration),
            steps,
            isFallback: false,
            originName: originName,
            destinationName: destName
          };
        }
      }
    } catch (e) {
      // Gracefully fall back to 19-node Dijkstra campus road graph immediately
    }

    return getLocalCampusRoute(start, end, originName, destName);
  }

  return {
    CAMPUS_CENTER,
    CAMPUS_GRAPH,
    calculateDistance,
    estimateWalkTime,
    formatDistance,
    formatWalkTime,
    getLocalCampusRoute,
    getWalkingRoute
  };
}));
