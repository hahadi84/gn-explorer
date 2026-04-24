import type { CityAppData, Place, PlaceOverride, PlaceOverrideMap } from '../types';

const OVERRIDE_FIELDS = [
  'name',
  'category',
  'subCategory',
  'address',
  'lat',
  'lng',
  'mapQuery',
  'summary',
  'easyDescription',
  'importance',
  'challenge',
  'keywords',
  'learnMoreUrl',
  'sourceLinks',
  'coordinateStatus',
  'coordinateBasis',
  'coordinateSourceUrl',
] as const;

export function applyPlaceOverride(place: Place, override?: PlaceOverride) {
  if (!override) {
    return place;
  }

  const nextPlace = { ...place };

  for (const field of OVERRIDE_FIELDS) {
    const value = override[field];

    if (value !== undefined) {
      Object.assign(nextPlace, { [field]: value });
    }
  }

  return nextPlace;
}

export function mergePlaceOverrides(
  data: CityAppData,
  overrides: PlaceOverrideMap,
): CityAppData {
  const overrideIds = new Set(Object.keys(overrides));

  if (!overrideIds.size) {
    return data;
  }

  return {
    ...data,
    places: data.places.map((place) => applyPlaceOverride(place, overrides[place.id])),
  };
}

export function normalizePlaceOverrides(input: unknown): PlaceOverrideMap {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return {};
  }

  const output: PlaceOverrideMap = {};

  for (const [id, value] of Object.entries(input)) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      continue;
    }

    const candidate = value as PlaceOverride;

    if (typeof candidate.id !== 'string' || candidate.id !== id) {
      continue;
    }

    output[id] = candidate;
  }

  return output;
}
