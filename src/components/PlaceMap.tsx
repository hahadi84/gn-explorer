import * as L from 'leaflet';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
} from 'react';
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  Tooltip,
  ZoomControl,
  useMap,
} from 'react-leaflet';

import {
  getMapProviderLabel,
  isKakaoMapEnabled,
  loadKakaoMaps,
} from '../lib/kakaoMaps';
import type { MapMarker, School } from '../types';

const CITY_CENTER: [number, number] = [37.7519, 128.8761];
const COUNTRY_CENTER: [number, number] = [36.35, 127.9];
const PROVINCE_CENTER: [number, number] = [37.82, 128.15];
const INTRO_STEP_DURATION_MS = 850;
const INTRO_BANNER_HIDE_DELAY_MS = 900;
const MapContainerAny = MapContainer as unknown as ElementType;
const MarkerAny = Marker as unknown as ElementType;
const PolylineAny = Polyline as unknown as ElementType;
const PopupAny = Popup as unknown as ElementType;
const TileLayerAny = TileLayer as unknown as ElementType;
const TooltipAny = Tooltip as unknown as ElementType;
const ZoomControlAny = ZoomControl as unknown as ElementType;

interface PlaceMapProps {
  markers: MapMarker[];
  selectedMarkerId: string | null;
  onSelectMarker: (id: string) => void;
  school: School;
  overlayMarkers?: MapMarker[];
  routePath?: MapMarker[];
  introKey: string;
  focusSchoolSignal: number;
}

