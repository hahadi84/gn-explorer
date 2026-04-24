declare global {
  interface Window {
    kakao?: {
      maps: {
        Map: new (
          container: HTMLElement,
          options: { center: unknown; level: number },
        ) => {
          addControl: (control: unknown, position: unknown) => void;
          panTo: (position: unknown) => void;
          relayout: () => void;
          setBounds: (boundsValue: unknown) => void;
          setCenter: (position: unknown) => void;
          setLevel: (level: number) => void;
        };
        Marker: new (options: {
          position: unknown;
          title?: string;
          image?: unknown;
        }) => {
          setMap: (map: unknown | null) => void;
          setPosition: (position: unknown) => void;
          getPosition: () => unknown;
        };
        InfoWindow: new (options: {
          content: string;
          disableAutoPan?: boolean;
        }) => {
          open: (map: unknown, marker: unknown) => void;
          close: () => void;
          setContent: (content: string) => void;
        };
        CustomOverlay: new (options: {
          content: string | HTMLElement;
          position?: unknown;
          yAnchor?: number;
          zIndex?: number;
        }) => {
          setMap: (map: unknown | null) => void;
          setContent: (content: string | HTMLElement) => void;
          setPosition: (position: unknown) => void;
        };
        MarkerImage: new (
          src: string,
          size: unknown,
          options?: {
            alt?: string;
            coords?: string;
            offset?: unknown;
            shape?: string;
            spriteOrigin?: unknown;
            spriteSize?: unknown;
          },
        ) => unknown;
        LatLng: new (lat: number, lng: number) => unknown;
        LatLngBounds: new () => {
          extend: (latLng: unknown) => void;
          isEmpty?: () => boolean;
        };
        Polyline: new (options: {
          path: unknown[];
          strokeWeight?: number;
          strokeColor?: string;
          strokeOpacity?: number;
          strokeStyle?: string;
        }) => {
          setMap: (map: unknown | null) => void;
        };
        Size: new (width: number, height: number) => unknown;
        Point: new (x: number, y: number) => unknown;
        ZoomControl: new () => unknown;
        ControlPosition: {
          RIGHT: unknown;
        };
        event: {
          addListener: (
            target: unknown,
            eventName: string,
            handler: (event?: unknown) => void,
          ) => void;
        };
        services?: {
          Status: {
            OK: string;
            ZERO_RESULT: string;
            ERROR: string;
          };
          Places: new () => {
            keywordSearch: (
              keyword: string,
              callback: (
                result: Array<{
                  place_name: string;
                  address_name: string;
                  road_address_name?: string;
                  x: string;
                  y: string;
                }>,
                status: string,
                pagination?: unknown,
              ) => void,
              options?: {
                page?: number;
                size?: number;
              },
            ) => void;
          };
          Geocoder: new () => {
            addressSearch: (
              address: string,
              callback: (
                result: Array<{
                  address_name: string;
                  road_address?: {
                    address_name: string;
                  };
                  x: string;
                  y: string;
                }>,
                status: string,
              ) => void,
              options?: {
                page?: number;
                size?: number;
              },
            ) => void;
          };
        };
        load: (callback: () => void) => void;
      };
    };
  }
}

let kakaoMapsPromise: Promise<NonNullable<Window['kakao']>> | null = null;
let kakaoMapsReady = false;

interface KakaoPlaceCandidate {
  place_name: string;
  address_name: string;
  road_address_name?: string;
  x: string;
  y: string;
}

interface KakaoAddressCandidate {
  address_name: string;
  road_address?: {
    address_name: string;
  };
  x: string;
  y: string;
}

export interface ResolvedPlaceCoordinate {
  lat: number;
  lng: number;
  address?: string;
}

export interface ResolvedSchoolCoordinate {
  lat: number;
  lng: number;
  address?: string;
}

