import type { CityAppData } from '../types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isString);
}

function hasCoordinateShape(value: unknown) {
  return isRecord(value) && isNumber(value.lat) && isNumber(value.lng);
}

function looksLikeNotice(value: unknown) {
  if (!isRecord(value)) {
    return false;
  }

  const websiteInfoValid =
    value.websiteInfo === undefined ||
    (Array.isArray(value.websiteInfo) &&
      value.websiteInfo.every(
        (item) =>
          isRecord(item) && isString(item.label) && isString(item.value),
      ));

  const developerInfoValid =
    value.developerInfo === undefined ||
    (isRecord(value.developerInfo) &&
      isString(value.developerInfo.heading) &&
      isStringArray(value.developerInfo.roleLines) &&
      isString(value.developerInfo.contact));

  return (
    isString(value.id) &&
    isString(value.title) &&
    isString(value.badge) &&
    isStringArray(value.body) &&
    isString(value.buttonLabel) &&
    websiteInfoValid &&
    developerInfoValid
  );
}

function looksLikeCityInfo(value: unknown) {
  return (
    isRecord(value) &&
    isString(value.appName) &&
    isString(value.shortName) &&
    isString(value.tagline) &&
    isString(value.subtitle) &&
    isString(value.introduction) &&
    isString(value.adminHint) &&
    isStringArray(value.missionSteps) &&
    looksLikeNotice(value.notice)
  );
}

function looksLikeHierarchy(value: unknown) {
  return (
    isRecord(value) &&
    isString(value.country) &&
    isString(value.province) &&
    isString(value.city) &&
    isString(value.district) &&
    isString(value.districtKind)
  );
}

function looksLikeSchool(value: unknown) {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.name) &&
    isString(value.district) &&
    isString(value.districtKind) &&
    isString(value.regionName) &&
    isString(value.address) &&
    isString(value.phone) &&
    isNumber(value.classCount) &&
    isNumber(value.studentCount) &&
    isString(value.foundedType) &&
    hasCoordinateShape(value) &&
    looksLikeHierarchy(value.hierarchy)
  );
}

function looksLikePlace(value: unknown) {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.name) &&
    isString(value.category) &&
    isString(value.subCategory) &&
    isString(value.district) &&
    isString(value.districtKind) &&
    isString(value.regionName) &&
    isString(value.address) &&
    isString(value.summary) &&
    isString(value.highlight) &&
    isString(value.challenge) &&
    Array.isArray(value.grades) &&
    value.grades.every((grade) => grade === 3 || grade === 4) &&
    hasCoordinateShape(value) &&
    isString(value.accent) &&
    isStringArray(value.tags) &&
    isString(value.mapQuery) &&
    isString(value.sourcePage) &&
    isString(value.sourceTitle) &&
    Array.isArray(value.themes) &&
    value.themes.every(isString)
  );
}

function looksLikeLearningContent(value: unknown) {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.title) &&
    isString(value.type) &&
    isString(value.summary) &&
    isString(value.duration) &&
    Array.isArray(value.grades) &&
    value.grades.every((grade) => grade === 3 || grade === 4) &&
    isStringArray(value.relatedPlaceIds) &&
    isString(value.outcome) &&
    isStringArray(value.materials) &&
    isStringArray(value.steps) &&
    isStringArray(value.unitTitles) &&
    isStringArray(value.lessonTitles) &&
    isStringArray(value.keywords) &&
    isStringArray(value.factHighlights) &&
    isStringArray(value.questionPrompts) &&
    isString(value.teacherTip) &&
    isString(value.sourcePage) &&
    isString(value.sourceTitle)
  );
}

function looksLikeEtymologyEntry(value: unknown) {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.areaName) &&
    isString(value.districtKind) &&
    isString(value.title) &&
    isString(value.summary) &&
    isString(value.markerSummary) &&
    Array.isArray(value.grades) &&
    value.grades.every((grade) => grade === 3 || grade === 4) &&
    isString(value.accent) &&
    isStringArray(value.tags) &&
    isString(value.sourcePage) &&
    isString(value.sourceTitle) &&
    hasCoordinateShape(value)
  );
}

function looksLikeHeritageEntry(value: unknown) {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.title) &&
    isString(value.summary) &&
    isString(value.significance) &&
    isString(value.relatedPlaceId) &&
    Array.isArray(value.grades) &&
    value.grades.every((grade) => grade === 3 || grade === 4) &&
    isString(value.accent) &&
    isString(value.sourcePage) &&
    isString(value.sourceTitle)
  );
}

function looksLikeCompareEntry(value: unknown) {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.title) &&
    isString(value.summary) &&
    isString(value.beforeLabel) &&
    isString(value.nowLabel) &&
    isStringArray(value.details) &&
    isStringArray(value.relatedPlaceIds) &&
    Array.isArray(value.grades) &&
    value.grades.every((grade) => grade === 3 || grade === 4) &&
    isString(value.accent) &&
    isString(value.sourcePage) &&
    isString(value.sourceTitle)
  );
}

function looksLikeCourse(value: unknown) {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.title) &&
    isString(value.theme) &&
    isString(value.summary) &&
    isString(value.duration) &&
    Array.isArray(value.grades) &&
    value.grades.every((grade) => grade === 3 || grade === 4) &&
    isString(value.regionName) &&
    isStringArray(value.stopIds) &&
    isString(value.accent)
  );
}

function looksLikeQuizQuestion(value: unknown) {
  return (
    isRecord(value) &&
    isString(value.id) &&
    Array.isArray(value.grades) &&
    value.grades.every((grade) => grade === 3 || grade === 4) &&
    isString(value.question) &&
    isStringArray(value.options) &&
    isNumber(value.answerIndex) &&
    isString(value.explanation)
  );
}

export function looksLikeCityAppData(value: unknown): value is CityAppData {
  if (!isRecord(value)) {
    return false;
  }

  return (
    looksLikeCityInfo(value.city) &&
    Array.isArray(value.schools) &&
    value.schools.every(looksLikeSchool) &&
    Array.isArray(value.places) &&
    value.places.every(looksLikePlace) &&
    Array.isArray(value.contents) &&
    value.contents.every(looksLikeLearningContent) &&
    Array.isArray(value.quizzes) &&
    value.quizzes.every(looksLikeQuizQuestion) &&
    Array.isArray(value.etymologies) &&
    value.etymologies.every(looksLikeEtymologyEntry) &&
    Array.isArray(value.heritage) &&
    value.heritage.every(looksLikeHeritageEntry) &&
    Array.isArray(value.compareEntries) &&
    value.compareEntries.every(looksLikeCompareEntry) &&
    Array.isArray(value.courses) &&
    value.courses.every(looksLikeCourse)
  );
}