interface KakaoMapInstance {
  addControl: (control: unknown, position: unknown) => void;
  panTo: (position: unknown) => void;
  relayout: () => void;
  setBounds: (boundsValue: unknown) => void;
  setCenter: (position: unknown) => void;
  setLevel: (level: number, options?: unknown) => void;
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function hexToRgb(hex: string) {
  const normalized = hex.replace('#', '');
  const safeHex =
    normalized.length === 3
      ? normalized
          .split('')
          .map((value) => value + value)
          .join('')
      : normalized.padEnd(6, '0').slice(0, 6);
  const value = Number.parseInt(safeHex, 16);

  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

function rgbToHex({ r, g, b }: { r: number; g: number; b: number }) {
  return `#${[r, g, b]
    .map((value) => Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, '0'))
    .join('')}`;
}

function mixHex(baseHex: string, targetHex: string, weight: number) {
  const base = hexToRgb(baseHex);
  const target = hexToRgb(targetHex);

  return rgbToHex({
    r: base.r + (target.r - base.r) * weight,
    g: base.g + (target.g - base.g) * weight,
    b: base.b + (target.b - base.b) * weight,
  });
}

function rgbaFromHex(hex: string, alpha: number) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/* type MarkerVisualType =
  | 'school'
  | 'public'
  | 'police'
  | 'fire'
  | 'post'
  | 'health'
  | 'market'
  | 'transport'
  | 'nature'
  | 'history'
  | 'culture'
  | 'story'
  | 'compare'
  | 'etymology'
  | 'tour';

function getMarkerVisualType(marker: MapMarker): MarkerVisualType {
  const label = `${marker.categoryLabel} ${marker.glyph}`;

  if (marker.kind === 'school') {
    return 'school';
  }

  if (label.includes('경찰') || marker.glyph === '경') {
    return 'police';
  }

  if (label.includes('소방') || label.includes('119') || marker.glyph === '소') {
    return 'fire';
  }

  if (label.includes('우체국') || marker.glyph === '우') {
    return 'post';
  }

  if (
    label.includes('보건') ||
    label.includes('병원') ||
    marker.glyph === '보' ||
    marker.glyph === '병'
  ) {
    return 'health';
  }

  if (label.includes('시장') || label.includes('먹거리') || marker.glyph === '맛') {
    return 'market';
  }

  if (
    label.includes('교통') ||
    label.includes('철도') ||
    label.includes('항만') ||
    marker.glyph === '길'
  ) {
    return 'transport';
  }

  if (marker.kind === 'compare' || label.includes('옛날과 오늘날') || marker.glyph === '변') {
    return 'compare';
  }

  if (marker.kind === 'story' || label.includes('옛이야기')) {
    return 'story';
  }

  if (marker.kind === 'etymology' || label.includes('지명')) {
    return 'etymology';
  }

  if (
    marker.kind === 'heritage' ||
    label.includes('유산') ||
    label.includes('역사') ||
    marker.glyph === '역'
  ) {
    return 'history';
  }

  if (label.includes('자연') || marker.glyph === '자') {
    return 'nature';
  }

  if (
    label.includes('교육') ||
    label.includes('문화') ||
    label.includes('도서관') ||
    label.includes('읽기') ||
    marker.glyph === '문' ||
    marker.glyph === '책' ||
    marker.glyph === '교'
  ) {
    return 'culture';
  }

  if (label.includes('공공') || label.includes('행정') || marker.glyph === '행') {
    return 'public';
  }

  return 'tour';
}
*/

type BadgeVariant = 'school' | 'pill';

function buildMiniIconSvg(marker: MapMarker) {
  const label = marker.kind === 'school' ? '학교' : marker.categoryLabel;

  if (label === '전체') {
    return '●';
  }
  if (label.includes('학교')) {
    return '🏫';
  }
  if (label.includes('관광')) {
    return '🧭';
  }
  if (label.includes('자연')) {
    return '🌿';
  }
  if (label.includes('역사') || label.includes('유산')) {
    return '🏛️';
  }
  if (label.includes('공공') || label.includes('시청') || label.includes('행정')) {
    return '🏢';
  }
  if (label.includes('체험') || label.includes('활동')) {
    return '🎒';
  }
  if (label.includes('시장') || label.includes('먹거리')) {
    return '🛒';
  }
  if (label.includes('교통') || label.includes('철도') || label.includes('항만')) {
    return '🚌';
  }
  if (label.includes('주민센터') || label.includes('사무소') || label.includes('읍면동')) {
    return '🏘️';
  }
  if (label.includes('경찰')) {
    return '👮';
  }
  if (label.includes('소방') || label.includes('119')) {
    return '🚒';
  }
  if (label.includes('우체국')) {
    return '📮';
  }
  if (label.includes('보건') || label.includes('병원')) {
    return '🩺';
  }
  if (label.includes('교육') || label.includes('도서관')) {
    return '🎓';
  }
  if (label.includes('지명')) {
    return '🗺️';
  }
  if (label.includes('옛날')) {
    return '🕰️';
  }
  if (label.includes('옛이야기') || label.includes('읽기')) {
    return '📖';
  }
  if (label.includes('영상')) {
    return '🎬';
  }
  if (label.includes('미션')) {
    return '🧩';
  }
  if (label.includes('자료')) {
    return '📝';
  }

  return '✦';
}

function getBadgePalette(marker: MapMarker, variant: BadgeVariant) {
  if (variant === 'school') {
    return {
      background: '#ffffff',
      color: '#20352d',
      border: rgbaFromHex(marker.accent, 0.22),
      shadow: '0 10px 24px rgba(28, 43, 39, 0.14)',
      iconBackground: rgbaFromHex(marker.accent, 0.12),
      iconColor: marker.accent,
    };
  }

  return {
    background: marker.accent,
    color: '#ffffff',
    border: 'transparent',
    shadow: `0 10px 24px ${rgbaFromHex(marker.accent, 0.24)}`,
    iconBackground: 'rgba(255, 255, 255, 0.18)',
    iconColor: '#ffffff',
  };
}

function getBadgeStyle(marker: MapMarker, variant: BadgeVariant) {
  const palette = getBadgePalette(marker, variant);

  return {
    ['--badge-bg' as const]: palette.background,
    ['--badge-color' as const]: palette.color,
    ['--badge-border' as const]: palette.border,
    ['--badge-shadow' as const]: palette.shadow,
    ['--badge-icon-bg' as const]: palette.iconBackground,
  } as CSSProperties;
}

function buildMapBadgeHtml(
  marker: MapMarker,
  variant: BadgeVariant,
  selected = false,
) {
  const palette = getBadgePalette(marker, variant);

  return `<div class="map-badge ${variant === 'school' ? 'is-school' : 'is-pill'}${
    selected ? ' is-selected' : ''
  }" style="--badge-bg:${palette.background};--badge-color:${palette.color};--badge-border:${palette.border};--badge-shadow:${palette.shadow};--badge-icon-bg:${palette.iconBackground};"><span class="map-label-icon">${buildMiniIconSvg(
    marker,
  )}</span><span class="map-label-text">${escapeHtml(marker.name)}</span></div>`;
}

function MapBadge({
  marker,
  variant,
  selected = false,
}: {
  marker: MapMarker;
  variant: BadgeVariant;
  selected?: boolean;
}) {
  return (
    <span
      className={`map-badge ${variant === 'school' ? 'is-school' : 'is-pill'}${
        selected ? ' is-selected' : ''
      }`}
      style={getBadgeStyle(marker, variant)}
    >
      <span className="map-label-icon">{buildMiniIconSvg(marker)}</span>
      <span className="map-label-text">{marker.name}</span>
    </span>
  );
}

function createMapBadgeNode(
  marker: MapMarker,
  variant: BadgeVariant,
  selected = false,
  onClick?: () => void,
) {
  const wrapper = document.createElement(onClick ? 'button' : 'div');
  wrapper.className = `map-badge-anchor${selected ? ' is-active' : ''}`;

  if (wrapper instanceof HTMLButtonElement) {
    wrapper.type = 'button';
    wrapper.setAttribute('aria-label', `${marker.name} 설명 보기`);
  }

  wrapper.innerHTML = buildMapBadgeHtml(marker, variant, selected);

  if (onClick) {
    wrapper.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      onClick();
    });
  }

