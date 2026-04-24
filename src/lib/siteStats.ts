import { useCallback, useEffect, useRef, useState } from 'react';

import {
  createEmptyStats,
  withAdminOpen,
  withCategoryView,
  withPageView,
  withPlaceView,
  withQuizComplete,
  withSchoolSelection,
  withVisit,
} from './stats';
import type { LocalStats, PlaceCategory } from '../types';

const SITE_STATS_ENDPOINT = '/api/site-stats';

type SiteStatsEvent =
  | { type: 'visit' }
  | { type: 'schoolSelection'; schoolName: string }
  | { type: 'categoryView'; category: PlaceCategory }
  | { type: 'pageView'; path: string }
  | { type: 'placeView'; placeId: string; placeName: string }
  | { type: 'quizComplete'; score: number; total: number }
  | { type: 'adminOpen' };

interface SiteStatsResponse {
  stats: LocalStats;
}

async function readResponse(response: Response) {
  if (!response.ok) {
    throw new Error(`site stats request failed: ${response.status}`);
  }

  return (await response.json()) as SiteStatsResponse;
}

async function fetchSiteStats() {
  const response = await fetch(SITE_STATS_ENDPOINT, {
    credentials: 'same-origin',
    headers: {
      Accept: 'application/json',
    },
  });

  return (await readResponse(response)).stats;
}

async function postSiteStatsEvent(event: SiteStatsEvent) {
  const response = await fetch(SITE_STATS_ENDPOINT, {
    method: 'POST',
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(event),
  });

  return (await readResponse(response)).stats;
}

function applyLocalEvent(stats: LocalStats, event: SiteStatsEvent) {
  switch (event.type) {
    case 'visit':
      return withVisit(stats);
    case 'schoolSelection':
      return withSchoolSelection(stats, event.schoolName);
    case 'categoryView':
      return withCategoryView(stats, event.category);
    case 'pageView':
      return withPageView(stats, event.path);
    case 'placeView':
      return withPlaceView(stats, event.placeName || event.placeId);
    case 'quizComplete':
      return withQuizComplete(stats);
    case 'adminOpen':
      return withAdminOpen(stats);
    default:
      return stats;
  }
}

export function useSiteStats() {
  const [stats, setStats] = useState<LocalStats>(createEmptyStats());
  const bootstrappedRef = useRef(false);

  const sendEvent = useCallback((event: SiteStatsEvent) => {
    setStats((previous) => applyLocalEvent(previous, event));

    void postSiteStatsEvent(event)
      .then((nextStats) => {
        setStats(nextStats);
      })
      .catch((error) => {
        console.error(error);
      });
  }, []);

  useEffect(() => {
    if (bootstrappedRef.current) {
      return;
    }

    bootstrappedRef.current = true;

    void postSiteStatsEvent({ type: 'visit' })
      .then((nextStats) => {
        setStats(nextStats);
      })
      .catch((error) => {
        console.error(error);

        void fetchSiteStats()
          .then((nextStats) => {
            setStats(nextStats);
          })
          .catch((fallbackError) => {
            console.error(fallbackError);
            setStats((previous) => withVisit(previous));
          });
      });
  }, []);

  const recordSchoolSelection = useCallback((schoolName: string) => {
    sendEvent({ type: 'schoolSelection', schoolName });
  }, [sendEvent]);

  const recordCategoryView = useCallback((category: PlaceCategory) => {
    sendEvent({ type: 'categoryView', category });
  }, [sendEvent]);

  const recordAdminOpen = useCallback(() => {
    sendEvent({ type: 'adminOpen' });
  }, [sendEvent]);

  const recordPageView = useCallback((path: string) => {
    sendEvent({ type: 'pageView', path });
  }, [sendEvent]);

  const recordPlaceView = useCallback((placeId: string, placeName: string) => {
    sendEvent({ type: 'placeView', placeId, placeName });
  }, [sendEvent]);

  const recordQuizComplete = useCallback((score: number, total: number) => {
    sendEvent({ type: 'quizComplete', score, total });
  }, [sendEvent]);

  return {
    stats,
    recordSchoolSelection,
    recordCategoryView,
    recordAdminOpen,
    recordPageView,
    recordPlaceView,
    recordQuizComplete,
  };
}
