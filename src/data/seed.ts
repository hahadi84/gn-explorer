import { curriculumDb } from './curriculumDb';
import { officialGangneungSchools } from './officialSchools';
import {
  applyRegionalStudyDetails,
  regionalStudyContents,
  regionalStudyExtraPlaces,
  regionalStudyQuizzes,
} from './regionalStudyData';

import type {
  CityAppData,
  CompareEntry,
  ContentType,
  Course,
  DistrictKind,
  EtymologyEntry,
  FieldTripActivity,
  Grade,
  HeritageEntry,
  LearningContent,
  Place,
  PlaceCategory,
  QuizQuestion,
  School,
} from '../types';

const CITY_CENTER = { lat: 37.7519, lng: 128.8761 };

const SOURCE_TITLE_BY_ID = Object.fromEntries(
  curriculumDb.sourceDocuments.map((item) => [item.id, item.title]),
) as Record<string, string>;
const REGION_BY_ID = Object.fromEntries(
  curriculumDb.regions.map((item) => [item.id, item.name]),
) as Record<string, string>;
const AREA_BY_ID = Object.fromEntries(
  curriculumDb.administrativeAreas.map((item) => [item.id, item]),
) as Record<
  string,
  {
    id: string;
    name: string;
    areaType: 'dong' | 'eup' | 'myeon';
    regionId: string;
  }
>;
const LESSON_TITLE_BY_ID = Object.fromEntries(
  curriculumDb.lessons.map((item) => [item.id, item.title]),
) as Record<string, string>;
const LESSON_BY_ID = Object.fromEntries(
  curriculumDb.lessons.map((item) => [item.id, item]),
) as Record<string, (typeof curriculumDb.lessons)[number]>;
const UNIT_TITLE_BY_ID = Object.fromEntries(
  curriculumDb.units.map((item) => [item.id, item.title]),
) as Record<string, string>;
const DB_CATEGORY_NAME_BY_ID = Object.fromEntries(
  curriculumDb.placeCategories.map((item) => [item.id, item.name]),
) as Record<string, string>;

const CATEGORY_ACCENT: Record<PlaceCategory, string> = {
  '관광 명소': '#f2b544',
  '자연/지리': '#4f9d5d',
  '문화/역사': '#8c5fbf',
  공공기관: '#0f9ba8',
  '교육/문화': '#3f7fc8',
  '전통시장/먹거리': '#f07a34',
  '이동/교통': '#5b6f8f',
  '안전/건강': '#cf4d6f',
  체험학습: '#cf7b3d',
};

type PlaceTheme = Place['themes'][number];
type CoordinateStatus = NonNullable<Place['coordinateStatus']>;

interface PlaceOverride {
  lat: number;
  lng: number;
  district?: string;
  adminDong?: string;
  legalDong?: string;
  address?: string;
  learnMoreUrl?: string;
}

interface SchoolCoordinateOverride {
  lat: number;
  lng: number;
}

interface PublicPlaceSeed {
  id: string;
  name: string;
  subCategory: string;
  district: string;
  adminDong?: string;
  legalDong?: string;
  address: string;
  summary: string;
  highlight: string;
  challenge: string;
  lat: number;
  lng: number;
  learnMoreUrl?: string;
  tags?: string[];
  sourcePage: string;
  sourceTitle: string;
  coordinateStatus?: CoordinateStatus;
  coordinateBasis?: string;
  coordinateSourceUrl?: string;
}

interface ExtraPlaceSeed {
  id: string;
  name: string;
  category: PlaceCategory;
  subCategory: string;
  district: string;
  adminDong?: string;
  legalDong?: string;
  address: string;
  summary: string;
  highlight: string;
  challenge: string;
  grades?: Grade[];
  tags?: string[];
  learnMoreUrl?: string;
  sourcePage: string;
  sourceTitle: string;
  themes?: PlaceTheme[];
  mapQuery?: string;
  coordinateStatus?: CoordinateStatus;
  coordinateBasis?: string;
  coordinateSourceUrl?: string;
}

const SCHOOL_COORDINATE_OVERRIDES: Record<string, SchoolCoordinateOverride> = {
  'school-01': { lat: 37.7247433993772, lng: 128.962340398216 },
  'school-02': { lat: 37.753696078694, lng: 128.887801601805 },
  'school-03': { lat: 37.8048908575643, lng: 128.900133832263 },
  'school-04': { lat: 37.7697337202002, lng: 128.88013343979 },
  'school-05': { lat: 37.7673084139078, lng: 128.893584749967 },
  'school-06': { lat: 37.7179000788211, lng: 128.890997482178 },
  'school-07': { lat: 37.7038825828958, lng: 128.913554706374 },
  'school-08': { lat: 37.7670908028685, lng: 128.914644249342 },
  'school-09': { lat: 37.7444892331069, lng: 128.89210589805 },
  'school-10': { lat: 37.7408220143477, lng: 128.90153903085 },
  'school-11': { lat: 37.7753751877789, lng: 128.92867488939 },
  'school-12': { lat: 37.7426138730705, lng: 128.87868863964 },
  'school-13': { lat: 37.7318391434169, lng: 128.901779811344 },
  'school-14': { lat: 37.8218840127667, lng: 128.850523614054 },
  'school-15': { lat: 37.7564406055567, lng: 128.910534028815 },
  'school-16': { lat: 37.7190702995598, lng: 128.833742842385 },
  'school-17': { lat: 37.7588516505097, lng: 128.847738683034 },
  'school-18': { lat: 37.677218453634, lng: 128.968905331643 },
  'school-19': { lat: 37.907068432655, lng: 128.823265241484 },
  'school-20': { lat: 37.8536166918236, lng: 128.787309766492 },
  'school-21': { lat: 37.8570964483144, lng: 128.829286564461 },
  'school-22': { lat: 37.7604441923189, lng: 128.886160132751 },
  'school-23': { lat: 37.6094088046804, lng: 129.034776669757 },
  'school-24': { lat: 37.634962506562, lng: 129.043473308015 },
  'school-25': { lat: 37.7557596378598, lng: 128.903244281971 },
  'school-26': { lat: 37.7297927631474, lng: 128.937603751281 },
  'school-27': { lat: 37.6736018347488, lng: 128.83686031532 },
  'school-28': { lat: 37.8370976337669, lng: 128.858615867386 },
  'school-29': { lat: 37.7601151280336, lng: 128.870922298031 },
  'school-30': { lat: 37.7661242978385, lng: 128.881539372316 },
  'school-31': { lat: 37.6873543392539, lng: 129.033617865829 },
  'school-32': { lat: 37.8868715094309, lng: 128.826610855295 },
  'school-33': { lat: 37.8979868862093, lng: 128.826041747733 },
  'school-34': { lat: 37.758090639284, lng: 128.922801119943 },
  'school-35': { lat: 37.7816268922527, lng: 128.912975580773 },
  'school-36': { lat: 37.7727617381603, lng: 128.905294884852 },
  'school-37': { lat: 37.7744378882381, lng: 128.914182225296 },
};

const PLACE_OVERRIDES: Record<string, PlaceOverride> = {
  'place-gangneung-city-hall': {
    lat: 37.7517986,
    lng: 128.8758622,
    district: '홍제동',
    address: '강릉시 강릉대로 33',
    learnMoreUrl: 'https://www.gn.go.kr/www/index.do',
  },
  'place-jungang-market': {
    lat: 37.7527639,
    lng: 128.8981448,
    district: '중앙동',
    address: '강릉시 금성로 21 일대',
    learnMoreUrl: 'https://www.gn.go.kr/www/contents.do?key=568',
  },
  'place-olympic-park': {
    lat: 37.775154,
    lng: 128.9008148,
    district: '포남2동',
    address: '강릉시 수리골길 102 일대',
  },
  'place-gangneung-art-center': {
    lat: 37.7717128602944,
    lng: 128.89534016652,
    district: '교2동',
    adminDong: '교2동',
    legalDong: '교동',
    address: '강릉시 종합운동장길 84',
  },
  'place-central-library': {
    lat: 37.7729497908305,
    lng: 128.913112239122,
    district: '포남2동',
    adminDong: '포남2동',
    legalDong: '포남동',
    address: '강릉시 강릉대로 448',
    learnMoreUrl: 'https://www.gnslib.or.kr/',
  },
  'place-ojukheon': {
    lat: 37.7791984,
    lng: 128.8775126,
    district: '경포동',
    address: '강릉시 율곡로3139번길 24',
  },
  'place-gangneung-station': {
    lat: 37.76452,
    lng: 128.8993979,
    district: '교2동',
    address: '강릉시 용지로 176',
  },
  'place-daedohobu-government-office': {
    lat: 37.7526147,
    lng: 128.8920406,
    district: '중앙동',
    address: '강릉시 임영로131번길 6',
    learnMoreUrl: 'https://www.gangneung.go.kr/www/sub.do?key=1322',
  },
  'place-gangneung-hyanggyo': {
    lat: 37.7635273361304,
    lng: 128.89525828109,
    district: '교2동',
    adminDong: '교2동',
    legalDong: '교동',
    address: '강릉시 명륜로 29',
    learnMoreUrl: 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=2113200990000&pageNo=1_1_1_1',
  },
  'place-gyeongpodae': {
    lat: 37.7949634,
    lng: 128.8967348,
    district: '경포동',
    address: '강릉시 경포로 365',
    learnMoreUrl: 'https://www.gn.go.kr/tour/sub01_03_01_01.do',
  },
  'place-seongyojang': {
    lat: 37.7862044,
    lng: 128.8847542,
    district: '경포동',
    address: '강릉시 운정길 63',
    learnMoreUrl: 'https://www.gn.go.kr/tour/sub01_03_01_01.do',
  },
  'place-heo-park': {
    lat: 37.789987,
    lng: 128.909812,
    district: '초당동',
    address: '강릉시 난설헌로 193번길 1-29 일대',
    learnMoreUrl: 'https://www.gn.go.kr/tour/sub01_03_01_01.do',
  },
  'place-chodang-tofu': {
    lat: 37.791051,
    lng: 128.914312,
    district: '초당동',
    address: '강릉시 초당순두부길 일대',
    learnMoreUrl: 'https://www.gn.go.kr/creativecity/html/food/food2',
  },
  'place-gyeongpo-wetland': {
    lat: 37.78972,
    lng: 128.89728,
    district: '경포동',
    address: '강릉시 운정동 537 일대',
    learnMoreUrl: 'https://www.gn.go.kr/tour/sub01_03_01_01.do',
  },
  'place-gangneung-port-terminal': {
    lat: 37.7728216,
    lng: 128.9528411,
    district: '송정동',
    address: '강릉시 창해로14번길 51-26',
  },
  'place-coffee-street': {
    lat: 37.7720105,
    lng: 128.9480398,
    district: '송정동',
    address: '강릉시 창해로14번길 일대',
    learnMoreUrl: 'https://www.gn.go.kr/tour/sub07_02.do',
  },
  'place-jumunjin-market': {
    lat: 37.891079,
    lng: 128.8277028,
    district: '주문진읍',
    address: '강릉시 주문진읍 시장길 38 일대',
    learnMoreUrl: 'https://www.gn.go.kr/tour/sub01_02_05.do',
  },
  'place-jumunjin-port': {
    lat: 37.8919185,
    lng: 128.8301458,
    district: '주문진읍',
    address: '강릉시 주문진읍 해안로 일대',
    learnMoreUrl: 'https://www.gn.go.kr/tour/sub01_02_05.do',
  },
  'place-forest-love-center': {
    lat: 37.818769,
    lng: 128.851307,
    district: '사천면',
    address: '강릉시 사천면 미노길 46 일대',
  },
  'place-sogeumgang': {
    lat: 37.821811,
    lng: 128.712476,
    district: '연곡면',
    address: '강릉시 연곡면 소금강길 일대',
  },
  'place-anbandegi': {
    lat: 37.6228243,
    lng: 128.7504048,
    district: '왕산면',
    address: '강릉시 왕산면 안반데기길 일대',
    learnMoreUrl: 'https://gn.go.kr/creativecity/html/about/resources',
  },
  'place-solhyang-arboretum': {
    lat: 37.694503,
    lng: 128.8595629,
    district: '구정면',
    address: '강릉시 구정면 수목원길 156',
  },
  'place-daegwallyeong-museum': {
    lat: 37.716941,
    lng: 128.804986,
    district: '성산면',
    address: '강릉시 성산면 경강로 2451',
  },
  'place-daegwallyeong-forest': {
    lat: 37.71193,
    lng: 128.7858795,
    district: '성산면',
    address: '강릉시 성산면 삼포암길 133',
  },
  'place-unification-park': {
    lat: 37.7179553,
    lng: 129.0048961,
    district: '강동면',
    address: '강릉시 강동면 율곡로 1715-38',
  },
  'place-jeongdongjin-station': {
    lat: 37.6918304,
    lng: 129.0325076,
    district: '강동면',
    address: '강릉시 강동면 정동역길 17',
    learnMoreUrl: 'https://www.gn.go.kr/tour/sub03_02_20.do',
  },
  'place-hourglass-park': {
    lat: 37.6869353,
    lng: 129.0381581,
    district: '강동면',
    address: '강릉시 강동면 헌화로 990-1',
  },
  'place-time-museum': {
    lat: 37.6871972,
    lng: 129.0376369,
    district: '강동면',
    address: '강릉시 강동면 헌화로 990-1',
  },
};

const PLACE_SUBCATEGORY_OVERRIDES: Partial<Record<string, string>> = {
  'place-gangneung-city-hall': '시청/행정',
  'place-jungang-market': '전통시장',
  'place-gangneung-station': '철도역',
  'place-daedohobu-government-office': '행정유적',
  'place-gyeongpodae': '누정/명승',
  'place-seongyojang': '전통가옥',
  'place-heo-park': '인물/문학',
  'place-gangneung-port-terminal': '항만/여객',
  'place-coffee-street': '관광거리',
  'place-jumunjin-market': '전통시장',
  'place-jumunjin-port': '항만/어항',
  'place-forest-love-center': '산림체험',
  'place-solhyang-arboretum': '수목원',
  'place-daegwallyeong-museum': '박물관',
  'place-daegwallyeong-forest': '숲길/휴양림',
  'place-unification-park': '전망공원',
  'place-jeongdongjin-station': '철도역',
  'place-hourglass-park': '기념공원',
  'place-time-museum': '박물관',
};

const PUBLIC_SUBCATEGORY_ACCENTS: Record<string, string> = {
  '시청/행정': '#2f77d1',
  경찰: '#3651b5',
  지구대: '#3651b5',
  파출소: '#3651b5',
  치안센터: '#3651b5',
  '소방/119': '#e56b1f',
  '119안전센터': '#e56b1f',
  '119지역대': '#e56b1f',
  '119구조대': '#e56b1f',
  우체국: '#ef7f22',
  공공체육시설: '#3f7fc8',
  보건소: '#56a76a',
  보건지소: '#56a76a',
  보건진료소: '#56a76a',
  건강생활지원센터: '#56a76a',
  병원: '#d45f8c',
  교육: '#8b55d1',
  읍면동: '#14a0a4',
  '동주민센터': '#14a0a4',
  '읍면사무소': '#14a0a4',
  도서관: '#6a67c7',
};

function createPublicPlace(seed: PublicPlaceSeed): Place {
  const regionName = getRegionName(seed.district);
  const hasBroadAddress = seed.address.includes('일대');

  return {
    id: seed.id,
    name: seed.name,
    category: '공공기관',
    subCategory: seed.subCategory,
    district: seed.district,
    districtKind: toDistrictKind(seed.district),
    adminDong: seed.adminDong,
    legalDong: seed.legalDong,
    regionName,
    address: seed.address,
    summary: seed.summary,
    highlight: seed.highlight,
    challenge: seed.challenge,
    grades: [3, 4],
    lat: seed.lat,
    lng: seed.lng,
    accent:
      PUBLIC_SUBCATEGORY_ACCENTS[seed.subCategory] ?? CATEGORY_ACCENT['공공기관'],
    tags: [seed.subCategory, regionName, seed.district, ...(seed.tags ?? [])].slice(0, 7),
    learnMoreUrl: seed.learnMoreUrl,
    mapQuery: `${seed.name} ${seed.address}`,
    sourcePage: seed.sourcePage,
    sourceTitle: seed.sourceTitle,
    themes: ['public'],
    coordinateStatus: seed.coordinateStatus ?? (hasBroadAddress ? 'needs_review' : undefined),
    coordinateBasis:
      seed.coordinateBasis ??
      (hasBroadAddress ? `${seed.district} 일대 대표 좌표로 임시 표시` : undefined),
    coordinateSourceUrl: seed.coordinateSourceUrl,
  };
}

const districtPointsFromOfficialSchools = new Map<string, Array<{ lat: number; lng: number }>>();

officialGangneungSchools.forEach((school) => {
  const point = SCHOOL_COORDINATE_OVERRIDES[school.id] ?? {
    lat: school.lat,
    lng: school.lng,
  };
  const key = collapseDistrictName(school.district);
  const current = districtPointsFromOfficialSchools.get(key) ?? [];

  current.push(point);
  districtPointsFromOfficialSchools.set(key, current);
});

const DISTRICT_FALLBACK_POINT_BY_NAME = new Map<string, { lat: number; lng: number }>();

districtPointsFromOfficialSchools.forEach((points, key) => {
  DISTRICT_FALLBACK_POINT_BY_NAME.set(key, averagePoints(points));
});

function getDistrictFallbackPoint(district: string) {
  return DISTRICT_FALLBACK_POINT_BY_NAME.get(collapseDistrictName(district)) ?? CITY_CENTER;
}

function createPublicPlaceAtDistrict(seed: Omit<PublicPlaceSeed, 'lat' | 'lng'>): Place {
  const point = getDistrictFallbackPoint(seed.district);

  return createPublicPlace({
    ...seed,
    lat: point.lat,
    lng: point.lng,
    coordinateStatus: seed.coordinateStatus ?? 'needs_review',
    coordinateBasis:
      seed.coordinateBasis ?? `${seed.district} 학교 좌표 평균을 사용한 임시 위치`,
  });
}

function createExtraPlace(seed: ExtraPlaceSeed): Place {
  const point = getDistrictFallbackPoint(seed.district);
  const regionName = getRegionName(seed.district);

  return {
    id: seed.id,
    name: seed.name,
    category: seed.category,
    subCategory: seed.subCategory,
    district: seed.district,
    districtKind: toDistrictKind(seed.district),
    adminDong: seed.adminDong,
    legalDong: seed.legalDong,
    regionName,
    address: seed.address,
    summary: seed.summary,
    highlight: seed.highlight,
    challenge: seed.challenge,
    grades: seed.grades ?? [3, 4],
    lat: point.lat,
    lng: point.lng,
    accent: CATEGORY_ACCENT[seed.category],
    tags: [regionName, seed.district, seed.subCategory, ...(seed.tags ?? [])].slice(0, 7),
    learnMoreUrl: seed.learnMoreUrl,
    mapQuery: seed.mapQuery ?? `${seed.name} ${seed.address}`,
    sourcePage: seed.sourcePage,
    sourceTitle: seed.sourceTitle,
    themes: [...new Set(seed.themes ?? [])],
    coordinateStatus: seed.coordinateStatus ?? 'needs_review',
    coordinateBasis: seed.coordinateBasis ?? `${seed.district} 대표 좌표로 임시 표시`,
    coordinateSourceUrl: seed.coordinateSourceUrl,
  };
}

const ADDITIONAL_NEIGHBORHOOD_OFFICES: Array<Omit<PublicPlaceSeed, 'lat' | 'lng'>> = [
  {
    id: 'place-seongsan-myeon-office',
    name: '성산면사무소',
    subCategory: '읍면사무소',
    district: '성산면',
    address: '강릉시 성산면',
    summary: '성산면 주민을 위한 민원과 생활 행정 서비스를 가까이에서 담당하는 면 행정기관이다.',
    highlight: '대관령권 생활권에서 학교, 마을, 관광지와 연결되는 면 단위 공공서비스를 살펴볼 수 있어요.',
    challenge: '면사무소가 우리 생활과 가장 자주 연결되는 일을 떠올려 보고 한 문장으로 정리해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/www/index.do',
    tags: ['민원', '생활행정', '면사무소'],
    sourcePage: '강릉시청 읍면동주민센터 안내',
    sourceTitle: '강릉시청',
  },
  {
    id: 'place-wangsan-myeon-office',
    name: '왕산면사무소',
    subCategory: '읍면사무소',
    district: '왕산면',
    address: '강릉시 왕산면',
    summary: '왕산면 주민의 생활 민원과 행정 업무를 처리하는 면 행정기관이다.',
    highlight: '산간 생활권에서 공공서비스가 어떻게 이어지는지 이해하기 좋은 기관이에요.',
    challenge: '왕산면 주민이 면사무소에서 도움받을 수 있는 일을 두 가지 이상 찾아보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/www/index.do',
    tags: ['민원', '생활행정', '면사무소'],
    sourcePage: '강릉시청 읍면동주민센터 안내',
    sourceTitle: '강릉시청',
  },
  {
    id: 'place-gujeong-myeon-office',
    name: '구정면사무소',
    subCategory: '읍면사무소',
    district: '구정면',
    address: '강릉시 구정면',
    summary: '구정면 주민의 민원과 복지, 마을 행정을 지원하는 면 행정기관이다.',
    highlight: '대관령권 남쪽 생활권에서 면사무소가 지역 생활 기반을 연결하는 모습을 볼 수 있어요.',
    challenge: '구정면사무소가 주민과 학교를 위해 할 수 있는 지원을 상상해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/www/index.do',
    tags: ['민원', '복지', '면사무소'],
    sourcePage: '강릉시청 읍면동주민센터 안내',
    sourceTitle: '강릉시청',
  },
  {
    id: 'place-sacheon-myeon-office',
    name: '사천면사무소',
    subCategory: '읍면사무소',
    district: '사천면',
    address: '강릉시 사천면',
    summary: '사천면 주민의 생활 민원과 행정 서비스를 담당하는 면 행정기관이다.',
    highlight: '주문진권 남쪽 생활권에서 행정기관이 마을과 바다 생활권을 어떻게 잇는지 볼 수 있어요.',
    challenge: '사천면 주민이 가장 자주 찾을 것 같은 행정 서비스를 생각해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/www/index.do',
    tags: ['민원', '행정', '면사무소'],
    sourcePage: '강릉시청 읍면동주민센터 안내',
    sourceTitle: '강릉시청',
  },
  {
    id: 'place-hongje-community-center',
    name: '홍제동주민센터',
    subCategory: '동주민센터',
    district: '홍제동',
    address: '강릉시 홍제동',
    summary: '홍제동 주민 가까이에서 생활 민원과 복지, 행정 업무를 담당하는 동 행정기관이다.',
    highlight: '강릉시청과 가까운 생활권에서 시청과 동주민센터의 역할 차이를 비교해 보기 좋아요.',
    challenge: '시청과 동주민센터가 맡는 일이 어떻게 다른지 비교해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/www/index.do',
    tags: ['주민센터', '민원', '복지'],
    sourcePage: '강릉시청 읍면동주민센터 안내',
    sourceTitle: '강릉시청',
  },
  {
    id: 'place-okcheon-community-center',
    name: '옥천동주민센터',
    subCategory: '동주민센터',
    district: '옥천동',
    address: '강릉시 옥천동',
    summary: '옥천동 주민의 생활 민원과 복지 서비스를 가깝게 지원하는 동 행정기관이다.',
    highlight: '교통과 주거가 만나는 생활권에서 주민센터가 어떤 역할을 하는지 살펴볼 수 있어요.',
    challenge: '옥천동 주민센터에서 해결할 수 있는 생활 민원을 떠올려 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/www/index.do',
    tags: ['주민센터', '행정', '생활민원'],
    sourcePage: '강릉시청 읍면동주민센터 안내',
    sourceTitle: '강릉시청',
  },
  {
    id: 'place-gyo1-community-center',
    name: '교1동주민센터',
    subCategory: '동주민센터',
    district: '교1동',
    address: '강릉시 교1동',
    summary: '교1동 주민을 위한 민원과 복지, 마을 행정을 담당하는 동 행정기관이다.',
    highlight: '학교와 주거지가 가까운 생활권에서 주민센터의 역할을 살펴보기에 좋아요.',
    challenge: '우리 학교 근처 주민센터가 학생과 가족에게 도움되는 점을 적어 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/www/index.do',
    tags: ['주민센터', '민원', '생활행정'],
    sourcePage: '강릉시청 읍면동주민센터 안내',
    sourceTitle: '강릉시청',
  },
  {
    id: 'place-gyo2-community-center',
    name: '교2동주민센터',
    subCategory: '동주민센터',
    district: '교2동',
    address: '강릉시 교2동',
    summary: '교2동 주민의 생활 민원과 복지 행정을 지원하는 동 행정기관이다.',
    highlight: '강릉역과 주거지 생활권에서 주민센터가 일상과 이어지는 모습을 볼 수 있어요.',
    challenge: '교2동 주민센터와 강릉역이 서로 가까운 이유를 생활 측면에서 생각해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/www/index.do',
    tags: ['주민센터', '생활행정', '복지'],
    sourcePage: '강릉시청 읍면동주민센터 안내',
    sourceTitle: '강릉시청',
  },
  {
    id: 'place-chodang-community-center',
    name: '초당동주민센터',
    subCategory: '동주민센터',
    district: '초당동',
    address: '강릉시 초당동',
    summary: '초당동 주민을 위한 민원과 복지, 마을 행정을 담당하는 동 행정기관이다.',
    highlight: '경포권 생활권에서 관광지와 주거지가 함께 있는 동네의 행정 수요를 떠올려 볼 수 있어요.',
    challenge: '초당동처럼 관광객이 많은 동네에서 주민센터가 신경 써야 할 점을 생각해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/www/index.do',
    tags: ['주민센터', '민원', '경포권'],
    sourcePage: '강릉시청 읍면동주민센터 안내',
    sourceTitle: '강릉시청',
  },
  {
    id: 'place-songjeong-community-center',
    name: '송정동주민센터',
    subCategory: '동주민센터',
    district: '송정동',
    address: '강릉시 송정동',
    summary: '송정동 주민의 생활 민원과 복지 행정을 가까이에서 지원하는 동 행정기관이다.',
    highlight: '항만과 해변이 있는 경포권 생활권에서 주민센터 역할을 연결해 볼 수 있어요.',
    challenge: '송정동 주민센터가 바다 가까운 동네에서 중요할 수 있는 이유를 적어 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/www/index.do',
    tags: ['주민센터', '복지', '해안생활권'],
    sourcePage: '강릉시청 읍면동주민센터 안내',
    sourceTitle: '강릉시청',
  },
  {
    id: 'place-naegok-community-center',
    name: '내곡동주민센터',
    subCategory: '동주민센터',
    district: '내곡동',
    address: '강릉시 내곡동',
    summary: '내곡동 주민의 생활 민원과 마을 행정을 담당하는 동 행정기관이다.',
    highlight: '학교와 주거단지가 있는 남부 생활권에서 주민센터 기능을 이해하기 좋아요.',
    challenge: '내곡동 주민센터에서 학교와 함께 할 수 있는 마을 활동을 떠올려 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/www/index.do',
    tags: ['주민센터', '민원', '생활행정'],
    sourcePage: '강릉시청 읍면동주민센터 안내',
    sourceTitle: '강릉시청',
  },
  {
    id: 'place-gangnam-community-center',
    name: '강남동주민센터',
    subCategory: '동주민센터',
    district: '강남동',
    address: '강릉시 강남동',
    summary: '강남동 주민의 복지와 생활 민원, 행정 서비스를 담당하는 동 행정기관이다.',
    highlight: '단오장과 남대천 생활권을 품은 지역 행정을 이해하는 데 도움이 돼요.',
    challenge: '강남동 주민센터가 강릉단오제 기간에 어떤 도움을 줄 수 있을지 상상해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/www/index.do',
    tags: ['주민센터', '복지', '남대천'],
    sourcePage: '강릉시청 읍면동주민센터 안내',
    sourceTitle: '강릉시청',
  },
  {
    id: 'place-seongdeok-community-center',
    name: '성덕동주민센터',
    subCategory: '동주민센터',
    district: '성덕동',
    address: '강릉시 성덕동',
    summary: '성덕동 주민의 민원과 복지, 생활 행정을 지원하는 동 행정기관이다.',
    highlight: '남부 생활권에서 주민센터가 생활 인프라를 잇는 거점이라는 점을 살펴볼 수 있어요.',
    challenge: '성덕동 주민센터가 주민에게 가까이 다가가려면 어떤 서비스가 필요할지 생각해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/www/index.do',
    tags: ['주민센터', '생활행정', '복지'],
    sourcePage: '강릉시청 읍면동주민센터 안내',
    sourceTitle: '강릉시청',
  },
  {
    id: 'place-gyeongpo-community-center',
    name: '경포동주민센터',
    subCategory: '동주민센터',
    district: '경포동',
    address: '강릉시 경포동',
    summary: '경포동 주민의 생활 민원과 복지, 마을 행정을 담당하는 동 행정기관이다.',
    highlight: '경포대와 해변 관광권을 품은 동네에서 주민센터의 역할을 떠올리기에 좋아요.',
    challenge: '주민이 많은 시기와 관광객이 많은 시기에 주민센터 역할이 어떻게 달라질지 생각해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/www/index.do',
    tags: ['주민센터', '민원', '경포권'],
    sourcePage: '강릉시청 읍면동주민센터 안내',
    sourceTitle: '강릉시청',
  },
];

