import { ExternalLink, LocateFixed, MapPin, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent } from 'react';

import { isKakaoMapEnabled, loadKakaoMaps } from '../lib/kakaoMaps';
import type { Place } from '../types';

type CoordinateStatus = NonNullable<Place['coordinateStatus']>;

interface AdminKakaoCoordinatePickerProps {
  name: string;
  address: string;
  mapQuery: string;
  lat: number;
  lng: number;
  coordinateStatus: CoordinateStatus;
  onCoordinateChange: (
    lat: number,
    lng: number,
    status: CoordinateStatus,
    basisMessage?: string,
  ) => void;
}

interface KakaoLatLng {
  getLat: () => number;
  getLng: () => number;
}

interface KakaoMapInstance {
  relayout: () => void;
  setCenter: (position: unknown) => void;
  setLevel: (level: number) => void;
}

interface KakaoMarkerInstance {
  setMap: (map: unknown | null) => void;
  setPosition: (position: unknown) => void;
}

const CITY_CENTER = { lat: 37.7519, lng: 128.8761 };
const GANGNEUNG_BOUNDS = {
  minLat: 37.2,
  maxLat: 38.05,
  minLng: 128.45,
  maxLng: 129.25,
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function formatCoordinate(value: number) {
  return Number.isFinite(value) ? value.toFixed(6) : '';
}

function isValidCoordinate(lat: number, lng: number) {
  return Number.isFinite(lat) && Number.isFinite(lng);
}

function fallbackMarkerStyle(lat: number, lng: number) {
  const safeLat = Number.isFinite(lat) ? lat : CITY_CENTER.lat;
  const safeLng = Number.isFinite(lng) ? lng : CITY_CENTER.lng;
  const x =
    ((safeLng - GANGNEUNG_BOUNDS.minLng) /
      (GANGNEUNG_BOUNDS.maxLng - GANGNEUNG_BOUNDS.minLng)) *
    100;
  const y =
    ((GANGNEUNG_BOUNDS.maxLat - safeLat) /
      (GANGNEUNG_BOUNDS.maxLat - GANGNEUNG_BOUNDS.minLat)) *
    100;

  return {
    left: `${clamp(x, 3, 97)}%`,
    top: `${clamp(y, 3, 97)}%`,
  };
}

function searchPlaces(
  kakao: NonNullable<Window['kakao']>,
  query: string,
) {
  const services = kakao.maps.services;

  if (!services) {
    return Promise.reject(new Error('Kakao Maps services 라이브러리를 사용할 수 없습니다.'));
  }

  return new Promise<
    Array<{
      place_name: string;
      address_name: string;
      road_address_name?: string;
      x: string;
      y: string;
    }>
  >((resolve, reject) => {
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

        reject(new Error(`Kakao 장소 검색 실패: ${status}`));
      },
      { page: 1, size: 5 },
    );
  });
}

function searchAddress(
  kakao: NonNullable<Window['kakao']>,
  query: string,
) {
  const services = kakao.maps.services;

  if (!services) {
    return Promise.reject(new Error('Kakao Maps services 라이브러리를 사용할 수 없습니다.'));
  }

  return new Promise<
    Array<{
      address_name: string;
      road_address?: {
        address_name: string;
      };
      x: string;
      y: string;
    }>
  >((resolve, reject) => {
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

        reject(new Error(`Kakao 주소 검색 실패: ${status}`));
      },
      { page: 1, size: 5 },
    );
  });
}

