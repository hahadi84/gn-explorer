import type { CurriculumDatabase, CurriculumOverview } from '../curriculum-types';

export function getCurriculumOverview(
  database: CurriculumDatabase,
): CurriculumOverview {
  const gradeSet = new Set<number>();

  database.gradeLevels.forEach((level) => {
    gradeSet.add(level.gradeValue);
  });

  return {
    totalSources: database.sourceDocuments.length,
    totalUnits: database.units.length,
    totalLessons: database.lessons.length,
    totalPlaces: database.places.length,
    totalEtymologies: database.etymologies.length,
    totalResources: database.resources.length,
    totalActivities: database.activities.length,
    totalGlossaryTerms: database.glossaryTerms.length,
    totalFactCards: database.factCards.length,
    gradesCovered: [...gradeSet].sort((left, right) => left - right),
  };
}

export function getUnitsForGrade(
  database: CurriculumDatabase,
  gradeValue: number,
) {
  return database.units.filter((unit) => unit.gradeValue === gradeValue);
}

export function getLessonsForUnit(database: CurriculumDatabase, unitId: string) {
  return database.lessons.filter((lesson) => lesson.unitId === unitId);
}