const ADDITIONAL_FIRE_SUBSTATIONS: Array<Omit<PublicPlaceSeed, 'lat' | 'lng'>> = [
  {
    id: 'place-yucheon-119-safety-center',
    name: '유천119안전센터',
    subCategory: '119안전센터',
    district: '홍제동',
    address: '강릉시 선수촌로 64-28',
    summary: '강릉 남부 생활권의 화재, 구조, 구급 출동을 맡는 현장 대응 소방기관이다.',
    highlight: '소방서 본서와 달리 생활권 가까이에서 즉시 출동하는 안전센터의 역할을 이해할 수 있어요.',
    challenge: '119안전센터가 학교와 가장 가까운 안전 거점이 될 수 있는 이유를 생각해 보세요.',
    learnMoreUrl:
      'https://hc119.gwd.go.kr/fire/greetings/greetings_general/greetings_general_firestation/greetings_general_firestation_gangenung',
    tags: ['119', '화재대응', '구급'],
    sourcePage: '강릉소방서 일반현황',
    sourceTitle: '강릉소방서',
  },
  {
    id: 'place-okcheon-119-safety-center',
    name: '옥천119안전센터',
    subCategory: '119안전센터',
    district: '옥천동',
    address: '강릉시 용지로 139',
    summary: '도심 생활권의 화재와 구조, 구급 출동을 담당하는 현장 대응 소방기관이다.',
    highlight: '시내권에서 가까운 거리 출동이 중요한 이유를 생각해 보기 좋은 기관이에요.',
    challenge: '옥천119안전센터가 도심에서 중요할 수밖에 없는 이유를 적어 보세요.',
    learnMoreUrl:
      'https://hc119.gwd.go.kr/fire/greetings/greetings_general/greetings_general_firestation/greetings_general_firestation_gangenung',
    tags: ['119', '구조', '구급'],
    sourcePage: '강릉소방서 일반현황',
    sourceTitle: '강릉소방서',
  },
  {
    id: 'place-gyeongpo-119-safety-center',
    name: '경포119안전센터',
    subCategory: '119안전센터',
    district: '경포동',
    address: '강릉시 경포동',
    summary: '경포권 생활권과 관광지 인근의 화재, 구조, 구급 대응을 맡는 현장 소방기관이다.',
    highlight: '관광객이 많은 지역에서는 안전센터의 출동 준비가 왜 중요한지 생각해 볼 수 있어요.',
    challenge: '경포권에서 119안전센터가 특히 중요할 것 같은 상황을 떠올려 보세요.',
    learnMoreUrl:
      'https://hc119.gwd.go.kr/fire/greetings/greetings_general/greetings_general_firestation/greetings_general_firestation_gangenung',
    tags: ['119', '경포권', '현장출동'],
    sourcePage: '강릉소방서 일반현황',
    sourceTitle: '강릉소방서',
  },
  {
    id: 'place-naegok-119-safety-center',
    name: '내곡119안전센터',
    subCategory: '119안전센터',
    district: '내곡동',
    address: '강릉시 범일로 660',
    summary: '남부 생활권의 화재와 구조, 구급 대응을 맡는 현장 소방기관이다.',
    highlight: '주거지와 학교가 많은 지역에서 안전센터가 얼마나 가까운 출동 거점인지 알 수 있어요.',
    challenge: '내곡동 생활권에서 119안전센터가 자주 필요한 상황을 생각해 보세요.',
    learnMoreUrl:
      'https://hc119.gwd.go.kr/fire/greetings/greetings_general/greetings_general_firestation/greetings_general_firestation_gangenung',
    tags: ['119', '구급', '생활안전'],
    sourcePage: '강릉소방서 일반현황',
    sourceTitle: '강릉소방서',
  },
  {
    id: 'place-ponam-119-safety-center',
    name: '포남119안전센터',
    subCategory: '119안전센터',
    district: '포남2동',
    address: '강릉시 포남동',
    summary: '포남 생활권의 화재와 구조, 구급 출동을 담당하는 현장 소방기관이다.',
    highlight: '도심과 해안 생활권이 만나는 곳에서 빠른 출동 체계가 왜 필요한지 보여 줘요.',
    challenge: '포남119안전센터가 학교 주변 안전과 어떤 점에서 이어질지 생각해 보세요.',
    learnMoreUrl:
      'https://hc119.gwd.go.kr/fire/greetings/greetings_general/greetings_general_firestation/greetings_general_firestation_gangenung',
    tags: ['119', '화재대응', '도심생활권'],
    sourcePage: '강릉소방서 일반현황',
    sourceTitle: '강릉소방서',
  },
  {
    id: 'place-jumunjin-119-safety-center',
    name: '주문진119안전센터',
    subCategory: '119안전센터',
    district: '주문진읍',
    address: '강릉시 주문진읍 연주로 226',
    summary: '주문진읍과 연곡면 생활권의 화재, 구조, 구급 대응을 맡는 현장 소방기관이다.',
    highlight: '항구와 읍 생활권을 함께 담당하는 안전센터의 특징을 이해할 수 있어요.',
    challenge: '주문진119안전센터가 바닷가 생활권에서 특히 중요할 수 있는 이유를 생각해 보세요.',
    learnMoreUrl:
      'https://hc119.gwd.go.kr/fire/greetings/greetings_general/greetings_general_firestation/greetings_general_firestation_gangenung',
    tags: ['119', '주문진권', '현장출동'],
    sourcePage: '강릉소방서 일반현황',
    sourceTitle: '강릉소방서',
  },
  {
    id: 'place-okgye-119-safety-center',
    name: '옥계119안전센터',
    subCategory: '119안전센터',
    district: '옥계면',
    address: '강릉시 옥계면',
    summary: '정동진·옥계권 생활권의 화재와 구조, 구급 출동을 맡는 현장 소방기관이다.',
    highlight: '넓은 면 지역에서 안전센터가 거점 역할을 한다는 점을 생각해 볼 수 있어요.',
    challenge: '옥계119안전센터가 면 지역 주민에게 왜 꼭 필요한지 설명해 보세요.',
    learnMoreUrl:
      'https://hc119.gwd.go.kr/fire/greetings/greetings_general/greetings_general_firestation/greetings_general_firestation_gangenung',
    tags: ['119', '옥계면', '면지역안전'],
    sourcePage: '강릉소방서 일반현황',
    sourceTitle: '강릉소방서',
  },
  {
    id: 'place-jeongdong-119-unit',
    name: '정동119지역대',
    subCategory: '119지역대',
    district: '강동면',
    address: '강릉시 강동면 정동5길 21',
    summary: '정동진 일대 가까이에서 초기 화재 대응과 현장 출동을 담당하는 지역 소방 거점이다.',
    highlight: '본서와 안전센터보다 더 가까운 현장 거점이 필요한 이유를 지역대에서 찾아볼 수 있어요.',
    challenge: '정동119지역대가 해안 관광지 가까이에 있는 이유를 생활 안전과 연결해 보세요.',
    learnMoreUrl:
      'https://hc119.gwd.go.kr/fire/greetings/greetings_general/greetings_general_firestation/greetings_general_firestation_gangenung',
    tags: ['119', '정동진', '지역대'],
    sourcePage: '강릉소방서 일반현황',
    sourceTitle: '강릉소방서',
  },
];

const ADDITIONAL_POLICE_UNITS: Array<Omit<PublicPlaceSeed, 'lat' | 'lng'>> = [
  {
    id: 'place-gangneung-jungbu-police-box',
    name: '중부지구대',
    subCategory: '지구대',
    district: '교1동',
    address: '강원특별자치도 강릉시 용지로 172',
    summary: '강릉 도심권의 순찰과 112 신고 대응, 생활안전 활동을 맡는 지역 경찰 거점이다.',
    highlight: '학교와 상가, 주거지가 함께 있는 중심 생활권에서 지구대의 역할을 살펴볼 수 있어요.',
    challenge: '지구대가 경찰서와 어떻게 역할을 나누는지 생활 속 예를 들어 정리해 보세요.',
    learnMoreUrl: 'https://www.gwpolice.go.kr/gn/sub05/sub05_01_05.jsp',
    tags: ['112', '순찰', '도심권'],
    sourcePage: '지구대안내',
    sourceTitle: '강릉경찰서',
  },
  {
    id: 'place-gangneung-dongbu-police-box',
    name: '동부지구대',
    subCategory: '지구대',
    district: '송정동',
    address: '강원특별자치도 강릉시 경강로 2439',
    summary: '강릉 동부 생활권의 치안과 교통, 신고 대응을 맡는 지역 경찰 거점이다.',
    highlight: '바닷가와 주거지, 학교가 만나는 생활권에서 지구대가 맡는 일을 이해할 수 있어요.',
    challenge: '동부 생활권에서 지구대가 특히 중요할 것 같은 상황을 떠올려 보세요.',
    learnMoreUrl: 'https://www.gwpolice.go.kr/gn/sub05/sub05_01_05.jsp',
    tags: ['112', '생활안전', '동부권'],
    sourcePage: '지구대안내',
    sourceTitle: '강릉경찰서',
  },
  {
    id: 'place-gangneung-seobu-police-box',
    name: '서부지구대',
    subCategory: '지구대',
    district: '교1동',
    address: '강원특별자치도 강릉시 하슬라로 223',
    summary: '강릉 서부 생활권의 순찰과 신고 대응을 맡는 지역 경찰 기관이다.',
    highlight: '주거지 중심 생활권에서 지구대가 주민과 가장 가까운 안전기관이라는 점을 보여 줘요.',
    challenge: '서부지구대가 학교와 마을을 위해 할 수 있는 일을 생각해 보세요.',
    learnMoreUrl: 'https://www.gwpolice.go.kr/gn/sub05/sub05_01_05.jsp',
    tags: ['112', '순찰', '서부권'],
    sourcePage: '지구대안내',
    sourceTitle: '강릉경찰서',
  },
  {
    id: 'place-gangneung-nambu-police-box',
    name: '남부지구대',
    subCategory: '지구대',
    district: '강남동',
    address: '강원특별자치도 강릉시 임영로 74',
    summary: '강릉 남부권 주민 생활과 교통 안전을 가까이에서 지원하는 지구대다.',
    highlight: '학교와 주거지가 많은 남부 생활권에서 지구대가 왜 중요한지 이해할 수 있어요.',
    challenge: '남부지구대가 자주 출동할 것 같은 생활 속 상황을 두 가지 적어 보세요.',
    learnMoreUrl: 'https://www.gwpolice.go.kr/gn/sub05/sub05_01_05.jsp',
    tags: ['112', '강남권', '교통안전'],
    sourcePage: '지구대안내',
    sourceTitle: '강릉경찰서',
  },
  {
    id: 'place-gangneung-bukbu-police-box',
    name: '북부지구대',
    subCategory: '지구대',
    district: '주문진읍',
    address: '강원특별자치도 강릉시 주문진읍 주문로 130',
    summary: '주문진권 주민과 관광객의 안전을 담당하는 북부권 지구대다.',
    highlight: '읍 생활권과 항구 생활권이 만나는 곳에서 지구대가 어떤 일을 맡는지 살펴볼 수 있어요.',
    challenge: '북부지구대가 바닷가 생활권에서 중요한 이유를 정리해 보세요.',
    learnMoreUrl: 'https://www.gwpolice.go.kr/gn/sub05/sub05_01_05.jsp',
    tags: ['112', '주문진권', '관광안전'],
    sourcePage: '지구대안내',
    sourceTitle: '강릉경찰서',
  },
  {
    id: 'place-gangdong-police-substation',
    name: '강동파출소',
    subCategory: '파출소',
    district: '강동면',
    address: '강원특별자치도 강릉시 강동면 와천로 468-4',
    summary: '강동면 주민의 생활안전과 신고 대응을 담당하는 면 지역 경찰 기관이다.',
    highlight: '넓은 면 지역에서는 파출소가 주민과 가장 가까운 치안 거점이라는 점을 보여 줘요.',
    challenge: '파출소와 지구대가 서로 비슷한 점과 다른 점을 비교해 보세요.',
    learnMoreUrl: 'https://www.gwpolice.go.kr/gn/sub05/sub05_01_05.jsp',
    tags: ['파출소', '면 지역', '생활안전'],
    sourcePage: '지구대안내',
    sourceTitle: '강릉경찰서',
  },
  {
    id: 'place-okgye-police-substation',
    name: '옥계파출소',
    subCategory: '파출소',
    district: '옥계면',
    address: '강원특별자치도 강릉시 옥계면 현내시장길 26',
    summary: '옥계면 주민의 생활안전과 신고 대응을 맡는 동해안 면 지역 파출소다.',
    highlight: '시장과 주거지, 면 생활권이 만나는 곳에서 파출소의 역할을 이해할 수 있어요.',
    challenge: '옥계파출소가 주민에게 꼭 필요한 이유를 우리 생활과 연결해 보세요.',
    learnMoreUrl: 'https://www.gwpolice.go.kr/gn/sub05/sub05_01_05.jsp',
    tags: ['파출소', '옥계면', '동해안'],
    sourcePage: '지구대안내',
    sourceTitle: '강릉경찰서',
  },
  {
    id: 'place-seongsan-security-center',
    name: '성산치안센터',
    subCategory: '치안센터',
    district: '성산면',
    address: '강원특별자치도 강릉시 성산면 구산길 54',
    summary: '성산면 주민 가까이에서 민원 안내와 지역 치안 지원을 돕는 생활권 치안 거점이다.',
    highlight: '치안센터는 지구대나 파출소보다 더 생활 가까이에서 주민을 만나는 경찰 공간이에요.',
    challenge: '성산치안센터 같은 작은 치안 거점이 왜 필요한지 이야기해 보세요.',
    learnMoreUrl: 'https://www.gwpolice.go.kr/gn/sub05/sub05_01_05.jsp',
    tags: ['치안센터', '면 지역', '생활권'],
    sourcePage: '지구대안내',
    sourceTitle: '강릉경찰서',
  },
  {
    id: 'place-gyeongpo-security-center',
    name: '경포치안센터',
    subCategory: '치안센터',
    district: '경포동',
    address: '강원특별자치도 강릉시 해안로 498',
    summary: '경포 관광지와 해안 생활권의 안전을 가까이에서 지원하는 치안센터다.',
    highlight: '관광객이 많은 지역에서는 치안센터가 생활 안전과 안내 역할을 함께 맡는다는 점을 알 수 있어요.',
    challenge: '경포치안센터가 관광지에서 중요한 이유를 찾아보세요.',
    learnMoreUrl: 'https://www.gwpolice.go.kr/gn/sub05/sub05_01_05.jsp',
    tags: ['치안센터', '경포', '관광안전'],
    sourcePage: '지구대안내',
    sourceTitle: '강릉경찰서',
  },
];

const ADDITIONAL_HEALTH_FACILITIES: Array<Omit<PublicPlaceSeed, 'lat' | 'lng'>> = [
  {
    id: 'place-seongsan-health-subcenter',
    name: '성산보건지소',
    subCategory: '보건지소',
    district: '성산면',
    address: '강원특별자치도 강릉시 성산면 구산길 20',
    summary: '성산면 주민의 진료와 예방보건, 건강 상담을 돕는 면 지역 보건기관이다.',
    highlight: '보건지소는 본소보다 생활 가까이에서 건강 서비스를 연결해 주는 기관이에요.',
    challenge: '성산보건지소에서 할 수 있는 일을 가족 생활과 연결해 써 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/phc/index.do',
    tags: ['보건지소', '성산면', '건강상담'],
    sourcePage: '보건소 및 지소 찾아오시는길',
    sourceTitle: '강릉시보건소',
  },
  {
    id: 'place-sacheon-health-subcenter',
    name: '사천보건지소',
    subCategory: '보건지소',
    district: '사천면',
    address: '강원특별자치도 강릉시 사천면 미노길 46',
    summary: '사천면 주민을 위한 예방보건과 건강 상담, 생활권 진료를 맡는 보건지소다.',
    highlight: '면 지역에서도 가까운 곳에서 건강 서비스를 받을 수 있게 돕는 거점이에요.',
    challenge: '사천보건지소가 학교와 마을에 어떤 도움을 줄 수 있을지 생각해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/phc/index.do',
    tags: ['보건지소', '사천면', '예방보건'],
    sourcePage: '보건소 및 지소 찾아오시는길',
    sourceTitle: '강릉시보건소',
  },
  {
    id: 'place-gujeong-health-subcenter',
    name: '구정보건지소',
    subCategory: '보건지소',
    district: '구정면',
    address: '강원특별자치도 강릉시 구정면 구정중앙로 188',
    summary: '구정면 주민의 건강 상담과 예방보건 서비스를 담당하는 생활권 보건기관이다.',
    highlight: '넓은 농촌 생활권에서 보건지소가 건강 안전망이 되는 이유를 살펴볼 수 있어요.',
    challenge: '구정보건지소가 우리 지역 주민에게 필요한 이유를 정리해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/phc/index.do',
    tags: ['보건지소', '구정면', '건강안전'],
    sourcePage: '보건소 및 지소 찾아오시는길',
    sourceTitle: '강릉시보건소',
  },
  {
    id: 'place-wangsan-health-subcenter',
    name: '왕산보건지소',
    subCategory: '보건지소',
    district: '왕산면',
    address: '강원특별자치도 강릉시 왕산면 백두대간로 1993',
    summary: '왕산면 주민에게 예방보건과 건강 상담을 제공하는 면 지역 보건지소다.',
    highlight: '산간 면 지역에서 가까운 의료·보건 거점이 얼마나 중요한지 보여 줘요.',
    challenge: '왕산보건지소가 필요한 이유를 거리와 생활 편의 관점에서 설명해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/phc/index.do',
    tags: ['보건지소', '왕산면', '산간지역'],
    sourcePage: '보건소 및 지소 찾아오시는길',
    sourceTitle: '강릉시보건소',
  },
  {
    id: 'place-okgye-health-subcenter',
    name: '옥계보건지소',
    subCategory: '보건지소',
    district: '옥계면',
    address: '강원특별자치도 강릉시 옥계면 현내시장길 115',
    summary: '옥계면 주민의 건강 상담과 예방보건을 맡는 동해안 면 지역 보건지소다.',
    highlight: '보건지소는 본소와 연결되면서도 주민이 더 쉽게 찾아갈 수 있는 생활 건강 거점이에요.',
    challenge: '옥계보건지소에서 할 수 있는 건강 서비스를 떠올려 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/phc/index.do',
    tags: ['보건지소', '옥계면', '동해안'],
    sourcePage: '보건소 및 지소 찾아오시는길',
    sourceTitle: '강릉시보건소',
  },
  {
    id: 'place-east-health-support-center',
    name: '동부건강생활지원센터',
    subCategory: '건강생활지원센터',
    district: '포남1동',
    address: '강원특별자치도 강릉시 강릉대로313번길 6',
    summary: '동부 생활권 주민의 만성질환 예방과 건강 프로그램을 지원하는 도시형 건강 거점이다.',
    highlight: '건강생활지원센터는 질병 치료보다 예방과 생활 습관 관리를 돕는 데 강점이 있어요.',
    challenge: '보건소와 건강생활지원센터의 공통점과 차이점을 비교해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/phc/index.do',
    tags: ['건강생활지원센터', '포남권', '예방건강'],
    sourcePage: '보건소 및 지소 찾아오시는길',
    sourceTitle: '강릉시보건소',
  },
  {
    id: 'place-south-health-support-center',
    name: '남부건강생활지원센터',
    subCategory: '건강생활지원센터',
    district: '성덕동',
    address: '강원특별자치도 강릉시 입암로 63',
    summary: '남부 생활권 주민의 건강 증진 프로그램과 상담을 맡는 건강생활지원센터다.',
    highlight: '집 가까운 곳에서 건강 습관을 관리하도록 돕는 생활밀착형 보건기관이에요.',
    challenge: '남부건강생활지원센터에서 해보면 좋을 건강 활동을 떠올려 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/phc/index.do',
    tags: ['건강생활지원센터', '성덕동', '건강증진'],
    sourcePage: '보건소 및 지소 찾아오시는길',
    sourceTitle: '강릉시보건소',
  },
  {
    id: 'place-west-health-support-center',
    name: '서부건강생활지원센터',
    subCategory: '건강생활지원센터',
    district: '경포동',
    adminDong: '경포동',
    legalDong: '유천동',
    address: '강원특별자치도 강릉시 선수촌로 139',
    summary: '서부 생활권 주민의 건강 상담과 예방 프로그램을 운영하는 건강생활지원센터다.',
    highlight: '도시 생활권에서도 동네 가까이에서 건강교육과 상담을 받을 수 있다는 점을 보여 줘요.',
    challenge: '서부건강생활지원센터가 보건소 본소와 어떤 점에서 역할을 나누는지 생각해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/phc/index.do',
    tags: ['건강생활지원센터', '홍제동', '예방건강'],
    sourcePage: '보건소 및 지소 찾아오시는길',
    sourceTitle: '강릉시보건소',
  },
];

