import { useEffect, useMemo, useRef, useState } from 'react';
import { lazy, Suspense } from 'react';
import {
  Home,
  List,
  Search,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';

import QuizPanel from '../components/QuizPanel';
import TopBar from '../components/TopBar';
import {
  isKakaoMapEnabled,
  resolvePlaceCoordinate,
  resolveSchoolCoordinate,
} from '../lib/kakaoMaps';
import { usePersistentState } from '../lib/storage';
import type {
  CityAppData,
  ExploreTabId,
  Grade,
  MapMarker,
  Place,
  PlaceCategory,
} from '../types';

interface ExplorePageProps {
  data: CityAppData;
  onCategoryViewed: (category: PlaceCategory) => void;
  onPlaceViewed: (placeId: string, placeName: string) => void;
  onQuizComplete: (score: number, total: number) => void;
}

const PlaceMap = lazy(() => import('../components/PlaceMap'));

function PlaceMapLoadingFallback() {
  return (
    <div className="map-frame" role="status" aria-live="polite">
      <div className="map-loading-note">지도를 준비하고 있어요...</div>
    </div>
  );
}

type ExploreRecordKind =
  | 'place'
  | 'story'
  | 'etymology'
  | 'heritage'
  | 'compare';

interface ExploreRecord {
  id: string;
  kind: ExploreRecordKind;
  title: string;
  category: string;
  subCategory?: string;
  regionName: string;
  district: string;
  summary: string;
  highlight: string;
  mission: string;
  address: string;
  tags: string[];
  sourcePage: string;
  sourceTitle: string;
  learnMoreUrl?: string;
  easyDescription?: string;
  importance?: string;
  keywords?: string[];
  inquiryQuestions?: string[];
  sourceLinks?: Array<{
    title: string;
    url: string;
  }>;
  verificationStatus?: 'verified' | 'needs_review';
  coordinateStatus?: Place['coordinateStatus'];
  coordinateBasis?: string;
  coordinateSourceUrl?: string;
  detailRows: Array<{ label: string; value: string }>;
  studySections?: Array<{
    label: string;
    items: string[];
  }>;
  marker: MapMarker;
  statCategory?: PlaceCategory;
}

const TAB_META: Array<{
  id: ExploreTabId;
  label: string;
  icon: string;
}> = [
  { id: 'places', label: '장소', icon: '📍' },
  { id: 'stories', label: '옛이야기', icon: '📖' },
  { id: 'etymology', label: '지명', icon: '🗺️' },
  { id: 'heritage', label: '국가유산', icon: '🏛️' },
  { id: 'compare', label: '옛날과 오늘날', icon: '🕰️' },
  { id: 'nature', label: '자연', icon: '🌿' },
  { id: 'activities', label: '활동', icon: '🎒' },
  { id: 'quiz', label: '퀴즈', icon: '✨' },
];

const TAB_THEME: Record<
  ExploreTabId,
  {
    activeBackground: string;
    inactiveBackground: string;
    inactiveColor: string;
    shadow: string;
  }
> = {
  places: {
    activeBackground: '#FF6B35',
    inactiveBackground: '#fff0e8',
    inactiveColor: '#e26c31',
    shadow: 'rgba(255, 107, 53, 0.28)',
  },
  stories: {
    activeBackground: '#8B4513',
    inactiveBackground: '#f7ece2',
    inactiveColor: '#8B4513',
    shadow: 'rgba(139, 69, 19, 0.24)',
  },
  etymology: {
    activeBackground: '#2196F3',
    inactiveBackground: '#eaf4ff',
    inactiveColor: '#1f84d8',
    shadow: 'rgba(33, 150, 243, 0.24)',
  },
  heritage: {
    activeBackground: '#FF8F00',
    inactiveBackground: '#fff4e1',
    inactiveColor: '#d67c06',
    shadow: 'rgba(255, 143, 0, 0.24)',
  },
  compare: {
    activeBackground: '#607D8B',
    inactiveBackground: '#eef3f5',
    inactiveColor: '#536f7c',
    shadow: 'rgba(96, 125, 139, 0.24)',
  },
  nature: {
    activeBackground: '#2E7D32',
    inactiveBackground: '#edf8ec',
    inactiveColor: '#2E7D32',
    shadow: 'rgba(46, 125, 50, 0.24)',
  },
  activities: {
    activeBackground: '#d26b2b',
    inactiveBackground: '#fff0e4',
    inactiveColor: '#c05f23',
    shadow: 'rgba(210, 107, 43, 0.24)',
  },
  quiz: {
    activeBackground: '#9d63d8',
    inactiveBackground: '#f3eaff',
    inactiveColor: '#8852c1',
    shadow: 'rgba(157, 99, 216, 0.24)',
  },
};

const CATEGORY_TONES: Record<string, string> = {
  전체: 'all',
  '관광 명소': 'tour',
  '자연/지리': 'nature',
  '문화/역사': 'history',
  공공기관: 'public',
  '교육/문화': 'culture',
  '전통시장/먹거리': 'market',
  '이동/교통': 'transport',
  '안전/건강': 'safety',
  체험학습: 'activity',
  읽기: 'culture',
  '읽기 자료': 'culture',
  '핵심 읽기': 'history',
  낱말: 'education',
  활동: 'activity',
  영상: 'tour',
  미션: 'market',
  자료: 'public',
  지명유래: 'nature',
  국가유산: 'history',
  '옛날과 오늘날': 'transport',
};

const SUBCATEGORY_TONES: Record<string, string> = {
  전체: 'all',
  '시청/행정': 'public',
  '주민센터/행정복지센터': 'region',
  '동주민센터': 'region',
  '읍면사무소': 'region',
  경찰: 'police',
  지구대: 'police',
  파출소: 'police',
  치안센터: 'police',
  '소방/119': 'fire',
  '119안전센터': 'fire',
  '119지역대': 'fire',
  '119구조대': 'fire',
  우체국: 'post',
  보건소: 'health',
  보건기관: 'health',
  보건지소: 'health',
  건강생활지원센터: 'health',
  병원: 'hospital',
  교육: 'education',
  도서관: 'education',
  공공문화시설: 'culture',
  공공체육시설: 'education',
  읍면동: 'region',
  전통시장: 'market',
  먹거리거리: 'market',
  철도역: 'transport',
  '항만/여객': 'transport',
  '항만/어항': 'transport',
  관광거리: 'tour',
  '누정/명승': 'history',
  '향교/서원': 'history',
  '관아/문화유산': 'history',
  전통가옥: 'history',
  '인물/문학': 'culture',
  박물관: 'culture',
  '행정유적': 'history',
  '기념공원': 'history',
  '산림체험': 'nature',
  수목원: 'nature',
  '숲길/휴양림': 'nature',
  '읽기 자료': 'culture',
  '핵심 읽기': 'history',
  낱말: 'education',
};

const PUBLIC_SUBCATEGORY_ORDER = [
  '전체',
  '시청/행정',
  '읍면사무소',
  '주민센터/행정복지센터',
  '우체국',
  '보건기관',
  '경찰',
  '소방/119',
  '도서관',
  '공공체육시설',
  '공공문화시설',
];

function getPublicSubCategoryGroup(subCategory?: string) {
  if (!subCategory) {
    return '공공문화시설';
  }
  if (subCategory.includes('시청') || subCategory.includes('행정')) {
    return '시청/행정';
  }
  if (subCategory.includes('읍면사무소')) {
    return '읍면사무소';
  }
  if (subCategory.includes('주민센터') || subCategory.includes('행정복지센터')) {
    return '주민센터/행정복지센터';
  }
  if (subCategory.includes('우체국')) {
    return '우체국';
  }
  if (
    subCategory.includes('보건') ||
    subCategory.includes('건강') ||
    subCategory.includes('병원')
  ) {
    return '보건기관';
  }
  if (
    subCategory.includes('경찰') ||
    subCategory.includes('지구대') ||
    subCategory.includes('파출소') ||
    subCategory.includes('치안')
  ) {
    return '경찰';
  }
  if (subCategory.includes('소방') || subCategory.includes('119')) {
    return '소방/119';
  }
  if (subCategory.includes('도서관')) {
    return '도서관';
  }
  if (subCategory.includes('체육시설')) {
    return '공공체육시설';
  }

  return '공공문화시설';
}

function chipIconFromLabel(label: string) {
  if (label === '전체') {
    return '●';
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
  if (label.includes('주민센터') || label.includes('사무소')) {
    return '🏘️';
  }
  if (label.includes('경찰')) {
    return '👮';
  }
  if (label.includes('지구대') || label.includes('파출소') || label.includes('치안센터')) {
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
  if (label.includes('건강생활지원센터')) {
    return '🩺';
  }
  if (label.includes('교육') || label.includes('도서관')) {
    return '🎓';
  }
  if (label.includes('낱말')) {
    return '🔤';
  }
  if (label.includes('읍면동')) {
    return '🏘️';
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

function glyphFromLabel(label: string) {
  if (label.includes('시청') || label.includes('행정') || label.includes('읍면동')) {
    return '행';
  }
  if (label.includes('경찰')) {
    return '경';
  }
  if (label.includes('지구대') || label.includes('파출소') || label.includes('치안센터')) {
    return '경';
  }
  if (label.includes('소방') || label.includes('119')) {
    return '소';
  }
  if (label.includes('우체국')) {
    return '우';
  }
  if (label.includes('보건')) {
    return '보';
  }
  if (label.includes('건강생활지원센터')) {
    return '보';
  }
  if (label.includes('병원')) {
    return '병';
  }
  if (label.includes('교육')) {
    return '교';
  }
  if (label.includes('도서관')) {
    return '책';
  }
  if (label.includes('낱말')) {
    return '말';
  }
  if (label.includes('자연')) {
    return '자';
  }
  if (label.includes('역사') || label.includes('유산')) {
    return '역';
  }
  if (label.includes('시장') || label.includes('먹거리')) {
    return '맛';
  }
  if (label.includes('공공')) {
    return '공';
  }
  if (label.includes('교통')) {
    return '길';
  }
  if (label.includes('문화') || label.includes('읽기')) {
    return '문';
  }
  if (label.includes('지명')) {
    return '명';
  }
  if (label.includes('옛날')) {
    return '변';
  }
  if (label.includes('영상')) {
    return '영';
  }
  if (label.includes('미션')) {
    return '탐';
  }
  return '곳';
}

function mapMarkerFromPlace(place: Place, kind: MapMarker['kind'] = 'place'): MapMarker {
  return {
    id: place.id,
    name: place.name,
    kind,
    categoryLabel: place.category,
    district: place.district,
    accent: place.accent,
    lat: place.lat,
    lng: place.lng,
    glyph: glyphFromLabel(place.subCategory || place.category),
  };
}

function isMapTab(tab: ExploreTabId) {
  return tab !== 'quiz';
}

function isMobileViewport() {
  return window.matchMedia('(max-width: 959px)').matches;
}

function normalizeSearchText(value: string) {
  return value.replace(/\s+/g, '').toLowerCase();
}

function matchesKeyword(record: ExploreRecord, keyword: string) {
  const normalizedKeyword = normalizeSearchText(keyword.trim());

  if (!normalizedKeyword) {
    return true;
  }

  return [
    record.title,
    record.summary,
    record.highlight,
    record.category,
    record.subCategory,
    record.regionName,
    record.district,
    record.address,
    ...record.tags,
  ]
    .filter((value): value is string => Boolean(value))
    .some((value) => normalizeSearchText(value).includes(normalizedKeyword));
}

function compactJoin(values: string[], fallback: string) {
  return values.length ? values.join(' · ') : fallback;
}

function getDistanceScore(
  left: { lat: number; lng: number },
  right: { lat: number; lng: number },
) {
  const latGap = left.lat - right.lat;
  const lngGap = left.lng - right.lng;

  return latGap * latGap + lngGap * lngGap;
}

function getFriendlySummary(record: ExploreRecord) {
  if (record.easyDescription) {
    return record.easyDescription;
  }

  if (record.title === '중앙시장') {
    return '중앙시장은 강릉 사람들이 장을 보고 음식을 만나는 전통시장이에요.';
  }

  if (record.category.includes('전통시장') || record.subCategory?.includes('시장')) {
    return `${record.title}은 강릉 사람들이 물건을 사고 지역 먹거리를 만나는 생활 장소예요.`;
  }

  if (record.category.includes('자연')) {
    return `${record.title}에서는 강릉의 자연 모습과 사람들이 자연을 이용하는 방법을 살펴볼 수 있어요.`;
  }

  if (record.category.includes('문화') || record.category.includes('국가유산')) {
    return `${record.title}은 강릉의 역사와 문화가 오늘까지 이어지는 모습을 보여 주는 장소예요.`;
  }

  return record.summary;
}

function getInquiryQuestion(record: ExploreRecord) {
  if (record.inquiryQuestions?.[0]) {
    return record.inquiryQuestions[0];
  }

  if (record.category.includes('전통시장') || record.subCategory?.includes('시장')) {
    return `${record.title}에서 강릉다운 음식이나 물건을 하나 고른다면 무엇이고, 왜 그렇게 생각하나요?`;
  }

  if (record.category.includes('이동') || record.subCategory?.includes('역')) {
    return `${record.title}은 사람들이 어디로 이동할 때 필요할까요? 우리 학교 주변 장소와 이어 보세요.`;
  }

  if (record.category.includes('자연')) {
    return `${record.title}의 자연 모습은 강릉 사람들의 생활에 어떤 도움을 줄까요?`;
  }

  if (record.category.includes('옛날과 오늘날')) {
    return `옛날 모습과 오늘날 모습 중 무엇이 달라졌고, 무엇이 이어지고 있을까요?`;
  }

  return `${record.title}은 강릉의 어떤 특징을 잘 보여 주나요? 한 가지 까닭을 들어 말해 보세요.`;
}

function getCoreWords(record: ExploreRecord) {
  if (record.keywords?.length) {
    return record.keywords;
  }

  return [
    record.category,
    record.subCategory,
    record.regionName,
    ...record.tags.slice(0, 3),
  ].filter(Boolean) as string[];
}

function getCoordinateStatusLabel(status?: Place['coordinateStatus']) {
  if (status === 'needs_review') {
    return '위치 확인 필요';
  }

  if (status === 'approximate') {
    return '대표 지점으로 표시';
  }

  if (status === 'verified') {
    return '실제 위치 확인';
  }

  return '지도 위치 표시';
}

function buildPlaceStudySections(place: Place) {
  const sections = [
    {
      label: '낱말 풀이',
      items:
        place.keywordExplanations?.map(
          (item) => `${item.term}: ${item.explanation}`,
        ) ?? [],
    },
    {
      label: '탐구 질문',
      items: place.inquiryQuestions ?? [],
    },
    {
      label: '해 보기 활동',
      items: place.activities ?? [],
    },
    {
      label: '교사 팁',
      items: place.teacherTips ?? [],
    },
  ];

  return sections.filter((section) => section.items.length);
}

function getReadingSubCategory(title: string) {
  if (title.startsWith('낱말 익히기')) {
    return '낱말';
  }
  if (title.includes('핵심') || title.includes('권역')) {
    return '핵심 읽기';
  }
  return '읽기 자료';
}

function buildContentStudySections(content: CityAppData['contents'][number]) {
  const sections = [
    {
      label: '핵심 포인트',
      items: content.factHighlights,
    },
    {
      label: '생각 질문',
      items: content.questionPrompts,
    },
    {
      label: '활동 순서',
      items: content.steps,
    },
    {
      label: '교사 팁',
      items: [content.teacherTip],
    },
  ];

  return sections.filter((section) => section.items.length);
}

function ExplorePage({
  data,
  onCategoryViewed,
  onPlaceViewed,
  onQuizComplete,
}: ExplorePageProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const schoolId = searchParams.get('school');
  const initialPlaceId = searchParams.get('place');
  const gradeParam = Number(searchParams.get('grade'));
  const grade: Grade = gradeParam === 4 ? 4 : 3;
  const school = data.schools.find((item) => item.id === schoolId);
  const invalidSelection =
    !schoolId || (gradeParam !== 3 && gradeParam !== 4) || !school;
  const [activeTab, setActiveTab] = useState<ExploreTabId>('places');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [activeCategory, setActiveCategory] = useState('전체');
  const [activeSubCategory, setActiveSubCategory] = useState('전체');
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(
    initialPlaceId,
  );
  const [showCoursePanel, setShowCoursePanel] = useState(false);
  const [showRoute, setShowRoute] = useState(false);
  const [showEtymologyOverlay, setShowEtymologyOverlay] = useState(false);
  const [focusSchoolSignal, setFocusSchoolSignal] = useState(0);
  const [isBrowsePanelOpen, setIsBrowsePanelOpen] = useState(false);
  const [showAllRecords, setShowAllRecords] = useState(Boolean(initialPlaceId));
  const [favoritePlaceIds, setFavoritePlaceIds] = usePersistentState<string[]>(
    `${data.city.shortName}-favorite-places-v1`,
    [],
  );
  const [resolvedPlacesById, setResolvedPlacesById] = useState<
    Record<string, { lat: number; lng: number; address?: string }>
  >({});
  const attemptedPlaceIdsRef = useRef<Set<string>>(new Set());
  const [resolvedSchoolsById, setResolvedSchoolsById] = useState<
    Record<string, { lat: number; lng: number; address?: string }>
  >({});
  const attemptedSchoolIdsRef = useRef<Set<string>>(new Set());

  const schoolById = useMemo(
    () =>
      Object.fromEntries(
        data.schools.map((item) => [
          item.id,
          resolvedSchoolsById[item.id]
            ? { ...item, ...resolvedSchoolsById[item.id] }
            : item,
        ]),
      ),
    [data.schools, resolvedSchoolsById],
  );
  const activeSchool = (school ? schoolById[school.id] : null) ?? data.schools[0];

  const placeById = useMemo(
    () =>
      Object.fromEntries(
        data.places.map((place) => [
          place.id,
          resolvedPlacesById[place.id]
            ? { ...place, ...resolvedPlacesById[place.id] }
            : place,
        ]),
      ) as Record<string, Place>,
    [data.places, resolvedPlacesById],
  );

  const filteredPlaces = useMemo(
    () =>
      data.places
        .filter((place) => place.grades.includes(grade))
        .map((place) => placeById[place.id] ?? place),
    [data.places, grade, placeById],
  );

  const filteredContents = useMemo(
    () => data.contents.filter((content) => content.grades.includes(grade)),
    [data.contents, grade],
  );

  const filteredEtymologies = useMemo(
    () => data.etymologies.filter((entry) => entry.grades.includes(grade)),
    [data.etymologies, grade],
  );

  const filteredHeritage = useMemo(
    () => data.heritage.filter((entry) => entry.grades.includes(grade)),
    [data.heritage, grade],
  );

  const filteredCompare = useMemo(
    () => data.compareEntries.filter((entry) => entry.grades.includes(grade)),
    [data.compareEntries, grade],
  );

  useEffect(() => {
    attemptedPlaceIdsRef.current = new Set();
  }, [data.places]);

  useEffect(() => {
    attemptedSchoolIdsRef.current = new Set();
  }, [data.schools]);

  useEffect(() => {
    if (!isKakaoMapEnabled() || !school) {
      return;
    }

    const originalSchool = data.schools.find((item) => item.id === school.id);

    if (!originalSchool || attemptedSchoolIdsRef.current.has(originalSchool.id)) {
      return;
    }

    attemptedSchoolIdsRef.current.add(originalSchool.id);

    let cancelled = false;

    void (async () => {
      try {
        const resolved = await resolveSchoolCoordinate({
          name: originalSchool.name,
          district: originalSchool.district,
          address: originalSchool.address,
          fallbackLat: originalSchool.lat,
          fallbackLng: originalSchool.lng,
        });

        if (!cancelled && resolved) {
          setResolvedSchoolsById((previous) => ({
            ...previous,
            [originalSchool.id]: {
              lat: resolved.lat,
              lng: resolved.lng,
              address: resolved.address ?? originalSchool.address,
            },
          }));
          setFocusSchoolSignal((value) => value + 1);
        }
      } catch (error) {
        console.error(error);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [data.schools, school]);

  useEffect(() => {
    if (!isKakaoMapEnabled()) {
      return;
    }

    const priorityPlaces = filteredPlaces
      .filter(
        (place) =>
          place.id === selectedRecordId ||
          place.district === activeSchool.district ||
          place.regionName === activeSchool.regionName,
      )
      .sort(
        (left, right) =>
          getDistanceScore(left, activeSchool) -
          getDistanceScore(right, activeSchool),
      )
      .slice(0, 12);

    const unresolvedPlaces = priorityPlaces.filter(
      (place) => !attemptedPlaceIdsRef.current.has(place.id),
    );

    if (!unresolvedPlaces.length) {
      return;
    }

    unresolvedPlaces.forEach((place) => attemptedPlaceIdsRef.current.add(place.id));

    let cancelled = false;

    void (async () => {
      const resolvedEntries: Record<
        string,
        { lat: number; lng: number; address?: string }
      > = {};

      for (const place of unresolvedPlaces) {
        try {
          const resolved = await resolvePlaceCoordinate({
            name: place.name,
            query: place.mapQuery,
            district: place.district,
            address: place.address,
            fallbackLat: place.lat,
            fallbackLng: place.lng,
          });

          if (resolved) {
            resolvedEntries[place.id] = {
              lat: resolved.lat,
              lng: resolved.lng,
              address: resolved.address ?? place.address,
            };
          }
        } catch (error) {
          console.error(error);
        }

        if (cancelled) {
          return;
        }
      }

      if (!cancelled && Object.keys(resolvedEntries).length) {
        setResolvedPlacesById((previous) => ({
          ...previous,
          ...resolvedEntries,
        }));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activeSchool, filteredPlaces, selectedRecordId]);

  const placeRecords = useMemo<ExploreRecord[]>(
    () =>
      filteredPlaces.map((place) => ({
        id: place.id,
        kind: 'place',
        title: place.name,
        category: place.category,
        subCategory: place.subCategory,
        regionName: place.regionName,
        district: place.district,
        summary: place.summaryForStudents ?? place.summary,
        highlight: place.highlight,
        mission: place.challenge,
        address: place.address,
        tags: [...new Set([...(place.keywords ?? []), ...place.tags])].slice(0, 8),
        sourcePage: place.sourcePage,
        sourceTitle: place.sourceTitle,
        learnMoreUrl: place.learnMoreUrl,
        easyDescription: place.easyDescription,
        importance: place.importance,
        keywords: place.keywords,
        inquiryQuestions: place.inquiryQuestions,
        sourceLinks: [
          ...(place.sourceLinks ?? []),
          ...(place.coordinateSourceUrl
            ? [{ title: `카카오맵에서 ${place.name} 위치 확인`, url: place.coordinateSourceUrl }]
            : []),
        ],
        verificationStatus: place.verificationStatus,
        coordinateStatus: place.coordinateStatus,
        coordinateBasis: place.coordinateBasis,
        coordinateSourceUrl: place.coordinateSourceUrl,
        detailRows: [
          { label: '권역', value: `${place.regionName} · ${place.district}` },
          { label: '장소 분류', value: place.subCategory },
          { label: '교재 출처', value: `${place.sourceTitle} ${place.sourcePage}쪽` },
          ...(place.coordinateBasis
            ? [{ label: '지도 기준', value: place.coordinateBasis }]
            : []),
          ...(place.coordinateStatus
            ? [{ label: '지도 표시', value: getCoordinateStatusLabel(place.coordinateStatus) }]
            : []),
          {
            label: '검증 상태',
            value:
              place.verificationStatus === 'needs_review'
                ? '확인 필요'
                : '공식 자료 확인',
          },
        ],
        studySections: buildPlaceStudySections(place),
        marker: mapMarkerFromPlace(place),
        statCategory: place.category,
      })),
    [filteredPlaces],
  );

  const storyRecords = useMemo<ExploreRecord[]>(
    () =>
      filteredContents
        .filter((content) => content.type === '읽기')
        .map((content) => {
          const relatedPlaces = content.relatedPlaceIds
            .map((placeId) => placeById[placeId])
            .filter(Boolean);
          const anchorPlace = relatedPlaces[0] ?? filteredPlaces[0];
          const marker = anchorPlace
            ? {
                ...mapMarkerFromPlace(anchorPlace, 'story'),
                id: content.id,
                name: content.title,
                kind: 'story' as const,
                categoryLabel: '옛이야기',
                glyph: glyphFromLabel('옛이야기'),
              }
            : {
                id: content.id,
                name: content.title,
                kind: 'story' as const,
                categoryLabel: '옛이야기',
                district: activeSchool?.district ?? '강릉시',
                accent: '#3f7fc8',
                lat: activeSchool?.lat ?? 37.7519,
                lng: activeSchool?.lng ?? 128.8761,
                glyph: glyphFromLabel('옛이야기'),
              };

          const readingSubCategory = getReadingSubCategory(content.title);

          return {
            id: content.id,
            kind: 'story',
            title: content.title,
            category: '옛이야기',
            subCategory: readingSubCategory,
            regionName: anchorPlace?.regionName ?? activeSchool?.regionName ?? '시내권',
            district: anchorPlace?.district ?? activeSchool?.district ?? '강릉시',
            summary: content.summary,
            highlight: content.outcome,
            mission: content.steps[0] ?? '자료를 읽고 강릉 탐험 노트에 핵심을 정리해 보세요.',
            address: anchorPlace?.address ?? activeSchool?.address ?? '강릉시',
            tags: [
              readingSubCategory,
              ...(relatedPlaces.map((place) => place.name) ?? []),
              ...content.keywords,
            ],
            sourcePage: content.sourcePage,
            sourceTitle: content.sourceTitle,
            learnMoreUrl: content.linkUrl,
            detailRows: [
              { label: '자료 유형', value: readingSubCategory },
              { label: '연결 단원', value: compactJoin(content.unitTitles, '강릉 읽기 자료') },
              { label: '연결 차시', value: compactJoin(content.lessonTitles, '탐구 읽기 차시') },
              { label: '관련 장소', value: compactJoin(relatedPlaces.map((place) => place.name), '학교 중심 탐구') },
              { label: '준비물', value: content.materials.join(' · ') },
              { label: '교재 출처', value: `${content.sourceTitle} ${content.sourcePage}쪽` },
            ],
            studySections: buildContentStudySections(content),
            marker,
            statCategory: anchorPlace?.category,
          };
        }),
    [activeSchool, filteredContents, filteredPlaces, placeById],
  );

  const activityRecords = useMemo<ExploreRecord[]>(
    () =>
      filteredContents
        .filter((content) => content.type !== '읽기')
        .map((content) => {
          const relatedPlaces = content.relatedPlaceIds
            .map((placeId) => placeById[placeId])
            .filter(Boolean);
          const anchorPlace = relatedPlaces[0] ?? filteredPlaces[0];
          const marker = anchorPlace
            ? {
                ...mapMarkerFromPlace(anchorPlace, 'story'),
                id: content.id,
                name: content.title,
                kind: 'story' as const,
                categoryLabel: content.type,
                glyph: glyphFromLabel(content.type),
              }
            : {
                id: content.id,
                name: content.title,
                kind: 'story' as const,
                categoryLabel: content.type,
                district: activeSchool?.district ?? '강릉시',
                accent: '#cf7b3d',
                lat: activeSchool?.lat ?? 37.7519,
                lng: activeSchool?.lng ?? 128.8761,
                glyph: glyphFromLabel(content.type),
              };

          return {
            id: content.id,
            kind: 'story',
            title: content.title,
            category: content.type,
            regionName: anchorPlace?.regionName ?? activeSchool?.regionName ?? '시내권',
            district: anchorPlace?.district ?? activeSchool?.district ?? '강릉시',
            summary: content.summary,
            highlight: content.outcome,
            mission: content.steps[0] ?? '강릉 자료를 살펴보고 우리 지역 활동으로 이어 보세요.',
            address: anchorPlace?.address ?? activeSchool?.address ?? '강릉시',
            tags: [
              content.type,
              ...(relatedPlaces.map((place) => place.name) ?? []),
              ...content.keywords,
            ],
            sourcePage: content.sourcePage,
            sourceTitle: content.sourceTitle,
            learnMoreUrl: content.linkUrl,
            detailRows: [
              { label: '활동 유형', value: content.type },
              { label: '연결 단원', value: compactJoin(content.unitTitles, '강릉 탐구 활동') },
              { label: '연결 차시', value: compactJoin(content.lessonTitles, '탐구 활동 차시') },
              { label: '관련 장소', value: compactJoin(relatedPlaces.map((place) => place.name), '학교 중심 탐구') },
              { label: '준비물', value: content.materials.join(' · ') },
              { label: '교재 출처', value: `${content.sourceTitle} ${content.sourcePage}쪽` },
            ],
            studySections: buildContentStudySections(content),
            marker,
            statCategory: anchorPlace?.category,
          };
        }),
    [activeSchool, filteredContents, filteredPlaces, placeById],
  );

  const etymologyRecords = useMemo<ExploreRecord[]>(
    () =>
      filteredEtymologies.map((entry) => ({
        id: entry.id,
        kind: 'etymology',
        title: entry.areaName,
        category: '지명유래',
        regionName: entry.tags[1] ?? '강릉시',
        district: entry.areaName,
        summary: entry.summary,
        highlight: entry.title,
        mission: '지명에 담긴 자연환경과 옛이야기를 찾아 우리 반 언어 지도로 정리해 보세요.',
        address: `${entry.areaName} 일대`,
        tags: entry.tags,
        sourcePage: entry.sourcePage,
        sourceTitle: entry.sourceTitle,
        detailRows: [
          { label: '지명 유형', value: `${entry.areaName} ${entry.districtKind}` },
          { label: '설명 포인트', value: entry.markerSummary },
          { label: '교재 출처', value: `${entry.sourceTitle} ${entry.sourcePage}쪽` },
        ],
        marker: {
          id: entry.id,
          name: entry.areaName,
          kind: 'etymology',
          categoryLabel: '지명유래',
          district: entry.areaName,
          accent: entry.accent,
          lat: entry.lat,
          lng: entry.lng,
          glyph: glyphFromLabel('지명유래'),
        },
      })),
    [filteredEtymologies],
  );

  const heritageRecords = useMemo<ExploreRecord[]>(
    () =>
      filteredHeritage
        .map((entry) => {
          const relatedPlace = placeById[entry.relatedPlaceId];

          if (!relatedPlace) {
            return null;
          }

          return {
            id: entry.id,
            kind: 'heritage',
            title: entry.title,
            category: '국가유산',
            regionName: relatedPlace.regionName,
            district: relatedPlace.district,
            summary: entry.summary,
            highlight: entry.significance,
            mission: '유산의 겉모습만 보지 말고 오늘의 강릉과 이어지는 가치를 한 문장으로 정리해 보세요.',
            address: relatedPlace.address,
            tags: [relatedPlace.name, relatedPlace.regionName, '국가유산'],
            sourcePage: entry.sourcePage,
            sourceTitle: entry.sourceTitle,
            learnMoreUrl: entry.learnMoreUrl ?? relatedPlace.learnMoreUrl,
            detailRows: [
              { label: '관련 장소', value: relatedPlace.name },
              { label: '위치', value: `${relatedPlace.regionName} · ${relatedPlace.district}` },
              { label: '교재 출처', value: `${entry.sourceTitle} ${entry.sourcePage}쪽` },
            ],
            marker: {
              ...mapMarkerFromPlace(relatedPlace, 'heritage'),
              id: entry.id,
              name: entry.title,
              categoryLabel: '국가유산',
              glyph: glyphFromLabel('국가유산'),
            },
            statCategory: relatedPlace.category,
          };
        })
        .filter(Boolean) as ExploreRecord[],
    [filteredHeritage, placeById],
  );

  const compareRecords = useMemo<ExploreRecord[]>(
    () =>
      filteredCompare
        .map((entry) => {
          const relatedPlace = placeById[entry.relatedPlaceIds[0]];

          if (!relatedPlace) {
            return null;
          }

          return {
            id: entry.id,
            kind: 'compare',
            title: entry.title,
            category: '옛날과 오늘날',
            regionName: relatedPlace.regionName,
            district: relatedPlace.district,
            summary: entry.summary,
            highlight: `${entry.beforeLabel} → ${entry.nowLabel}`,
            mission: '옛날과 오늘날이 어떻게 이어지고 달라졌는지 생활 장면을 떠올리며 비교해 보세요.',
            address: relatedPlace.address,
            tags: [entry.beforeLabel, entry.nowLabel, relatedPlace.name],
            sourcePage: entry.sourcePage,
            sourceTitle: entry.sourceTitle,
            detailRows: [
              { label: '비교 주제', value: `${entry.beforeLabel} · ${entry.nowLabel}` },
              { label: '연결 장소', value: entry.relatedPlaceIds.map((placeId) => placeById[placeId]?.name).filter(Boolean).join(' · ') },
              { label: '교재 출처', value: `${entry.sourceTitle} ${entry.sourcePage}쪽` },
            ],
            marker: {
              ...mapMarkerFromPlace(relatedPlace, 'compare'),
              id: entry.id,
              name: entry.title,
              categoryLabel: '옛날과 오늘날',
              glyph: glyphFromLabel('옛날과 오늘날'),
            },
            statCategory: relatedPlace.category,
          };
        })
        .filter(Boolean) as ExploreRecord[],
    [filteredCompare, placeById],
  );

  const natureRecords = useMemo<ExploreRecord[]>(
    () =>
      filteredPlaces
        .filter((place) => place.themes.includes('nature'))
        .map((place) => ({
          id: place.id,
          kind: 'place',
          title: place.name,
          category: '자연/지리',
          subCategory: place.subCategory,
          regionName: place.regionName,
          district: place.district,
          summary: place.summary,
          highlight: place.highlight,
          mission: place.challenge,
          address: place.address,
          tags: [...place.tags, '자연 탐험'],
          sourcePage: place.sourcePage,
          sourceTitle: place.sourceTitle,
          learnMoreUrl: place.learnMoreUrl,
          detailRows: [
            { label: '자연 포인트', value: place.subCategory },
            { label: '권역', value: `${place.regionName} · ${place.district}` },
            { label: '교재 출처', value: `${place.sourceTitle} ${place.sourcePage}쪽` },
          ],
          marker: {
            ...mapMarkerFromPlace(place),
            categoryLabel: '자연/지리',
            glyph: glyphFromLabel('자연/지리'),
          },
          statCategory: place.category,
        })),
    [filteredPlaces],
  );

  const recordsByTab = useMemo<Record<Exclude<ExploreTabId, 'quiz'>, ExploreRecord[]>>(
    () => ({
      places: placeRecords,
      stories: storyRecords,
      etymology: etymologyRecords,
      heritage: heritageRecords,
      compare: compareRecords,
      nature: natureRecords,
      activities: activityRecords,
    }),
    [activityRecords, compareRecords, etymologyRecords, heritageRecords, natureRecords, placeRecords, storyRecords],
  );

  const activeRecords = useMemo(
    () =>
      isMapTab(activeTab)
        ? recordsByTab[activeTab as Exclude<ExploreTabId, 'quiz'>]
        : [],
    [activeTab, recordsByTab],
  );

  const availableCategories = useMemo(
    () => ['전체', ...new Set(activeRecords.map((record) => record.category))],
    [activeRecords],
  );
  const safeActiveCategory = availableCategories.includes(activeCategory)
    ? activeCategory
    : '전체';
  const availableSubCategories = useMemo(() => {
    if (activeTab !== 'places' || safeActiveCategory === '전체') {
      return [];
    }

    const next =
      safeActiveCategory === '공공기관'
        ? activeRecords
            .filter(
              (record) =>
                record.kind === 'place' &&
                record.category === safeActiveCategory,
            )
            .map((record) => getPublicSubCategoryGroup(record.subCategory))
        : activeRecords
            .filter(
              (record) =>
                record.kind === 'place' &&
                record.category === safeActiveCategory &&
                record.subCategory,
            )
            .map((record) => record.subCategory as string);

    if (!next.length) {
      return [];
    }

    const unique = [...new Set(next)];

    if (safeActiveCategory === '공공기관') {
      return PUBLIC_SUBCATEGORY_ORDER.filter(
        (label) => label === '전체' || unique.includes(label),
      );
    }

    return ['전체', ...unique];
  }, [activeRecords, activeTab, safeActiveCategory]);
  const safeActiveSubCategory = availableSubCategories.includes(activeSubCategory)
    ? activeSubCategory
    : '전체';

  const filteredVisibleRecords = activeRecords.filter((record) => {
    const inCategory =
      safeActiveCategory === '전체' || record.category === safeActiveCategory;
    const inSubCategory =
      !availableSubCategories.length ||
      safeActiveSubCategory === '전체' ||
      (safeActiveCategory === '공공기관'
        ? getPublicSubCategoryGroup(record.subCategory) === safeActiveSubCategory
        : record.subCategory === safeActiveSubCategory);

    return (
      inCategory &&
      inSubCategory &&
      matchesKeyword(record, searchKeyword.trim())
    );
  });

  const recommendedRecords = useMemo(
    () =>
      filteredVisibleRecords
        .filter((record) => record.kind === 'place')
        .sort((left, right) => {
          const leftRegionScore = left.regionName === activeSchool.regionName ? -1 : 0;
          const rightRegionScore = right.regionName === activeSchool.regionName ? -1 : 0;

          if (leftRegionScore !== rightRegionScore) {
            return leftRegionScore - rightRegionScore;
          }

          return (
            getDistanceScore(left.marker, activeSchool) -
            getDistanceScore(right.marker, activeSchool)
          );
        })
        .slice(0, 8),
    [activeSchool, filteredVisibleRecords],
  );

  const recommendedMode =
    activeTab === 'places' &&
    safeActiveCategory === '전체' &&
    safeActiveSubCategory === '전체' &&
    !searchKeyword.trim() &&
    !showAllRecords;

  const visibleRecords =
    recommendedMode && recommendedRecords.length
      ? recommendedRecords
      : filteredVisibleRecords;
  const safeSelectedRecordId =
    selectedRecordId && visibleRecords.some((record) => record.id === selectedRecordId)
      ? selectedRecordId
      : null;
  const selectedRecord =
    visibleRecords.find((record) => record.id === safeSelectedRecordId) ?? null;

  const favoritePlaceRecords = useMemo(
    () =>
      favoritePlaceIds
        .map((placeId) => placeRecords.find((record) => record.id === placeId))
        .filter(Boolean) as ExploreRecord[],
    [favoritePlaceIds, placeRecords],
  );

  const favoriteRecordIds = useMemo(
    () => new Set(favoritePlaceRecords.map((record) => record.id)),
    [favoritePlaceRecords],
  );

  const routePath = useMemo(() => {
    if (!showRoute || !favoritePlaceRecords.length) {
      return [];
    }

    return [
      {
        id: '__school-start__',
        name: activeSchool.name,
        kind: 'school' as const,
        categoryLabel: '학교',
        district: activeSchool.district,
        accent: '#6f2dbd',
        lat: activeSchool.lat,
        lng: activeSchool.lng,
        glyph: '교',
      },
      ...favoritePlaceRecords.map((record) => record.marker),
    ];
  }, [activeSchool, favoritePlaceRecords, showRoute]);

  const overlayMarkers = useMemo(
    () =>
      showEtymologyOverlay && activeTab !== 'etymology'
        ? etymologyRecords.map((record) => record.marker)
        : [],
    [activeTab, etymologyRecords, showEtymologyOverlay],
  );

  const kakaoDirectionUrl = selectedRecord
    ? `https://map.kakao.com/link/to/${encodeURIComponent(
        selectedRecord.title,
      )},${selectedRecord.marker.lat},${selectedRecord.marker.lng}`
    : null;

  const gradeQuizzes = data.quizzes.filter((quiz) => quiz.grades.includes(grade));
  const selectedRelatedContents = selectedRecord
    ? filteredContents
        .filter(
          (content) =>
            content.relatedPlaceIds.includes(selectedRecord.id) ||
            content.relatedPlaceIds.some((placeId) =>
              selectedRecord.tags.includes(placeById[placeId]?.name ?? ''),
            ) ||
            content.keywords.some((keyword) => selectedRecord.tags.includes(keyword)),
        )
        .filter((content) => content.type !== '읽기')
        .slice(0, 2)
    : [];
  const selectedRelatedQuiz = selectedRecord
    ? gradeQuizzes.find((quiz) => {
        const normalizedTitle = selectedRecord.title.replace(/\s/g, '');

        return (
          quiz.question.replace(/\s/g, '').includes(normalizedTitle) ||
          quiz.options.some(
            (option) => option.replace(/\s/g, '') === normalizedTitle,
          )
        );
      })
    : null;

  const selectRecord = (record: ExploreRecord) => {
    setSelectedRecordId(record.id);
    if (record.statCategory) {
      onCategoryViewed(record.statCategory);
    }
    if (record.kind === 'place') {
      onPlaceViewed(record.id, record.title);
    }
    if (isMobileViewport()) {
      setIsBrowsePanelOpen(false);
    }
  };

  const toggleFavoritePlace = (record: ExploreRecord) => {
    if (record.kind !== 'place') {
      return;
    }

    setFavoritePlaceIds((previous) =>
      previous.includes(record.id)
        ? previous.filter((id) => id !== record.id)
        : [...previous, record.id],
    );
  };

  const activeTabMeta = TAB_META.find((tab) => tab.id === activeTab) ?? TAB_META[0];

  const handleTabChange = (tabId: ExploreTabId) => {
    const sameMapTab = activeTab === tabId && isMapTab(tabId);

    if (sameMapTab) {
      if (isMobileViewport()) {
        setIsBrowsePanelOpen((previous) => !previous);
      }
      return;
    }

    setActiveTab(tabId);
    setSearchKeyword('');
    setActiveCategory('전체');
    setActiveSubCategory('전체');
    setSelectedRecordId(null);
    setShowCoursePanel(false);
    setIsBrowsePanelOpen(false);
    setShowAllRecords(false);
  };

  const openRelatedActivities = () => {
    setActiveTab('activities');
    setSearchKeyword(
      selectedRelatedContents[0]?.title ?? selectedRecord?.title ?? '',
    );
    setActiveCategory('전체');
    setActiveSubCategory('전체');
    setSelectedRecordId(null);
    setShowCoursePanel(false);
    setShowAllRecords(true);
    setIsBrowsePanelOpen(true);
  };

  const openRelatedQuiz = () => {
    setActiveTab('quiz');
    setSelectedRecordId(null);
    setShowCoursePanel(false);
    setIsBrowsePanelOpen(false);
  };

  const browsePanelContent = (
    <div className="wtgeo-panel-card">
      <div className="wtgeo-panel-top">
        <button
          type="button"
          className="wtgeo-home-link"
          onClick={() => navigate('/')}
        >
          <Home size={17} />
          처음으로
        </button>
        <span className="wtgeo-grade-badge">{grade}학년</span>
      </div>

      {activeTab === 'places' ? (
        <div className="explore-mission-card">
          <strong>오늘의 탐험 미션</strong>
          <span>{activeSchool.name} 주변 추천 장소를 살펴보고 강릉의 특징을 찾아보세요.</span>
          <ol>
            <li>장소 하나를 고르기</li>
            <li>쉬운 설명과 핵심 낱말 읽기</li>
            <li>탐구 질문에 답하고 퀴즈로 확인하기</li>
          </ol>
        </div>
      ) : null}

      <label className="search-field wtgeo-search-field">
        <Search size={16} />
        <input
          value={searchKeyword}
          onChange={(event) => {
            setSearchKeyword(event.target.value);
            setShowAllRecords(Boolean(event.target.value.trim()));
            setSelectedRecordId(null);
          }}
          aria-label={`${activeTabMeta.label} 검색`}
          placeholder={`${activeTabMeta.label} 검색...`}
        />
      </label>

      <div className="wtgeo-panel-section">
        <div className="wtgeo-section-head">
          <strong>무엇을 찾아볼까요?</strong>
        </div>
        <div className="sidebar-filter-grid">
          {availableCategories.map((category) => (
            <button
              key={category}
              type="button"
              className={`sidebar-filter-chip${safeActiveCategory === category ? ' active' : ''}`}
              data-tone={CATEGORY_TONES[category] ?? 'all'}
              aria-label={
                category === '전체'
                  ? '전체 장소 보기'
                  : `${category} 장소만 보기`
              }
              onClick={() => {
                setActiveCategory(category);
                setActiveSubCategory('전체');
                setSelectedRecordId(null);
                setShowAllRecords(category !== '전체');
              }}
            >
              <span className="chip-icon">{chipIconFromLabel(category)}</span>
              {category}
            </button>
          ))}
        </div>
      </div>

      {availableSubCategories.length > 1 ? (
        <div className="wtgeo-panel-section wtgeo-panel-section-compact">
          <div className="sidebar-filter-grid sidebar-filter-grid-sub">
            {availableSubCategories.map((subCategory) => (
              <button
                key={subCategory}
                type="button"
                className={`sidebar-filter-chip${safeActiveSubCategory === subCategory ? ' active' : ''}`}
                data-tone={
                  SUBCATEGORY_TONES[subCategory] ??
                  CATEGORY_TONES[safeActiveCategory] ??
                  'all'
                }
                aria-label={`${subCategory} 공공기관 보기`}
                onClick={() => {
                  setActiveSubCategory(subCategory);
                  setSelectedRecordId(null);
                  setShowAllRecords(subCategory !== '전체');
                }}
              >
                <span className="chip-icon">{chipIconFromLabel(subCategory)}</span>
                {subCategory}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {showCoursePanel ? (
        <div className="wtgeo-panel-section course-panel">
          <div className="wtgeo-section-head">
            <strong>즐겨찾기 코스</strong>
            <span>{favoritePlaceRecords.length}곳</span>
          </div>
          {favoritePlaceRecords.length ? (
            <div className="course-list">
              {favoritePlaceRecords.map((record, index) => (
                <button
                  key={record.id}
                  type="button"
                  className={`course-item${selectedRecord?.id === record.id ? ' active' : ''}`}
                  onClick={() => selectRecord(record)}
                >
                  <strong>
                    {index + 1}. {record.title}
                  </strong>
                  <small>
                    {record.category}
                    {record.subCategory ? ` · ${record.subCategory}` : ''}
                  </small>
                  <span>{record.regionName} · {record.district}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="empty-state compact wtgeo-favorite-empty">
              <p>즐겨찾기한 장소가 아직 없어요.</p>
              <p>지도 상세 카드의 별 버튼으로 코스를 모아보세요.</p>
            </div>
          )}
        </div>
      ) : null}

      <div className="wtgeo-panel-section wtgeo-panel-fill">
        <div className="wtgeo-section-head">
          <strong>{recommendedMode ? '학교 주변 추천 장소' : activeTabMeta.label}</strong>
          <span>
            {visibleRecords.length}개
            {recommendedMode ? ` · 전체 ${filteredVisibleRecords.length}개` : ''}
          </span>
        </div>

        {activeTab === 'places' &&
        safeActiveCategory === '전체' &&
        safeActiveSubCategory === '전체' &&
        !searchKeyword.trim() ? (
          <button
            type="button"
            className="wtgeo-show-all-button"
            onClick={() => {
              setShowAllRecords((previous) => !previous);
              setSelectedRecordId(null);
            }}
          >
            {showAllRecords ? '추천 장소만 보기' : '전체 장소 보기'}
          </button>
        ) : null}

        {visibleRecords.length ? (
          <div className="wtgeo-results-scroll">
            {visibleRecords.map((record) => (
              <button
                key={record.id}
                type="button"
                className={`wtgeo-result-item${selectedRecord?.id === record.id ? ' active' : ''}`}
                onClick={() => selectRecord(record)}
                aria-label={`${record.title} 탐구하기`}
              >
                <span
                  className="place-list-dot"
                  style={{ backgroundColor: record.marker.accent }}
                />
                <div>
                  <strong>{record.title}</strong>
                  <small>
                    {record.category}
                    {record.subCategory ? ` · ${record.subCategory}` : ''}
                    {' · '}
                    {record.regionName} · {record.district}
                  </small>
                  <p className="wtgeo-result-summary">{record.summary}</p>
                  <span className="wtgeo-result-action">탐구하기</span>
                </div>
                {favoriteRecordIds.has(record.id) ? (
                  <span className="wtgeo-favorite-mark" aria-hidden="true">
                    ★
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        ) : (
          <div className="empty-state compact">
            <p>검색 조건에 맞는 항목이 없어요.</p>
          </div>
        )}
      </div>
    </div>
  );


  if (invalidSelection) {
    return <Navigate to="/" replace />;
  }

  return (
    <>
      <TopBar
        appName={data.city.appName}
        schoolName={activeSchool.name}
        schoolMeta={[
          `행정구역 ${activeSchool.hierarchy.province} · ${activeSchool.district}`,
          `학교 현황 ${activeSchool.classCount}학급 · ${activeSchool.studentCount.toLocaleString()}명`,
        ]}
        showAdminLink={false}
      />

      <main className="page page-explore page-explore-redesigned">
        <section className="wtgeo-toolbar" aria-label="탐색 탭">
          <div className="wtgeo-tab-row">
            {TAB_META.map((tab) => {
              const isActive = activeTab === tab.id;
              const theme = TAB_THEME[tab.id];
              return (
                <button
                  key={tab.id}
                  type="button"
                      className={`wtgeo-tab${isActive ? ' active' : ''}`}
                  style={{
                    background: isActive
                      ? theme.activeBackground
                      : theme.inactiveBackground,
                    color: isActive ? '#ffffff' : theme.inactiveColor,
                    boxShadow: isActive ? `0 6px 16px ${theme.shadow}` : 'none',
                  }}
                  onClick={() => handleTabChange(tab.id)}
                  aria-label={`${tab.label} 탭 열기`}
                >
                  <span className="wtgeo-tab-icon">{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {isMapTab(activeTab) ? (
            <div className="wtgeo-action-row">
              <button
                type="button"
                className={`wtgeo-action-chip${showCoursePanel ? ' active' : ''}`}
                onClick={() => {
                  setShowCoursePanel((previous) => !previous);
                  if (isMobileViewport()) {
                    setIsBrowsePanelOpen(true);
                  }
                }}
              >
                ⭐ 코스 {favoritePlaceRecords.length ? `${favoritePlaceRecords.length}` : ''}
              </button>
              <button
                type="button"
                className={`wtgeo-action-chip wtgeo-action-chip-route${showRoute ? ' active' : ''}`}
                onClick={() => setShowRoute((previous) => !previous)}
              >
                🧭 경로탐험
              </button>
              {grade === 3 ? (
                <button
                  type="button"
                  className={`wtgeo-action-chip wtgeo-action-chip-green${showEtymologyOverlay ? ' active' : ''}`}
                  onClick={() => setShowEtymologyOverlay((previous) => !previous)}
                >
                  🧾 지명유래
                </button>
              ) : null}
            </div>
          ) : null}
        </section>

        {isMapTab(activeTab) ? (
          <section className="wtgeo-explore-shell">
            <aside className="wtgeo-sidebar-desktop">{browsePanelContent}</aside>

            <section className="wtgeo-map-column">
              <div className="wtgeo-map-actions">
                <button
                  type="button"
                  className="floating-action"
                  onClick={() => setFocusSchoolSignal((value) => value + 1)}
                >
                  학교로 이동
                </button>
                {kakaoDirectionUrl ? (
                  <a
                    className="floating-action"
                    href={kakaoDirectionUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    카카오 길찾기
                  </a>
                ) : null}
                {selectedRecord?.learnMoreUrl ? (
                  <a
                    className="floating-action accent"
                    href={selectedRecord.learnMoreUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${selectedRecord.title} 공식 자료 열기`}
                  >
                    공식 자료
                  </a>
                ) : null}
              </div>

              <Suspense fallback={<PlaceMapLoadingFallback />}>
                <PlaceMap
                  markers={visibleRecords.map((record) => record.marker)}
                  selectedMarkerId={selectedRecord?.id ?? null}
                  onSelectMarker={(id) => {
                    const record = visibleRecords.find((item) => item.id === id);
                    if (record) {
                      selectRecord(record);
                    }
                  }}
                  school={activeSchool}
                  overlayMarkers={overlayMarkers}
                  routePath={routePath}
                  introKey={`${activeSchool.id}-${grade}-${activeSchool.lat.toFixed(5)}-${activeSchool.lng.toFixed(5)}`}
                  focusSchoolSignal={focusSchoolSignal}
                />
              </Suspense>

              <article className="wtgeo-detail-card">
                {selectedRecord ? (
                  <>
                    <div className="wtgeo-detail-head">
                      <div className="detail-topline">
                        <span
                          className="category-dot"
                          style={{ backgroundColor: selectedRecord.marker.accent }}
                        />
                        <p className="eyebrow">{selectedRecord.category}</p>
                      </div>
                      {selectedRecord.kind === 'place' ? (
                        <button
                          type="button"
                          className={`wtgeo-favorite-toggle${
                            favoriteRecordIds.has(selectedRecord.id) ? ' active' : ''
                          }`}
                          onClick={() => toggleFavoritePlace(selectedRecord)}
                          aria-label={
                            favoriteRecordIds.has(selectedRecord.id)
                              ? '즐겨찾기 해제'
                              : '즐겨찾기 추가'
                          }
                        >
                          <Star
                            size={16}
                            fill={favoriteRecordIds.has(selectedRecord.id) ? 'currentColor' : 'none'}
                          />
                          <span>
                            {favoriteRecordIds.has(selectedRecord.id) ? '저장됨' : '즐겨찾기'}
                          </span>
                        </button>
                      ) : null}
                    </div>
                    <h2>{selectedRecord.title}</h2>
                    <div className="wtgeo-learning-flow">
                      <section>
                        <strong>쉬운 설명</strong>
                        <p>{getFriendlySummary(selectedRecord)}</p>
                      </section>
                      <section>
                        <strong>왜 중요한 장소인가</strong>
                        <p>
                          {selectedRecord.importance ??
                            `${selectedRecord.title}은 강릉 사람들의 생활과 지역 특징을 함께 살펴볼 수 있는 장소예요.`}
                        </p>
                      </section>
                      <section>
                        <strong>핵심 낱말</strong>
                        <div className="mini-word-row">
                          {getCoreWords(selectedRecord).slice(0, 5).map((word) => (
                            <span key={word}>{word}</span>
                          ))}
                        </div>
                      </section>
                      <section>
                        <strong>탐구 질문</strong>
                        <p>{getInquiryQuestion(selectedRecord)}</p>
                      </section>
                    </div>
                    <div className="detail-highlight">
                      <Sparkles size={16} />
                      <span>{selectedRecord.highlight}</span>
                    </div>
                    <ul className="detail-list">
                      <li>
                        <strong>탐험 미션</strong>
                        <span>{selectedRecord.mission}</span>
                      </li>
                      <li>
                        <strong>위치</strong>
                        <span>{selectedRecord.address}</span>
                      </li>
                      {selectedRecord.detailRows.map((row) => (
                        <li key={row.label}>
                          <strong>{row.label}</strong>
                          <span>{row.value}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="detail-action-row">
                      <button
                        type="button"
                        className="detail-learning-button"
                        onClick={openRelatedActivities}
                        aria-label={`${selectedRecord.title} 관련 활동 보기`}
                      >
                        관련 활동 보기
                        {selectedRelatedContents.length ? ` ${selectedRelatedContents.length}` : ''}
                      </button>
                      <button
                        type="button"
                        className="detail-learning-button accent"
                        onClick={openRelatedQuiz}
                        aria-label={`${selectedRecord.title} 관련 퀴즈 풀기`}
                      >
                        관련 퀴즈 풀기
                        {selectedRelatedQuiz ? ' 1' : ''}
                      </button>
                    </div>
                    {selectedRecord.studySections?.length ? (
                      <div className="wtgeo-study-sections">
                        {selectedRecord.studySections.map((section) => (
                          <section key={section.label} className="wtgeo-study-section">
                            <strong>{section.label}</strong>
                            <ul>
                              {section.items.map((item) => (
                                <li key={item}>{item}</li>
                              ))}
                            </ul>
                          </section>
                        ))}
                      </div>
                    ) : null}
                    {selectedRecord.sourceLinks?.length ? (
                      <div className="wtgeo-source-links" aria-label="참고 출처">
                        <strong>다시 볼 자료와 출처 링크</strong>
                        {selectedRecord.sourceLinks.map((source) => (
                          <a
                            key={source.url}
                            href={source.url}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${source.title} 새 창에서 열기`}
                          >
                            {source.title}
                          </a>
                        ))}
                      </div>
                    ) : null}
                    <div className="tag-row">
                      {selectedRecord.tags.map((tag) => (
                        <span key={tag} className="tag-pill">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="empty-state compact">
                    <p>지도나 목록에서 장소를 누르면 설명과 미션을 볼 수 있어요.</p>
                  </div>
                )}
              </article>

              <div className="wtgeo-mobile-shell">
                {isBrowsePanelOpen ? (
                  <>
                    <button
                      type="button"
                      className="wtgeo-mobile-backdrop"
                      aria-label="목록 닫기"
                      onClick={() => setIsBrowsePanelOpen(false)}
                    />
                    <div className="wtgeo-mobile-drawer">
                      <div className="wtgeo-mobile-drawer-head">
                        <strong>{activeTabMeta.label}</strong>
                        <button
                          type="button"
                          className="wtgeo-mobile-close"
                          onClick={() => setIsBrowsePanelOpen(false)}
                        >
                          <X size={18} />
                        </button>
                      </div>
                      {browsePanelContent}
                    </div>
                  </>
                ) : null}

                <div className="wtgeo-mobile-bar">
                  <button type="button" className="wtgeo-mobile-nav" onClick={() => navigate('/')}>
                    <Home size={16} />
                    처음으로
                  </button>
                  <span className="wtgeo-mobile-grade">{grade}학년</span>
                  <button
                    type="button"
                    className="wtgeo-mobile-nav"
                    onClick={() => setIsBrowsePanelOpen((previous) => !previous)}
                  >
                    <List size={16} />
                    목록
                  </button>
                </div>
              </div>
            </section>
          </section>
        ) : null}

        {activeTab === 'quiz' ? (
          <section className="quiz-stage">
            <QuizPanel
              key={`${activeSchool.id}-${grade}`}
              grade={grade}
              quizzes={gradeQuizzes}
              onComplete={onQuizComplete}
            />
          </section>
        ) : null}
      </main>
    </>
  );
}

export default ExplorePage;

