import L from 'leaflet';
import type { CampusLandmark } from '../../services/routing';

// Theme colors matching LPU Brand & Figma design tokens
export const LANDMARK_COLORS: Record<CampusLandmark['category'], { bg: string; border: string; text: string }> = {
  'academic': { bg: '#EA580C', border: '#C2410C', text: '#FFFFFF' },        // LPU Signature Orange
  'auditorium': { bg: '#7C3AED', border: '#6D28D9', text: '#FFFFFF' },      // Unipolis / Convention Purple
  'facility': { bg: '#0284C7', border: '#0369A1', text: '#FFFFFF' },        // Library / Sports Cyan-Blue
  'dining': { bg: '#D97706', border: '#B45309', text: '#FFFFFF' },          // Uni-Mall Warm Amber
  'medical': { bg: '#DC2626', border: '#B91C1C', text: '#FFFFFF' },         // Hospital Emergency Red
  'gate': { bg: '#059669', border: '#047857', text: '#FFFFFF' },            // Main Gates Emerald Green
  'hostel-boys': { bg: '#2563EB', border: '#1D4ED8', text: '#FFFFFF' },     // Boys Hostels Royal Blue
  'hostel-girls': { bg: '#DB2777', border: '#BE185D', text: '#FFFFFF' }     // Girls Hostels Deep Pink
};

/**
 * Returns an inline SVG icon path appropriate for the landmark category
 */
function getCategorySvgPath(category: CampusLandmark['category']): string {
  switch (category) {
    case 'academic':
      // Graduation cap / Book
      return '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>';
    case 'auditorium':
      // Sparkles / Stage
      return '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>';
    case 'dining':
      // Shopping Bag / Food
      return '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>';
    case 'facility':
      // Library Book
      return '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>';
    case 'medical':
      // Medical Cross
      return '<path d="M12 6v12M6 12h12"/>';
    case 'gate':
      // Gate / Shield
      return '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>';
    case 'hostel-boys':
    case 'hostel-girls':
      // Residential Building / Bed
      return '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>';
    default:
      return '<circle cx="12" cy="12" r="10"/>';
  }
}

/**
 * Creates a custom SVG DivIcon for a campus landmark with label badge
 */
export function createLandmarkIcon(landmark: CampusLandmark, isSelected = false): L.DivIcon {
  const color = LANDMARK_COLORS[landmark.category] || { bg: '#F37021', border: '#C2410C', text: '#FFFFFF' };
  const iconPath = getCategorySvgPath(landmark.category);
  const scale = isSelected ? 1.18 : 1.0;
  const shadow = isSelected ? '0 8px 24px rgba(0,0,0,0.35)' : '0 4px 12px rgba(0,0,0,0.22)';
  const pulseClass = isSelected ? 'ring-4 ring-orange-400 ring-opacity-70 animate-bounce' : '';

  const html = `
    <div class="lpu-landmark-pin ${pulseClass}" style="
      display: flex;
      flex-direction: column;
      align-items: center;
      transform: scale(${scale});
      transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
      cursor: pointer;
    ">
      <div style="
        position: relative;
        width: 34px;
        height: 42px;
        filter: drop-shadow(${shadow});
      ">
        <svg viewBox="0 0 34 42" width="34" height="42" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Teardrop Pin Body -->
          <path d="M17 0C7.61 0 0 7.61 0 17C0 27.2 14.5 40.5 16.1 41.9C16.6 42.3 17.4 42.3 17.9 41.9C19.5 40.5 34 27.2 34 17C34 7.61 26.39 0 17 0Z" fill="${color.bg}"/>
          <!-- Pin Outline -->
          <path d="M17 1C8.16 1 1 8.16 1 17C1 25.5 13.5 37.5 17 40.5C20.5 37.5 33 25.5 33 17C33 8.16 25.84 1 17 1Z" stroke="${color.border}" stroke-width="1.5" stroke-opacity="0.8"/>
          <!-- Inner Icon Circle -->
          <circle cx="17" cy="16" r="11" fill="#FFFFFF" fill-opacity="0.22"/>
        </svg>
        <div style="
          position: absolute;
          top: 6px;
          left: 7px;
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: ${color.text};
        ">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            ${iconPath}
          </svg>
        </div>
      </div>
      <!-- Label Tag beneath pin -->
      <div style="
        margin-top: -3px;
        background: #0F172A;
        color: #F8FAFC;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.3px;
        padding: 2px 7px;
        border-radius: 9999px;
        white-space: nowrap;
        box-shadow: 0 2px 6px rgba(0,0,0,0.25);
        border: 1px solid rgba(255,255,255,0.2);
        max-width: 110px;
        overflow: hidden;
        text-overflow: ellipsis;
      ">
        ${landmark.code || landmark.name}
      </div>
    </div>
  `;

  return new L.DivIcon({
    className: 'lpu-custom-marker',
    html,
    iconSize: [34, 58],
    iconAnchor: [17, 42],
    popupAnchor: [0, -42]
  });
}