const ADDITIONAL_HEALTH_CLINICS: Array<Omit<PublicPlaceSeed, 'lat' | 'lng'>> = [
  {
    id: 'place-bogwang-health-clinic',
    name: '보광보건진료소',
    subCategory: '보건진료소',
    district: '성산면',
    address: '강릉시 성산면 보현길 22-2',
    summary: '보광리와 주변 마을 주민의 기본 진료와 건강 상담을 돕는 작은 보건기관이다.',
    highlight: '보건진료소는 마을 가까이에서 주민 건강을 살피는 생활 건강 거점이에요.',
    challenge: '보건진료소가 큰 병원보다 마을 가까이에 있어 좋은 점을 생각해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/phc/contents.do?key=5949',
    tags: ['보건진료소', '성산면', '마을건강'],
    sourcePage: '보건진료소',
    sourceTitle: '강릉시보건소',
  },
  {
    id: 'place-godan-health-clinic',
    name: '고단보건진료소',
    subCategory: '보건진료소',
    district: '왕산면',
    address: '강릉시 왕산면 왕산로 70',
    summary: '고단리와 주변 산간 마을 주민의 건강 상담과 진료를 돕는 보건진료소다.',
    highlight: '산 가까운 마을에서는 가까운 보건진료소가 중요한 건강 안전망이 돼요.',
    challenge: '산간 마을에서 보건진료소가 필요한 까닭을 거리와 생활 모습으로 설명해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/phc/contents.do?key=5949',
    tags: ['보건진료소', '왕산면', '산간마을'],
    sourcePage: '보건진료소',
    sourceTitle: '강릉시보건소',
  },
  {
    id: 'place-daegi-health-clinic',
    name: '대기보건진료소',
    subCategory: '보건진료소',
    district: '왕산면',
    address: '강릉시 왕산면 왕산로 1324-4',
    summary: '대기리 일대 주민의 기본 진료와 건강 관리를 맡는 산간 마을 보건진료소다.',
    highlight: '넓은 면 지역에서는 보건기관이 여러 마을에 나뉘어 있는 까닭을 살펴볼 수 있어요.',
    challenge: '왕산면에 보건진료소가 여러 곳 필요한 이유를 지도에서 찾아보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/phc/contents.do?key=5949',
    tags: ['보건진료소', '왕산면', '대기리'],
    sourcePage: '보건진료소',
    sourceTitle: '강릉시보건소',
  },
  {
    id: 'place-jeongdong-health-clinic',
    name: '정동보건진료소',
    subCategory: '보건진료소',
    district: '강동면',
    address: '강릉시 강동면 헌화로 1054',
    summary: '정동진과 주변 해안 마을 주민의 건강 상담과 진료를 돕는 보건진료소다.',
    highlight: '해안 관광지와 마을 생활이 함께 있는 곳에서 보건기관의 역할을 생각해 볼 수 있어요.',
    challenge: '관광객이 많은 마을에서 보건진료소가 왜 필요할지 이야기해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/phc/contents.do?key=5949',
    tags: ['보건진료소', '강동면', '정동진'],
    sourcePage: '보건진료소',
    sourceTitle: '강릉시보건소',
  },
  {
    id: 'place-imgok-health-clinic',
    name: '임곡보건진료소',
    subCategory: '보건진료소',
    district: '강동면',
    address: '강릉시 강동면 임곡로 738',
    summary: '임곡리와 주변 마을 주민의 기본 진료와 건강 상담을 맡는 보건진료소다.',
    highlight: '면 지역 안에서도 마을 위치에 따라 가까운 보건기관이 달라질 수 있어요.',
    challenge: '임곡보건진료소와 강동보건지소의 위치를 비교해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/phc/contents.do?key=5949',
    tags: ['보건진료소', '강동면', '임곡리'],
    sourcePage: '보건진료소',
    sourceTitle: '강릉시보건소',
  },
  {
    id: 'place-namyang-health-clinic',
    name: '남양보건진료소',
    subCategory: '보건진료소',
    district: '옥계면',
    address: '강릉시 옥계면 옥계로 712-2',
    summary: '남양리와 주변 마을 주민의 건강을 가까이에서 돌보는 보건진료소다.',
    highlight: '동해안 남쪽 마을에서 공공 보건 서비스가 어떻게 이어지는지 볼 수 있어요.',
    challenge: '옥계면 마을들이 넓게 퍼져 있을 때 보건진료소가 필요한 이유를 생각해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/phc/contents.do?key=5949',
    tags: ['보건진료소', '옥계면', '마을건강'],
    sourcePage: '보건진료소',
    sourceTitle: '강릉시보건소',
  },
  {
    id: 'place-sangye-health-clinic',
    name: '산계보건진료소',
    subCategory: '보건진료소',
    district: '옥계면',
    address: '강릉시 옥계면 산계길 952-1',
    summary: '산계리와 주변 마을 주민의 진료와 건강 상담을 맡는 보건진료소다.',
    highlight: '산 가까운 옥계면 마을에서 가까운 건강 거점의 필요성을 살펴볼 수 있어요.',
    challenge: '산계보건진료소가 옥계보건지소와 떨어져 있는 까닭을 지도에서 찾아보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/phc/contents.do?key=5949',
    tags: ['보건진료소', '옥계면', '산계리'],
    sourcePage: '보건진료소',
    sourceTitle: '강릉시보건소',
  },
  {
    id: 'place-sacheonjin-health-clinic',
    name: '사천진보건진료소',
    subCategory: '보건진료소',
    district: '사천면',
    address: '강릉시 사천면 진리항구2길 16',
    summary: '사천항 주변 마을 주민의 건강 상담과 진료를 돕는 해안 마을 보건진료소다.',
    highlight: '항구와 해안 마을 생활에서 건강 기관이 가까이 있어야 하는 이유를 생각해 볼 수 있어요.',
    challenge: '바닷가 마을 주민에게 필요한 건강 서비스는 무엇일까요?',
    learnMoreUrl: 'https://www.gn.go.kr/phc/contents.do?key=5949',
    tags: ['보건진료소', '사천면', '해안마을'],
    sourcePage: '보건진료소',
    sourceTitle: '강릉시보건소',
  },
  {
    id: 'place-samsan-health-clinic',
    name: '삼산보건진료소',
    subCategory: '보건진료소',
    district: '연곡면',
    address: '강릉시 연곡면 삼산길 3',
    summary: '삼산리와 주변 산골 마을 주민의 기본 진료와 건강 상담을 맡는 보건진료소다.',
    highlight: '연곡면 산간 마을에서도 공공 보건 서비스가 이어지는 모습을 살펴볼 수 있어요.',
    challenge: '삼산보건진료소가 산 가까운 마을에 있는 까닭을 생활 모습과 연결해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/phc/contents.do?key=5949',
    tags: ['보건진료소', '연곡면', '산골마을'],
    sourcePage: '보건진료소',
    sourceTitle: '강릉시보건소',
  },
];

const ADDITIONAL_POST_OFFICES: Array<Omit<PublicPlaceSeed, 'lat' | 'lng'>> = [
  {
    id: 'place-catholic-kwandong-postal-agency',
    name: '가톨릭관동대학교우편취급국',
    subCategory: '우체국',
    district: '내곡동',
    address: '강릉시 범일로579번길 24',
    summary: '가톨릭관동대학교 안에서 우편 서비스를 이용할 수 있는 우편취급국이다.',
    highlight: '학교와 지역 생활이 우편 서비스로 연결되는 모습을 살펴볼 수 있어요.',
    challenge: '대학교 안에 우편취급국이 있으면 학생과 주민에게 어떤 점이 편리할까요?',
    learnMoreUrl: 'https://postman.koreapost.go.kr/210/subIndex/3617.do',
    tags: ['우편취급국', '대학교', '우편'],
    sourcePage: '관할우체국',
    sourceTitle: '강릉우체국',
  },
  {
    id: 'place-gyodong-post-office',
    name: '강릉교동우체국',
    subCategory: '우체국',
    district: '교1동',
    address: '강릉시 하슬라로 114',
    summary: '교동 생활권의 편지, 소포, 금융 서비스를 담당하는 우체국이다.',
    highlight: '아파트와 학교가 많은 동네에서 우체국이 생활 서비스를 돕는 모습을 볼 수 있어요.',
    challenge: '교동 주민이 우체국을 찾는 상황을 두 가지 떠올려 보세요.',
    learnMoreUrl: 'https://postman.koreapost.go.kr/210/subIndex/3617.do',
    tags: ['우편', '소포', '교동'],
    sourcePage: '관할우체국',
    sourceTitle: '강릉우체국',
  },
  {
    id: 'place-gyori-postal-agency',
    name: '강릉교리취급국',
    subCategory: '우체국',
    district: '교1동',
    adminDong: '교1동',
    legalDong: '교동',
    address: '강릉시 화부산로 10',
    summary: '교동 주민이 가까이에서 우편 업무를 볼 수 있는 우편취급국이다.',
    highlight: '큰 우체국뿐 아니라 작은 취급국도 생활 가까이에서 우편을 이어 줘요.',
    challenge: '우체국과 우편취급국이 함께 있으면 좋은 점을 생각해 보세요.',
    learnMoreUrl: 'https://postman.koreapost.go.kr/210/subIndex/3617.do',
    tags: ['우편취급국', '교동', '생활서비스'],
    sourcePage: '관할우체국',
    sourceTitle: '강릉우체국',
  },
  {
    id: 'place-gyohang-postal-agency',
    name: '강릉교항우편취급국',
    subCategory: '우체국',
    district: '주문진읍',
    address: '강릉시 주문진읍 매맥이아랫길 4',
    summary: '주문진 교항리 생활권의 우편 서비스를 맡는 우편취급국이다.',
    highlight: '항구와 시장이 있는 북부 생활권에서도 우편 서비스가 이어지는 모습을 볼 수 있어요.',
    challenge: '항구 마을에서 소포와 편지가 왜 자주 오갈지 생각해 보세요.',
    learnMoreUrl: 'https://postman.koreapost.go.kr/210/subIndex/3617.do',
    tags: ['우편취급국', '주문진', '항구생활권'],
    sourcePage: '관할우체국',
    sourceTitle: '강릉우체국',
  },
  {
    id: 'place-gusan-post-office',
    name: '강릉구산우체국',
    subCategory: '우체국',
    district: '성산면',
    address: '강릉시 성산면 구산길 27',
    summary: '성산면 구산리와 주변 마을의 우편 서비스를 담당하는 우체국이다.',
    highlight: '면 지역에서도 우체국이 마을과 다른 지역을 이어 주는 역할을 해요.',
    challenge: '성산면처럼 넓은 지역에서 우체국이 필요한 까닭을 설명해 보세요.',
    learnMoreUrl: 'https://postman.koreapost.go.kr/210/subIndex/3617.do',
    tags: ['우편', '성산면', '면지역'],
    sourcePage: '관할우체국',
    sourceTitle: '강릉우체국',
  },
  {
    id: 'place-noamdong-post-office',
    name: '강릉노암동우체국',
    subCategory: '우체국',
    district: '강남동',
    address: '강릉시 율곡로 2750',
    summary: '노암동과 강남동 생활권의 우편과 금융 서비스를 돕는 우체국이다.',
    highlight: '주거지와 시장, 학교가 가까운 곳에서 우체국의 생활 역할을 살펴볼 수 있어요.',
    challenge: '노암동우체국 주변 생활권에서 우체국이 필요한 순간을 찾아보세요.',
    learnMoreUrl: 'https://postman.koreapost.go.kr/210/subIndex/3617.do',
    tags: ['우편', '노암동', '강남동'],
    sourcePage: '관할우체국',
    sourceTitle: '강릉우체국',
  },
  {
    id: 'place-dongbu-postal-agency',
    name: '강릉동부우편취급국',
    subCategory: '우체국',
    district: '포남1동',
    address: '강릉시 경강로2323번길 13',
    summary: '포남동 동부 생활권에서 우편 업무를 돕는 우편취급국이다.',
    highlight: '동네 안의 작은 우편 거점이 주민 생활을 편리하게 해 줘요.',
    challenge: '집 가까운 우편취급국과 큰 우체국의 역할을 비교해 보세요.',
    learnMoreUrl: 'https://postman.koreapost.go.kr/210/subIndex/3617.do',
    tags: ['우편취급국', '포남동', '생활서비스'],
    sourcePage: '관할우체국',
    sourceTitle: '강릉우체국',
  },
  {
    id: 'place-sacheon-post-office',
    name: '강릉사천우체국',
    subCategory: '우체국',
    district: '사천면',
    address: '강릉시 사천면 미노길 65',
    summary: '사천면 주민의 편지, 소포, 금융 서비스를 맡는 우체국이다.',
    highlight: '바닷가와 농촌 생활권이 함께 있는 사천면의 연결 거점을 살펴볼 수 있어요.',
    challenge: '사천면에서 우체국이 마을과 도시를 어떻게 이어 줄까요?',
    learnMoreUrl: 'https://postman.koreapost.go.kr/210/subIndex/3617.do',
    tags: ['우편', '사천면', '주문진권'],
    sourcePage: '관할우체국',
    sourceTitle: '강릉우체국',
  },
  {
    id: 'place-okcheondong-postal-agency',
    name: '강릉옥천동취급국',
    subCategory: '우체국',
    district: '옥천동',
    address: '강릉시 동부시장3길 4',
    summary: '옥천동 시장 주변 생활권의 우편 업무를 지원하는 우편취급국이다.',
    highlight: '시장 가까이에 있는 우편취급국을 통해 생활 서비스가 모이는 모습을 볼 수 있어요.',
    challenge: '시장 근처에 우편취급국이 있으면 어떤 사람들이 편리할까요?',
    learnMoreUrl: 'https://postman.koreapost.go.kr/210/subIndex/3617.do',
    tags: ['우편취급국', '옥천동', '시장'],
    sourcePage: '관할우체국',
    sourceTitle: '강릉우체국',
  },
  {
    id: 'place-gangneung-wonju-univ-postal-agency',
    name: '강릉원주대학교우편취급국',
    subCategory: '우체국',
    district: '경포동',
    address: '강릉시 죽헌길 7',
    summary: '강릉원주대학교 안에서 우편 서비스를 제공하는 우편취급국이다.',
    highlight: '학교, 연구, 지역 생활이 우편과 소포로 연결되는 모습을 생각해 볼 수 있어요.',
    challenge: '대학교 안에서 오갈 것 같은 우편물은 무엇일까요?',
    learnMoreUrl: 'https://postman.koreapost.go.kr/210/subIndex/3617.do',
    tags: ['우편취급국', '대학교', '경포권'],
    sourcePage: '관할우체국',
    sourceTitle: '강릉우체국',
  },
  {
    id: 'place-ibamdong-postal-agency',
    name: '강릉입암동취급국',
    subCategory: '우체국',
    district: '성덕동',
    address: '강릉시 월대산로 15',
    summary: '입암동 주민이 가까이에서 우편 업무를 볼 수 있는 우편취급국이다.',
    highlight: '아파트와 주거지가 많은 생활권에서 작은 우편 거점의 역할을 볼 수 있어요.',
    challenge: '우편취급국이 주민 생활을 어떻게 편리하게 하는지 예를 들어 보세요.',
    learnMoreUrl: 'https://postman.koreapost.go.kr/210/subIndex/3617.do',
    tags: ['우편취급국', '입암동', '성덕동'],
    sourcePage: '관할우체국',
    sourceTitle: '강릉우체국',
  },
  {
    id: 'place-jungangdong-post-office',
    name: '강릉중앙동우체국',
    subCategory: '우체국',
    district: '중앙동',
    address: '강릉시 경강로 2046',
    summary: '강릉 원도심 생활권의 우편과 금융 서비스를 맡는 우체국이다.',
    highlight: '시장과 옛 도심 가까이에 있는 우체국을 통해 원도심 생활을 살펴볼 수 있어요.',
    challenge: '원도심에 우체국이 필요한 까닭을 시장, 가게, 주민 생활과 연결해 보세요.',
    learnMoreUrl: 'https://postman.koreapost.go.kr/210/subIndex/3617.do',
    tags: ['우편', '중앙동', '원도심'],
    sourcePage: '관할우체국',
    sourceTitle: '강릉우체국',
  },
  {
    id: 'place-gyeongpodae-post-office',
    name: '경포대우체국',
    subCategory: '우체국',
    district: '경포동',
    address: '강릉시 해안로 505',
    summary: '경포 해안 생활권의 우편 서비스를 담당하는 우체국이다.',
    highlight: '관광지와 해안 마을 가까이에서 우체국이 어떤 역할을 하는지 볼 수 있어요.',
    challenge: '관광객이 많은 곳의 우체국은 어떤 일을 더 많이 할까요?',
    learnMoreUrl: 'https://postman.koreapost.go.kr/210/subIndex/3617.do',
    tags: ['우편', '경포', '해안생활권'],
    sourcePage: '관할우체국',
    sourceTitle: '강릉우체국',
  },
  {
    id: 'place-gujeong-post-office',
    name: '구정우체국',
    subCategory: '우체국',
    district: '구정면',
    address: '강릉시 구정면 구정중앙로 227',
    summary: '구정면 주민의 우편과 금융 서비스를 가까이에서 돕는 우체국이다.',
    highlight: '농촌 생활권에서 우체국이 마을과 도시를 연결하는 모습을 이해할 수 있어요.',
    challenge: '구정면 주민이 우체국에서 도움받을 수 있는 일을 찾아보세요.',
    learnMoreUrl: 'https://postman.koreapost.go.kr/210/subIndex/3617.do',
    tags: ['우편', '구정면', '농촌생활권'],
    sourcePage: '관할우체국',
    sourceTitle: '강릉우체국',
  },
  {
    id: 'place-yeongok-post-office',
    name: '연곡우체국',
    subCategory: '우체국',
    district: '연곡면',
    address: '강릉시 연곡면 진고개로 2726-8',
    summary: '연곡면 주민의 우편과 생활 서비스를 담당하는 우체국이다.',
    highlight: '북부 생활권에서 우체국이 마을과 다른 지역을 이어 주는 모습을 볼 수 있어요.',
    challenge: '연곡면 우체국이 산과 바다 가까운 마을 생활과 어떻게 이어질까요?',
    learnMoreUrl: 'https://postman.koreapost.go.kr/210/subIndex/3617.do',
    tags: ['우편', '연곡면', '북부생활권'],
    sourcePage: '관할우체국',
    sourceTitle: '강릉우체국',
  },
  {
    id: 'place-okgye-post-office',
    name: '옥계우체국',
    subCategory: '우체국',
    district: '옥계면',
    address: '강릉시 옥계면 현내시장길 100',
    summary: '옥계면 주민의 편지, 소포, 금융 서비스를 맡는 우체국이다.',
    highlight: '강릉 남쪽 해안 생활권에서 우편 서비스가 어떻게 이어지는지 살펴볼 수 있어요.',
    challenge: '옥계면처럼 시내와 떨어진 곳에서 우체국이 중요한 까닭은 무엇일까요?',
    learnMoreUrl: 'https://postman.koreapost.go.kr/210/subIndex/3617.do',
    tags: ['우편', '옥계면', '해안생활권'],
    sourcePage: '관할우체국',
    sourceTitle: '강릉우체국',
  },
  {
    id: 'place-wangsan-post-office',
    name: '왕산우체국',
    subCategory: '우체국',
    district: '왕산면',
    address: '강릉시 왕산면 백두대간로 1993',
    summary: '왕산면 산간 생활권의 우편과 금융 서비스를 맡는 우체국이다.',
    highlight: '산 가까운 마을에서 우체국이 생활 연결망이 되는 모습을 볼 수 있어요.',
    challenge: '왕산면 우체국이 주민에게 가까이 있어야 하는 까닭을 말해 보세요.',
    learnMoreUrl: 'https://postman.koreapost.go.kr/210/subIndex/3617.do',
    tags: ['우편', '왕산면', '산간마을'],
    sourcePage: '관할우체국',
    sourceTitle: '강릉우체국',
  },
  {
    id: 'place-jeongdong-post-office',
    name: '정동우체국',
    subCategory: '우체국',
    district: '강동면',
    address: '강릉시 강동면 헌화로 1085-1',
    summary: '정동진 해안 생활권의 우편 서비스를 담당하는 우체국이다.',
    highlight: '관광지와 마을이 함께 있는 정동진에서 우편 서비스가 필요한 이유를 생각해 볼 수 있어요.',
    challenge: '정동진에서 오갈 것 같은 편지나 소포를 상상해 보세요.',
    learnMoreUrl: 'https://postman.koreapost.go.kr/210/subIndex/3617.do',
    tags: ['우편', '정동진', '강동면'],
    sourcePage: '관할우체국',
    sourceTitle: '강릉우체국',
  },
];