function AdminKakaoCoordinatePicker({
  name,
  address,
  mapQuery,
  lat,
  lng,
  coordinateStatus,
  onCoordinateChange,
}: AdminKakaoCoordinatePickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const kakaoRef = useRef<NonNullable<Window['kakao']> | null>(null);
  const mapRef = useRef<KakaoMapInstance | null>(null);
  const markerRef = useRef<KakaoMarkerInstance | null>(null);
  const [mode, setMode] = useState<'loading' | 'ready' | 'fallback'>(
    isKakaoMapEnabled() ? 'loading' : 'fallback',
  );
  const [message, setMessage] = useState(
    isKakaoMapEnabled()
      ? '카카오맵을 불러오는 중입니다.'
      : '카카오맵 키가 없어서 수동 좌표 프리뷰를 표시합니다.',
  );
  const [isSearching, setIsSearching] = useState(false);

  const currentLat = Number.isFinite(lat) ? lat : CITY_CENTER.lat;
  const currentLng = Number.isFinite(lng) ? lng : CITY_CENTER.lng;
  const coordinateText = isValidCoordinate(lat, lng)
    ? `${formatCoordinate(lat)}, ${formatCoordinate(lng)}`
    : '좌표 확인 필요';
  const externalSearchQuery = encodeURIComponent(mapQuery || address || name);
  const searchAttempts = useMemo(
    () =>
      [
        { label: '지도 검색어', query: mapQuery.trim(), kind: 'keyword' as const },
        { label: '주소', query: address.trim(), kind: 'address' as const },
        { label: '장소명', query: name.trim(), kind: 'keyword' as const },
      ].filter((item) => item.query),
    [address, mapQuery, name],
  );

  useEffect(() => {
    if (!isKakaoMapEnabled()) {
      setMode('fallback');
      setMessage('카카오맵 키가 없어서 수동 좌표 프리뷰를 표시합니다.');
      return;
    }

    let cancelled = false;

    loadKakaoMaps()
      .then((kakao) => {
        if (cancelled || !containerRef.current) {
          return;
        }

        kakaoRef.current = kakao;

        if (!mapRef.current) {
          const position = new kakao.maps.LatLng(currentLat, currentLng);
          const map = new kakao.maps.Map(containerRef.current, {
            center: position,
            level: 4,
          }) as unknown as KakaoMapInstance;
          const marker = new kakao.maps.Marker({
            position,
            title: name,
          }) as unknown as KakaoMarkerInstance;

          marker.setMap(map);
          mapRef.current = map;
          markerRef.current = marker;
          kakao.maps.event.addListener(map, 'click', (event) => {
            const clicked = (event as { latLng?: KakaoLatLng } | undefined)?.latLng;

            if (!clicked) {
              return;
            }

            const nextLat = clicked.getLat();
            const nextLng = clicked.getLng();
            const basis = `관리자 지도 클릭으로 좌표 지정 (${formatCoordinate(
              nextLat,
            )}, ${formatCoordinate(nextLng)})`;

            onCoordinateChange(nextLat, nextLng, 'approximate', basis);
            setMessage('지도 클릭 위치가 좌표 입력칸에 반영되었습니다.');
          });
        }

        setMode('ready');
        setMessage('지도를 클릭하거나 검색 버튼으로 좌표를 지정할 수 있습니다.');
      })
      .catch((error) => {
        console.error(error);

        if (!cancelled) {
          setMode('fallback');
          setMessage('카카오맵을 불러오지 못했습니다. 수동 좌표 입력과 프리뷰를 사용하세요.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [currentLat, currentLng, name, onCoordinateChange]);

  useEffect(() => {
    if (!kakaoRef.current || !mapRef.current || !markerRef.current) {
      return;
    }

    const position = new kakaoRef.current.maps.LatLng(currentLat, currentLng);

    markerRef.current.setPosition(position);
    mapRef.current.setCenter(position);

    window.requestAnimationFrame(() => {
      mapRef.current?.relayout();
      mapRef.current?.setCenter(position);
    });
  }, [currentLat, currentLng]);

  const updateFromFallbackPoint = (
    clientX: number,
    clientY: number,
    target: HTMLElement,
  ) => {
    const rect = target.getBoundingClientRect();
    const x = clamp((clientX - rect.left) / rect.width, 0, 1);
    const y = clamp((clientY - rect.top) / rect.height, 0, 1);
    const nextLng =
      GANGNEUNG_BOUNDS.minLng +
      x * (GANGNEUNG_BOUNDS.maxLng - GANGNEUNG_BOUNDS.minLng);
    const nextLat =
      GANGNEUNG_BOUNDS.maxLat -
      y * (GANGNEUNG_BOUNDS.maxLat - GANGNEUNG_BOUNDS.minLat);
    const basis = `수동 프리뷰 클릭으로 좌표 지정 (${formatCoordinate(
      nextLat,
    )}, ${formatCoordinate(nextLng)})`;

    onCoordinateChange(nextLat, nextLng, 'approximate', basis);
    setMessage('수동 프리뷰 클릭 위치가 좌표 입력칸에 반영되었습니다.');
  };

  const handleFallbackClick = (event: MouseEvent<HTMLDivElement>) => {
    updateFromFallbackPoint(event.clientX, event.clientY, event.currentTarget);
  };

  const handleFallbackKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }

    event.preventDefault();
    onCoordinateChange(CITY_CENTER.lat, CITY_CENTER.lng, 'approximate', '키보드 조작으로 강릉 중심 좌표 지정');
    setMessage('강릉 중심 좌표가 입력칸에 반영되었습니다.');
  };

  const openExternalSearch = () => {
    window.open(
      `https://map.kakao.com/link/search/${externalSearchQuery}`,
      '_blank',
      'noopener,noreferrer',
    );
  };

  const searchCoordinate = async () => {
    const kakao = kakaoRef.current;

    if (!kakao || mode !== 'ready') {
      setMessage('카카오맵 검색을 사용할 수 없습니다. 수동 좌표 입력을 사용하세요.');
      return;
    }

    if (!searchAttempts.length) {
      setMessage('검색할 지도 검색어, 주소, 장소명이 없습니다.');
      return;
    }

    setIsSearching(true);
    setMessage('카카오맵에서 좌표를 찾는 중입니다.');

    try {
      for (const attempt of searchAttempts) {
        if (attempt.kind === 'address') {
          const addressResults = await searchAddress(kakao, attempt.query);
          const first = addressResults[0];

          if (first) {
            const nextLat = Number(first.y);
            const nextLng = Number(first.x);
            const foundAddress = first.road_address?.address_name ?? first.address_name;

            onCoordinateChange(
              nextLat,
              nextLng,
              'verified',
              `${attempt.label} "${attempt.query}" 검색 성공: ${foundAddress}`,
            );
            setMessage(`${attempt.label} 검색 결과를 좌표에 반영했습니다.`);
            return;
          }
        }

        const placeResults = await searchPlaces(kakao, attempt.query);
        const first = placeResults[0];

        if (first) {
          const nextLat = Number(first.y);
          const nextLng = Number(first.x);
          const foundAddress = first.road_address_name || first.address_name;

          onCoordinateChange(
            nextLat,
            nextLng,
            'verified',
            `${attempt.label} "${attempt.query}" 검색 성공: ${first.place_name} · ${foundAddress}`,
          );
          setMessage(`${attempt.label} 검색 결과를 좌표에 반영했습니다.`);
          return;
        }
      }

      setMessage('검색 결과가 없습니다. 검색어를 다듬거나 좌표를 직접 입력하세요.');
    } catch (error) {
      console.error(error);
      setMessage('검색 중 오류가 발생했습니다. 좌표를 직접 입력하거나 카카오맵 새 창을 확인하세요.');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="admin-coordinate-picker">
      <div className="admin-coordinate-toolbar">
        <div>
          <strong>지도 좌표 선택</strong>
          <span>
            현재 좌표 {coordinateText} · 상태 {coordinateStatus}
          </span>
        </div>
        <div className="admin-coordinate-actions">
          <button
            type="button"
            className="ghost-button"
            onClick={() => void searchCoordinate()}
            disabled={isSearching || mode !== 'ready'}
          >
            {isSearching ? <LocateFixed size={16} /> : <Search size={16} />}
            지도 검색어로 찾기
          </button>
          <button type="button" className="ghost-button" onClick={openExternalSearch}>
            <ExternalLink size={16} />
            카카오맵 새 창
          </button>
        </div>
      </div>

      {mode === 'fallback' ? (
        <div
          className="admin-map-preview"
          role="button"
          tabIndex={0}
          aria-label="수동 지도 프리뷰에서 좌표 선택"
          onClick={handleFallbackClick}
          onKeyDown={handleFallbackKeyDown}
        >
          <span className="admin-map-grid" />
          <span className="admin-map-marker" style={fallbackMarkerStyle(lat, lng)}>
            <MapPin size={18} />
          </span>
          <span className="admin-map-label">{coordinateText}</span>
        </div>
      ) : (
        <div
          ref={containerRef}
          className="admin-kakao-map"
          role="region"
          aria-label="카카오맵 좌표 선택"
        >
          {mode === 'loading' ? <span>카카오맵을 준비하고 있습니다.</span> : null}
        </div>
      )}

      <p className="admin-coordinate-status" aria-live="polite">
        {message}
      </p>
    </div>
  );
}

export default AdminKakaoCoordinatePicker;
