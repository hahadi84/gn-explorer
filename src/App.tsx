import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

import AppErrorBoundary from './components/AppErrorBoundary';
import { seedData } from './data/seed';
import { trackEvent, useGoogleAnalyticsPageViews } from './lib/analytics';
import { mergePlaceOverrides, normalizePlaceOverrides } from './lib/placeOverrides';
import { useSiteStats } from './lib/siteStats';
import { usePersistentState } from './lib/storage';
import { looksLikeCityAppData } from './lib/validation';
import type { CityAppData, PlaceOverrideMap } from './types';

const DATA_STORAGE_KEY = 'gangneung-app-data-v11';

const HomePage = lazy(() => import('./pages/HomePage'));
const ExplorePage = lazy(() => import('./pages/ExplorePage'));
const StudentPage = lazy(() => import('./pages/StudentPage'));
const TeacherPage = lazy(() => import('./pages/TeacherPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));

function RouteLoadingFallback() {
  return (
    <main className="page">
      <section className="panel empty-state" aria-live="polite">
        <p>화면을 준비하고 있어요...</p>
      </section>
    </main>
  );
}

function App() {
  const location = useLocation();
  const [data] = usePersistentState<CityAppData>(
    DATA_STORAGE_KEY,
    seedData,
    looksLikeCityAppData,
  );
  const [placeOverrides, setPlaceOverrides] = useState<PlaceOverrideMap>({});
  const {
    stats,
    recordSchoolSelection,
    recordCategoryView,
    recordAdminOpen,
    recordPageView,
    recordPlaceView,
    recordQuizComplete,
  } = useSiteStats();
  const effectiveData = useMemo(
    () => mergePlaceOverrides(data, placeOverrides),
    [data, placeOverrides],
  );

  useGoogleAnalyticsPageViews();

  useEffect(() => {
    const path = `${location.pathname}${location.search}`;
    recordPageView(path);
  }, [location.pathname, location.search, recordPageView]);

  useEffect(() => {
    let ignore = false;

    fetch('/api/place-overrides', {
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`place override request failed: ${response.status}`);
        }

        return response.json() as Promise<{ overrides: unknown }>;
      })
      .then((payload) => {
        if (!ignore) {
          setPlaceOverrides(normalizePlaceOverrides(payload.overrides));
        }
      })
      .catch((error) => {
        console.warn(error);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const handleSchoolSelection = useCallback(
    (schoolName: string) => {
      recordSchoolSelection(schoolName);
      trackEvent('select_school', {
        school_name: schoolName,
      });
    },
    [recordSchoolSelection],
  );

  const handleCategoryView = useCallback(
    (category: CityAppData['places'][number]['category']) => {
      recordCategoryView(category);
      trackEvent('view_place_category', {
        category,
      });
    },
    [recordCategoryView],
  );

  const handlePlaceView = useCallback(
    (placeId: string, placeName: string) => {
      recordPlaceView(placeId, placeName);
      trackEvent('view_place', {
        place_id: placeId,
        place_name: placeName,
      });
    },
    [recordPlaceView],
  );

  const handleQuizComplete = useCallback(
    (score: number, total: number) => {
      recordQuizComplete(score, total);
      trackEvent('quiz_complete', {
        score,
        total,
      });
    },
    [recordQuizComplete],
  );

  const handleAdminOpen = useCallback(() => {
    recordAdminOpen();
    trackEvent('open_local_admin');
  }, [recordAdminOpen]);

  return (
    <AppErrorBoundary>
      <Suspense fallback={<RouteLoadingFallback />}>
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                data={effectiveData}
                stats={stats}
                onSchoolPicked={handleSchoolSelection}
              />
            }
          />
          <Route
            path="/explore"
            element={
              <ExplorePage
                data={effectiveData}
                onCategoryViewed={handleCategoryView}
                onPlaceViewed={handlePlaceView}
                onQuizComplete={handleQuizComplete}
              />
            }
          />
          <Route
            path="/local-admin"
            element={
              <AdminPage
                data={effectiveData}
                stats={stats}
                onOpen={handleAdminOpen}
                onOverridesChanged={setPlaceOverrides}
              />
            }
          />
          <Route path="/student" element={<StudentPage data={effectiveData} />} />
          <Route path="/teacher" element={<TeacherPage data={effectiveData} />} />
          <Route
            path="/admin"
            element={
              <AdminPage
                data={effectiveData}
                stats={stats}
                onOpen={handleAdminOpen}
                onOverridesChanged={setPlaceOverrides}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AppErrorBoundary>
  );
}

export default App;