const ADDITIONAL_PUBLIC_SPORTS_FACILITIES: Array<Omit<PublicPlaceSeed, 'lat' | 'lng'>> = [
  {
    id: 'place-gangneung-stadium',
    name: '강릉종합운동장',
    subCategory: '공공체육시설',
    district: '교2동',
    adminDong: '교2동',
    legalDong: '교동',
    address: '강릉시 종합운동장길 69',
    summary: '강릉의 큰 경기와 체육 행사가 열리는 대표 공공 운동장이다.',
    highlight: '운동장이 시민의 건강, 행사, 지역 응원 문화를 어떻게 이어 주는지 살펴볼 수 있어요.',
    challenge: '종합운동장이 학교 운동장과 다른 점을 비교해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6244',
    tags: ['운동장', '올림픽파크', '체육행사'],
    sourcePage: '종합운동장',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-gangneung-auxiliary-stadium',
    name: '보조경기장',
    subCategory: '공공체육시설',
    district: '교2동',
    adminDong: '교2동',
    legalDong: '교동',
    address: '강릉시 교동 465',
    summary: '종합운동장 주변에서 훈련과 경기를 돕는 보조 체육시설이다.',
    highlight: '큰 경기장 옆에 보조 시설이 필요한 까닭을 생각해 보기 좋아요.',
    challenge: '보조경기장이 있으면 선수와 시민에게 어떤 점이 편리할까요?',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6245',
    tags: ['보조경기장', '훈련', '올림픽파크'],
    sourcePage: '보조경기장',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-gangneung-curling-center',
    name: '강릉컬링센터',
    subCategory: '공공체육시설',
    district: '교2동',
    adminDong: '교2동',
    legalDong: '교동',
    address: '강릉시 종합운동장길 32',
    summary: '컬링 경기를 하고 배울 수 있는 공공 빙상 체육시설이다.',
    highlight: '동계 스포츠가 강릉의 지역 특징과 어떻게 이어지는지 살펴볼 수 있어요.',
    challenge: '강릉에 겨울 스포츠 시설이 많은 까닭을 생각해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6246',
    tags: ['컬링', '동계스포츠', '올림픽파크'],
    sourcePage: '컬링장',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-gangneung-ice-rink',
    name: '강릉빙상장',
    subCategory: '공공체육시설',
    district: '교2동',
    adminDong: '교2동',
    legalDong: '교동',
    address: '강릉시 종합운동장길 32',
    summary: '빙상 경기를 하거나 훈련할 수 있는 공공 체육시설이다.',
    highlight: '강릉이 동계 스포츠 도시로 알려진 이유를 시설 위치와 함께 볼 수 있어요.',
    challenge: '빙상장과 일반 체육관은 어떤 점이 다를까요?',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6247',
    tags: ['빙상', '동계스포츠', '올림픽파크'],
    sourcePage: '빙상장',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-gangneung-national-sports-center-pool',
    name: '국민체육센터 수영장',
    subCategory: '공공체육시설',
    district: '교2동',
    adminDong: '교2동',
    legalDong: '교동',
    address: '강릉시 수리골길 76',
    summary: '시민이 수영과 건강 운동을 할 수 있는 공공 수영장이다.',
    highlight: '생활체육 시설이 주민 건강을 돕는 모습을 이해할 수 있어요.',
    challenge: '공공 수영장이 있으면 어린이와 어른에게 어떤 점이 좋을까요?',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6248',
    tags: ['수영장', '생활체육', '건강'],
    sourcePage: '국민체육센터(수영장)',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-gangneung-tennis-court',
    name: '강릉테니스장',
    subCategory: '공공체육시설',
    district: '교2동',
    adminDong: '교2동',
    legalDong: '교동',
    address: '강릉시 교동 465',
    summary: '시민과 선수들이 테니스를 할 수 있는 공공 테니스장이다.',
    highlight: '한 종목을 위한 전문 체육시설이 지역 생활체육을 넓히는 모습을 볼 수 있어요.',
    challenge: '테니스장처럼 종목별 시설이 필요한 이유를 생각해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6249',
    tags: ['테니스', '생활체육', '올림픽파크'],
    sourcePage: '강릉테니스장',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-gangneung-living-sports-center',
    name: '생활체육센터',
    subCategory: '공공체육시설',
    district: '교2동',
    adminDong: '교2동',
    legalDong: '교동',
    address: '강릉시 수리골길 43',
    summary: '시민들이 다양한 운동을 배우고 활동할 수 있는 생활체육 공간이다.',
    highlight: '운동 시설이 학교 밖 배움과 건강한 생활을 돕는다는 점을 살펴볼 수 있어요.',
    challenge: '생활체육센터에서 우리 반이 해 보면 좋을 활동을 골라 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6250',
    tags: ['생활체육', '체육센터', '건강'],
    sourcePage: '생활체육센터',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-gangneung-indoor-roller-rink',
    name: '실내롤러스케이트장',
    subCategory: '공공체육시설',
    district: '교2동',
    adminDong: '교2동',
    legalDong: '교동',
    address: '강릉시 종합운동장길 72-25',
    summary: '날씨와 관계없이 롤러스케이트를 탈 수 있는 실내 체육시설이다.',
    highlight: '실내 시설이 있으면 계절과 날씨에 영향을 덜 받으며 운동할 수 있어요.',
    challenge: '실내 체육시설과 야외 체육시설의 좋은 점을 비교해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6251',
    tags: ['롤러스케이트', '실내체육', '생활체육'],
    sourcePage: '실내롤러스케이트장',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-gangneung-indoor-gateball-court',
    name: '실내게이트볼장',
    subCategory: '공공체육시설',
    district: '교2동',
    adminDong: '교2동',
    legalDong: '교동',
    address: '강릉시 수리골길17번길 22',
    summary: '게이트볼을 즐길 수 있는 실내 공공 체육시설이다.',
    highlight: '어르신과 시민이 함께 운동할 수 있는 생활체육 공간을 이해할 수 있어요.',
    challenge: '나이에 따라 즐기는 운동 시설이 달라질 수 있는 까닭을 이야기해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6252',
    tags: ['게이트볼', '실내체육', '생활체육'],
    sourcePage: '실내게이트볼장',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-gangneung-futsal-court',
    name: '풋살장',
    subCategory: '공공체육시설',
    district: '교2동',
    adminDong: '교2동',
    legalDong: '교동',
    address: '강릉시 교동 414',
    summary: '작은 축구 경기인 풋살을 할 수 있는 공공 체육시설이다.',
    highlight: '큰 축구장뿐 아니라 작은 경기장이 생활체육에 필요한 이유를 볼 수 있어요.',
    challenge: '풋살장과 축구장의 공통점과 차이점을 비교해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6253',
    tags: ['풋살', '축구', '생활체육'],
    sourcePage: '풋살장',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-gangneung-jokgu-court',
    name: '족구장',
    subCategory: '공공체육시설',
    district: '교2동',
    adminDong: '교2동',
    legalDong: '교동',
    address: '강릉시 교동 413',
    summary: '족구를 할 수 있도록 마련된 공공 체육시설이다.',
    highlight: '여러 종목을 위한 공간이 모여 시민이 다양한 운동을 즐길 수 있어요.',
    challenge: '족구장처럼 작은 운동 공간도 필요한 까닭을 생각해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6254',
    tags: ['족구', '생활체육', '올림픽파크'],
    sourcePage: '족구장',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-gangneung-climbing-wall',
    name: '인공암벽장',
    subCategory: '공공체육시설',
    district: '교2동',
    adminDong: '교2동',
    legalDong: '교동',
    address: '강릉시 종합운동장길 69',
    summary: '암벽 오르기 운동을 해 볼 수 있는 공공 체육시설이다.',
    highlight: '도시 안에서도 산악 운동을 연습할 수 있는 시설을 볼 수 있어요.',
    challenge: '인공암벽장이 실제 산과 다른 점은 무엇일까요?',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6255',
    tags: ['암벽', '체험운동', '생활체육'],
    sourcePage: '인공암벽장',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-gangneung-arena',
    name: '강릉아레나',
    subCategory: '공공체육시설',
    district: '포남2동',
    adminDong: '포남2동',
    legalDong: '포남동',
    address: '강릉시 수리골길 102',
    summary: '큰 국제 경기와 다양한 체육 활동에 쓰이는 강릉의 대표 경기장이다.',
    highlight: '올림픽 경기장이 오늘날 시민 체육시설로 이어지는 변화를 살펴볼 수 있어요.',
    challenge: '올림픽 시설을 시민이 계속 쓰면 어떤 점이 좋을까요?',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6256',
    tags: ['아레나', '올림픽', '동계스포츠'],
    sourcePage: '강릉아레나',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-gangneung-arena-pool',
    name: '아레나수영장',
    subCategory: '공공체육시설',
    district: '포남2동',
    adminDong: '포남2동',
    legalDong: '포남동',
    address: '강릉시 수리골길 102',
    summary: '강릉아레나 안에서 시민이 수영 활동을 할 수 있는 공공 수영장이다.',
    highlight: '큰 경기장 안의 시설이 시민 생활체육 공간으로 쓰이는 모습을 볼 수 있어요.',
    challenge: '아레나수영장이 다른 동네 수영장과 비슷한 점과 다른 점을 찾아보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6297',
    tags: ['수영장', '아레나', '생활체육'],
    sourcePage: '아레나수영장',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-gangnam-football-park',
    name: '강남축구공원',
    subCategory: '공공체육시설',
    district: '강남동',
    address: '강릉시 남부로 222',
    summary: '축구장과 여러 운동 공간이 모인 강남권 공공 체육공원이다.',
    highlight: '남부 생활권 주민이 가까이에서 운동할 수 있도록 만든 체육 공간이에요.',
    challenge: '축구공원이 동네 생활에 어떤 도움을 주는지 생각해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6258',
    tags: ['축구장', '체육공원', '강남권'],
    sourcePage: '강남축구공원(축구장)',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-gangnam-bowling-center',
    name: '국민체육센터 볼링장',
    subCategory: '공공체육시설',
    district: '강남동',
    address: '강릉시 남부로 226',
    summary: '시민이 볼링을 즐길 수 있는 국민체육센터 안의 공공 체육시설이다.',
    highlight: '다양한 실내 운동 시설이 주민 여가와 건강을 돕는 모습을 볼 수 있어요.',
    challenge: '볼링장처럼 실내 운동 시설이 필요한 까닭을 말해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6259',
    tags: ['볼링', '국민체육센터', '실내체육'],
    sourcePage: '국민체육센터(볼링장)',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-gangnam-gymnasium',
    name: '국민체육센터 강남체육관',
    subCategory: '공공체육시설',
    district: '강남동',
    address: '강릉시 남부로 224',
    summary: '강남권 주민이 여러 실내 운동을 할 수 있는 공공 체육관이다.',
    highlight: '생활권마다 체육관이 있으면 주민이 더 쉽게 운동할 수 있어요.',
    challenge: '우리 학교 체육관과 공공 체육관은 어떤 점이 다를까요?',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6260',
    tags: ['체육관', '국민체육센터', '강남권'],
    sourcePage: '국민체육센터(강남체육관)',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-world-football-field',
    name: '월드구장',
    subCategory: '공공체육시설',
    district: '성덕동',
    address: '강릉시 병산동 643',
    summary: '남대천 둔치 체육단지에 있는 공공 축구장이다.',
    highlight: '하천 주변 공간이 시민 운동 공간으로 쓰이는 모습을 볼 수 있어요.',
    challenge: '남대천 둔치에 체육시설이 모여 있는 까닭을 생각해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6262',
    tags: ['축구장', '남대천', '둔치'],
    sourcePage: '월드구장(축구장)',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-namdaecheon-baseball-field',
    name: '남대천둔치 야구장',
    subCategory: '공공체육시설',
    district: '성덕동',
    address: '강릉시 병산동 643-1',
    summary: '남대천 둔치에서 야구 활동을 할 수 있는 공공 체육시설이다.',
    highlight: '넓은 하천 주변 공간이 체육 활동에 쓰이는 지역 모습을 살펴볼 수 있어요.',
    challenge: '야구장처럼 넓은 공간이 필요한 운동에는 무엇이 있을까요?',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6263',
    tags: ['야구장', '남대천', '둔치'],
    sourcePage: '야구장',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-outdoor-roller-rink',
    name: '야외롤러스케이트장',
    subCategory: '공공체육시설',
    district: '성덕동',
    address: '강릉시 입암동 703',
    summary: '남대천 둔치에서 롤러스케이트를 탈 수 있는 야외 체육시설이다.',
    highlight: '야외 체육시설은 자연과 가까운 곳에서 운동할 수 있다는 장점이 있어요.',
    challenge: '야외 롤러스케이트장과 실내 롤러스케이트장을 비교해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6264',
    tags: ['롤러스케이트', '야외체육', '남대천'],
    sourcePage: '야외롤러스케이트장',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-namdaecheon-woodball-field',
    name: '우드볼장',
    subCategory: '공공체육시설',
    district: '성덕동',
    address: '강릉시 입암동 706',
    summary: '남대천 둔치에서 우드볼을 즐길 수 있는 공공 체육시설이다.',
    highlight: '다양한 나이의 시민이 즐길 수 있는 생활체육 종목을 살펴볼 수 있어요.',
    challenge: '우드볼장 같은 새로운 운동 시설이 생기면 어떤 점이 좋을까요?',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6265',
    tags: ['우드볼', '남대천', '생활체육'],
    sourcePage: '우드볼장',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-gangneung-park-golf-course',
    name: '강릉파크골프장',
    subCategory: '공공체육시설',
    district: '성덕동',
    address: '강릉시 입암동 606-3',
    summary: '시민이 파크골프를 즐길 수 있는 남대천 주변 공공 체육시설이다.',
    highlight: '가볍게 걸으며 운동하는 생활체육이 지역 공간과 이어지는 모습을 볼 수 있어요.',
    challenge: '파크골프장이 어르신과 가족에게 좋은 까닭을 생각해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6283',
    tags: ['파크골프', '남대천', '생활체육'],
    sourcePage: '강릉파크골프장',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-gangneung-archery-range',
    name: '강릉궁도장',
    subCategory: '공공체육시설',
    district: '경포동',
    address: '강릉시 과학단지로 106-65',
    summary: '전통 활쏘기인 궁도를 연습할 수 있는 공공 체육시설이다.',
    highlight: '전통 스포츠도 오늘날 공공 체육시설에서 이어질 수 있어요.',
    challenge: '궁도 같은 전통 운동을 지키는 일이 왜 중요할까요?',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6735',
    tags: ['궁도', '전통체육', '공공체육'],
    sourcePage: '강릉궁도장',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-gangbuk-public-stadium',
    name: '강북공설운동장',
    subCategory: '공공체육시설',
    district: '연곡면',
    address: '강릉시 연곡면 연주로 188',
    summary: '강릉 북부 생활권 주민이 이용할 수 있는 공공 운동장이다.',
    highlight: '시내에서 떨어진 북부권에도 체육시설이 필요한 이유를 생각해 볼 수 있어요.',
    challenge: '연곡면 주민에게 공설운동장이 필요한 까닭을 말해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6267',
    tags: ['운동장', '연곡면', '북부생활권'],
    sourcePage: '강북공설운동장',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-jumunjin-indoor-gymnasium',
    name: '주문진실내체육관',
    subCategory: '공공체육시설',
    district: '주문진읍',
    address: '강릉시 주문진읍 학교길 24',
    summary: '주문진권 주민이 실내 운동과 행사를 할 수 있는 공공 체육관이다.',
    highlight: '읍 생활권에도 실내 체육관이 있어 주민 활동을 돕는 모습을 볼 수 있어요.',
    challenge: '주문진실내체육관에서 열릴 수 있는 활동을 상상해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6268',
    tags: ['체육관', '주문진', '실내체육'],
    sourcePage: '주문진실내체육관',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-northern-swimming-pool',
    name: '북부수영장',
    subCategory: '공공체육시설',
    district: '주문진읍',
    address: '강릉시 주문진읍 연주로 270',
    summary: '주문진과 북부 생활권 주민이 이용할 수 있는 공공 수영장이다.',
    highlight: '권역별로 체육시설을 나누어 두면 시민이 더 가까이 이용할 수 있어요.',
    challenge: '북부수영장이 시내 수영장과 떨어져 있어도 필요한 까닭은 무엇일까요?',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6269',
    tags: ['수영장', '주문진권', '생활체육'],
    sourcePage: '북부수영장',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-jumunjin-park-golf-course',
    name: '주문진 파크골프장',
    subCategory: '공공체육시설',
    district: '주문진읍',
    address: '강릉시 주문진읍 교항리 103-9',
    summary: '주문진 생활권 주민이 파크골프를 즐길 수 있는 공공 체육시설이다.',
    highlight: '북부 생활권에도 걷고 운동할 수 있는 체육 공간이 마련되어 있어요.',
    challenge: '주문진 파크골프장이 주민 건강에 어떤 도움을 줄까요?',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6270',
    tags: ['파크골프', '주문진', '생활체육'],
    sourcePage: '주문진 파크골프장',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-jumunjin-archery-range',
    name: '주문진 궁도장',
    subCategory: '공공체육시설',
    district: '연곡면',
    address: '강릉시 연곡면 영진리 367-24',
    summary: '주문진권 가까이에서 궁도를 연습할 수 있는 공공 체육시설이다.',
    highlight: '전통 체육시설이 권역별 생활체육 공간으로 이어지는 모습을 볼 수 있어요.',
    challenge: '강릉궁도장과 주문진 궁도장의 위치를 비교해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6736',
    tags: ['궁도', '전통체육', '주문진권'],
    sourcePage: '주문진 궁도장',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-jumunjin-tennis-court',
    name: '주문진 테니스장',
    subCategory: '공공체육시설',
    district: '연곡면',
    address: '강릉시 연곡면 영진리 367-24',
    summary: '주문진권 주민이 테니스를 즐길 수 있는 공공 테니스장이다.',
    highlight: '같은 운동 시설도 생활권마다 나뉘어 있어 주민이 가까이 이용할 수 있어요.',
    challenge: '강릉테니스장과 주문진 테니스장의 위치를 비교해 보세요.',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6737',
    tags: ['테니스', '주문진권', '생활체육'],
    sourcePage: '주문진 테니스장',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-gangneung-pump-track',
    name: '펌프트랙',
    subCategory: '공공체육시설',
    district: '포남1동',
    adminDong: '포남1동',
    legalDong: '포남동',
    address: '강릉시 포남동 1267-3',
    summary: '자전거와 바퀴 달린 기구를 타며 움직임을 익힐 수 있는 공공 체육시설이다.',
    highlight: '새로운 형태의 생활체육 시설이 생기며 운동 방식도 다양해지는 모습을 볼 수 있어요.',
    challenge: '펌프트랙에서는 어떤 안전 약속이 필요할까요?',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6738',
    tags: ['펌프트랙', '자전거', '생활체육'],
    sourcePage: '펌프트랙',
    sourceTitle: '강릉시 체육시설사업소',
  },
  {
    id: 'place-bandabi-sports-center',
    name: '복합복지 체육센터',
    subCategory: '공공체육시설',
    district: '경포동',
    adminDong: '경포동',
    legalDong: '유천동',
    address: '강릉시 선수촌로 139',
    summary: '체육, 돌봄, 건강, 문화 기능이 함께 있는 복합 공공시설이다.',
    highlight: '한 건물 안에서 운동과 복지, 건강 서비스가 함께 이루어지는 모습을 볼 수 있어요.',
    challenge: '체육센터와 복지시설이 함께 있으면 주민에게 어떤 점이 좋을까요?',
    learnMoreUrl: 'https://www.gn.go.kr/gaf/contents.do?key=6734',
    tags: ['반다비체육센터', '복합시설', '생활체육'],
    sourcePage: '복합복지 체육센터',
    sourceTitle: '강릉시 체육시설사업소',
  },
];

