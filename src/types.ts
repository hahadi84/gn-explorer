export type Grade = 3 | 4;

export type PlaceCategory =
  | '관광 명소'
  | '자연/지리'
  | '문화/역사'
  | '공공기관'
  | '교육/문화'
  | '전통시장/먹거리'
  | '이동/교통'
  | '안전/건강'
  | '체험학습';

export type ContentType = '읽기' | '활동' | '영상' | '미션' | '자료';
export type DistrictKind = '동' | '읍' | '면' | '리';
export type ExploreTabId =
  | 'places'
  | 'stories'
  | 'etymology'
  | 'heritage'
  | 'compare'
  | 'nature'
  | 'activities'
  | 'quiz';

export type MapMarkerKind =
  | 'school'
  | 'place'
  | 'story'
  | 'etymology'
  | 'heritage'
  | 'compare';

export interface Notice {
  id: string;
  title: string;
  badge: string;
  body: string[];
  buttonLabel: string;
  websiteInfo?: Array<{
    label: string;
    value: string;
  }>;
  developerInfo?: {
    heading: string;
    roleLines: string[];
    contact: string;
  };
}

export interface CityInfo {
  appName: string;
  shortName: string;
  tagline: string;
  subtitle: string;
  introduction: string;
  adminHint: string;
  missionSteps: string[];
  notice: Notice;
}

export interface AdminHierarchy {
  country: string;
  province: string;
  city: string;
  district: string;
  districtKind: DistrictKind;
}

export interface School {
  id: string;
  name: string;
  district: string;
  districtKind: DistrictKind;
  adminDong?: string;
  legalDong?: string;
  regionName: string;
  address: string;
  mascot?: string;
  phone: string;
  classCount: number;
  studentCount: number;
  foundedType: string;
  homepageUrl?: string;
  lat: number;
  lng: number;
  hierarchy: AdminHierarchy;
}

export interface Place {
  id: string;
  name: string;
  category: PlaceCategory;
  subCategory: string;
  district: string;
  districtKind: DistrictKind;
  adminDong?: string;
  legalDong?: string;
  regionName: string;
  address: string;
  summary: string;
  highlight: string;
  challenge: string;
  grades: Grade[];
  lat: number;
  lng: number;
  accent: string;
  tags: string[];
  learnMoreUrl?: string;
  mapQuery: string;
  sourcePage: string;
  sourceTitle: string;
  themes: Array<'heritage' | 'nature' | 'public' | 'story' | 'compare'>;
  summaryForStudents?: string;
  easyDescription?: string;
  importance?: string;
  keywords?: string[];
  keywordExplanations?: Array<{
    term: string;
    explanation: string;
  }>;
  inquiryQuestions?: string[];
  activities?: string[];
  teacherTips?: string[];
  relatedLessons?: string[];
  relatedQuizIds?: string[];
  sourceLinks?: Array<{
    title: string;
    url: string;
  }>;
  verificationStatus?: 'verified' | 'needs_review';
  coordinateStatus?: 'verified' | 'approximate' | 'needs_review';
  coordinateBasis?: string;
  coordinateSourceUrl?: string;
}

export interface LearningContent {
  id: string;
  title: string;
  type: ContentType;
  summary: string;
  duration: string;
  grades: Grade[];
  relatedPlaceIds: string[];
  outcome: string;
  materials: string[];
  steps: string[];
  unitTitles: string[];
  lessonTitles: string[];
  keywords: string[];
  factHighlights: string[];
  questionPrompts: string[];
  teacherTip: string;
  assessmentMethod?: string;
  studentLink?: string;
  attachmentLabel?: string;
  linkUrl?: string;
  sourcePage: string;
  sourceTitle: string;
  activityTypes?: string[];
  sourceLinks?: Array<{
    title: string;
    url: string;
  }>;
  verificationStatus?: 'verified' | 'needs_review';
}

export interface EtymologyEntry {
  id: string;
  areaName: string;
  districtKind: DistrictKind;
  title: string;
  summary: string;
  markerSummary: string;
  grades: Grade[];
  accent: string;
  tags: string[];
  sourcePage: string;
  sourceTitle: string;
  lat: number;
  lng: number;
}

export interface HeritageEntry {
  id: string;
  title: string;
  summary: string;
  significance: string;
  relatedPlaceId: string;
  grades: Grade[];
  accent: string;
  sourcePage: string;
  sourceTitle: string;
  learnMoreUrl?: string;
}

export interface CompareEntry {
  id: string;
  title: string;
  summary: string;
  beforeLabel: string;
  nowLabel: string;
  details: string[];
  relatedPlaceIds: string[];
  grades: Grade[];
  accent: string;
  sourcePage: string;
  sourceTitle: string;
}

export interface Course {
  id: string;
  title: string;
  theme: string;
  summary: string;
  duration: string;
  grades: Grade[];
  regionName: string;
  stopIds: string[];
  accent: string;
}

export interface QuizQuestion {
  id: string;
  grades: Grade[];
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  wrongAnswerHint?: string;
  relatedPlaceId?: string;
  relatedContentId?: string;
  reviewLink?: string;
}

export interface FieldTripActivity {
  id: string;
  phase: 'before' | 'during' | 'after';
  title: string;
  placeIds: string[];
  learningGoal: string;
  keywords: string[];
  checklist: string[];
  studentPrompt: string;
  teacherPrompt: string;
  assessmentMethod: string;
}

export interface MapMarker {
  id: string;
  name: string;
  kind: MapMarkerKind;
  categoryLabel: string;
  district: string;
  accent: string;
  lat: number;
  lng: number;
  glyph: string;
}

export interface CityAppData {
  city: CityInfo;
  schools: School[];
  places: Place[];
  contents: LearningContent[];
  quizzes: QuizQuestion[];
  etymologies: EtymologyEntry[];
  heritage: HeritageEntry[];
  compareEntries: CompareEntry[];
  courses: Course[];
  fieldTripActivities?: FieldTripActivity[];
}

export interface LocalStats {
  totalVisits: number;
  dailyVisits: Record<string, number>;
  schoolSelections: Record<string, number>;
  categoryViews: Record<string, number>;
  adminOpens: number;
  pageViews: Record<string, number>;
  placeViews: Record<string, number>;
  quizCompletions: number;
  adminLogins: number;
  recentEvents: StatsEventLogEntry[];
}

export interface StatsEventLogEntry {
  id: string;
  type:
    | 'visit'
    | 'pageView'
    | 'schoolSelection'
    | 'categoryView'
    | 'placeView'
    | 'quizComplete'
    | 'adminOpen'
    | 'adminLogin';
  label: string;
  createdAt: string;
  detail?: string;
}

export type PlaceOverrideEditableFields = Pick<
  Place,
  | 'name'
  | 'category'
  | 'subCategory'
  | 'address'
  | 'lat'
  | 'lng'
  | 'mapQuery'
  | 'summary'
  | 'easyDescription'
  | 'importance'
  | 'challenge'
  | 'keywords'
  | 'learnMoreUrl'
  | 'sourceLinks'
  | 'coordinateStatus'
  | 'coordinateBasis'
  | 'coordinateSourceUrl'
>;

export type PlaceOverride = Partial<PlaceOverrideEditableFields> & {
  id: string;
  updatedAt?: string;
  updatedBy?: string;
};

export type PlaceOverrideMap = Record<string, PlaceOverride>;
