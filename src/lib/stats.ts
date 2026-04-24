import type { LocalStats, PlaceCategory } from '../types';

export function createEmptyStats(): LocalStats {
  return {
    totalVisits: 0,
    dailyVisits: {},
    schoolSelections: {},
    categoryViews: {},
    adminOpens: 0,
    pageViews: {},
    placeViews: {},
    quizCompletions: 0,
    adminLogins: 0,
    recentEvents: [],
  };
}

function todayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function getTodayVisitCount(stats: LocalStats) {
  return stats.dailyVisits[todayKey()] ?? 0;
}

function bumpRecord(
  record: Record<string, number>,
  key: string,
): Record<string, number> {
  return {
    ...record,
    [key]: (record[key] ?? 0) + 1,
  };
}

export function withVisit(stats: LocalStats): LocalStats {
  const key = todayKey();

  return {
    ...stats,
    totalVisits: stats.totalVisits + 1,
    dailyVisits: bumpRecord(stats.dailyVisits, key),
  };
}

export function withSchoolSelection(
  stats: LocalStats,
  schoolName: string,
): LocalStats {
  return {
    ...stats,
    schoolSelections: bumpRecord(stats.schoolSelections, schoolName),
  };
}

export function withCategoryView(
  stats: LocalStats,
  category: PlaceCategory,
): LocalStats {
  return {
    ...stats,
    categoryViews: bumpRecord(stats.categoryViews, category),
  };
}

export function withAdminOpen(stats: LocalStats): LocalStats {
  return {
    ...stats,
    adminOpens: stats.adminOpens + 1,
  };
}

export function withPageView(stats: LocalStats, path: string): LocalStats {
  return {
    ...stats,
    pageViews: bumpRecord(stats.pageViews, path),
  };
}

export function withPlaceView(
  stats: LocalStats,
  placeName: string,
): LocalStats {
  return {
    ...stats,
    placeViews: bumpRecord(stats.placeViews, placeName),
  };
}

export function withQuizComplete(stats: LocalStats): LocalStats {
  return {
    ...stats,
    quizCompletions: stats.quizCompletions + 1,
  };
}

export function lastSevenDaysChart(stats: LocalStats) {
  const today = new Date();

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
      2,
      '0',
    )}-${String(date.getDate()).padStart(2, '0')}`;

    return {
      label: `${date.getMonth() + 1}/${date.getDate()}`,
      visits: stats.dailyVisits[key] ?? 0,
    };
  });
}

export function topSchoolChart(stats: LocalStats) {
  return Object.entries(stats.schoolSelections)
    .sort((left, right) => right[1] - left[1])
    .slice(0, 5)
    .map(([name, value]) => ({
      name: name.replace('초등학교', ''),
      value,
    }));
}

export function categoryChart(stats: LocalStats) {
  const rows = Object.entries(stats.categoryViews)
    .sort((left, right) => right[1] - left[1])
    .slice(0, 8)
    .map(([category, value]) => ({
      category: category as PlaceCategory,
      value,
    }));

  return rows.length
    ? rows
    : (['문화/역사', '자연/지리', '공공기관'] as PlaceCategory[]).map(
        (category) => ({
          category,
          value: 0,
        }),
      );
}

export function pageViewChart(stats: LocalStats) {
  return Object.entries(stats.pageViews)
    .sort((left, right) => right[1] - left[1])
    .slice(0, 6)
    .map(([path, value]) => ({
      path,
      value,
    }));
}

export function topPlaceChart(stats: LocalStats) {
  return Object.entries(stats.placeViews)
    .sort((left, right) => right[1] - left[1])
    .slice(0, 8)
    .map(([name, value]) => ({
      name,
      value,
    }));
}