const EXTRA_PLACES: Place[] = [
  {
    id: 'place-gangneung-danoje-training-center',
    name: '강릉단오제전수교육관',
    category: '문화/역사',
    subCategory: '교육·문화 · 역사',
    district: '강남동',
    districtKind: '동',
    regionName: '시내권',
    address: '강릉시 단오장길 1',
    summary:
      '강릉단오제의 역사와 무형유산 가치를 전시와 체험으로 살펴볼 수 있는 교육 공간이다.',
    highlight:
      '유네스코 인류무형유산으로 지정된 강릉단오제를 한눈에 이해하기 좋은 대표 학습 장소예요.',
    challenge:
      '단오제의 옛 모습과 오늘의 체험 요소를 비교하며 강릉 사람들의 공동체 문화를 정리해 보세요.',
    grades: [3, 4],
    lat: 37.75081,
    lng: 128.89851,
    accent: CATEGORY_ACCENT['문화/역사'],
    tags: ['강릉단오제', '국가유산', '전수교육관', '시내권'],
    learnMoreUrl: 'https://www.gn.go.kr/dano/',
    mapQuery: '강릉단오제전수교육관',
    sourcePage: '33-37, 48-49, 76',
    sourceTitle: SOURCE_TITLE_BY_ID['source-teacher-4'],
    themes: ['heritage', 'story', 'compare'],
  },
  createExtraPlace({
    id: 'place-gangneung-seongnam-market',
    name: '강릉성남시장',
    category: '전통시장/먹거리',
    subCategory: '전통시장',
    district: '중앙동',
    adminDong: '중앙동',
    legalDong: '성남동',
    address: '강릉시 중앙시장길 24-2',
    summary: '중앙시장권과 이어지는 강릉 대표 전통시장으로, 생활 먹거리와 상점 문화가 모여 있는 곳이다.',
    highlight: '강릉 원도심 시장권의 활기를 느끼며 지역 경제와 생활 문화를 함께 살펴볼 수 있어요.',
    challenge: '성남시장에서 만날 수 있는 강릉다운 먹거리나 생활 물건을 떠올려 보고 이유를 적어 보세요.',
    tags: ['전통시장', '먹거리', '원도심'],
    learnMoreUrl: 'https://www.gn.go.kr/tour/index.do',
    sourcePage: '강릉 대표 시장·먹거리 확장',
    sourceTitle: '강릉시 관광포털',
    themes: ['story'],
  }),
  createExtraPlace({
    id: 'place-gangneung-seobu-market',
    name: '강릉서부시장',
    category: '전통시장/먹거리',
    subCategory: '전통시장',
    district: '중앙동',
    adminDong: '중앙동',
    legalDong: '용강동',
    address: '강릉시 임영로155번길 6',
    summary: '강릉 원도심 생활권에서 오래 사랑받아 온 전통시장으로, 생활 상권과 먹거리 문화가 어우러진다.',
    highlight: '관광객 중심 시장과 달리 주민 생활에 더 가까운 시장의 모습을 비교해 보기 좋아요.',
    challenge: '서부시장과 중앙시장권이 각각 어떤 사람들에게 더 가까운지 생각해 보세요.',
    tags: ['전통시장', '원도심', '생활상권'],
    learnMoreUrl: 'https://www.gn.go.kr/tour/index.do',
    sourcePage: '강릉 대표 시장·먹거리 확장',
    sourceTitle: '강릉시 관광포털',
  }),
  createExtraPlace({
    id: 'place-wolhwa-street',
    name: '월화거리',
    category: '전통시장/먹거리',
    subCategory: '먹거리거리',
    district: '교동',
    address: '강릉시 교동 말나눔터공원 ~ 강남동 부흥마을 일원',
    summary: '옛 철길이 문화 산책로와 먹거리 거리로 바뀐 강릉 도심의 대표 보행 공간이다.',
    highlight: '옛 교통 공간이 오늘의 문화·먹거리 거리로 바뀐 모습을 살펴보며 도시 변화를 느낄 수 있어요.',
    challenge: '월화거리가 옛날과 오늘날을 비교하기 좋은 이유를 길의 역할 변화와 함께 정리해 보세요.',
    tags: ['월화거리', '먹거리', '도시재생'],
    learnMoreUrl: 'https://www.gn.go.kr/tour/index.do',
    sourcePage: '강릉 대표 시장·먹거리 확장',
    sourceTitle: '강릉시 관광포털',
    themes: ['compare', 'story'],
  }),
  createExtraPlace({
    id: 'place-chodang-sundubu-village',
    name: '초당순두부마을',
    category: '전통시장/먹거리',
    subCategory: '먹거리거리',
    district: '초당동',
    address: '강릉시 초당순두부길 일대',
    summary: '강릉을 대표하는 향토 음식인 초당순두부를 중심으로 형성된 먹거리 마을이다.',
    highlight: '강릉을 떠올릴 때 자주 함께 말해지는 대표 음식 문화 공간이라 지역 정체성을 살펴보기 좋아요.',
    challenge: '초당순두부마을이 왜 강릉 대표 먹거리 장소가 되었는지 자연환경과 생활문화와 연결해 보세요.',
    tags: ['초당순두부', '향토음식', '경포권'],
    learnMoreUrl: 'https://www.gn.go.kr/tour/index.do',
    sourcePage: '위키강원 강릉 도시브랜드 설문·대표상징',
    sourceTitle: '위키강원',
  }),
  createExtraPlace({
    id: 'place-gangneung-hyanggyo',
    name: '강릉향교',
    category: '문화/역사',
    subCategory: '향교/서원',
    district: '교2동',
    address: '강릉시 명륜로 29',
    summary: '조선 시대 지역 교육과 유교 문화를 보여 주는 강릉의 대표 역사 공간이다.',
    highlight: '강릉이 예향의 도시로 불리는 이유를 배움의 공간이라는 관점에서 이해하기 좋은 장소예요.',
    challenge: '오늘날 학교와 옛 향교의 공통점과 차이점을 비교해 보세요.',
    tags: ['향교', '유교문화', '역사교육'],
    learnMoreUrl:
      'https://gn.go.kr/www/selectBbsNttView.do?bbsNo=85&integrDeptCode=&key=1722&nttNo=125193&pageIndex=1&searchCnd=all&searchCtgry=&searchKrwd=',
    sourcePage: '강릉향교 국가유산 정보',
    sourceTitle: '강릉시청',
    themes: ['heritage', 'story'],
  }),
  createExtraPlace({
    id: 'place-imyeonggwan-sammun',
    name: '강릉 임영관 삼문',
    category: '문화/역사',
    subCategory: '관아/문화유산',
    district: '중앙동',
    adminDong: '중앙동',
    legalDong: '용강동',
    address: '강릉시 임영로131번길 6',
    summary: '강릉대도호부 관아의 정문으로, 강릉의 행정 역사와 옛 도시 구조를 보여 주는 문화유산이다.',
    highlight: '오늘의 도심 한가운데에서 조선 시대 강릉 관아의 흔적을 만날 수 있는 대표 장소예요.',
    challenge: '임영관 삼문이 남아 있다는 사실이 강릉 역사 공부에 왜 중요한지 적어 보세요.',
    tags: ['임영관', '관아', '원도심역사'],
    learnMoreUrl: 'https://www.gn.go.kr/tour/index.do',
    sourcePage: '강릉시 관광포털 주변볼거리',
    sourceTitle: '강릉시 관광포털',
    themes: ['heritage', 'compare'],
  }),
  createExtraPlace({
    id: 'place-chilsadang',
    name: '칠사당',
    category: '문화/역사',
    subCategory: '관아/문화유산',
    district: '중앙동',
    adminDong: '중앙동',
    legalDong: '명주동',
    address: '강릉시 경강로 2045',
    summary: '강릉의 옛 관아와 행정 역사를 보여 주는 건물로, 원도심 역사 학습에 도움이 되는 장소이다.',
    highlight: '옛 공공기관과 오늘의 행정기관을 비교하며 도시의 시간 흐름을 생각해 볼 수 있어요.',
    challenge: '칠사당과 현재 강릉시청의 역할을 비교하며 달라진 점을 정리해 보세요.',
    tags: ['칠사당', '관아', '원도심'],
    learnMoreUrl: 'https://www.gn.go.kr/tour/index.do',
    sourcePage: '강릉 대표 문화유산 확장',
    sourceTitle: '강릉시 관광포털',
    themes: ['heritage', 'compare'],
  }),
  createPublicPlace({
    id: 'place-gangneung-police-station',
    name: '강릉경찰서',
    subCategory: '경찰',
    district: '교1동',
    address: '강릉시 교1동 일대',
    summary: '강릉 시민의 안전과 질서를 지키는 치안 기관이다.',
    highlight: '112 신고 대응과 교통·생활안전 업무가 어떤 방식으로 이루어지는지 살펴볼 수 있어요.',
    challenge: '학교와 집 주변 안전을 위해 경찰이 맡는 일을 세 가지로 정리해 보세요.',
    lat: 37.7686112,
    lng: 128.906772,
    learnMoreUrl: 'https://www.gwpolice.go.kr/gn/',
    tags: ['생활안전', '112', '교통안전'],
    sourcePage: '3학년 자료꾸러미 지역 공공기관 확장',
    sourceTitle: SOURCE_TITLE_BY_ID['source-teacher-3'],
  }),
  ...ADDITIONAL_POLICE_UNITS.map((seed) => createPublicPlaceAtDistrict(seed)),
  createPublicPlace({
    id: 'place-gangneung-fire-station',
    name: '강릉소방서',
    subCategory: '소방/119',
    district: '홍제동',
    address: '강릉시 홍제동 일대',
    summary: '화재와 구조·구급 상황에 대응하는 재난안전 기관이다.',
    highlight: '119 신고부터 출동, 구조, 구급까지 이어지는 안전 체계를 지도에서 함께 이해할 수 있어요.',
    challenge: '위급한 상황이 생겼을 때 소방서가 어떤 순서로 도움을 주는지 설명해 보세요.',
    lat: 37.7572828,
    lng: 128.8728685,
    learnMoreUrl: 'https://www.gwfire.go.kr/gn119/',
    tags: ['화재', '구조', '구급'],
    sourcePage: '3학년 자료꾸러미 지역 공공기관 확장',
    sourceTitle: SOURCE_TITLE_BY_ID['source-teacher-3'],
  }),
  createPublicPlace({
    id: 'place-gangneung-119-rescue-unit',
    name: '강릉119구조대',
    subCategory: '119구조대',
    district: '홍제동',
    address: '강원특별자치도 강릉시 선수촌로 64-28',
    summary: '화재와 붕괴, 수난 같은 위급한 구조 현장에 전문적으로 출동하는 소방 구조대다.',
    highlight: '119안전센터와 함께 움직이지만 더 전문적인 구조 장비와 인력이 투입되는 기관이에요.',
    challenge: '119구조대가 특히 필요할 것 같은 상황을 생활 속 재난과 연결해 보세요.',
    lat: 37.7572828,
    lng: 128.8728685,
    learnMoreUrl: 'https://sc119.gwd.go.kr/fire/greetings/greetings_oranization/greetings_oranization_firestation/fire_gn',
    tags: ['구조', '재난대응', '119'],
    sourcePage: '강릉소방서',
    sourceTitle: '강원특별자치도 소방본부',
  }),
  createPublicPlace({
    id: 'place-gangneung-post-office',
    name: '강릉우체국',
    subCategory: '우체국',
    district: '포남1동',
    adminDong: '포남1동',
    legalDong: '포남동',
    address: '강릉시 강릉대로 326',
    summary: '편지와 소포, 금융 서비스를 맡는 생활밀착형 공공기관이다.',
    highlight: '우편이 오가는 과정을 통해 강릉과 다른 지역이 연결되는 모습을 떠올려 볼 수 있어요.',
    challenge: '우리 생활에서 우체국이 필요한 순간을 두 가지 이상 찾아 써 보세요.',
    lat: 37.7651252,
    lng: 128.9037536,
    learnMoreUrl: 'https://www.koreapost.go.kr/',
    tags: ['우편', '소포', '금융'],
    sourcePage: '3학년 자료꾸러미 지역 공공기관 확장',
    sourceTitle: SOURCE_TITLE_BY_ID['source-teacher-3'],
  }),
  ...ADDITIONAL_POST_OFFICES.map((seed) => createPublicPlaceAtDistrict(seed)),
  createPublicPlace({
    id: 'place-gangneung-health-center',
    name: '강릉시보건소',
    subCategory: '보건소',
    district: '내곡동',
    address: '강원특별자치도 강릉시 남부로17번길 38',
    summary: '예방접종과 건강증진, 감염병 대응을 담당하는 지역 보건기관이다.',
    highlight: '시민의 건강을 지키기 위해 보건소가 하는 일을 생활 속 사례와 연결해 볼 수 있어요.',
    challenge: '보건소와 병원이 각각 어떤 역할을 하는지 비교해 보세요.',
    lat: 37.7428041,
    lng: 128.8827607,
    learnMoreUrl: 'https://www.gn.go.kr/phc/index.do',
    tags: ['예방접종', '건강증진', '감염병'],
    sourcePage: '3학년 자료꾸러미 지역 공공기관 확장',
    sourceTitle: SOURCE_TITLE_BY_ID['source-teacher-3'],
  }),
  createPublicPlace({
    id: 'place-gangneung-office-of-education',
    name: '강릉교육지원청',
    subCategory: '교육',
    district: '홍제동',
    address: '강릉시 홍제동 일대',
    summary: '강릉 지역 학교 교육을 지원하고 학생 배움을 돕는 교육 행정 기관이다.',
    highlight: '학교 밖에서 교육이 어떻게 지원되는지 살펴보며 지역 교육 생태계를 이해할 수 있어요.',
    challenge: '교육지원청이 학교를 돕는 방법을 떠올려 우리 학교에 필요한 도움을 적어 보세요.',
    lat: 37.745637,
    lng: 128.9002299,
    learnMoreUrl: 'https://gwe.go.kr/gned',
    tags: ['학교지원', '학생배움', '교육행정'],
    sourcePage: '3학년 자료꾸러미 지역 공공기관 확장',
    sourceTitle: SOURCE_TITLE_BY_ID['source-teacher-3'],
  }),
  createPublicPlace({
    id: 'place-gangneung-library',
    name: '강릉시립중앙도서관',
    subCategory: '도서관',
    district: '포남2동',
    address: '강릉시 강릉대로 448',
    summary: '강릉 시민이 책과 자료, 독서문화 프로그램을 만나는 대표 공공도서관이다.',
    highlight: '도서 대출뿐 아니라 전시와 강연, 문화행사를 통해 마을 배움터 역할을 함께 한다.',
    challenge: '도서관에서 할 수 있는 일 가운데 학교 수업과 이어 볼 활동을 두 가지 골라 보세요.',
    lat: 37.7729711,
    lng: 128.9130607,
    learnMoreUrl: 'https://www.gnslib.or.kr/',
    tags: ['독서', '자료탐색', '문화프로그램'],
    sourcePage: '3학년 자료꾸러미 지역 공공기관 확장',
    sourceTitle: SOURCE_TITLE_BY_ID['source-teacher-3'],
  }),
  createPublicPlace({
    id: 'place-moru-library',
    name: '모루도서관',
    subCategory: '도서관',
    district: '교1동',
    address: '강릉시 율곡로 2923-12',
    summary: '책 읽기와 미디어 체험을 함께 즐길 수 있는 생활밀착형 공공도서관이다.',
    highlight: '도서관과 영상미디어센터 기능이 함께 있어 문화와 배움의 연결을 살펴보기 좋다.',
    challenge: '중앙도서관과 모루도서관이 각각 어떤 이용자에게 더 가까운지 비교해 보세요.',
    lat: 37.7584,
    lng: 128.9042,
    learnMoreUrl: 'https://www.gnslib.or.kr/',
    tags: ['독서', '영상미디어', '문화강좌'],
    sourcePage: '3학년 자료꾸러미 지역 공공기관 확장',
    sourceTitle: SOURCE_TITLE_BY_ID['source-teacher-3'],
  }),
  createPublicPlace({
    id: 'place-gangneung-lifelong-learning-center',
    name: '강릉시 평생학습관',
    subCategory: '교육',
    district: '포남2동',
    address: '강릉시 강릉대로 454',
    summary: '어린이부터 어른까지 다양한 평생학습 프로그램을 운영하는 공공교육 기관이다.',
    highlight: '학교 밖에서도 시민이 계속 배우는 도시의 모습을 보여 주는 대표적인 배움 공간이다.',
    challenge: '평생학습관이 초등학생과 어른에게 각각 어떤 배움을 줄 수 있을지 나눠 보세요.',
    lat: 37.7724,
    lng: 128.9123,
    learnMoreUrl: 'https://www.gn.go.kr/gnlll/index.do',
    tags: ['평생교육', '강좌', '배움터'],
    sourcePage: '3학년 자료꾸러미 지역 공공기관 확장',
    sourceTitle: SOURCE_TITLE_BY_ID['source-teacher-3'],
  }),
  createPublicPlace({
    id: 'place-gangneung-medical-center',
    name: '강릉의료원',
    subCategory: '병원',
    district: '중앙동',
    adminDong: '중앙동',
    legalDong: '남문동',
    address: '강릉시 경강로 2007',
    summary: '응급과 외래, 입원 진료를 담당하는 지역 공공의료기관이다.',
    highlight: '보건소와 병원의 역할 차이를 비교하며 지역 건강 안전망을 이해할 수 있어요.',
    challenge: '응급 상황에서 병원이 필요한 이유를 생활 장면과 함께 적어 보세요.',
    lat: 37.7495729,
    lng: 128.8892685,
    learnMoreUrl: 'https://www.gnmc.or.kr/',
    tags: ['응급진료', '공공의료', '건강'],
    sourcePage: '3학년 자료꾸러미 지역 공공기관 확장',
    sourceTitle: SOURCE_TITLE_BY_ID['source-teacher-3'],
  }),
  createPublicPlace({
    id: 'place-gangneung-asan-hospital',
    name: '강릉아산병원',
    subCategory: '병원',
    district: '사천면',
    address: '강릉시 사천면 일대',
    summary: '강릉 북부권을 포함한 넓은 생활권의 진료를 담당하는 종합병원이다.',
    highlight: '큰 병원이 지역 생활권과 어떻게 연결되는지 지도로 살펴볼 수 있어요.',
    challenge: '종합병원과 동네의원은 어떤 점이 다른지 비교해 보세요.',
    lat: 37.8183815,
    lng: 128.8578466,
    learnMoreUrl: 'https://gangneungasan.amc.seoul.kr/',
    tags: ['종합병원', '진료', '응급'],
    sourcePage: '3학년 자료꾸러미 지역 공공기관 확장',
    sourceTitle: SOURCE_TITLE_BY_ID['source-teacher-3'],
  }),
  createPublicPlace({
    id: 'place-jumunjin-eup-office',
    name: '주문진읍사무소',
    subCategory: '읍면사무소',
    district: '주문진읍',
    address: '강릉시 주문진읍 일대',
    summary: '주문진읍 주민의 행정 민원을 가장 가까이에서 돕는 읍 행정기관이다.',
    highlight: '읍 단위 행정이 학교와 시장, 항구 생활권과 어떻게 이어지는지 생각해 볼 수 있어요.',
    challenge: '우리 동네 주민센터나 읍사무소에서 해결할 수 있는 일을 찾아보세요.',
    lat: 37.8940205,
    lng: 128.8234113,
    learnMoreUrl: 'https://www.gn.go.kr/www/index.do',
    tags: ['민원', '행정', '주문진권'],
    sourcePage: '3학년 자료꾸러미 지역 공공기관 확장',
    sourceTitle: SOURCE_TITLE_BY_ID['source-teacher-3'],
  }),
  createPublicPlace({
    id: 'place-jumunjin-health-center',
    name: '주문진통합보건지소',
    subCategory: '보건지소',
    district: '주문진읍',
    address: '강릉시 주문진읍 항구로 19',
    summary: '주문진 생활권 주민의 진료와 예방접종, 건강 상담을 맡는 북부권 보건기관이다.',
    highlight: '강릉시보건소 본소와 보건지소가 생활권에 따라 어떻게 역할을 나누는지 알아볼 수 있다.',
    challenge: '보건소 본소와 통합보건지소의 공통점과 차이점을 찾아 정리해 보세요.',
    lat: 37.8938,
    lng: 128.8292,
    learnMoreUrl: 'https://www.gn.go.kr/phc/index.do',
    tags: ['건강상담', '예방접종', '주문진'],
    sourcePage: '3학년 자료꾸러미 지역 공공기관 확장',
    sourceTitle: SOURCE_TITLE_BY_ID['source-teacher-3'],
  }),
  createPublicPlace({
    id: 'place-jumunjin-post-office',
    name: '주문진우체국',
    subCategory: '우체국',
    district: '주문진읍',
    address: '강릉시 주문진읍 주문로 141',
    summary: '주문진 생활권 우편·소포·금융 서비스를 맡는 생활밀착형 공공기관이다.',
    highlight: '항구와 시장이 가까운 생활권에서 우체국이 어떤 연결 역할을 하는지 살펴볼 수 있다.',
    challenge: '우체국이 학교와 가정, 다른 지역을 어떻게 이어 주는지 사례를 떠올려 보세요.',
    lat: 37.89513,
    lng: 128.83028,
    learnMoreUrl: 'https://www.koreapost.go.kr/',
    tags: ['우편', '금융', '주문진'],
    sourcePage: '3학년 자료꾸러미 지역 공공기관 확장',
    sourceTitle: SOURCE_TITLE_BY_ID['source-teacher-3'],
  }),
  createPublicPlace({
    id: 'place-yeongok-myeon-office',
    name: '연곡면사무소',
    subCategory: '읍면사무소',
    district: '연곡면',
    address: '강릉시 연곡면 일대',
    summary: '연곡면 주민 생활과 행정을 가까이에서 지원하는 면 행정기관이다.',
    highlight: '농촌·해안 생활권에서 면사무소가 어떤 역할을 하는지 탐구할 수 있어요.',
    challenge: '면사무소가 필요한 이유를 우리 생활과 연결해 설명해 보세요.',
    lat: 37.8601393,
    lng: 128.8369787,
    learnMoreUrl: 'https://www.gn.go.kr/www/index.do',
    tags: ['민원', '행정', '주문진권'],
    sourcePage: '3학년 자료꾸러미 지역 공공기관 확장',
    sourceTitle: SOURCE_TITLE_BY_ID['source-teacher-3'],
  }),
  createPublicPlace({
    id: 'place-gangdong-myeon-office',
    name: '강동면사무소',
    subCategory: '읍면사무소',
    district: '강동면',
    address: '강릉시 강동면 율곡로 2208',
    summary: '강동면 주민의 행정 민원과 생활 서비스를 가까이에서 돕는 면 행정기관이다.',
    highlight: '넓은 면 지역에서 행정기관이 주민 생활과 학교, 보건 서비스와 어떻게 연결되는지 살펴볼 수 있다.',
    challenge: '강동면사무소가 학교 주변 생활에 어떤 도움을 줄 수 있는지 생각해 보세요.',
    lat: 37.724,
    lng: 128.981,
    learnMoreUrl: 'https://www.gn.go.kr/www/index.do',
    tags: ['민원', '행정', '강동면'],
    sourcePage: '3학년 자료꾸러미 지역 공공기관 확장',
    sourceTitle: SOURCE_TITLE_BY_ID['source-teacher-3'],
  }),
  createPublicPlace({
    id: 'place-gangdong-health-center',
    name: '강동보건지소',
    subCategory: '보건지소',
    district: '강동면',
    address: '강릉시 강동면 율곡로 2208',
    summary: '강동면 주민의 건강 상담과 예방 보건 서비스를 맡는 생활권 보건기관이다.',
    highlight: '면사무소와 보건지소가 같은 생활권 안에서 주민 생활을 어떻게 돕는지 함께 볼 수 있다.',
    challenge: '강동보건지소에서 할 수 있는 일을 떠올려 보고 우리 가족에게 필요한 서비스를 골라 보세요.',
    lat: 37.7241,
    lng: 128.9811,
    learnMoreUrl: 'https://www.gn.go.kr/phc/index.do',
    tags: ['건강', '예방보건', '강동면'],
    sourcePage: '3학년 자료꾸러미 지역 공공기관 확장',
    sourceTitle: SOURCE_TITLE_BY_ID['source-teacher-3'],
  }),
  ...ADDITIONAL_HEALTH_FACILITIES.map((seed) => createPublicPlaceAtDistrict(seed)),
  ...ADDITIONAL_HEALTH_CLINICS.map((seed) => createPublicPlaceAtDistrict(seed)),
  ...ADDITIONAL_PUBLIC_SPORTS_FACILITIES.map((seed) => createPublicPlaceAtDistrict(seed)),
  createPublicPlace({
    id: 'place-okgye-myeon-office',
    name: '옥계면사무소',
    subCategory: '읍면사무소',
    district: '옥계면',
    address: '강릉시 옥계면 일대',
    summary: '옥계면 주민 생활과 행정을 지원하는 면 행정기관이다.',
    highlight: '강릉 남부 해안 생활권에서 면 단위 행정이 어떻게 이루어지는지 알아볼 수 있어요.',
    challenge: '면 지역 주민에게 꼭 필요한 공공서비스를 하나 골라 까닭을 써 보세요.',
    lat: 37.6126715,
    lng: 129.0379607,
    learnMoreUrl: 'https://www.gn.go.kr/www/index.do',
    tags: ['민원', '행정', '정동진·옥계권'],
    sourcePage: '3학년 자료꾸러미 지역 공공기관 확장',
    sourceTitle: SOURCE_TITLE_BY_ID['source-teacher-3'],
  }),
  createPublicPlace({
    id: 'place-ponam1-community-center',
    name: '포남1동주민센터',
    subCategory: '동주민센터',
    district: '포남1동',
    address: '강릉시 남구길10번길 25',
    summary: '포남1동 주민의 민원과 복지, 마을 행정을 지원하는 동 행정기관이다.',
    highlight: '아이들이 사는 생활권 가까이 있는 주민센터가 어떤 일을 하는지 이해하기 좋은 곳이다.',
    challenge: '주민센터에서 해결할 수 있는 생활 민원을 세 가지 이상 찾아보세요.',
    lat: 37.7646,
    lng: 128.9208,
    learnMoreUrl: 'https://www.gn.go.kr/www/index.do',
    tags: ['민원', '복지', '포남1동'],
    sourcePage: '3학년 자료꾸러미 지역 공공기관 확장',
    sourceTitle: SOURCE_TITLE_BY_ID['source-teacher-3'],
  }),
  createPublicPlace({
    id: 'place-ponam2-community-center',
    name: '포남2동주민센터',
    subCategory: '동주민센터',
    district: '포남2동',
    address: '강릉시 하평2길 29',
    summary: '포남2동 주민 생활과 행정 민원을 가까이에서 돕는 동 행정기관이다.',
    highlight: '도서관과 학교가 가까운 생활권 안에서 주민센터가 어떤 역할을 하는지 연결해 볼 수 있다.',
    challenge: '포남2동주민센터와 도서관, 학교가 서로 어떤 점에서 이어지는지 이야기해 보세요.',
    lat: 37.7728,
    lng: 128.9139,
    learnMoreUrl: 'https://www.gn.go.kr/www/index.do',
    tags: ['민원', '복지', '포남2동'],
    sourcePage: '3학년 자료꾸러미 지역 공공기관 확장',
    sourceTitle: SOURCE_TITLE_BY_ID['source-teacher-3'],
  }),
  createPublicPlace({
    id: 'place-jungang-community-center',
    name: '중앙동주민센터',
    subCategory: '동주민센터',
    district: '중앙동',
    address: '강릉시 토성로 163',
    summary: '중앙동 주민의 생활 민원과 행정 서비스를 돕는 도심권 동 행정기관이다.',
    highlight: '시장과 옛 관아, 학교가 가까운 원도심에서 주민센터가 생활 중심 역할을 한다.',
    challenge: '중앙동주민센터 주변에 있는 공공기관과 역사 장소를 함께 묶어 탐방 코스를 만들어 보세요.',
    lat: 37.7562,
    lng: 128.895,
    learnMoreUrl: 'https://www.gn.go.kr/www/index.do',
    tags: ['민원', '행정', '중앙동'],
    sourcePage: '3학년 자료꾸러미 지역 공공기관 확장',
    sourceTitle: SOURCE_TITLE_BY_ID['source-teacher-3'],
  }),
  ...ADDITIONAL_NEIGHBORHOOD_OFFICES.map((seed) => createPublicPlaceAtDistrict(seed)),
  ...ADDITIONAL_FIRE_SUBSTATIONS.map((seed) => createPublicPlaceAtDistrict(seed)),
];

function toGrades(values: number[]): Grade[] {
  return values.filter((value): value is Grade => value === 3 || value === 4);
}

function toDistrictKind(value: string): DistrictKind {
  if (value.endsWith('읍')) {
    return '읍';
  }
  if (value.endsWith('면')) {
    return '면';
  }
  if (value.endsWith('리')) {
    return '리';
  }
  return '동';
}

function collapseDistrictName(value: string) {
  if (value.startsWith('교') && value.endsWith('동')) {
    return '교동';
  }
  if (value.startsWith('포남') && value.endsWith('동')) {
    return '포남동';
  }
  return value;
}

function getRegionName(district: string) {
  const collapsed = collapseDistrictName(district);

  if (collapsed === '주문진읍' || collapsed === '연곡면' || collapsed === '사천면') {
    return '주문진권';
  }
  if (collapsed === '강동면' || collapsed === '옥계면') {
    return '정동진·옥계권';
  }
  if (collapsed === '왕산면' || collapsed === '성산면' || collapsed === '구정면') {
    return '대관령권';
  }
  if (collapsed === '경포동' || collapsed === '초당동' || collapsed === '송정동') {
    return '경포권';
  }

  return '시내권';
}

function makeHierarchy(district: string, districtKind: DistrictKind) {
  return {
    country: '대한민국',
    province: '강원특별자치도',
    city: '강릉시',
    district,
    districtKind,
  };
}

function averagePoints(points: Array<{ lat: number; lng: number }>) {
  if (!points.length) {
    return CITY_CENTER;
  }

  return {
    lat: points.reduce((sum, point) => sum + point.lat, 0) / points.length,
    lng: points.reduce((sum, point) => sum + point.lng, 0) / points.length,
  };
}

function mapDbCategoryToPlaceCategory(categoryIds: string[]): PlaceCategory {
  if (categoryIds.includes('public-service')) {
    return '공공기관';
  }
  if (categoryIds.includes('shopping')) {
    return '전통시장/먹거리';
  }
  if (categoryIds.includes('nature')) {
    return '자연/지리';
  }
  if (categoryIds.includes('history')) {
    return '문화/역사';
  }
  if (categoryIds.includes('transport')) {
    return '이동/교통';
  }
  if (categoryIds.includes('culture')) {
    return '교육/문화';
  }
  if (categoryIds.includes('leisure')) {
    return '관광 명소';
  }

  return '체험학습';
}

function createHighlight(category: PlaceCategory, regionName: string, district: string) {
  const templates: Record<PlaceCategory, string> = {
    '관광 명소': `${regionName}에서 많이 찾는 대표 명소로, 장소의 분위기와 관광 요소를 함께 살펴볼 수 있어요.`,
    '자연/지리': `${district}의 지형과 생태를 느낄 수 있어, 강릉의 자연환경을 탐구하기 좋아요.`,
    '문화/역사': `강릉의 옛이야기와 역사 흔적이 남아 있어 지역 정체성을 이해하는 데 도움이 돼요.`,
    공공기관: `우리 생활을 돕는 행정·공공 서비스가 어떻게 운영되는지 살펴볼 수 있어요.`,
    '교육/문화': `배움과 문화생활이 만나는 공간으로, 시민들이 이용하는 생활 인프라를 이해하기 좋아요.`,
    '전통시장/먹거리': `강릉 사람들의 생활과 먹거리 문화가 모이는 장소라 지역 경제의 흐름을 볼 수 있어요.`,
    '이동/교통': `사람과 물자가 오가는 길목으로, 강릉의 연결성과 이동 변화를 이해하는 핵심 장소예요.`,
    '안전/건강': `안전과 건강을 지키는 기능을 알아보며 생활 속 공공서비스를 연결해 볼 수 있어요.`,
    체험학습: `실제로 보고 움직이며 배우기 좋아서 학년별 체험 탐구 장소로 활용할 수 있어요.`,
  };

  return templates[category];
}

function createChallenge(category: PlaceCategory) {
  const templates: Record<PlaceCategory, string> = {
    '관광 명소': '이곳을 찾는 사람들이 왜 강릉다움을 느끼는지 핵심 이유를 세 가지로 정리해 보세요.',
    '자연/지리': '지형, 물, 숲, 바람 가운데 눈에 띄는 자연 요소를 골라 우리 생활과 어떻게 연결되는지 써 보세요.',
    '문화/역사': '옛날 이야기나 역사 흔적이 오늘의 강릉 사람들에게 어떤 의미인지 한 문장으로 설명해 보세요.',
    공공기관: '이 기관이 시민들의 하루를 어떤 방식으로 돕는지 생활 장면과 함께 적어 보세요.',
    '교육/문화': '배움과 문화생활이 이 장소에서 어떻게 함께 이루어지는지 활동 장면을 상상해 보세요.',
    '전통시장/먹거리': '판매되는 물건이나 음식 중 강릉을 잘 보여 주는 것을 골라 까닭을 말해 보세요.',
    '이동/교통': '이 장소가 강릉 안팎을 연결하는 데 어떤 역할을 하는지 이동 경로와 함께 설명해 보세요.',
    '안전/건강': '안전 또는 건강을 지키는 데 필요한 시설과 사람들의 역할을 찾아 메모해 보세요.',
    체험학습: '직접 가 본다면 어떤 관찰 활동을 해 보고 싶은지 준비물과 함께 적어 보세요.',
  };

  return templates[category];
}

function pickLearnMoreUrl(placeId: string, lessonIds: string[]) {
  const specificOverrides: Record<string, string> = {
    'place-gyeongpodae': 'https://www.gn.go.kr/tour/sub04_02_01.do',
    'place-seongyojang': 'https://www.gn.go.kr/tour/sub04_04_01.do',
    'place-ojukheon': 'https://www.gn.go.kr/museum/index.do',
    'place-coffee-street': 'https://www.gn.go.kr/tour/sub05_03.do',
    'place-unification-park': 'https://www.gn.go.kr/tour/sub04_04_07.do',
    'place-jeongdongjin-station': 'https://www.gn.go.kr/tour/sub04_01_05.do',
  };

  if (specificOverrides[placeId]) {
    return specificOverrides[placeId];
  }

  return curriculumDb.resources.find(
    (resource) =>
      resource.kind === 'website' &&
      resource.lessonIds.some((lessonId) => lessonIds.includes(lessonId)),
  )?.url;
}

