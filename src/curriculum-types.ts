export type CurriculumSourceKind = 'pdf' | 'image';
export type CurriculumSourceRole = 'student-book' | 'teacher-pack' | 'cover';
export type CurriculumAreaType = 'dong' | 'eup' | 'myeon';
export type CurriculumResourceKind = 'website' | 'video' | 'archive';
export type CurriculumActivityKind =
  | 'worksheet'
  | 'board-game'
  | 'craft'
  | 'card'
  | 'song'
  | 'roleplay';

export interface CurriculumMetadata {
  version: string;
  city: string;
  title: string;
  subject: string;
  lastUpdated: string;
  description: string;
}

export interface CurriculumSourceDocument {
  id: string;
  title: string;
  kind: CurriculumSourceKind;
  role: CurriculumSourceRole;
  gradeValues: number[];
  fileName: string;
  sourcePath: string;
  notes: string;
}

export interface CurriculumGradeLevel {
  id: string;
  gradeValue: number;
  label: string;
  focus: string;
}

export interface CurriculumRegion {
  id: string;
  name: string;
  description: string;
}

export interface CurriculumPlaceCategory {
  id: string;
  name: string;
  description: string;
}

export interface CurriculumAdministrativeArea {
  id: string;
  name: string;
  areaType: CurriculumAreaType;
  regionId: string;
}

export interface CurriculumUnit {
  id: string;
  gradeValue: number;
  title: string;
  summary: string;
  pageReference: string;
  sourceDocumentId: string;
}

export interface CurriculumLesson {
  id: string;
  unitId: string;
  lessonCode: string;
  title: string;
  pageReference: string;
  summary: string;
}

export interface CurriculumPlace {
  id: string;
  name: string;
  regionId: string;
  administrativeAreaId: string;
  summary: string;
  pageReference: string;
  sourceDocumentId: string;
  gradeValues: number[];
  categoryIds: string[];
  lessonIds: string[];
}

export interface CurriculumEtymology {
  id: string;
  areaId: string;
  title: string;
  summary: string;
  pageReference: string;
  sourceDocumentId: string;
}

export interface CurriculumResource {
  id: string;
  title: string;
  kind: CurriculumResourceKind;
  url: string;
  description: string;
  pageReference: string;
  sourceDocumentId: string;
  gradeValues: number[];
  unitIds: string[];
  lessonIds: string[];
}

export interface CurriculumActivity {
  id: string;
  title: string;
  kind: CurriculumActivityKind;
  description: string;
  attachmentName: string;
  pageReference: string;
  sourceDocumentId: string;
  gradeValues: number[];
  unitIds: string[];
  lessonIds: string[];
}

export interface CurriculumGlossaryTerm {
  id: string;
  term: string;
  meaning: string;
  pageReference: string;
  sourceDocumentId: string;
  gradeValues: number[];
}

export interface CurriculumFactCard {
  id: string;
  title: string;
  body: string;
  pageReference: string;
  sourceDocumentId: string;
  gradeValues: number[];
  unitIds: string[];
  lessonIds: string[];
}

export interface CurriculumDatabase {
  metadata: CurriculumMetadata;
  sourceDocuments: CurriculumSourceDocument[];
  gradeLevels: CurriculumGradeLevel[];
  regions: CurriculumRegion[];
  placeCategories: CurriculumPlaceCategory[];
  administrativeAreas: CurriculumAdministrativeArea[];
  units: CurriculumUnit[];
  lessons: CurriculumLesson[];
  places: CurriculumPlace[];
  etymologies: CurriculumEtymology[];
  resources: CurriculumResource[];
  activities: CurriculumActivity[];
  glossaryTerms: CurriculumGlossaryTerm[];
  factCards: CurriculumFactCard[];
}

export interface CurriculumOverview {
  totalSources: number;
  totalUnits: number;
  totalLessons: number;
  totalPlaces: number;
  totalEtymologies: number;
  totalResources: number;
  totalActivities: number;
  totalGlossaryTerms: number;
  totalFactCards: number;
  gradesCovered: number[];
}