/**
 * User Current Location Pulsing Radar Icon
 */
export function createUserLocationIcon(): L.DivIcon {
  const html = `
    <div class="user-location-radar" style="
      position: relative;
      width: 28px;
      height: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <div style="
        position: absolute;
        width: 28px;
        height: 28px;
        border-radius: 50%;
        background: rgba(37, 99, 235, 0.25);
        animation: lpuRadarPulse 2s infinite ease-out;
      "></div>
      <div style="
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: #2563EB;
        border: 3px solid #FFFFFF;
        box-shadow: 0 2px 8px rgba(37, 99, 235, 0.6);
      "></div>
    </div>
    <style>
      @keyframes lpuRadarPulse {
        0% { transform: scale(0.6); opacity: 0.9; }
        100% { transform: scale(2.2); opacity: 0; }
      }
    </style>
  `;

  return new L.DivIcon({
    className: 'user-radar-marker',
    html,
    iconSize: [28, 28],
    iconAnchor: [14, 14]
  });
}

/**
 * Route Origin (Start Point A) Icon
 */
export function createRouteStartIcon(label = 'Start'): L.DivIcon {
  const html = `
    <div style="
      display: flex;
      flex-direction: column;
      align-items: center;
      filter: drop-shadow(0 4px 10px rgba(16, 185, 129, 0.45));
    ">
      <div style="
        width: 28px;
        height: 28px;
        border-radius: 50%;
        background: #10B981;
        border: 3px solid #FFFFFF;
        color: #FFFFFF;
        font-family: sans-serif;
        font-weight: 800;
        font-size: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        A
      </div>
      <div style="
        background: #064E3B;
        color: #A7F3D0;
        font-size: 9px;
        font-weight: 700;
        padding: 1px 5px;
        border-radius: 4px;
        margin-top: 2px;
        white-space: nowrap;
      ">${label}</div>
    </div>
  `;

  return new L.DivIcon({
    className: 'route-start-marker',
    html,
    iconSize: [28, 46],
    iconAnchor: [14, 28]
  });
}

/**
 * Route Destination (End Point B) Icon
 */
export function createRouteEndIcon(label = 'Destination'): L.DivIcon {
  const html = `
    <div style="
      display: flex;
      flex-direction: column;
      align-items: center;
      filter: drop-shadow(0 4px 12px rgba(239, 68, 68, 0.5));
    ">
      <div style="
        width: 30px;
        height: 30px;
        border-radius: 50%;
        background: #EF4444;
        border: 3px solid #FFFFFF;
        color: #FFFFFF;
        font-family: sans-serif;
        font-weight: 800;
        font-size: 13px;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        🏁
      </div>
      <div style="
        background: #7F1D1D;
        color: #FECACA;
        font-size: 9px;
        font-weight: 700;
        padding: 1px 6px;
        border-radius: 4px;
        margin-top: 2px;
        white-space: nowrap;
      ">${label}</div>
    </div>
  `;

  return new L.DivIcon({
    className: 'route-end-marker',
    html,
    iconSize: [30, 48],
    iconAnchor: [15, 30]
  });
}