const schools: School[] = officialGangneungSchools.map((school) => ({
  ...school,
  ...(SCHOOL_COORDINATE_OVERRIDES[school.id] ?? {}),
  regionName: getRegionName(school.district),
  mascot:
    school.districtKind === '동'
      ? '솔이'
      : school.districtKind === '읍'
        ? '바다향이'
        : '산들향이',
  hierarchy: makeHierarchy(school.district, school.districtKind),
}));

const districtPointsFromSchools = new Map<string, Array<{ lat: number; lng: number }>>();

schools.forEach((school) => {
  const key = collapseDistrictName(school.district);
  const current = districtPointsFromSchools.get(key) ?? [];
  current.push({ lat: school.lat, lng: school.lng });
  districtPointsFromSchools.set(key, current);
});

const districtCenterFromSchools = new Map<string, { lat: number; lng: number }>();

districtPointsFromSchools.forEach((points, key) => {
  districtCenterFromSchools.set(key, averagePoints(points));
});

const basePlaces: Place[] = curriculumDb.places.map((place) => {
  const area = AREA_BY_ID[place.administrativeAreaId];
  const regionName = REGION_BY_ID[place.regionId];
  const category = mapDbCategoryToPlaceCategory(place.categoryIds);
  const categoryNames = place.categoryIds.map((id) => DB_CATEGORY_NAME_BY_ID[id]);
  const subCategory =
    PLACE_SUBCATEGORY_OVERRIDES[place.id] ?? categoryNames.join(' · ');
  const override = PLACE_OVERRIDES[place.id];
  const displayDistrict = override?.district ?? area.name;
  const collapsedDistrict = collapseDistrictName(area.name);
  const fallbackPoint =
    districtCenterFromSchools.get(collapsedDistrict) ?? CITY_CENTER;
  const lat = override?.lat ?? fallbackPoint.lat;
  const lng = override?.lng ?? fallbackPoint.lng;
  const tags = [
    regionName,
    displayDistrict,
    ...categoryNames,
    ...place.lessonIds.map((lessonId) => LESSON_TITLE_BY_ID[lessonId]).filter(Boolean),
  ]
    .filter(Boolean)
    .slice(0, 7);
  const themes: PlaceTheme[] = [];

  if (place.categoryIds.includes('history') || place.name.includes('단오')) {
    themes.push('heritage');
  }
  if (place.categoryIds.includes('nature')) {
    themes.push('nature');
  }
  if (place.categoryIds.includes('public-service')) {
    themes.push('public');
  }
  if (place.lessonIds.some((lessonId) => lessonId.startsWith('g3-u2'))) {
    themes.push('story', 'compare');
  }
  if (place.lessonIds.some((lessonId) => lessonId.startsWith('g4-u2'))) {
    themes.push('heritage');
  }
  if (place.lessonIds.some((lessonId) => lessonId.startsWith('g4-u3'))) {
    themes.push('story');
  }

  return {
    id: place.id,
    name: place.name,
    category,
    subCategory,
    district: displayDistrict,
    districtKind: toDistrictKind(displayDistrict),
    adminDong: override?.adminDong,
    legalDong: override?.legalDong,
    regionName,
    address: override?.address ?? `강릉시 ${displayDistrict} 일대`,
    summary: place.summary,
    highlight: createHighlight(category, regionName, displayDistrict),
    challenge: createChallenge(category),
    grades: toGrades(place.gradeValues),
    lat,
    lng,
    accent: CATEGORY_ACCENT[category],
    tags,
    learnMoreUrl: override?.learnMoreUrl ?? pickLearnMoreUrl(place.id, place.lessonIds),
    mapQuery: `${place.name}, ${displayDistrict}, 강릉시`,
    sourcePage: place.pageReference,
    sourceTitle: SOURCE_TITLE_BY_ID[place.sourceDocumentId],
    themes: [...new Set(themes)],
  };
});

function dedupePlacesById(items: Place[]) {
  const seen = new Set<string>();

  return items.filter((item) => {
    if (seen.has(item.id)) {
      return false;
    }

    seen.add(item.id);
    return true;
  });
}

interface PublicLearningTemplate {
  easyDescription: string;
  importance: string;
  keywords: string[];
  keywordExplanations: Place['keywordExplanations'];
  inquiryQuestions: string[];
  activities: string[];
  teacherTips: string[];
  relatedLessons: string[];
  assessmentFocus: string;
}

function getPublicLearningTemplate(place: Place): PublicLearningTemplate {
  const name = place.name;
  const district = place.district;
  const subCategory = place.subCategory;

  if (subCategory.includes('우체국') || name.includes('우체국') || name.includes('우편취급국') || name.includes('취급국')) {
    return {
      easyDescription: `${name}은 편지와 소포를 보내고 받을 수 있게 도와주는 생활 공공기관이에요.`,
      importance: '우체국을 살펴보면 사람, 학교, 가게, 다른 지역이 물건과 소식으로 이어지는 모습을 알 수 있어요.',
      keywords: ['우편', '소포', '생활 서비스'],
      keywordExplanations: [
        { term: '우편', explanation: '편지나 엽서처럼 글과 소식을 보내는 일이에요.' },
        { term: '소포', explanation: '상자나 꾸러미에 담아 보내는 물건이에요.' },
        { term: '생활 서비스', explanation: '사람들의 일상생활을 편리하게 돕는 일이에요.' },
      ],
      inquiryQuestions: [
        '우체국은 사람과 사람을 어떻게 이어 줄까요?',
        `${district}에 우체국이 있으면 주민 생활은 어떤 점이 편리할까요?`,
      ],
      activities: ['편지나 소포가 우리 집까지 오는 과정을 순서대로 그려 보세요.'],
      teacherTips: ['우편, 택배, 온라인 주문을 연결하면 지역 안팎의 이동과 생활 변화를 함께 다룰 수 있어요.'],
      relatedLessons: ['3학년 우리 고장의 생활 모습', '4학년 지역 변화와 교통'],
      assessmentFocus: '학생이 우체국의 역할을 생활 속 사례와 연결해 설명하는지 확인합니다.',
    };
  }

  if (subCategory.includes('체육시설') || name.includes('체육') || name.includes('운동장') || name.includes('수영장') || name.includes('경기장')) {
    return {
      easyDescription: `${name}은 시민들이 운동하고 건강을 지킬 수 있도록 만든 공공체육시설이에요.`,
      importance: '공공체육시설은 누구나 건강하게 생활할 수 있도록 지역이 함께 마련한 생활 기반 시설이에요.',
      keywords: ['체육시설', '건강', '공공서비스'],
      keywordExplanations: [
        { term: '체육시설', explanation: '운동을 하거나 경기를 할 수 있게 만든 장소예요.' },
        { term: '건강', explanation: '몸과 마음이 튼튼하고 잘 지내는 상태예요.' },
        { term: '공공서비스', explanation: '시민 모두를 위해 공공기관이 제공하는 도움이나 시설이에요.' },
      ],
      inquiryQuestions: [
        '공공체육시설은 누구를 위해 만들어졌을까요?',
        `${district} 주민이 이 시설을 이용하면 생활이 어떻게 달라질까요?`,
      ],
      activities: ['학교 주변 체육시설과 공원을 찾아 이용 목적을 비교해 보세요.'],
      teacherTips: ['체육시설은 “놀이 장소”를 넘어 건강, 복지, 시민 생활과 연결해 발문하면 사회과 탐구가 됩니다.'],
      relatedLessons: ['3학년 우리 고장의 공공시설', '4학년 지역 생활과 복지'],
      assessmentFocus: '학생이 공공체육시설의 이용 대상과 지역 생활 효과를 말할 수 있는지 확인합니다.',
    };
  }

  if (subCategory.includes('주민센터') || subCategory.includes('읍면사무소') || name.includes('주민센터') || name.includes('행정복지센터') || name.includes('사무소')) {
    return {
      easyDescription: `${name}은 ${district} 주민의 생활 민원과 복지 일을 돕는 행정기관이에요.`,
      importance: '주민센터와 읍·면사무소는 주민이 가까운 곳에서 생활에 필요한 도움을 받게 해 주는 장소예요.',
      keywords: ['주민센터', '민원', '복지'],
      keywordExplanations: [
        { term: '주민센터', explanation: '동네 주민의 여러 일을 가까이에서 도와주는 공공기관이에요.' },
        { term: '민원', explanation: '주민이 공공기관에 부탁하거나 해결을 요청하는 일이에요.' },
        { term: '복지', explanation: '사람들이 더 안전하고 편안하게 살 수 있도록 돕는 일이에요.' },
      ],
      inquiryQuestions: [
        '우리 동네 주민센터에서는 어떤 일을 할까요?',
        '주민센터가 학교 주변에 있으면 어떤 점이 편리할까요?',
      ],
      activities: ['학교 주변 공공기관을 찾아 역할별로 분류해 보세요.'],
      teacherTips: ['주민센터를 옛 관아, 오늘날 시청과 비교하면 행정 기능의 크기와 역할 차이를 이해하기 쉽습니다.'],
      relatedLessons: ['3학년 공공기관과 생활', '4학년 옛 중심지와 오늘 중심지 비교'],
      assessmentFocus: '학생이 주민센터가 주민 생활을 돕는 구체적인 일을 한 가지 이상 말하는지 확인합니다.',
    };
  }

  if (subCategory.includes('보건') || subCategory.includes('병원') || name.includes('보건') || name.includes('의료원') || name.includes('병원')) {
    return {
      easyDescription: `${name}은 주민의 건강을 살피고 아플 때 도움을 받을 수 있는 보건·의료 기관이에요.`,
      importance: '보건기관은 예방접종, 건강 상담, 감염병 대응처럼 지역 사람들이 건강하게 지내도록 돕습니다.',
      keywords: ['보건', '예방', '건강'],
      keywordExplanations: [
        { term: '보건', explanation: '사람들이 건강하게 지내도록 미리 살피고 돕는 일이에요.' },
        { term: '예방', explanation: '문제가 생기기 전에 미리 막는 일이에요.' },
        { term: '건강', explanation: '몸과 마음이 튼튼하고 안전한 상태예요.' },
      ],
      inquiryQuestions: [
        '보건기관은 병원과 어떤 점이 같고 다를까요?',
        `${district}에 보건기관이 있으면 주민들은 어떤 도움을 받을 수 있을까요?`,
      ],
      activities: ['보건소, 병원, 약국의 역할을 비교표로 정리해 보세요.'],
      teacherTips: ['치료보다 예방과 공공 보건의 역할을 강조하면 생활 안전 단원과 자연스럽게 연결됩니다.'],
      relatedLessons: ['3학년 안전과 건강', '4학년 지역 공공서비스'],
      assessmentFocus: '학생이 보건기관과 병원의 역할을 비교해 설명하는지 확인합니다.',
    };
  }

  if (subCategory.includes('경찰') || subCategory.includes('지구대') || subCategory.includes('파출소') || subCategory.includes('치안') || name.includes('경찰') || name.includes('지구대') || name.includes('파출소')) {
    return {
      easyDescription: `${name}은 주민의 안전과 질서를 지키는 경찰 기관이에요.`,
      importance: '경찰 기관은 교통안전, 생활안전, 신고 대응을 통해 학생과 주민이 안전하게 생활하도록 돕습니다.',
      keywords: ['경찰', '안전', '질서'],
      keywordExplanations: [
        { term: '경찰', explanation: '사람들의 안전과 질서를 지키는 일을 하는 기관이에요.' },
        { term: '안전', explanation: '위험하지 않고 편안한 상태예요.' },
        { term: '질서', explanation: '여러 사람이 함께 지키는 약속과 규칙이에요.' },
      ],
      inquiryQuestions: [
        '경찰 기관은 학교 주변 안전을 위해 어떤 일을 할까요?',
        '우리 동네에서 안전을 위해 지켜야 할 약속은 무엇일까요?',
      ],
      activities: ['학교 주변 안전 지도를 만들고 경찰이 도울 수 있는 지점을 표시해 보세요.'],
      teacherTips: ['학생 생활과 가까운 교통안전, 길 건너기, 신고 상황을 예로 들면 이해가 쉽습니다.'],
      relatedLessons: ['3학년 안전한 생활권', '4학년 공공기관의 역할'],
      assessmentFocus: '학생이 경찰 기관의 역할을 안전한 생활과 연결해 설명하는지 확인합니다.',
    };
  }

  if (subCategory.includes('소방') || subCategory.includes('119') || name.includes('소방') || name.includes('119')) {
    return {
      easyDescription: `${name}은 불이 나거나 위험한 일이 생겼을 때 출동해 사람을 돕는 소방 기관이에요.`,
      importance: '소방 기관은 화재, 구조, 구급 상황에서 지역 주민의 생명과 안전을 지키는 중요한 시설이에요.',
      keywords: ['소방', '119', '구조·구급'],
      keywordExplanations: [
        { term: '소방', explanation: '불을 끄고 위험한 상황에서 사람을 돕는 일이에요.' },
        { term: '119', explanation: '화재, 구조, 구급 상황에서 도움을 요청하는 전화번호예요.' },
        { term: '구조·구급', explanation: '위험한 사람을 구하고 아픈 사람을 병원으로 옮기는 일이에요.' },
      ],
      inquiryQuestions: [
        '119에 신고하면 어떤 순서로 도움을 받을까요?',
        '우리 학교와 집에서 화재를 예방하려면 무엇을 해야 할까요?',
      ],
      activities: ['화재 예방, 구조, 구급 상황 카드를 나누고 필요한 도움을 연결해 보세요.'],
      teacherTips: ['안전교육과 연결하되 공공기관의 역할, 위치, 생활권 접근성을 함께 보게 하세요.'],
      relatedLessons: ['3학년 안전과 공공기관', '4학년 지역 생활 안전망'],
      assessmentFocus: '학생이 소방 기관이 필요한 상황과 역할을 알맞게 연결하는지 확인합니다.',
    };
  }

  if (subCategory.includes('도서관') || subCategory.includes('교육') || name.includes('도서관') || name.includes('교육지원청') || name.includes('평생학습')) {
    return {
      easyDescription: `${name}은 책, 자료, 배움 활동을 통해 시민과 학생의 배움을 돕는 공공 교육·문화 시설이에요.`,
      importance: '교육·문화 공공시설은 학교 밖에서도 사람들이 배우고 자료를 찾고 문화를 만날 수 있게 합니다.',
      keywords: ['배움터', '자료', '문화'],
      keywordExplanations: [
        { term: '배움터', explanation: '새로운 것을 배우고 익히는 장소예요.' },
        { term: '자료', explanation: '공부하거나 조사할 때 도움을 주는 책, 글, 영상 같은 정보예요.' },
        { term: '문화', explanation: '사람들이 함께 만들고 즐기는 생활 방식과 활동이에요.' },
      ],
      inquiryQuestions: [
        '학교 밖에서 배울 수 있는 장소에는 어떤 곳이 있을까요?',
        `${name}은 학생과 어른에게 각각 어떤 도움을 줄까요?`,
      ],
      activities: ['도서관, 학교, 평생학습관의 공통점과 차이점을 비교해 보세요.'],
      teacherTips: ['자료 찾기 활동과 연결하면 지역 조사 수업에서 학생이 직접 근거를 찾는 연습을 할 수 있습니다.'],
      relatedLessons: ['3학년 지역 자료 조사', '4학년 우리 고장 소개 자료 만들기'],
      assessmentFocus: '학생이 교육·문화 시설의 이용 목적을 대상에 따라 구분하는지 확인합니다.',
    };
  }

  if (subCategory.includes('시청') || name.includes('시청')) {
    return {
      easyDescription: `${name}은 강릉의 여러 일을 계획하고 시민 생활을 돕는 공공기관이에요.`,
      importance: '시청은 교통, 복지, 안전, 문화처럼 강릉 전체의 생활을 계획하고 지원하는 중심 행정기관이에요.',
      keywords: ['시청', '공공기관', '행정'],
      keywordExplanations: [
        { term: '시청', explanation: '시의 여러 일을 맡아 계획하고 처리하는 공공기관이에요.' },
        { term: '공공기관', explanation: '시민 모두를 위해 일을 하는 기관이에요.' },
        { term: '행정', explanation: '사람들의 생활에 필요한 일을 계획하고 처리하는 일이에요.' },
      ],
      inquiryQuestions: [
        '시청은 우리 생활에서 어떤 일을 도와줄까요?',
        '옛날 관아와 오늘날 시청은 어떤 점이 같고 다를까요?',
      ],
      activities: ['강릉대도호부관아와 강릉시청을 비교표로 정리해 보세요.'],
      teacherTips: ['강릉대도호부관아와 연결해 옛 행정 중심지와 오늘 행정 중심지를 비교하게 하세요.'],
      relatedLessons: ['3학년 우리 고장의 공공기관', '4학년 옛날과 오늘날 행정 중심지'],
      assessmentFocus: '학생이 시청의 역할을 강릉 전체 생활과 연결해 말하는지 확인합니다.',
    };
  }

  return {
    easyDescription: `${name}은 주민 생활을 돕기 위해 마련된 공공기관이에요.`,
    importance: '공공기관은 혼자 해결하기 어려운 생활 문제를 지역사회가 함께 해결하도록 돕습니다.',
    keywords: ['공공기관', '생활', '지역사회'],
    keywordExplanations: [
      { term: '공공기관', explanation: '시민 모두를 위해 일을 하는 기관이에요.' },
      { term: '생활', explanation: '사람들이 매일 살아가는 모습이에요.' },
      { term: '지역사회', explanation: '같은 고장에 살며 서로 영향을 주고받는 사람들의 모임이에요.' },
    ],
    inquiryQuestions: [
      '이 공공기관은 주민 생활을 어떻게 도와줄까요?',
      '우리 학교 주변 공공기관을 역할별로 나누면 어떻게 분류할 수 있을까요?',
    ],
    activities: ['공공기관을 행정, 안전, 건강, 배움, 생활 서비스로 분류해 보세요.'],
    teacherTips: ['학생이 기관 이름보다 역할을 먼저 말하게 하면 생활 중심 지역 학습으로 이어집니다.'],
    relatedLessons: ['3학년 공공기관과 생활', '4학년 지역 생활 모습'],
    assessmentFocus: '학생이 공공기관의 이름과 역할을 연결해 설명하는지 확인합니다.',
  };
}

function buildPublicSourceLinks(place: Place) {
  return [
    ...(place.sourceLinks ?? []),
    ...(place.learnMoreUrl
      ? [{ title: `${place.sourceTitle}에서 ${place.name} 정보 보기`, url: place.learnMoreUrl }]
      : []),
    ...(place.coordinateSourceUrl
      ? [{ title: `지도에서 ${place.name} 위치 확인`, url: place.coordinateSourceUrl }]
      : []),
  ];
}

function enrichPlaceForLearning(place: Place): Place {
  if (place.category !== '공공기관') {
    return place;
  }

  const template = getPublicLearningTemplate(place);
  const coordinateStatus =
    place.coordinateStatus ?? (place.address.includes('일대') ? 'needs_review' : 'verified');
  const verificationStatus =
    place.verificationStatus ??
    (place.learnMoreUrl || place.sourceLinks?.length ? 'verified' : 'needs_review');

  return {
    ...place,
    summaryForStudents:
      place.summaryForStudents ?? place.easyDescription ?? template.easyDescription,
    easyDescription: place.easyDescription ?? template.easyDescription,
    importance: place.importance ?? template.importance,
    highlight: place.highlight || template.importance,
    keywords: place.keywords?.length ? place.keywords : template.keywords,
    keywordExplanations: place.keywordExplanations?.length
      ? place.keywordExplanations
      : template.keywordExplanations,
    inquiryQuestions: place.inquiryQuestions?.length
      ? place.inquiryQuestions
      : template.inquiryQuestions,
    activities: place.activities?.length ? place.activities : template.activities,
    teacherTips: place.teacherTips?.length ? place.teacherTips : template.teacherTips,
    relatedLessons: place.relatedLessons?.length
      ? place.relatedLessons
      : template.relatedLessons,
    sourceLinks: buildPublicSourceLinks(place),
    verificationStatus,
    coordinateStatus,
    coordinateBasis:
      place.coordinateBasis ??
      (coordinateStatus === 'needs_review'
        ? `${place.district} 대표 좌표로 표시되어 실제 위치 확인이 필요해요.`
        : `대표 좌표: ${place.name} 위치`),
    tags: [...new Set([...template.keywords, ...place.tags])].slice(0, 8),
  };
}

const places: Place[] = dedupePlacesById([
  ...basePlaces,
  ...EXTRA_PLACES,
  ...regionalStudyExtraPlaces,
])
  .map(applyRegionalStudyDetails)
  .map(enrichPlaceForLearning);
const PLACE_NAME_BY_ID = Object.fromEntries(
  places.map((item) => [item.id, item.name]),
) as Record<string, string>;

function pickPlaceIdsBySubCategory(
  predicate: (place: Place) => boolean,
  limit: number,
) {
  return places
    .filter((place) => place.category === '공공기관' && predicate(place))
    .slice(0, limit)
    .map((place) => place.id);
}