function hasBrowserWindow() {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

function getLibrariesQuery() {
  const libraries = import.meta.env.VITE_KAKAO_MAP_LIBRARIES?.trim();

  const normalized = [...new Set(['services', ...(libraries ? libraries.split(',') : [])])]
    .map((library) => library.trim())
    .filter(Boolean)
    .join(',');

  return normalized ? `&libraries=${encodeURIComponent(normalized)}` : '';
}

export function isKakaoMapEnabled() {
  return (
    import.meta.env.VITE_USE_KAKAO_MAP === 'true' &&
    Boolean(import.meta.env.VITE_KAKAO_MAP_APP_KEY?.trim())
  );
}

export function getMapProviderLabel(useKakao: boolean) {
  return useKakao ? 'Kakao Maps' : 'OpenStreetMap';
}

export function loadKakaoMaps() {
  if (!hasBrowserWindow()) {
    return Promise.reject(new Error('브라우저 환경에서만 카카오맵을 불러올 수 있어요.'));
  }

  const appKey = import.meta.env.VITE_KAKAO_MAP_APP_KEY?.trim();

  if (!isKakaoMapEnabled() || !appKey) {
    return Promise.reject(
      new Error('카카오맵 사용 설정이나 JavaScript 키가 비어 있어요.'),
    );
  }

  if (kakaoMapsReady && window.kakao?.maps) {
    return Promise.resolve(window.kakao);
  }

  if (kakaoMapsPromise) {
    return kakaoMapsPromise;
  }

  kakaoMapsPromise = new Promise((resolve, reject) => {
    const finalize = () => {
      if (!window.kakao?.maps) {
        reject(new Error('카카오맵 SDK를 찾지 못했어요.'));
        return;
      }

      window.kakao.maps.load(() => {
        if (!window.kakao) {
          reject(new Error('카카오맵이 올바르게 초기화되지 않았어요.'));
          return;
        }

        kakaoMapsReady = true;
        resolve(window.kakao);
      });
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[data-kakao-maps-sdk="true"]',
    );

    if (existingScript) {
      if (existingScript.dataset.loaded === 'true') {
        finalize();
        return;
      }

      existingScript.addEventListener('load', finalize, { once: true });
      existingScript.addEventListener(
        'error',
        () => reject(new Error('카카오맵 SDK 로드에 실패했어요.')),
        { once: true },
      );
      return;
    }

    const script = document.createElement('script');
    script.async = true;
    script.dataset.kakaoMapsSdk = 'true';
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${appKey}&autoload=false${getLibrariesQuery()}`;

    script.addEventListener(
      'load',
      () => {
        script.dataset.loaded = 'true';
        finalize();
      },
      { once: true },
    );
    script.addEventListener(
      'error',
      () => reject(new Error('카카오맵 SDK 스크립트 요청이 실패했어요.')),
      { once: true },
    );

    document.head.appendChild(script);
  });

  return kakaoMapsPromise;
}

function normalizeSearchText(value: string) {
  return value
    .replace(/\s+/g, '')
    .replace(/[·ㆍ・]/g, '')
    .replace(/[-()[\]{}'",.]/g, '')
    .toLowerCase();
}

function isSpecificAddress(address?: string) {
  if (!address) {
    return false;
  }

  const compact = address.replace(/\s+/g, '');

  return /\d/.test(compact) && !compact.endsWith('일원');
}

function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const latitudeDelta = toRadians(lat2 - lat1);
  const longitudeDelta = toRadians(lng2 - lng1);
  const a =
    Math.sin(latitudeDelta / 2) * Math.sin(latitudeDelta / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(longitudeDelta / 2) *
      Math.sin(longitudeDelta / 2);

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function keywordSearch(query: string) {
  const kakao = await loadKakaoMaps();
  const services = kakao.maps.services;

  if (!services) {
    throw new Error('Kakao Maps services library is unavailable.');
  }

  return new Promise<KakaoPlaceCandidate[]>((resolve, reject) => {
    const places = new services.Places();

    places.keywordSearch(
      query,
      (result, status) => {
        if (status === services.Status.OK) {
          resolve(result);
          return;
        }

        if (status === services.Status.ZERO_RESULT) {
          resolve([]);
          return;
        }

        reject(new Error(`Kakao keyword search failed: ${status}`));
      },
      { page: 1, size: 10 },
    );
  });
}

async function addressSearch(query: string) {
  const kakao = await loadKakaoMaps();
  const services = kakao.maps.services;

  if (!services) {
    throw new Error('Kakao Maps services library is unavailable.');
  }

  return new Promise<KakaoAddressCandidate[]>((resolve, reject) => {
    const geocoder = new services.Geocoder();

    geocoder.addressSearch(
      query,
      (result, status) => {
        if (status === services.Status.OK) {
          resolve(result);
          return;
        }

        if (status === services.Status.ZERO_RESULT) {
          resolve([]);
          return;
        }

        reject(new Error(`Kakao address search failed: ${status}`));
      },
      { page: 1, size: 5 },
    );
  });
}

function uniquePlaceCandidates(candidates: KakaoPlaceCandidate[]) {
  const seen = new Set<string>();

  return candidates.filter((candidate) => {
    const key = [
      candidate.place_name,
      candidate.road_address_name ?? candidate.address_name,
      candidate.x,
      candidate.y,
    ].join('|');

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

function scorePlaceCandidate(
  candidate: KakaoPlaceCandidate,
  {
    name,
    district,
    fallbackLat,
    fallbackLng,
  }: {
    name: string;
    district: string;
    fallbackLat: number;
    fallbackLng: number;
  },
) {
  const normalizedTargetName = normalizeSearchText(name);
  const normalizedDistrict = normalizeSearchText(district);
  const normalizedCandidateName = normalizeSearchText(candidate.place_name);
  const combinedAddress = `${candidate.road_address_name ?? ''} ${candidate.address_name}`;
  const normalizedAddress = normalizeSearchText(combinedAddress);
  const lat = Number(candidate.y);
  const lng = Number(candidate.x);
  const distance = distanceKm(fallbackLat, fallbackLng, lat, lng);
  let score = 0;

  if (normalizedCandidateName === normalizedTargetName) {
    score += 70;
  } else if (
    normalizedCandidateName.includes(normalizedTargetName) ||
    normalizedTargetName.includes(normalizedCandidateName)
  ) {
    score += 48;
  }

  if (normalizedAddress.includes('강릉')) {
    score += 10;
  }

  if (normalizedDistrict && normalizedAddress.includes(normalizedDistrict)) {
    score += 12;
  }

  score += Math.max(0, 26 - distance * 2.2);

  return { score, lat, lng, address: candidate.road_address_name ?? candidate.address_name };
}

function scoreSchoolCandidate(
  candidate: KakaoPlaceCandidate,
  {
    name,
    district,
    address,
    fallbackLat,
    fallbackLng,
  }: {
    name: string;
    district: string;
    address?: string;
    fallbackLat: number;
    fallbackLng: number;
  },
) {
  const normalizedTargetName = normalizeSearchText(name);
  const normalizedDistrict = normalizeSearchText(district);
  const normalizedAddressTarget = normalizeSearchText(address ?? '');
  const normalizedCandidateName = normalizeSearchText(candidate.place_name);
  const combinedAddress = `${candidate.road_address_name ?? ''} ${candidate.address_name}`;
  const normalizedAddress = normalizeSearchText(combinedAddress);
  const lat = Number(candidate.y);
  const lng = Number(candidate.x);
  const distance = distanceKm(fallbackLat, fallbackLng, lat, lng);
  let score = 0;

  if (normalizedCandidateName === normalizedTargetName) {
    score += 90;
  } else if (
    normalizedCandidateName.includes(normalizedTargetName) ||
    normalizedTargetName.includes(normalizedCandidateName)
  ) {
    score += 62;
  }

  if (normalizedCandidateName.includes(normalizeSearchText('초등학교'))) {
    score += 16;
  }

  if (normalizedAddress.includes('강릉')) {
    score += 10;
  }

  if (normalizedDistrict && normalizedAddress.includes(normalizedDistrict)) {
    score += 14;
  }

  if (normalizedAddressTarget && normalizedAddress.includes(normalizedAddressTarget)) {
    score += 24;
  }

  score += Math.max(0, 18 - distance * 1.8);

  return { score, lat, lng, address: candidate.road_address_name ?? candidate.address_name };
}

export async function resolvePlaceCoordinate({
  name,
  query,
  district,
  address,
  fallbackLat,
  fallbackLng,
}: {
  name: string;
  query: string;
  district: string;
  address?: string;
  fallbackLat: number;
  fallbackLng: number;
}) {
  if (address && isSpecificAddress(address)) {
    const addressResults = await addressSearch(address);

    if (addressResults.length) {
      const first = addressResults[0];

      return {
        lat: Number(first.y),
        lng: Number(first.x),
        address: first.road_address?.address_name ?? first.address_name,
      } satisfies ResolvedPlaceCoordinate;
    }
  }

  const searchQueries = [
    query.replaceAll(',', ' ').trim(),
    `${name} ${district}`,
    `${name} 강릉시`,
    name,
  ].filter(Boolean);

  const candidateResults = await Promise.all(
    searchQueries.map((candidateQuery) => keywordSearch(candidateQuery)),
  );
  const best = uniquePlaceCandidates(candidateResults.flat())
    .map((candidate) =>
      scorePlaceCandidate(candidate, {
        name,
        district,
        fallbackLat,
        fallbackLng,
      }),
    )
    .sort((left, right) => right.score - left.score)[0];

  if (!best || best.score < 24) {
    return null;
  }

  return {
    lat: best.lat,
    lng: best.lng,
    address: best.address,
  } satisfies ResolvedPlaceCoordinate;
}

export async function resolveSchoolCoordinate({
  name,
  district,
  address,
  fallbackLat,
  fallbackLng,
}: {
  name: string;
  district: string;
  address?: string;
  fallbackLat: number;
  fallbackLng: number;
}) {
  if (address && isSpecificAddress(address)) {
    const addressResults = await addressSearch(address);

    if (addressResults.length) {
      const first = addressResults[0];

      return {
        lat: Number(first.y),
        lng: Number(first.x),
        address: first.road_address?.address_name ?? first.address_name,
      } satisfies ResolvedSchoolCoordinate;
    }
  }

  const searchQueries = [
    name,
    `${name} ${district}`,
    address ? `${name} ${address}` : '',
    `${name} 강릉시`,
    `${name} 강원특별자치도`,
  ].filter(Boolean);

  const candidateResults = await Promise.all(
    searchQueries.map((candidateQuery) => keywordSearch(candidateQuery)),
  );
  const best = uniquePlaceCandidates(candidateResults.flat())
    .map((candidate) =>
      scoreSchoolCandidate(candidate, {
        name,
        district,
        address,
        fallbackLat,
        fallbackLng,
      }),
    )
    .sort((left, right) => right.score - left.score)[0];

  if (best && best.score >= 38) {
    return {
      lat: best.lat,
      lng: best.lng,
      address: best.address ?? address,
    } satisfies ResolvedSchoolCoordinate;
  }

  return null;
}