  return wrapper;
}

function buildMarkerSvg(marker: MapMarker, selected: boolean) {
  const fill = marker.accent;
  const centerDot = mixHex(fill, '#193a31', 0.18);
  const width = selected ? 38 : 32;
  const height = selected ? 54 : 46;
  const strokeWidth = selected ? 2.2 : 1.9;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 36 54" fill="none">
      <defs>
        <filter id="shadow" x="1" y="2" width="34" height="50" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
          <feDropShadow dx="0" dy="${selected ? 6 : 5}" stdDeviation="${selected ? 4.2 : 3.4}" flood-color="${rgbaFromHex(
            '#1d322b',
            selected ? 0.22 : 0.16,
          )}" />
        </filter>
      </defs>
      <g filter="url(#shadow)">
        <path d="M18 49C18 49 6.5 33.4 6.5 22.2C6.5 12.9 11.7 6 18 6C24.3 6 29.5 12.9 29.5 22.2C29.5 33.4 18 49 18 49Z" fill="${fill}" stroke="#ffffff" stroke-width="${strokeWidth}" />
        <circle cx="18" cy="21.2" r="${selected ? 7.2 : 6.2}" fill="#ffffff" />
        <circle cx="18" cy="21.2" r="${selected ? 2.45 : 2.1}" fill="${centerDot}" />
      </g>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function createLeafletIcon(marker: MapMarker, selected: boolean) {
  const iconWidth = selected ? 38 : 32;
  const iconHeight = selected ? 54 : 46;

  return L.divIcon({
    className: 'custom-leaflet-marker-wrap',
    html: `<img class="custom-leaflet-marker-image${
      selected ? ' is-selected' : ''
    }" src="${buildMarkerSvg(marker, selected)}" alt="${escapeHtml(marker.name)}" />`,
    iconSize: [iconWidth, iconHeight],
    iconAnchor: [iconWidth / 2, iconHeight - 2],
    popupAnchor: [0, -iconHeight + 12],
    tooltipAnchor: [0, -iconHeight + 16],
  });
}