const publicServiceLearningContents: LearningContent[] = [
  {
    id: 'public-admin-compare',
    title: '시청과 주민센터는 어떤 일을 할까요?',
    type: '활동',
    summary: '강릉시청과 주민센터를 비교하며 큰 행정기관과 우리 동네 행정기관의 역할을 알아봐요.',
    duration: '20분',
    grades: [3, 4],
    relatedPlaceIds: [
      'place-gangneung-city-hall',
      ...pickPlaceIdsBySubCategory(
        (place) =>
          place.subCategory.includes('주민센터') ||
          place.subCategory.includes('읍면사무소'),
        4,
      ),
    ],
    outcome: '행정기관이 주민 생활을 돕는 방법을 역할에 따라 구분할 수 있어요.',
    materials: ['공공기관 역할 카드', '비교표'],
    steps: [
      '시청과 주민센터가 하는 일을 읽어요.',
      '강릉 전체를 돕는 일과 우리 동네를 돕는 일을 나누어요.',
      '옛 관아와 오늘날 행정기관의 공통점을 한 가지 말해요.',
    ],
    unitTitles: ['우리 고장의 공공기관', '옛날과 오늘날의 생활 모습'],
    lessonTitles: ['공공기관과 주민 생활', '옛 중심지와 오늘 중심지 비교'],
    keywords: ['시청', '주민센터', '행정', '민원'],
    factHighlights: [
      '시청은 강릉 전체의 일을 계획하고, 주민센터는 동네 가까이에서 생활 민원을 도와요.',
      '옛 관아와 오늘날 시청은 모두 고장의 일을 처리한다는 공통점이 있어요.',
    ],
    questionPrompts: [
      '우리 생활에서 시청의 도움이 필요한 일은 무엇일까요?',
      '주민센터가 학교 가까이에 있으면 어떤 점이 편리할까요?',
    ],
    teacherTip: '강릉대도호부관아와 강릉시청을 함께 보여 주면 행정 기능의 변화가 잘 드러납니다.',
    assessmentMethod: '비교표에 시청과 주민센터의 역할을 각각 한 가지 이상 근거와 함께 적었는지 확인합니다.',
    attachmentLabel: '공공기관 비교표',
    studentLink: '/student?grade=3&content=public-admin-compare',
    sourcePage: '공공기관 학습 보강',
    sourceTitle: '강릉시청',
    activityTypes: ['비교', '분류', '토의'],
    sourceLinks: [
      { title: '강릉시청 공식 누리집', url: 'https://www.gn.go.kr/www/index.do' },
    ],
    verificationStatus: 'verified',
  },
  {
    id: 'public-post-office-route',
    title: '편지와 소포는 어디를 지나갈까요?',
    type: '활동',
    summary: '우체국을 통해 편지와 소포가 사람과 지역을 이어 주는 과정을 순서대로 알아봐요.',
    duration: '20분',
    grades: [3, 4],
    relatedPlaceIds: pickPlaceIdsBySubCategory(
      (place) => place.subCategory.includes('우체국') || place.name.includes('우체국'),
      6,
    ),
    outcome: '우체국이 생활 서비스와 지역 간 연결에 어떤 역할을 하는지 설명할 수 있어요.',
    materials: ['우편 이동 순서 카드', '탐구 노트'],
    steps: [
      '편지나 소포를 보내는 사람과 받는 사람을 정해요.',
      '접수, 이동, 배달 순서로 카드를 배열해요.',
      '우리 동네 우체국이 없다면 어떤 불편이 생길지 이야기해요.',
    ],
    unitTitles: ['우리 고장의 생활 모습', '지역을 잇는 교통과 통신'],
    lessonTitles: ['생활 서비스와 공공기관', '지역 변화와 연결'],
    keywords: ['우체국', '우편', '소포', '연결'],
    factHighlights: [
      '우체국은 편지와 소포가 다른 사람과 지역으로 이동하도록 도와요.',
      '우편 서비스는 가정, 학교, 가게의 생활과 이어져 있어요.',
    ],
    questionPrompts: [
      '우체국은 사람과 사람을 어떻게 이어 줄까요?',
      '온라인 주문이 많아지면 우체국과 택배의 역할은 어떻게 달라질까요?',
    ],
    teacherTip: '학생이 실제로 받아 본 소포 경험을 말하게 하면 지역 간 연결을 쉽게 이해합니다.',
    assessmentMethod: '학생이 우편 이동 과정을 순서대로 설명하고 우체국의 생활 역할을 말하는지 확인합니다.',
    attachmentLabel: '우편 이동 순서 카드',
    studentLink: '/student?grade=3&content=public-post-office-route',
    sourcePage: '우체국 생활 서비스 보강',
    sourceTitle: '우정사업본부',
    activityTypes: ['순서화', '추론', '토의'],
    sourceLinks: [
      { title: '우정사업본부 우체국 안내', url: 'https://www.koreapost.go.kr/' },
    ],
    verificationStatus: 'verified',
  },
  {
    id: 'public-safety-map',
    title: '우리 동네 안전 기관 지도 만들기',
    type: '활동',
    summary: '경찰서, 지구대, 소방서, 119안전센터를 찾아 학교 주변 안전망을 지도에 표시해요.',
    duration: '40분',
    grades: [3, 4],
    relatedPlaceIds: [
      ...pickPlaceIdsBySubCategory(
        (place) =>
          place.subCategory.includes('경찰') ||
          place.subCategory.includes('지구대') ||
          place.subCategory.includes('파출소'),
        4,
      ),
      ...pickPlaceIdsBySubCategory(
        (place) => place.subCategory.includes('소방') || place.subCategory.includes('119'),
        4,
      ),
    ],
    outcome: '안전 기관이 어떤 상황에서 주민을 돕는지 구분하고 학교 주변 안전 지도를 만들 수 있어요.',
    materials: ['지도', '안전 상황 카드', '색연필'],
    steps: [
      '경찰 기관과 소방 기관을 지도에서 찾아요.',
      '교통안전, 화재, 구조, 구급 상황 카드를 알맞은 기관에 연결해요.',
      '학교 주변 안전을 위해 우리가 지킬 약속을 정해요.',
    ],
    unitTitles: ['안전한 생활과 공공기관'],
    lessonTitles: ['공공기관이 하는 일 알아보기', '학교 주변 안전 지도 만들기'],
    keywords: ['경찰', '소방', '119', '안전'],
    factHighlights: [
      '경찰 기관은 생활안전과 질서를 돕고, 소방 기관은 화재와 구조·구급 상황을 돕습니다.',
      '안전 기관의 위치를 알면 위급할 때 도움을 요청하는 방법을 생각할 수 있어요.',
    ],
    questionPrompts: [
      '학교 주변에서 경찰이 도울 수 있는 상황은 무엇일까요?',
      '119에 신고해야 하는 상황과 그렇지 않은 상황은 어떻게 구분할까요?',
    ],
    teacherTip: '안전교육으로만 끝내지 말고 기관의 위치, 역할, 생활권 접근성을 함께 보게 하세요.',
    assessmentMethod: '학생이 상황 카드와 안전 기관을 알맞게 연결하고 까닭을 말하는지 확인합니다.',
    attachmentLabel: '안전 기관 지도 활동지',
    studentLink: '/student?grade=3&content=public-safety-map',
    sourcePage: '지역 안전기관 학습 보강',
    sourceTitle: '강릉경찰서·강릉소방서',
    activityTypes: ['분류', '지도 읽기', '토의'],
    sourceLinks: [
      { title: '강릉경찰서 공식 누리집', url: 'https://www.gwpolice.go.kr/gn/' },
      { title: '강릉소방서 공식 누리집', url: 'https://gn119.gwd.go.kr/gn119' },
    ],
    verificationStatus: 'verified',
  },
  {
    id: 'public-health-life',
    title: '건강을 지키는 공공기관 찾기',
    type: '활동',
    summary: '보건소, 보건지소, 병원의 역할을 비교하며 지역 사람들이 건강을 지키는 방법을 알아봐요.',
    duration: '20분',
    grades: [3, 4],
    relatedPlaceIds: pickPlaceIdsBySubCategory(
      (place) =>
        place.subCategory.includes('보건') ||
        place.subCategory.includes('병원') ||
        place.name.includes('의료원'),
      6,
    ),
    outcome: '보건기관과 병원이 주민 건강을 위해 하는 일을 비교할 수 있어요.',
    materials: ['역할 비교표', '건강 상황 카드'],
    steps: [
      '보건소, 보건지소, 병원이 하는 일을 읽어요.',
      '예방, 상담, 치료가 필요한 상황을 분류해요.',
      '우리 가족에게 필요한 건강 서비스를 한 가지 골라요.',
    ],
    unitTitles: ['안전과 건강', '지역 공공서비스'],
    lessonTitles: ['건강을 돕는 공공기관', '생활 속 공공서비스 비교'],
    keywords: ['보건소', '예방', '건강', '병원'],
    factHighlights: [
      '보건기관은 예방과 건강 상담을 돕고, 병원은 진료와 치료를 맡는 경우가 많아요.',
      '지역마다 보건지소와 보건진료소가 있어 가까운 곳에서 도움을 받을 수 있어요.',
    ],
    questionPrompts: [
      '아프기 전에 건강을 지키는 방법에는 무엇이 있을까요?',
      '보건소와 병원은 어떤 점이 같고 다를까요?',
    ],
    teacherTip: '감염병, 예방접종, 건강 상담을 생활 장면과 연결하면 공공 보건의 의미가 분명해집니다.',
    assessmentMethod: '학생이 보건기관과 병원의 공통점과 차이점을 한 가지 이상 설명하는지 확인합니다.',
    attachmentLabel: '건강 기관 비교표',
    studentLink: '/student?grade=3&content=public-health-life',
    sourcePage: '지역 보건기관 학습 보강',
    sourceTitle: '강릉시보건소',
    activityTypes: ['비교', '분류', '추론'],
    sourceLinks: [
      { title: '강릉시보건소 공식 누리집', url: 'https://www.gn.go.kr/phc/index.do' },
    ],
    verificationStatus: 'verified',
  },
  {
    id: 'public-library-sports-life',
    title: '배움과 건강을 돕는 공공시설',
    type: '활동',
    summary: '도서관과 공공체육시설을 비교하며 지역 사람들이 배우고 건강을 지키는 방법을 알아봐요.',
    duration: '20분',
    grades: [3, 4],
    relatedPlaceIds: [
      ...pickPlaceIdsBySubCategory(
        (place) =>
          place.subCategory.includes('도서관') ||
          place.subCategory.includes('교육') ||
          place.name.includes('학습'),
        4,
      ),
      ...pickPlaceIdsBySubCategory(
        (place) => place.subCategory.includes('체육시설'),
        4,
      ),
    ],
    outcome: '배움 시설과 체육시설이 지역 생활에 주는 도움을 비교할 수 있어요.',
    materials: ['시설 역할 카드', '비교표'],
    steps: [
      '도서관과 체육시설의 이용자를 떠올려요.',
      '배움, 문화, 건강, 여가 중 어떤 역할인지 분류해요.',
      '우리 학교 주변에 더 필요한 시설을 고르고 까닭을 말해요.',
    ],
    unitTitles: ['우리 고장의 생활 시설', '지역 사람들의 생활 모습'],
    lessonTitles: ['공공시설의 역할 알아보기', '생활 모습 비교하기'],
    keywords: ['도서관', '체육시설', '배움', '건강'],
    factHighlights: [
      '도서관은 자료와 배움을 돕고, 공공체육시설은 운동과 건강한 생활을 돕습니다.',
      '공공시설은 특정 사람만이 아니라 시민 모두가 이용할 수 있도록 마련됩니다.',
    ],
    questionPrompts: [
      '도서관과 체육시설은 각각 누구에게 도움이 될까요?',
      '우리 동네에 공공시설이 많아지면 생활은 어떻게 달라질까요?',
    ],
    teacherTip: '학생이 “내가 이용할 시설”과 “우리 지역에 필요한 시설”을 나누어 생각하게 하세요.',
    assessmentMethod: '학생이 시설의 역할을 배움, 건강, 문화, 여가 중 알맞게 분류하는지 확인합니다.',
    attachmentLabel: '공공시설 비교표',
    studentLink: '/student?grade=3&content=public-library-sports-life',
    sourcePage: '공공 교육·체육시설 학습 보강',
    sourceTitle: '강릉시청',
    activityTypes: ['비교', '분류', '발표'],
    sourceLinks: [
      { title: '강릉시 공공체육시설 안내', url: 'https://www.gn.go.kr/gaf/index.do' },
      { title: '강릉시립도서관', url: 'https://www.gnslib.or.kr/' },
    ],
    verificationStatus: 'verified',
  },
];

const districtPoints = new Map<string, Array<{ lat: number; lng: number }>>();

places.forEach((place) => {
  const key = collapseDistrictName(place.district);
  const current = districtPoints.get(key) ?? [];
  current.push({ lat: place.lat, lng: place.lng });
  districtPoints.set(key, current);
});

schools.forEach((school) => {
  const key = collapseDistrictName(school.district);
  const current = districtPoints.get(key) ?? [];
  current.push({ lat: school.lat, lng: school.lng });
  districtPoints.set(key, current);
});

const districtCenterMap = new Map<string, { lat: number; lng: number }>();

districtPoints.forEach((points, key) => {
  districtCenterMap.set(key, averagePoints(points));
});

function getRelatedPlaceIds(lessonIds: string[]) {
  const ids = places
    .filter((place) => {
      return lessonIds.some((lessonId) => {
        const lessonTitle = LESSON_TITLE_BY_ID[lessonId];

        return Boolean(
          lessonTitle && place.tags.some((tag) => tag.includes(lessonTitle)),
        );
      });
    })
    .map((place) => place.id);

  if (ids.length) {
    return ids;
  }

  const matched = curriculumDb.places
    .filter((place) => lessonIds.some((lessonId) => place.lessonIds.includes(lessonId)))
    .map((place) => place.id);

  return [...new Set(matched)].slice(0, 3);
}

function mapActivityToContentType(kind: string): ContentType {
  if (kind === 'roleplay') {
    return '미션';
  }
  if (kind === 'song') {
    return '영상';
  }
  return '활동';
}

function uniqueStrings(values: Array<string | undefined>) {
  return [...new Set(values.filter(Boolean) as string[])];
}

function getUnitIds(unitIds: string[], lessonIds: string[]) {
  const derivedUnitIds = lessonIds
    .map((lessonId) => LESSON_BY_ID[lessonId]?.unitId)
    .filter(Boolean) as string[];

  return uniqueStrings([...unitIds, ...derivedUnitIds]);
}

function getUnitTitles(unitIds: string[], lessonIds: string[]) {
  return getUnitIds(unitIds, lessonIds)
    .map((unitId) => UNIT_TITLE_BY_ID[unitId])
    .filter(Boolean);
}

function getLessonTitles(lessonIds: string[]) {
  return lessonIds
    .map((lessonId) => LESSON_BY_ID[lessonId])
    .filter(Boolean)
    .map((lesson) => `${lesson.lessonCode} ${lesson.title}`);
}

function getRelatedPlaceNames(relatedPlaceIds: string[]) {
  return relatedPlaceIds
    .map((placeId) => PLACE_NAME_BY_ID[placeId])
    .filter(Boolean);
}