function createLeafletBadgeIcon(
  marker: MapMarker,
  variant: BadgeVariant,
  selected = false,
) {
  return L.divIcon({
    className: 'leaflet-badge-icon',
    html: createMapBadgeNode(marker, variant, selected).outerHTML,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

function getSchoolMarker(school: School): MapMarker {
  return {
    id: '__school__',
    name: school.name,
    kind: 'school',
    categoryLabel: '학교',
    district: school.district,
    accent: '#3a83f7',
    lat: school.lat,
    lng: school.lng,
    glyph: '교',
  };
}

function buildIntroSteps(school: School) {
  return [
    { label: '대한민국', lat: COUNTRY_CENTER[0], lng: COUNTRY_CENTER[1], level: 13 },
    {
      label: '강원특별자치도',
      lat: PROVINCE_CENTER[0],
      lng: PROVINCE_CENTER[1],
      level: 11,
    },
    { label: '강릉시', lat: CITY_CENTER[0], lng: CITY_CENTER[1], level: 8 },
    { label: school.district, lat: school.lat, lng: school.lng, level: 6 },
    { label: school.name, lat: school.lat, lng: school.lng, level: 4 },
  ];
}

function kakaoLevelToLeafletZoom(level: number) {
  const table: Record<number, number> = {
    13: 6,
    11: 7,
    8: 10,
    6: 12,
    4: 14,
  };

  return table[level] ?? 11;
}

function centerKakaoMap(
  map: KakaoMapInstance,
  position: unknown,
  level?: number,
) {
  if (typeof level === 'number') {
    map.setLevel(level, { animate: false });
  }

  map.relayout();
  map.setCenter(position);

  window.requestAnimationFrame(() => {
    map.relayout();
    map.setCenter(position);
  });

  window.setTimeout(() => {
    map.relayout();
    map.setCenter(position);
  }, 120);
}

function labelKakaoMapLinks(container: HTMLElement | null) {
  if (!container) {
    return;
  }

  container.querySelectorAll<HTMLAnchorElement>('a[href*="map.kakao.com"]').forEach((link) => {
    link.setAttribute('aria-label', 'Kakao 지도 새 창 열기');
    link.setAttribute('title', 'Kakao 지도 새 창 열기');
  });
}

function LeafletMapEffects({
  selectedMarker,
  school,
  routePath,
  introKey,
  focusSchoolSignal,
  setBanner,
  setIntroActive,
}: {
  selectedMarker: MapMarker | null;
  school: School;
  routePath: MapMarker[];
  introKey: string;
  focusSchoolSignal: number;
  setBanner: (value: string | null) => void;
  setIntroActive: (value: boolean) => void;
}) {
  const map = useMap();
  const introTimeoutsRef = useRef<number[]>([]);
  const introRunningRef = useRef(false);
  const lastIntroKeyRef = useRef<string | null>(null);
  const lastFocusSignalRef = useRef(0);

  useEffect(() => {
    return () => {
      introTimeoutsRef.current.forEach((timeout) => window.clearTimeout(timeout));
      introTimeoutsRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (!introKey || lastIntroKeyRef.current === introKey) {
      return;
    }

    lastIntroKeyRef.current = introKey;
    introRunningRef.current = true;
    setIntroActive(true);
    introTimeoutsRef.current.forEach((timeout) => window.clearTimeout(timeout));
    introTimeoutsRef.current = [];

    buildIntroSteps(school).forEach((step, index, steps) => {
      const timeout = window.setTimeout(() => {
        setBanner(step.label);
        map.flyTo([step.lat, step.lng], kakaoLevelToLeafletZoom(step.level), {
          duration: 0.95,
        });

        if (index === steps.length - 1) {
          const closeTimeout = window.setTimeout(() => {
            introRunningRef.current = false;
            setIntroActive(false);
            setBanner(null);
          }, INTRO_BANNER_HIDE_DELAY_MS);
          introTimeoutsRef.current.push(closeTimeout);
        }
      }, index * INTRO_STEP_DURATION_MS);

      introTimeoutsRef.current.push(timeout);
    });
  }, [introKey, map, school, setBanner, setIntroActive]);

  useEffect(() => {
    if (focusSchoolSignal === lastFocusSignalRef.current) {
      return;
    }

    lastFocusSignalRef.current = focusSchoolSignal;
    map.flyTo([school.lat, school.lng], 13, { duration: 0.8 });
    setBanner(`${school.name}로 이동`);

    const timeout = window.setTimeout(() => setBanner(null), 900);

    return () => window.clearTimeout(timeout);
  }, [focusSchoolSignal, map, school, setBanner]);

  useEffect(() => {
    if (introRunningRef.current) {
      return;
    }

    if (selectedMarker) {
      map.flyTo([selectedMarker.lat, selectedMarker.lng], 13, { duration: 0.8 });
      return;
    }

    if (routePath.length > 1) {
      map.fitBounds(routePath.map((point) => [point.lat, point.lng]));
    }
  }, [map, routePath, selectedMarker]);

  return null;
}

function LeafletPlaceMap({
  markers,
  overlayMarkers,
  selectedMarkerId,
  onSelectMarker,
  school,
  routePath,
  introKey,
  focusSchoolSignal,
  setBanner,
  introActive,
  setIntroActive,
}: PlaceMapProps & {
  setBanner: (value: string | null) => void;
  introActive: boolean;
  setIntroActive: (value: boolean) => void;
}) {
  const selectedMarker =
    markers.find((marker) => marker.id === selectedMarkerId) ?? null;
  const schoolMarker = getSchoolMarker(school);

  return (
    <MapContainerAny
      center={COUNTRY_CENTER}
      zoom={kakaoLevelToLeafletZoom(13)}
      scrollWheelZoom
      zoomControl={false}
      className="place-map"
      aria-label="강릉 탐방 지도"
    >
      <TileLayerAny
        attribution='&copy; OpenStreetMap contributors &copy; CARTO'
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
      />
      <ZoomControlAny position="topright" />
      <LeafletMapEffects
        selectedMarker={selectedMarker}
        school={school}
        routePath={routePath ?? []}
        introKey={introKey}
        focusSchoolSignal={focusSchoolSignal}
        setBanner={setBanner}
        setIntroActive={setIntroActive}
      />

      {routePath && routePath.length > 1 ? (
        <PolylineAny
          positions={routePath.map((point) => [point.lat, point.lng])}
          pathOptions={{
            color: '#d9a227',
            weight: 5,
            opacity: 0.85,
            dashArray: '12 8',
          }}
        />
      ) : null}

      <MarkerAny
        position={[schoolMarker.lat, schoolMarker.lng]}
        icon={createLeafletIcon(schoolMarker, true)}
      >
        {!introActive ? (
          <TooltipAny
            permanent
            direction="top"
            offset={[0, -30]}
            className="custom-place-tooltip school-map-tooltip"
          >
            <MapBadge marker={schoolMarker} variant="school" />
          </TooltipAny>
        ) : null}
        <PopupAny>
          <strong>{school.name}</strong>
          <div>{school.address}</div>
        </PopupAny>
      </MarkerAny>

      {overlayMarkers?.map((marker) => (
        <MarkerAny
          key={`overlay-${marker.id}`}
          position={[marker.lat, marker.lng]}
          icon={createLeafletBadgeIcon(marker, 'pill')}
        />
      ))}

      {markers.map((marker) => {
        const selected = marker.id === selectedMarkerId;

        return (
          <MarkerAny
            key={marker.id}
            position={[marker.lat, marker.lng]}
            icon={createLeafletBadgeIcon(marker, 'pill', selected)}
            eventHandlers={{
              click: () => onSelectMarker(marker.id),
            }}
          >
            <PopupAny>
              <strong>{marker.name}</strong>
              <div>{marker.categoryLabel}</div>
              <div>{marker.district}</div>
            </PopupAny>
          </MarkerAny>
        );
      })}
    </MapContainerAny>
  );
}

function KakaoPlaceMap({
  markers,
  overlayMarkers,
  selectedMarkerId,
  onSelectMarker,
  school,
  routePath,
  introKey,
  focusSchoolSignal,
  setBanner,
  onFallback,
  introActive,
  setIntroActive,
}: PlaceMapProps & {
  setBanner: (value: string | null) => void;
  onFallback: () => void;
  introActive: boolean;
  setIntroActive: (value: boolean) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<KakaoMapInstance | null>(null);
  const controlsAddedRef = useRef(false);
  const markerRefs = useRef<Array<{ marker: { setMap: (map: unknown | null) => void } }>>([]);
  const schoolOverlayRef = useRef<{
    setContent: (content: string | HTMLElement) => void;
    setMap: (map: unknown | null) => void;
    setPosition: (position: unknown) => void;
  } | null>(null);
  const selectedOverlayRef = useRef<{
    setContent: (content: string | HTMLElement) => void;
    setMap: (map: unknown | null) => void;
    setPosition: (position: unknown) => void;
  } | null>(null);
  const overlayLabelRefs = useRef<Array<{ setMap: (map: unknown | null) => void }>>([]);
  const infoWindowRef = useRef<{
    close: () => void;
    open: (map: unknown, marker: unknown) => void;
    setContent: (content: string) => void;
  } | null>(null);
  const routeLineRef = useRef<{ setMap: (map: unknown | null) => void } | null>(null);
  const positionMapRef = useRef<Record<string, unknown>>({});
  const schoolPositionRef = useRef<unknown | null>(null);
  const introTimeoutsRef = useRef<number[]>([]);
  const introRunningRef = useRef(false);
  const lastIntroKeyRef = useRef<string | null>(null);
  const lastFocusSignalRef = useRef(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    loadKakaoMaps()
      .then((kakao) => {
        if (cancelled || !containerRef.current) {
          return;
        }

        if (!mapRef.current) {
          const createdMap = new kakao.maps.Map(containerRef.current, {
            center: new kakao.maps.LatLng(COUNTRY_CENTER[0], COUNTRY_CENTER[1]),
            level: 13,
          }) as unknown as KakaoMapInstance;

          mapRef.current = createdMap;
          centerKakaoMap(
            createdMap,
            new kakao.maps.LatLng(COUNTRY_CENTER[0], COUNTRY_CENTER[1]),
            13,
          );
          window.setTimeout(() => labelKakaoMapLinks(containerRef.current), 250);
        }

        if (!controlsAddedRef.current && mapRef.current) {
          const zoomControl = new kakao.maps.ZoomControl();
          mapRef.current.addControl(
            zoomControl,
            kakao.maps.ControlPosition.RIGHT,
          );
          controlsAddedRef.current = true;
        }

        if (!infoWindowRef.current) {
          infoWindowRef.current = new kakao.maps.InfoWindow({
            content: '<div class="kakao-info-window">장소를 선택해 주세요.</div>',
            disableAutoPan: true,
          });
        }

        if (!selectedOverlayRef.current) {
          selectedOverlayRef.current = new kakao.maps.CustomOverlay({
            content: '',
            yAnchor: 1.6,
            zIndex: 4,
          });
        }

        if (!schoolOverlayRef.current) {
          schoolOverlayRef.current = new kakao.maps.CustomOverlay({
            content: '',
            yAnchor: 1.72,
            zIndex: 4,
          });
        }
      })
      .catch((error) => {
        console.error(error);
        if (!cancelled) {
          setFailed(true);
          onFallback();
        }
      });

    return () => {
      cancelled = true;
      introTimeoutsRef.current.forEach((timeout) => window.clearTimeout(timeout));
      introTimeoutsRef.current = [];
    };
  }, [onFallback]);

  useEffect(() => {
    if (!containerRef.current) {
      return;
    }

    const observer = new ResizeObserver(() => {
      if (mapRef.current) {
        mapRef.current.relayout();
      }
    });

    observer.observe(containerRef.current);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;

    loadKakaoMaps()
      .then((kakao) => {
        if (cancelled || !mapRef.current) {
          return;
        }

        markerRefs.current.forEach(({ marker }) => marker.setMap(null));
        markerRefs.current = [];
        overlayLabelRefs.current.forEach((overlay) => overlay.setMap(null));
        overlayLabelRefs.current = [];
        positionMapRef.current = {};
        schoolPositionRef.current = null;

        routeLineRef.current?.setMap(null);
        routeLineRef.current = null;

        const schoolMarker = getSchoolMarker(school);
        const schoolPosition = new kakao.maps.LatLng(schoolMarker.lat, schoolMarker.lng);
        const schoolPinImage = new kakao.maps.MarkerImage(
          buildMarkerSvg(schoolMarker, true),
          new kakao.maps.Size(38, 54),
          {
            offset: new kakao.maps.Point(19, 52),
          },
        );
        const createdSchoolMarker = new kakao.maps.Marker({
          position: schoolPosition,
          title: schoolMarker.name,
          image: schoolPinImage,
        });

        createdSchoolMarker.setMap(mapRef.current);
        markerRefs.current.push({ marker: createdSchoolMarker });
        positionMapRef.current[schoolMarker.id] = schoolPosition;
        schoolPositionRef.current = schoolPosition;

        if (schoolOverlayRef.current && schoolPositionRef.current && mapRef.current && !introActive) {
          schoolOverlayRef.current.setContent(buildMapBadgeHtml(schoolMarker, 'school'));
          schoolOverlayRef.current.setPosition(schoolPositionRef.current);
          schoolOverlayRef.current.setMap(mapRef.current);
        } else {
          schoolOverlayRef.current?.setMap(null);
        }

        [...(overlayMarkers ?? []), ...markers].forEach((marker) => {
          const position = new kakao.maps.LatLng(marker.lat, marker.lng);
          positionMapRef.current[marker.id] = position;

          const overlay = new kakao.maps.CustomOverlay({
            content: createMapBadgeNode(
              marker,
              'pill',
              marker.id === selectedMarkerId,
              markers.some((candidate) => candidate.id === marker.id)
                ? () => onSelectMarker(marker.id)
                : undefined,
            ),
            position,
            yAnchor: 1.15,
            zIndex: marker.id === selectedMarkerId ? 5 : 3,
          });

          overlay.setMap(mapRef.current);
          overlayLabelRefs.current.push(overlay);
        });

        selectedOverlayRef.current?.setMap(null);
        infoWindowRef.current?.close();
          /*
              `${selectedMarker.categoryLabel} · ${selectedMarker.district}`,
          );
        } else {
          */
        /* selected overlay replaced by inline label badges */

        if (routePath && routePath.length > 1 && mapRef.current) {
          routeLineRef.current = new kakao.maps.Polyline({
            path: routePath.map(
              (point) => new kakao.maps.LatLng(point.lat, point.lng),
            ),
            strokeWeight: 5,
            strokeColor: '#d9a227',
            strokeOpacity: 0.85,
            strokeStyle: 'dash',
          });
          routeLineRef.current.setMap(mapRef.current);
        }
      })
      .catch((error) => {
        console.error(error);
      });

    return () => {
      cancelled = true;
    };
  }, [introActive, markers, overlayMarkers, onSelectMarker, routePath, school, selectedMarkerId]);

  useEffect(() => {
    if (!introKey || lastIntroKeyRef.current === introKey) {
      return;
    }

    let cancelled = false;

    loadKakaoMaps()
      .then((kakao) => {
        if (cancelled || !mapRef.current) {
          return;
        }

        lastIntroKeyRef.current = introKey;
        introRunningRef.current = true;
        setIntroActive(true);
        introTimeoutsRef.current.forEach((timeout) => window.clearTimeout(timeout));
        introTimeoutsRef.current = [];

        buildIntroSteps(school).forEach((step, index, steps) => {
          const timeout = window.setTimeout(() => {
            if (!mapRef.current) {
              return;
            }

            setBanner(step.label);
            centerKakaoMap(
              mapRef.current,
              new kakao.maps.LatLng(step.lat, step.lng),
              step.level,
            );

            if (index === steps.length - 1) {
              const closeTimeout = window.setTimeout(() => {
                introRunningRef.current = false;
                setIntroActive(false);
                setBanner(null);
              }, INTRO_BANNER_HIDE_DELAY_MS);
              introTimeoutsRef.current.push(closeTimeout);
            }
          }, index * INTRO_STEP_DURATION_MS);

          introTimeoutsRef.current.push(timeout);
        });
      })
      .catch((error) => {
        console.error(error);
      });

    return () => {
      cancelled = true;
    };
  }, [introKey, school, setBanner, setIntroActive]);

  useEffect(() => {
    if (focusSchoolSignal === lastFocusSignalRef.current) {
      return;
    }

    lastFocusSignalRef.current = focusSchoolSignal;

    let cancelled = false;

    loadKakaoMaps()
      .then(() => {
        if (cancelled || !mapRef.current || !schoolPositionRef.current) {
          return;
        }

        centerKakaoMap(mapRef.current, schoolPositionRef.current, 4);
        setBanner(`${school.name}로 이동`);

        const timeout = window.setTimeout(() => setBanner(null), 900);
        introTimeoutsRef.current.push(timeout);
      })
      .catch((error) => {
        console.error(error);
      });

    return () => {
      cancelled = true;
    };
  }, [focusSchoolSignal, school.name, setBanner]);

  useEffect(() => {
    if (introRunningRef.current || !selectedMarkerId) {
      return;
    }

    let cancelled = false;

    loadKakaoMaps()
      .then(() => {
        if (cancelled || !mapRef.current) {
          return;
        }

        const position = positionMapRef.current[selectedMarkerId];

        if (position) {
          centerKakaoMap(mapRef.current, position, 5);
          return;
        }

        if (routePath && routePath.length > 1) {
          const bounds = new window.kakao!.maps.LatLngBounds();
          routePath.forEach((point) => {
            bounds.extend(new window.kakao!.maps.LatLng(point.lat, point.lng));
          });
          mapRef.current.relayout();
          mapRef.current.setBounds(bounds);
        }
      })
      .catch((error) => {
        console.error(error);
      });

    return () => {
      cancelled = true;
    };
  }, [routePath, selectedMarkerId]);

  if (failed) {
    return (
      <LeafletPlaceMap
        markers={markers}
        overlayMarkers={overlayMarkers}
        selectedMarkerId={selectedMarkerId}
        onSelectMarker={onSelectMarker}
        school={school}
        routePath={routePath}
        introKey={introKey}
        focusSchoolSignal={focusSchoolSignal}
        setBanner={setBanner}
        introActive={introActive}
        setIntroActive={setIntroActive}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className="place-map kakao-map"
      role="region"
      aria-label="강릉 탐방 지도"
    />
  );
}

function PlaceMap(props: PlaceMapProps) {
  const [hasKakaoError, setHasKakaoError] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [introActive, setIntroActive] = useState(true);
  const useKakao = isKakaoMapEnabled() && !hasKakaoError;
  const handleKakaoFallback = useCallback(() => {
    setHasKakaoError(true);
  }, []);

  return (
    <div className="map-frame" role="region" aria-label="강릉 탐방 지도">
      <div className="map-provider-chip">{getMapProviderLabel(useKakao)}</div>
      {useKakao && introActive && !banner ? (
        <div className="map-loading-note">지도를 준비하고 있어요.</div>
      ) : null}
      {hasKakaoError ? (
        <div className="map-fallback-note">
          기본 지도로 이어갑니다. 목록으로도 계속 탐험할 수 있어요.
        </div>
      ) : null}
      {banner ? <div className="map-intro-banner">{banner}</div> : null}
      {useKakao ? (
        <KakaoPlaceMap
          {...props}
          setBanner={setBanner}
          onFallback={handleKakaoFallback}
          introActive={introActive}
          setIntroActive={setIntroActive}
        />
      ) : (
        <LeafletPlaceMap
          {...props}
          setBanner={setBanner}
          introActive={introActive}
          setIntroActive={setIntroActive}
        />
      )}
    </div>
  );
}

export default PlaceMap;