function getFactHighlights(
  unitIds: string[],
  lessonIds: string[],
  gradeValues: number[],
  excludeId?: string,
) {
  const matchedFactCards = curriculumDb.factCards
    .filter((fact) => fact.id !== excludeId)
    .map((fact) => {
      let score = 0;

      if (lessonIds.some((lessonId) => fact.lessonIds.includes(lessonId))) {
        score += 4;
      }
      if (unitIds.some((unitId) => fact.unitIds.includes(unitId))) {
        score += 2;
      }
      if (gradeValues.some((gradeValue) => fact.gradeValues.includes(gradeValue))) {
        score += 1;
      }

      return { fact, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((left, right) => right.score - left.score)
    .map((entry) => entry.fact.body);

  return uniqueStrings(matchedFactCards).slice(0, 2);
}

function getKeywordTerms(
  text: string,
  gradeValues: number[],
  limit = 3,
) {
  const loweredText = text.toLowerCase();
  const matchingTerms = curriculumDb.glossaryTerms
    .filter((term) => gradeValues.some((gradeValue) => term.gradeValues.includes(gradeValue)))
    .filter((term) => {
      return (
        loweredText.includes(term.term.toLowerCase()) ||
        loweredText.includes(term.meaning.toLowerCase())
      );
    })
    .map((term) => `${term.term}(${term.meaning})`);

  if (matchingTerms.length >= limit) {
    return uniqueStrings(matchingTerms).slice(0, limit);
  }

  const fallbackTerms = curriculumDb.glossaryTerms
    .filter((term) => gradeValues.some((gradeValue) => term.gradeValues.includes(gradeValue)))
    .map((term) => `${term.term}(${term.meaning})`);

  return uniqueStrings([...matchingTerms, ...fallbackTerms]).slice(0, limit);
}

function buildQuestionPrompts(
  title: string,
  relatedPlaceIds: string[],
  lessonTitles: string[],
  isActivity = false,
) {
  const relatedPlaces = getRelatedPlaceNames(relatedPlaceIds);
  const placeLabel = relatedPlaces[0] ?? '강릉';
  const lessonLabel = lessonTitles[0] ?? '이번 차시';
  const lastQuestion = isActivity
    ? '내가 직접 해 본 활동에서 가장 기억에 남는 점은 무엇인지 말해 볼까요?'
    : '우리 학교 주변과 비교하면 어떤 점이 같고 다른지 이야기해 볼까요?';

  return [
    `${lessonLabel}와 ${title}는 어떤 점에서 이어질까요?`,
    `${placeLabel}와 연결해서 보면 꼭 기억해야 할 핵심은 무엇일까요?`,
    lastQuestion,
  ];
}

function buildTeacherTip(
  type: ContentType,
  attachmentLabel: string | undefined,
  relatedPlaceIds: string[],
) {
  const relatedPlaces = getRelatedPlaceNames(relatedPlaceIds);
  const placeLabel = relatedPlaces[0] ?? '관련 장소';

  if (type === '영상') {
    return `${placeLabel}를 지도에서 먼저 찾은 뒤 영상을 보면 장면과 장소가 더 잘 연결돼요.`;
  }
  if (type === '미션' || type === '활동') {
    return `${attachmentLabel ?? '활동 자료'}를 먼저 펼치고 ${placeLabel}와 연결해 말하기 활동으로 마무리하면 좋아요.`;
  }
  if (type === '자료') {
    return '제목과 사진을 먼저 보고 내용을 예측하게 하면 읽기 부담이 줄고 핵심을 더 잘 찾을 수 있어요.';
  }

  return '짧게 읽고 바로 말해 보는 흐름으로 운영하면 핵심 사실을 오래 기억하기 좋아요.';
}

function buildLearningContentMeta(
  options: {
    title: string;
    summary: string;
    type: ContentType;
    gradeValues: number[];
    lessonIds: string[];
    unitIds?: string[];
    relatedPlaceIds: string[];
    attachmentLabel?: string;
    excludeFactId?: string;
  },
) {
  const unitTitles = getUnitTitles(options.unitIds ?? [], options.lessonIds);
  const lessonTitles = getLessonTitles(options.lessonIds);
  const keywords = getKeywordTerms(
    `${options.title} ${options.summary} ${lessonTitles.join(' ')} ${unitTitles.join(' ')}`,
    options.gradeValues,
  );
  const factHighlights = getFactHighlights(
    options.unitIds ?? [],
    options.lessonIds,
    options.gradeValues,
    options.excludeFactId,
  );

  return {
    unitTitles,
    lessonTitles,
    keywords,
    factHighlights,
    questionPrompts: buildQuestionPrompts(
      options.title,
      options.relatedPlaceIds,
      lessonTitles,
      options.type !== '읽기',
    ),
    teacherTip: buildTeacherTip(
      options.type,
      options.attachmentLabel,
      options.relatedPlaceIds,
    ),
  };
}

const activityContents: LearningContent[] = curriculumDb.activities.map((activity) => {
  const type = mapActivityToContentType(activity.kind);
  const relatedPlaceIds = getRelatedPlaceIds(activity.lessonIds);
  const meta = buildLearningContentMeta({
    title: activity.title,
    summary: activity.description,
    type,
    gradeValues: activity.gradeValues,
    lessonIds: activity.lessonIds,
    unitIds: activity.unitIds,
    relatedPlaceIds,
    attachmentLabel: activity.attachmentName,
  });

  return {
    id: activity.id,
    title: activity.title,
    type,
    summary: activity.description,
    duration: `교재 ${activity.pageReference}쪽`,
    grades: toGrades(activity.gradeValues),
    relatedPlaceIds,
    outcome: `${activity.attachmentName}를 활용해 강릉의 장소와 생활 모습을 정리해 봐요.`,
    materials: [activity.attachmentName, '탐구 노트'],
    steps: [
      '연결된 장소와 자료를 먼저 살펴봐요.',
      '활동지 또는 놀이 자료로 핵심 내용을 정리해요.',
      '친구와 비교하며 강릉의 특징을 한 문장으로 말해요.',
    ],
    unitTitles: meta.unitTitles,
    lessonTitles: meta.lessonTitles,
    keywords: meta.keywords,
    factHighlights: meta.factHighlights,
    questionPrompts: meta.questionPrompts,
    teacherTip: meta.teacherTip,
    attachmentLabel: activity.attachmentName,
    sourcePage: activity.pageReference,
    sourceTitle: SOURCE_TITLE_BY_ID[activity.sourceDocumentId],
  };
});

const resourceContents: LearningContent[] = curriculumDb.resources.map((resource) => {
  const type = resource.kind === 'video' ? '영상' : '자료';
  const relatedPlaceIds = getRelatedPlaceIds(resource.lessonIds);
  const meta = buildLearningContentMeta({
    title: resource.title,
    summary: resource.description,
    type,
    gradeValues: resource.gradeValues,
    lessonIds: resource.lessonIds,
    unitIds: resource.unitIds,
    relatedPlaceIds,
    attachmentLabel: resource.kind === 'video' ? '영상 링크' : '자료 링크',
  });

  return {
    id: resource.id,
    title: resource.title,
    type,
    summary: resource.description,
    duration: `교재 ${resource.pageReference}쪽`,
    grades: toGrades(resource.gradeValues),
    relatedPlaceIds,
    outcome: '자료를 읽거나 시청한 뒤 강릉의 장소와 변화 모습을 스스로 연결할 수 있어요.',
    materials:
      resource.kind === 'video'
        ? ['영상 링크', '탐구 노트']
        : ['자료 링크', '탐구 노트'],
    steps: [
      '자료의 제목과 설명을 먼저 읽고 어떤 내용을 다루는지 예측해요.',
      '시청하거나 읽은 뒤 강릉의 장소, 생활 변화, 국가유산과 연결되는 장면을 찾아요.',
      '배운 내용을 지도나 발표 카드에 짧게 정리해요.',
    ],
    unitTitles: meta.unitTitles,
    lessonTitles: meta.lessonTitles,
    keywords: meta.keywords,
    factHighlights: meta.factHighlights,
    questionPrompts: meta.questionPrompts,
    teacherTip: meta.teacherTip,
    attachmentLabel: resource.kind === 'video' ? '영상 링크' : '자료 링크',
    linkUrl: resource.url,
    sourcePage: resource.pageReference,
    sourceTitle: SOURCE_TITLE_BY_ID[resource.sourceDocumentId],
  };
});

const factContents: LearningContent[] = curriculumDb.factCards.map((fact) => {
  const relatedPlaceIds = getRelatedPlaceIds(fact.lessonIds);
  const meta = buildLearningContentMeta({
    title: fact.title,
    summary: fact.body,
    type: '읽기',
    gradeValues: fact.gradeValues,
    lessonIds: fact.lessonIds,
    unitIds: fact.unitIds,
    relatedPlaceIds,
    attachmentLabel: '핵심 카드',
    excludeFactId: fact.id,
  });

  return {
    id: fact.id,
    title: fact.title,
    type: '읽기',
    summary: fact.body,
    duration: `핵심 카드 ${fact.pageReference}쪽`,
    grades: toGrades(fact.gradeValues),
    relatedPlaceIds,
    outcome: '강릉의 핵심 사실을 읽고, 왜 중요한지 자기 말로 설명할 수 있어요.',
    materials: ['핵심 카드', '탐구 노트'],
    steps: [
      '짧은 사실카드를 먼저 읽고 가장 중요한 낱말에 밑줄을 그어요.',
      '지도에서 관련 장소를 찾아 카드 내용과 연결해요.',
      '친구에게 한 문장으로 설명하며 핵심을 확인해요.',
    ],
    unitTitles: meta.unitTitles,
    lessonTitles: meta.lessonTitles,
    keywords: meta.keywords,
    factHighlights: uniqueStrings([fact.body, ...meta.factHighlights]).slice(0, 2),
    questionPrompts: meta.questionPrompts,
    teacherTip: meta.teacherTip,
    attachmentLabel: '핵심 카드',
    sourcePage: fact.pageReference,
    sourceTitle: SOURCE_TITLE_BY_ID[fact.sourceDocumentId],
  };
});

const glossaryContents: LearningContent[] = curriculumDb.glossaryTerms.map((term) => {
  const relatedUnitTitles = curriculumDb.units
    .filter((unit) => term.gradeValues.includes(unit.gradeValue))
    .slice(0, 2)
    .map((unit) => unit.title);
  const keyword = `${term.term}(${term.meaning})`;

  return {
    id: `glossary-${term.id}`,
    title: `낱말 익히기 · ${term.term}`,
    type: '자료',
    summary: `${term.term}는(은) '${term.meaning}'을 뜻해요. 강릉 자료를 읽을 때 자주 만나는 표현을 익혀 봐요.`,
    duration: `낱말 카드 ${term.pageReference}쪽`,
    grades: toGrades(term.gradeValues),
    relatedPlaceIds: [],
    outcome: '새 낱말의 뜻을 알고 강릉 학습 자료를 더 정확하게 이해할 수 있어요.',
    materials: ['낱말 카드', '탐구 노트'],
    steps: [
      '낱말과 뜻을 소리 내어 읽어요.',
      '이 낱말을 넣어 강릉을 설명하는 문장을 하나 만들어 봐요.',
      '친구와 뜻을 바꾸어 가며 짧은 퀴즈를 내 봐요.',
    ],
    unitTitles: relatedUnitTitles,
    lessonTitles: [],
    keywords: [keyword],
    factHighlights: [`${term.term}의 뜻은 ${term.meaning}이에요.`],
    questionPrompts: [
      `${term.term}를 넣어 강릉을 설명하는 문장을 만들어 볼까요?`,
      `이 낱말은 어떤 장소나 활동과 함께 떠오르나요?`,
      '우리 반 친구에게 뜻을 쉽게 설명하려면 어떻게 말하면 좋을까요?',
    ],
    teacherTip:
      '자료 읽기 전에 낱말 카드를 먼저 보여 주면 낯선 표현 때문에 막히는 학생을 도와주기 좋아요.',
    attachmentLabel: '낱말 카드',
    sourcePage: term.pageReference,
    sourceTitle: SOURCE_TITLE_BY_ID[term.sourceDocumentId],
  };
});

const contents: LearningContent[] = [
  ...regionalStudyContents,
  ...publicServiceLearningContents,
  ...activityContents,
  ...resourceContents,
  ...factContents,
  ...glossaryContents,
];

const fieldTripActivities: FieldTripActivity[] = [
  {
    id: 'fieldtrip-before-place-check',
    phase: 'before',
    title: '체험 전: 방문 장소 미리 찾기',
    placeIds: ['place-ojukheon', 'place-jungang-market', 'place-gangneung-city-hall'],
    learningGoal: '방문할 장소의 위치, 핵심 낱말, 예상 질문을 미리 정할 수 있어요.',
    keywords: ['위치', '핵심 낱말', '예상 질문'],
    checklist: [
      '지도에서 방문 장소를 찾아요.',
      '핵심 낱말 3개를 읽어요.',
      '현장에서 확인하고 싶은 질문을 하나 고릅니다.',
    ],
    studentPrompt: '내가 현장에서 꼭 확인하고 싶은 것은 무엇인가요?',
    teacherPrompt: '학생이 장소 이름보다 역할과 궁금한 점을 먼저 말하도록 안내하세요.',
    assessmentMethod: '학생이 방문 장소와 핵심 낱말, 예상 질문을 연결해 말하는지 확인합니다.',
  },
  {
    id: 'fieldtrip-during-observation',
    phase: 'during',
    title: '체험 중: 보고 듣고 표시하기',
    placeIds: ['place-gyeongpo-lake', 'place-jumunjin-market', 'place-gangneung-danoje-training-center'],
    learningGoal: '현장에서 안내판, 사람들의 이용 모습, 자연환경을 관찰할 수 있어요.',
    keywords: ['관찰', '안내판', '이용 모습'],
    checklist: [
      '안내판에서 핵심 낱말을 하나 찾아요.',
      '사람들이 이 장소를 어떻게 이용하는지 살펴요.',
      '사진이나 메모로 중요한 장면을 남겨요.',
    ],
    studentPrompt: '이 장소에서 가장 강릉답다고 느낀 모습은 무엇인가요?',
    teacherPrompt: '사진 촬영보다 관찰 근거를 말하게 하고, 안전 이동 동선을 먼저 확인하세요.',
    assessmentMethod: '학생이 관찰한 내용을 장소의 역할이나 지역 특징과 연결하는지 확인합니다.',
  },
  {
    id: 'fieldtrip-after-summary',
    phase: 'after',
    title: '체험 후: 강릉 생활과 연결해 정리하기',
    placeIds: ['place-wolhwa-street', 'place-chodang-tofu', 'place-gangneung-station'],
    learningGoal: '체험한 장소가 강릉 사람들의 생활과 어떻게 이어지는지 정리할 수 있어요.',
    keywords: ['정리', '생활 연결', '발표'],
    checklist: [
      '알게 된 점을 한 문장으로 씁니다.',
      '장소와 사람들의 생활이 이어지는 점을 찾습니다.',
      '친구에게 소개할 발표 문장을 만듭니다.',
    ],
    studentPrompt: '이 장소가 사라진다면 강릉 사람들의 생활은 어떻게 달라질까요?',
    teacherPrompt: '마무리 문장은 “이 장소는 강릉의 ____을 보여 준다” 형태로 정리하게 하세요.',
    assessmentMethod: '학생이 관찰 결과를 바탕으로 장소의 의미를 한두 문장으로 설명하는지 확인합니다.',
  },
];

const heritage: HeritageEntry[] = [
  {
    id: 'heritage-danoje',
    title: '강릉단오제',
    summary: '강릉 사람들의 세시풍속과 공동체 문화를 오늘까지 이어 온 대표 무형유산이다.',
    significance:
      '옛 제의와 놀이, 장터와 체험이 함께 이어져 지역의 생활문화가 살아 있는 국가유산이에요.',
    relatedPlaceId: 'place-gangneung-danoje-training-center',
    grades: [3, 4],
    accent: '#8c5fbf',
    sourcePage: '33-37, 48-49, 76',
    sourceTitle: SOURCE_TITLE_BY_ID['source-teacher-4'],
    learnMoreUrl: 'https://www.gn.go.kr/dano/',
  },
  {
    id: 'heritage-ojukheon',
    title: '오죽헌',
    summary: '신사임당과 율곡 이이 이야기로 널리 알려진 강릉의 대표 문화유산이다.',
    significance:
      '인물 이야기와 전통 건축이 함께 남아 있어 강릉의 역사·인물 교육을 연결하기 좋아요.',
    relatedPlaceId: 'place-ojukheon',
    grades: [3, 4],
    accent: '#8c5fbf',
    sourcePage: '12-13, 33-37',
    sourceTitle: SOURCE_TITLE_BY_ID['source-student-3'],
  },
  {
    id: 'heritage-gyeongpodae',
    title: '경포대',
    summary: '경포호와 동해를 바라보는 누각으로 강릉을 상징하는 역사 경관이다.',
    significance:
      '자연 풍경과 역사 공간이 함께 남아 있어 강릉의 아름다움과 문화유산 가치를 동시에 보여 줘요.',
    relatedPlaceId: 'place-gyeongpodae',
    grades: [3, 4],
    accent: '#5c80bc',
    sourcePage: '14-15, 33-37',
    sourceTitle: SOURCE_TITLE_BY_ID['source-student-3'],
  },
  {
    id: 'heritage-seongyojang',
    title: '강릉선교장',
    summary: '옛 사대부 가옥 구조와 생활문화를 살펴볼 수 있는 전통 한옥 공간이다.',
    significance:
      '조선 시대 주거문화와 가족 생활, 공간 구성의 특징을 실제 건물로 확인할 수 있어요.',
    relatedPlaceId: 'place-seongyojang',
    grades: [3, 4],
    accent: '#7b5e57',
    sourcePage: '14-15, 33-37',
    sourceTitle: SOURCE_TITLE_BY_ID['source-student-3'],
  },
  {
    id: 'heritage-hyanggyo',
    title: '강릉향교',
    summary: '전통 교육과 유교 문화를 보여 주는 역사 교육 공간이다.',
    significance:
      '옛날 배움의 공간을 통해 학교와 교육이 지역사회에서 어떤 역할을 했는지 생각하게 해 줘요.',
    relatedPlaceId: 'place-gangneung-hyanggyo',
    grades: [3, 4],
    accent: '#7b5e57',
    sourcePage: '12-13, 33-37',
    sourceTitle: SOURCE_TITLE_BY_ID['source-student-3'],
  },
  {
    id: 'heritage-daedohobu',
    title: '강릉대도호부관아',
    summary: '강릉의 옛 행정 중심지로 관아 건물과 역사 이야기를 함께 품은 공간이다.',
    significance:
      '강릉이 지역 행정 중심지였던 흔적을 통해 우리 고장의 역할과 변화를 읽을 수 있어요.',
    relatedPlaceId: 'place-daedohobu-government-office',
    grades: [3, 4],
    accent: '#6b4e3d',
    sourcePage: '12-13, 33-37',
    sourceTitle: SOURCE_TITLE_BY_ID['source-student-3'],
  },
  {
    id: 'heritage-heo-park',
    title: '허균·허난설헌기념공원',
    summary: '허균과 허난설헌의 삶과 문학 세계를 기리는 기념 공간이다.',
    significance:
      '강릉이 길러 낸 인물과 문학 전통을 배우며 지역 문화유산의 의미를 폭넓게 살펴볼 수 있어요.',
    relatedPlaceId: 'place-heo-park',
    grades: [3, 4],
    accent: '#cf4d6f',
    sourcePage: '14-15, 33-37',
    sourceTitle: SOURCE_TITLE_BY_ID['source-student-3'],
  },
];

const compareEntries: CompareEntry[] = [
  {
    id: 'compare-wolhwa-story',
    title: '월화거리 이름의 유래와 오늘의 거리',
    summary:
      '연화부인과 무월랑의 옛이야기가 오늘의 도시 거리 이름으로 이어지며 장소의 기억을 남기고 있다.',
    beforeLabel: '옛이야기',
    nowLabel: '도시 공간 이름',
    details: [
      '월화거리는 옛이야기 속 인물 이름에서 유래했어요.',
      '지금은 시민과 관광객이 함께 걷는 대표 도심 거리예요.',
      '이름 하나에도 강릉의 역사와 이야기가 담겨 있어요.',
    ],
    relatedPlaceIds: ['place-wolhwa-street'],
    grades: [3, 4],
    accent: '#8c5fbf',
    sourcePage: '40-41',
    sourceTitle: SOURCE_TITLE_BY_ID['source-student-3'],
  },
  {
    id: 'compare-gyeongpo-change',
    title: '경포호의 과거와 현재',
    summary:
      '옛날 경포호에서는 뱃놀이와 낚시, 겨울 스케이트를 즐겼고 오늘은 산책과 축제, 생태 체험이 이루어진다.',
    beforeLabel: '뱃놀이와 낚시',
    nowLabel: '산책과 축제',
    details: [
      '경포호는 시대에 따라 즐기는 활동이 바뀌었어요.',
      '자연을 바라보는 방식도 생활 중심에서 관광과 생태 체험 중심으로 넓어졌어요.',
      '같은 장소도 시대 변화에 따라 쓰임이 달라질 수 있어요.',
    ],
    relatedPlaceIds: ['place-gyeongpodae', 'place-gyeongpo-provincial-park'],
    grades: [3],
    accent: '#4f9d5d',
    sourcePage: '46-47',
    sourceTitle: SOURCE_TITLE_BY_ID['source-student-3'],
  },
  {
    id: 'compare-dano-change',
    title: '단오제의 변화',
    summary:
      '1986년 단오제와 오늘날 단오제는 전통 그네 체험을 공유하지만, 오늘날에는 관광과 체험 요소가 더해졌다.',
    beforeLabel: '전통 세시풍속',
    nowLabel: '세계인이 찾는 축제',
    details: [
      '전통 제례와 놀이가 오늘날에도 이어지고 있어요.',
      '외국인 관광객, 체험 부스, 홍보 요소가 더해져 축제의 모습이 넓어졌어요.',
      '옛 문화가 현재의 지역 대표 콘텐츠로 성장한 사례예요.',
    ],
    relatedPlaceIds: ['place-gangneung-danoje-training-center'],
    grades: [3, 4],
    accent: '#cf4d6f',
    sourcePage: '48-49, 54',
    sourceTitle: SOURCE_TITLE_BY_ID['source-student-3'],
  },
  {
    id: 'compare-documents',
    title: '문헌으로 보는 생활 변화',
    summary:
      '옛 문헌을 통해 한자에서 한글로, 세로쓰기에서 가로쓰기로, 느린 이동에서 빠른 교통으로 변한 생활 모습을 읽을 수 있다.',
    beforeLabel: '옛 문헌과 교통',
    nowLabel: '현대 생활과 이동',
    details: [
      '기록 방식과 문자 사용이 달라졌어요.',
      '교통 발달로 다른 지역과의 연결도 훨씬 빨라졌어요.',
      '강릉역 같은 교통 거점은 변화된 생활을 잘 보여 줘요.',
    ],
    relatedPlaceIds: ['place-gangneung-station', 'place-jungang-market'],
    grades: [3],
    accent: '#5b6f8f',
    sourcePage: '42-45, 54',
    sourceTitle: SOURCE_TITLE_BY_ID['source-student-3'],
  },
  {
    id: 'compare-promotion',
    title: '강릉 알리기 방식의 변화',
    summary:
      '오늘의 강릉은 국가유산, 미술관, 축제, 관광지도와 온라인 자료를 함께 활용해 도시를 알리고 있다.',
    beforeLabel: '입소문과 기록',
    nowLabel: '지도와 디지털 홍보',
    details: [
      '예전에는 현장 경험과 기록이 중요했다면, 지금은 온라인 자료도 함께 쓰여요.',
      '축제, 관광지도, 시티투어, 영상 링크가 모두 강릉 홍보 자료가 돼요.',
      '학생들도 자료를 묶어 우리 고장을 소개하는 기획자가 될 수 있어요.',
    ],
    relatedPlaceIds: ['place-gangneung-city-hall', 'place-coffee-street', 'place-gyeongpodae'],
    grades: [4],
    accent: '#3f7fc8',
    sourcePage: '60-87',
    sourceTitle: SOURCE_TITLE_BY_ID['source-teacher-4'],
  },
];

const courses: Course[] = [
  {
    id: 'course-downtown',
    title: '시내권 역사 탐험 코스',
    theme: '관아와 시장, 거리로 보는 강릉 중심부',
    summary: '도심의 역사 공간과 생활 공간을 함께 지나며 강릉 시내권의 변화를 살펴보는 코스예요.',
    duration: '추천 70분',
    grades: [3, 4],
    regionName: '시내권',
    stopIds: [
      'place-gangneung-city-hall',
      'place-daedohobu-government-office',
      'place-wolhwa-street',
      'place-jungang-market',
      'place-gangneung-station',
    ],
    accent: '#f07a34',
  },
  {
    id: 'course-gyeongpo',
    title: '경포권 자연·문화 코스',
    theme: '호수와 누각, 인물 이야기로 보는 경포권',
    summary: '자연과 문화가 함께 어우러진 경포권을 따라 강릉의 대표 명소를 연결하는 코스예요.',
    duration: '추천 80분',
    grades: [3, 4],
    regionName: '경포권',
    stopIds: [
      'place-gyeongpodae',
      'place-seongyojang',
      'place-heo-park',
      'place-chodang-tofu',
      'place-coffee-street',
    ],
    accent: '#4f9d5d',
  },
  {
    id: 'course-jumunjin',
    title: '주문진권 바다 생활 코스',
    theme: '항구와 시장, 해양 자원으로 보는 바닷마을',
    summary: '바다와 맞닿은 주문진권의 생활과 먹거리, 교통 기능을 살펴보는 코스예요.',
    duration: '추천 65분',
    grades: [3, 4],
    regionName: '주문진권',
    stopIds: [
      'place-jumunjin-market',
      'place-jumunjin-port',
      'place-sodol-port',
      'place-marine-museum',
      'place-sogeumgang',
    ],
    accent: '#3f7fc8',
  },
  {
    id: 'course-daegwallyeong',
    title: '대관령권 숲과 고원 코스',
    theme: '산지 지형과 숲 자원으로 만나는 강릉 내륙',
    summary: '내륙 산지와 숲 자원을 중심으로 강릉의 자연환경을 입체적으로 살펴보는 코스예요.',
    duration: '추천 90분',
    grades: [3, 4],
    regionName: '대관령권',
    stopIds: [
      'place-solhyang-arboretum',
      'place-daegwallyeong-museum',
      'place-daegwallyeong-forest',
      'place-anbandegi',
      'place-nochusan',
    ],
    accent: '#5c7a29',
  },
  {
    id: 'course-jeongdongjin',
    title: '정동진·옥계권 해안 코스',
    theme: '기차역과 해돋이, 공원으로 보는 동해안 풍경',
    summary: '강릉 동해안의 풍경과 관광 자원을 따라가며 해안권의 특징을 익히는 코스예요.',
    duration: '추천 75분',
    grades: [3, 4],
    regionName: '정동진·옥계권',
    stopIds: [
      'place-unification-park',
      'place-jeongdongjin-station',
      'place-hourglass-park',
      'place-sunrise-park',
      'place-badabuchaegil',
    ],
    accent: '#cf4d6f',
  },
];

const etymologies: EtymologyEntry[] = curriculumDb.etymologies.map((entry) => {
  const area = AREA_BY_ID[entry.areaId];
  const center =
    districtCenterMap.get(collapseDistrictName(area.name)) ?? CITY_CENTER;

  return {
    id: entry.id,
    areaName: area.name,
    districtKind:
      area.areaType === 'eup'
        ? '읍'
        : area.areaType === 'myeon'
          ? '면'
          : '동',
    title: entry.title,
    summary: entry.summary,
    markerSummary: `${area.name} 이름에 담긴 이야기`,
    grades: [3, 4],
    accent: '#2f7b46',
    tags: [area.name, REGION_BY_ID[area.regionId], '지명유래'],
    sourcePage: entry.pageReference,
    sourceTitle: SOURCE_TITLE_BY_ID[entry.sourceDocumentId],
    lat: center.lat,
    lng: center.lng,
  };
});

const quizzes: QuizQuestion[] = [
  ...regionalStudyQuizzes,
  {
    id: 'quiz-danoje',
    grades: [3, 4],
    question: '유네스코 인류무형유산으로 널리 알려진 강릉의 대표 축제는 무엇일까요?',
    options: ['강릉단오제', '강릉커피축제', '경포벚꽃축제', '정동진 해돋이축제'],
    answerIndex: 0,
    explanation:
      '강릉단오제는 오랜 세시풍속과 놀이, 공동체 문화가 이어진 대표 무형유산이에요.',
  },
  {
    id: 'quiz-ojukheon',
    grades: [3, 4],
    question: '오죽헌과 가장 관련이 깊은 인물 묶음은 무엇일까요?',
    options: ['신사임당과 율곡 이이', '허균과 허난설헌', '김시습과 허균', '정철과 이황'],
    answerIndex: 0,
    explanation:
      '오죽헌은 신사임당과 율곡 이이 이야기로 널리 알려진 강릉의 대표 역사 공간이에요.',
  },
  {
    id: 'quiz-market',
    grades: [3, 4],
    question: '강릉의 생활 구매와 먹거리 문화를 살펴보기 좋은 대표 장소는 어디일까요?',
    options: ['중앙시장', '강릉역', '강릉시청', '강릉아트센터'],
    answerIndex: 0,
    explanation:
      '중앙시장은 먹거리와 생활용품이 모이는 강릉 대표 전통시장으로 지역 경제를 살펴보기 좋아요.',
  },
  {
    id: 'quiz-gyeongpo',
    grades: [3, 4],
    question: '경포대에서 함께 살펴보기 좋은 자연 요소는 무엇일까요?',
    options: ['경포호와 동해', '대관령 목장과 초원', '주문진항과 시장', '안반데기 고랭지밭'],
    answerIndex: 0,
    explanation:
      '경포대는 경포호와 동해를 함께 바라볼 수 있어 강릉의 자연 경관을 상징하는 장소예요.',
  },
  {
    id: 'quiz-jumunjin',
    grades: [3, 4],
    question: '주문진권에서 바다 생활과 시장 문화를 함께 볼 수 있는 장소 조합은 무엇일까요?',
    options: ['주문진항과 주문진 수산시장', '경포대와 오죽헌', '강릉시청과 시립미술관', '대관령박물관과 솔향수목원'],
    answerIndex: 0,
    explanation:
      '주문진항과 주문진 수산시장은 바다와 생활경제가 만나는 주문진권의 대표 장소예요.',
  },
  {
    id: 'quiz-station',
    grades: [3, 4],
    question: '강릉과 다른 지역을 연결하는 대표 교통 거점은 어디일까요?',
    options: ['강릉역', '월화거리', '경포가시연습지', '숲사랑홍보관'],
    answerIndex: 0,
    explanation:
      '강릉역은 강릉과 다른 지역을 빠르게 연결하는 교통 중심지로 생활 변화도 함께 보여 줘요.',
  },
  {
    id: 'quiz-heritage',
    grades: [4],
    question: '전통 교육과 유교 문화를 살펴볼 수 있는 강릉의 국가유산 성격 장소는 어디일까요?',
    options: ['강릉향교', '강릉항여객터미널', '강릉커피거리', '정동진해돋이공원'],
    answerIndex: 0,
    explanation:
      '강릉향교는 옛날 배움의 공간과 지역 역사 문화를 함께 살펴볼 수 있는 대표 장소예요.',
  },
  {
    id: 'quiz-route',
    grades: [4],
    question: '강릉을 알리는 방법을 탐구할 때 함께 활용하면 좋은 자료는 무엇일까요?',
    options: ['관광 지도와 사이버투어', '용돈 기입장만', '학교 시간표만', '연습장 한 장만'],
    answerIndex: 0,
    explanation:
      '관광 지도, 사이버투어, 영상 자료를 함께 보면 강릉의 자랑거리를 더 입체적으로 소개할 수 있어요.',
  },
];

function enrichQuizForReview(quiz: QuizQuestion): QuizQuestion {
  const reviewTargets: Record<string, Pick<QuizQuestion, 'relatedPlaceId' | 'relatedContentId' | 'wrongAnswerHint'>> = {
    'regional-quiz-jumunjin-market': {
      relatedPlaceId: 'place-jumunjin-market',
      relatedContentId: 'regional-sea-market-life',
      wrongAnswerHint: '시장에 모이는 물건이 어디에서 왔는지 떠올려 보세요.',
    },
    'regional-quiz-gyeongpo-lake': {
      relatedPlaceId: 'place-gyeongpo-lake',
      wrongAnswerHint: '호수와 습지는 생물이 살아가는 자연환경과 관련이 깊어요.',
    },
    'regional-quiz-chodang-tofu': {
      relatedPlaceId: 'place-chodang-tofu',
      relatedContentId: 'regional-food-card',
      wrongAnswerHint: '초당두부가 강릉의 바다와 어떻게 연결되는지 생각해 보세요.',
    },
    'regional-quiz-daedohobu': {
      relatedPlaceId: 'place-gangneung-city-hall',
      relatedContentId: 'public-admin-compare',
      wrongAnswerHint: '옛날 관아와 오늘날 행정기관의 공통점을 떠올려 보세요.',
    },
    'regional-quiz-wolhwa': {
      relatedPlaceId: 'place-wolhwa-street',
      wrongAnswerHint: '오래된 공간을 다시 고쳐 사람들이 이용하게 만드는 일을 떠올려 보세요.',
    },
    'regional-quiz-folk-arts': {
      relatedPlaceId: 'place-gangneung-folk-arts',
      wrongAnswerHint: '건물처럼 남는 유산이 아니라 사람이 배우고 전하는 문화예요.',
    },
    'quiz-danoje': {
      relatedPlaceId: 'place-gangneung-danoje-training-center',
      relatedContentId: 'regional-dano-community',
      wrongAnswerHint: '제례, 놀이, 장터, 공연이 함께 이어지는 강릉의 대표 축제를 떠올려 보세요.',
    },
    'quiz-ojukheon': {
      relatedPlaceId: 'place-ojukheon',
      wrongAnswerHint: '검은 대나무와 신사임당, 율곡 이이 이야기가 함께 나오는 장소예요.',
    },
    'quiz-market': {
      relatedPlaceId: 'place-jungang-market',
      wrongAnswerHint: '먹거리와 생활용품이 모이는 전통시장을 떠올려 보세요.',
    },
    'quiz-gyeongpo': {
      relatedPlaceId: 'place-gyeongpodae',
      wrongAnswerHint: '경포대에서 바라볼 수 있는 호수와 바다를 생각해 보세요.',
    },
    'quiz-jumunjin': {
      relatedPlaceId: 'place-jumunjin-port',
      relatedContentId: 'regional-sea-market-life',
      wrongAnswerHint: '바다 생활과 수산시장이 함께 보이는 주문진권 장소를 찾아보세요.',
    },
    'quiz-station': {
      relatedPlaceId: 'place-gangneung-station',
      wrongAnswerHint: '사람들이 다른 지역으로 이동할 때 이용하는 교통 거점을 떠올려 보세요.',
    },
    'quiz-heritage': {
      relatedPlaceId: 'place-gangneung-hyanggyo',
      wrongAnswerHint: '옛날 배움의 공간과 전통 교육을 보여 주는 장소예요.',
    },
    'quiz-route': {
      relatedContentId: 'regional-nearby-mission',
      wrongAnswerHint: '강릉을 소개하려면 지도, 영상, 관광 자료처럼 여러 자료를 함께 볼 수 있어요.',
    },
  };
  const target = reviewTargets[quiz.id] ?? {};

  return {
    ...quiz,
    ...target,
    reviewLink:
      target.relatedContentId
        ? `/student?grade=${quiz.grades.includes(3) ? 3 : 4}&content=${target.relatedContentId}`
        : target.relatedPlaceId
          ? `/explore?school=school-11&grade=${quiz.grades.includes(3) ? 3 : 4}&place=${target.relatedPlaceId}`
          : undefined,
  };
}

export const seedData: CityAppData = {
  city: {
    appName: '솔이랑 향이랑 강릉 대탐험',
    shortName: '강릉',
    tagline: '우리 고장 강릉을 지도와 자료로 탐험해요.',
    subtitle:
      '강릉교육지원청 학교현황과 자료집 기반 강릉 커리큘럼 DB를 연결해, 학교 선택부터 장소 탐방·지명유래·국가유산·생활 변화 학습까지 한 번에 이어지는 버전입니다.',
    introduction:
      '강릉 버전은 초등 3·4학년 사회 자료집을 바탕으로 시내권, 경포권, 주문진권, 대관령권, 정동진·옥계권을 따라 우리 고장을 탐험하도록 구성했어요. 학교를 고르면 행정구역 줌인, 코스 탐방, 지명유래, 국가유산, 옛날과 오늘날 비교까지 바로 이어집니다.',
    adminHint:
      '관리실에서는 전체 강릉 시드 데이터와 자료집 기반 커리큘럼 DB를 함께 확인할 수 있어요. 운영 단계에서는 실제 사진, 좌표 검증, 백엔드 통계 연동을 이어서 붙이면 됩니다.',
    missionSteps: [
      '학교 첫 글자와 학교명을 골라 우리 반의 출발 지점을 정해요.',
      '대한민국에서 강릉의 동·읍·면으로 줌인하며 학교 위치를 확인해요.',
      '장소, 옛이야기, 지명, 국가유산, 옛날과 오늘날, 자연 탭을 오가며 탐험해요.',
      '코스와 경로탐험, 지명유래 오버레이까지 켜서 강릉을 입체적으로 살펴봐요.',
    ],
    notice: {
      id: 'gangneung-launch',
      title: '자료집 기반 강릉 대탐험 안내',
      badge: '2026 강릉판',
      body: [
        '강릉교육지원청 초등학교 현황(기준일 2025년 4월 1일) 37교를 학교 선택 목록에 반영했어요.',
        '자료집에서 정리한 장소, 지명유래, 국가유산, 자료 링크, 활동지 정보를 지도 탐색 흐름에 연결했어요.',
        '카카오맵이 연결되어 있으면 학교 선택 뒤 대한민국 → 강원특별자치도 → 강릉시 → 선택한 동·읍·면으로 1초 간격 줌인 연출이 실행돼요.',
      ],
      buttonLabel: '탐험 시작',
    },
  },
  schools,
  places,
  contents,
  quizzes: quizzes.map(enrichQuizForReview),
  etymologies,
  heritage,
  compareEntries,
  courses,
  fieldTripActivities,
};
