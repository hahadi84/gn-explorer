import {
  Activity,
  BarChart3,
  CheckCircle2,
  CircleAlert,
  LogOut,
  MapPin,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';

import AdminKakaoCoordinatePicker from '../components/AdminKakaoCoordinatePicker';
import TopBar from '../components/TopBar';
import {
  AdminApiError,
  checkAdminSession,
  fetchAdminPlaces,
  fetchAdminStats,
  loginAdmin,
  logoutAdmin,
  resetAdminPlace,
  saveAdminPlace,
} from '../lib/adminApi';
import {
  categoryChart,
  getTodayVisitCount,
  lastSevenDaysChart,
  pageViewChart,
  topPlaceChart,
  topSchoolChart,
} from '../lib/stats';
import type {
  CityAppData,
  LocalStats,
  Place,
  PlaceOverride,
  PlaceOverrideMap,
} from '../types';

interface AdminPageProps {
  data: CityAppData;
  stats: LocalStats;
  onOpen: () => void;
  onOverridesChanged: (overrides: PlaceOverrideMap) => void;
}

type AuthState = 'checking' | 'login' | 'ready';
type SaveState = 'idle' | 'saving' | 'saved' | 'error';
type CoordinateStatus = NonNullable<Place['coordinateStatus']>;

interface PlaceFormState {
  name: string;
  category: string;
  subCategory: string;
  address: string;
  lat: string;
  lng: string;
  mapQuery: string;
  summary: string;
  easyDescription: string;
  importance: string;
  challenge: string;
  keywords: string;
  learnMoreUrl: string;
  sourceLinks: string;
  coordinateStatus: CoordinateStatus;
  coordinateBasis: string;
  coordinateSourceUrl: string;
}

interface DraftResult {
  override: PlaceOverride;
  errors: string[];
}

interface BarRow {
  label: string;
  value: number;
}

const COORDINATE_STATUS_LABELS: Record<CoordinateStatus, string> = {
  verified: '확인됨',
  approximate: '대표 지점',
  needs_review: '확인 필요',
};

const EDIT_FIELD_LABELS: Record<keyof Omit<PlaceOverride, 'id' | 'updatedAt' | 'updatedBy'>, string> =
  {
    name: '장소명',
    category: '카테고리',
    subCategory: '세부 카테고리',
    address: '주소',
    lat: '위도',
    lng: '경도',
    mapQuery: '지도 검색어',
    summary: '요약',
    easyDescription: '쉬운 설명',
    importance: '중요성 설명',
    challenge: '탐험 미션',
    keywords: '핵심 낱말',
    learnMoreUrl: '자세히 보기 링크',
    sourceLinks: '출처 링크',
    coordinateStatus: '좌표 상태',
    coordinateBasis: '좌표 근거 메모',
    coordinateSourceUrl: '좌표 근거 URL',
  };

function topRows(entries: BarRow[]) {
  return entries.length ? entries : [{ label: '기록 없음', value: 0 }];
}

function formatNumber(value: number) {
  return value.toLocaleString('ko-KR');
}

function statusMessage(error: unknown) {
  if (error instanceof AdminApiError) {
    return error.details.length
      ? `${error.message} ${error.details.join(' ')}`
      : error.message;
  }

  return '요청을 처리하는 중 오류가 발생했습니다.';
}

function optionalText(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

function isValidUrl(value: string) {
  if (!value.trim()) {
    return true;
  }

  try {
    const parsed = new URL(value);

    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function placeToForm(place: Place): PlaceFormState {
  return {
    name: place.name,
    category: place.category,
    subCategory: place.subCategory,
    address: place.address,
    lat: String(place.lat),
    lng: String(place.lng),
    mapQuery: place.mapQuery,
    summary: place.summary,
    easyDescription: place.easyDescription ?? place.summaryForStudents ?? place.summary,
    importance: place.importance ?? place.highlight,
    challenge: place.challenge,
    keywords: (place.keywords ?? place.tags ?? []).join(', '),
    learnMoreUrl: place.learnMoreUrl ?? '',
    sourceLinks: (place.sourceLinks ?? [])
      .map((link) => `${link.title} | ${link.url}`)
      .join('\n'),
    coordinateStatus: place.coordinateStatus ?? 'needs_review',
    coordinateBasis: place.coordinateBasis ?? '',
    coordinateSourceUrl: place.coordinateSourceUrl ?? '',
  };
}

function parseSourceLinks(raw: string, errors: string[]) {
  const links: NonNullable<Place['sourceLinks']> = [];

  raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .forEach((line, index) => {
      const [titlePart, ...urlParts] = line.split('|');
      const title = titlePart.trim();
      const url = urlParts.join('|').trim();

      if (!title || !url || !isValidUrl(url)) {
        errors.push(`출처 링크 ${index + 1}번은 "제목 | https://..." 형식이어야 합니다.`);
        return;
      }

      links.push({ title, url });
    });

  return links;
}

function buildDraft(form: PlaceFormState, placeId: string, categories: string[]): DraftResult {
  const errors: string[] = [];
  const lat = Number(form.lat);
  const lng = Number(form.lng);
  const keywords = form.keywords
    .split(/[,，\n]/)
    .map((keyword) => keyword.trim())
    .filter(Boolean);
  const sourceLinks = parseSourceLinks(form.sourceLinks, errors);

  if (!form.name.trim()) {
    errors.push('장소명은 필수입니다.');
  }

  if (!form.category.trim() || !categories.includes(form.category)) {
    errors.push('카테고리를 선택하세요.');
  }

  if (!form.subCategory.trim()) {
    errors.push('세부 카테고리는 필수입니다.');
  }

  if (!form.address.trim()) {
    errors.push('주소는 필수입니다.');
  }

  if (!Number.isFinite(lat) || lat < 33 || lat > 39) {
    errors.push('위도는 33~39 사이의 숫자여야 합니다.');
  }

  if (!Number.isFinite(lng) || lng < 124 || lng > 132) {
    errors.push('경도는 124~132 사이의 숫자여야 합니다.');
  }

  if (!form.mapQuery.trim()) {
    errors.push('지도 검색어는 필수입니다.');
  }

  if (!form.easyDescription.trim()) {
    errors.push('쉬운 설명은 필수입니다.');
  }

  if (!form.importance.trim()) {
    errors.push('중요성 설명은 필수입니다.');
  }

  if (!form.challenge.trim()) {
    errors.push('탐험 미션은 필수입니다.');
  }

  if (!isValidUrl(form.learnMoreUrl)) {
    errors.push('자세히 보기 링크 URL을 확인하세요.');
  }

  if (!isValidUrl(form.coordinateSourceUrl)) {
    errors.push('좌표 근거 URL을 확인하세요.');
  }

  return {
    errors,
    override: {
      id: placeId,
      name: form.name.trim(),
      category: form.category as Place['category'],
      subCategory: form.subCategory.trim(),
      address: form.address.trim(),
      lat,
      lng,
      mapQuery: form.mapQuery.trim(),
      summary: form.summary.trim(),
      easyDescription: form.easyDescription.trim(),
      importance: form.importance.trim(),
      challenge: form.challenge.trim(),
      keywords,
      learnMoreUrl: optionalText(form.learnMoreUrl) || undefined,
      sourceLinks,
      coordinateStatus: form.coordinateStatus,
      coordinateBasis: form.coordinateBasis.trim(),
      coordinateSourceUrl: optionalText(form.coordinateSourceUrl) || undefined,
    },
  };
}

function comparable(value: unknown) {
  return JSON.stringify(value ?? null);
}

function changedFieldLabels(basePlace: Place | undefined, override: PlaceOverride) {
  if (!basePlace) {
    return Object.values(EDIT_FIELD_LABELS);
  }

  return Object.entries(EDIT_FIELD_LABELS)
    .filter(([field]) => {
      const key = field as keyof typeof EDIT_FIELD_LABELS;

      return comparable(basePlace[key as keyof Place]) !== comparable(override[key]);
    })
    .map(([, label]) => label);
}

function MetricCard({
  label,
  value,
  helper,
  icon,
}: {
  label: string;
  value: string;
  helper: string;
  icon: ReactNode;
}) {
  return (
    <div className="admin-metric">
      <span className="admin-metric-icon">{icon}</span>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{helper}</small>
    </div>
  );
}

function BarList({ rows }: { rows: BarRow[] }) {
  const max = Math.max(...rows.map((row) => row.value), 1);

  return (
    <div className="admin-bars">
      {topRows(rows).map((row) => (
        <div className="admin-bar-row" key={row.label}>
          <span>{row.label}</span>
          <div className="admin-bar-track" aria-hidden="true">
            <i style={{ width: `${(row.value / max) * 100}%` }} />
          </div>
          <strong>{formatNumber(row.value)}</strong>
        </div>
      ))}
    </div>
  );
}

function AdminPage({ data, stats, onOpen, onOverridesChanged }: AdminPageProps) {
  const [authState, setAuthState] = useState<AuthState>('checking');
  const [password, setPassword] = useState('');
  const [pageError, setPageError] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoginSubmitting, setIsLoginSubmitting] = useState(false);
  const [remoteStats, setRemoteStats] = useState<LocalStats | null>(null);
  const [places, setPlaces] = useState<Place[]>(data.places);
  const [basePlaces, setBasePlaces] = useState<Place[]>(data.places);
  const [overrides, setOverrides] = useState<PlaceOverrideMap>({});
  const [selectedId, setSelectedId] = useState('');
  const [form, setForm] = useState<PlaceFormState | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [regionFilter, setRegionFilter] = useState('all');
  const [coordinateFilter, setCoordinateFilter] = useState<'all' | CoordinateStatus>('all');
  const [needsReviewOnly, setNeedsReviewOnly] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    onOpen();
  }, [onOpen]);

  const loadAdminData = useCallback(async () => {
    setPageError('');

    try {
      const [nextStats, placePayload] = await Promise.all([
        fetchAdminStats(),
        fetchAdminPlaces(),
      ]);

      setRemoteStats(nextStats);
      setPlaces(placePayload.places);
      setBasePlaces(placePayload.basePlaces);
      setOverrides(placePayload.overrides);
      onOverridesChanged(placePayload.overrides);
      setAuthState('ready');

      setSelectedId((current) => current || placePayload.places[0]?.id || '');
    } catch (error) {
      if (error instanceof AdminApiError && error.status === 401) {
        setAuthState('login');
        return;
      }

      setAuthState('login');
      setPageError(statusMessage(error));
    }
  }, [onOverridesChanged]);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const session = await checkAdminSession();

        if (session.ok) {
          await loadAdminData();
        } else {
          setAuthState('login');
        }
      } catch (error) {
        setAuthState('login');
        setPageError(statusMessage(error));
      }
    };

    void checkSession();
  }, [loadAdminData]);

  const currentStats = remoteStats ?? stats;
  const categories = useMemo(
    () => Array.from(new Set(basePlaces.map((place) => place.category))).sort(),
    [basePlaces],
  );
  const regions = useMemo(
    () =>
      Array.from(
        new Set(basePlaces.map((place) => place.regionName || place.adminDong || place.district)),
      )
        .filter(Boolean)
        .sort(),
    [basePlaces],
  );
  const baseById = useMemo(
    () => new Map(basePlaces.map((place) => [place.id, place])),
    [basePlaces],
  );
  const selectedPlace = useMemo(
    () => places.find((place) => place.id === selectedId) ?? places[0],
    [places, selectedId],
  );
  const selectedBasePlace = selectedPlace ? baseById.get(selectedPlace.id) : undefined;

  useEffect(() => {
    if (selectedPlace) {
      setForm(placeToForm(selectedPlace));
      setSaveState('idle');
      setSaveMessage('');
    }
  }, [selectedPlace]);

  const filteredPlaces = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase('ko-KR');

    return places.filter((place) => {
      const region = place.regionName || place.adminDong || place.district;
      const reviewNeeded =
        place.coordinateStatus === 'needs_review' ||
        place.verificationStatus === 'needs_review';
      const searchable = `${place.name} ${place.address} ${place.subCategory}`.toLocaleLowerCase(
        'ko-KR',
      );

      return (
        (!query || searchable.includes(query)) &&
        (categoryFilter === 'all' || place.category === categoryFilter) &&
        (regionFilter === 'all' || region === regionFilter) &&
        (coordinateFilter === 'all' || place.coordinateStatus === coordinateFilter) &&
        (!needsReviewOnly || reviewNeeded)
      );
    });
  }, [categoryFilter, coordinateFilter, needsReviewOnly, places, regionFilter, searchQuery]);

  const draft = useMemo(() => {
    if (!form || !selectedPlace) {
      return null;
    }

    return buildDraft(form, selectedPlace.id, categories);
  }, [categories, form, selectedPlace]);
  const changedFields = draft ? changedFieldLabels(selectedBasePlace, draft.override) : [];
  const lat = form ? Number(form.lat) : Number.NaN;
  const lng = form ? Number(form.lng) : Number.NaN;
  const visitRows = lastSevenDaysChart(currentStats).map((row) => ({
    label: row.label,
    value: row.visits,
  }));
  const schoolRows = topSchoolChart(currentStats).map((row) => ({
    label: row.name,
    value: row.value,
  }));
  const categoryRows = categoryChart(currentStats).map((row) => ({
    label: row.category,
    value: row.value,
  }));
  const pageRows = pageViewChart(currentStats).map((row) => ({
    label: row.path,
    value: row.value,
  }));
  const placeRows = topPlaceChart(currentStats).map((row) => ({
    label: row.name,
    value: row.value,
  }));

  const submitLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError('');
    setIsLoginSubmitting(true);

    try {
      await loginAdmin(password);
      setPassword('');
      await loadAdminData();
    } catch (error) {
      setLoginError(statusMessage(error));
    } finally {
      setIsLoginSubmitting(false);
    }
  };

  const submitLogout = async () => {
    await logoutAdmin().catch(() => undefined);
    setAuthState('login');
    setRemoteStats(null);
  };

  const updateForm = (field: keyof PlaceFormState, value: string) => {
    setForm((previous) =>
      previous
        ? {
            ...previous,
            [field]: value,
          }
        : previous,
    );
    setSaveState('idle');
    setSaveMessage('');
  };

  const handleCoordinateChange = useCallback(
    (
      nextLat: number,
      nextLng: number,
      coordinateStatus: CoordinateStatus,
      basisMessage?: string,
    ) => {
      setForm((previous) => {
        if (!previous) {
          return previous;
        }

        const currentBasis = previous.coordinateBasis.trim();
        const nextBasis =
          basisMessage && !currentBasis.includes(basisMessage)
            ? [currentBasis, basisMessage].filter(Boolean).join('\n')
            : previous.coordinateBasis;

        return {
          ...previous,
          lat: nextLat.toFixed(6),
          lng: nextLng.toFixed(6),
          coordinateStatus,
          coordinateBasis: nextBasis,
        };
      });
      setSaveState('idle');
      setSaveMessage('');
    },
    [],
  );

  const savePlace = async () => {
    if (!draft || !selectedPlace) {
      return;
    }

    if (draft.errors.length) {
      setSaveState('error');
      setSaveMessage(draft.errors.join(' '));
      return;
    }

    const summary = changedFields.length ? changedFields.join(', ') : '변경 없음';

    if (!window.confirm(`다음 필드를 저장합니다.\n${summary}`)) {
      return;
    }

    setSaveState('saving');
    setSaveMessage('저장 중입니다.');

    try {
      const payload = await saveAdminPlace(selectedPlace.id, draft.override);

      setPlaces(payload.places);
      setBasePlaces(payload.basePlaces);
      setOverrides(payload.overrides);
      onOverridesChanged(payload.overrides);
      setSaveState('saved');
      setSaveMessage('장소 정보가 저장되었습니다.');
    } catch (error) {
      setSaveState('error');
      setSaveMessage(statusMessage(error));
    }
  };

  const resetPlace = async () => {
    if (!selectedPlace) {
      return;
    }

    if (!window.confirm(`${selectedPlace.name}의 관리자 수정값을 초기화할까요?`)) {
      return;
    }

    setSaveState('saving');
    setSaveMessage('초기화 중입니다.');

    try {
      const payload = await resetAdminPlace(selectedPlace.id);

      setPlaces(payload.places);
      setBasePlaces(payload.basePlaces);
      setOverrides(payload.overrides);
      onOverridesChanged(payload.overrides);
      setSaveState('saved');
      setSaveMessage('관리자 수정값을 초기화했습니다.');
    } catch (error) {
      setSaveState('error');
      setSaveMessage(statusMessage(error));
    }
  };

  if (authState !== 'ready') {
    return (
      <>
        <TopBar
          appName={data.city.appName}
          backHref="/"
          backLabel="처음으로"
          showAdminLink={false}
        />
        <main className="page page-admin">
          <section className="panel admin-login-panel">
            <div>
              <p className="eyebrow">Admin</p>
              <h1>강릉 탐험대 관리자</h1>
              <p className="section-helper">
                접속 통계와 장소 좌표를 관리하려면 관리자 비밀번호가 필요합니다.
              </p>
            </div>
            {authState === 'checking' ? (
              <p className="status-line">관리자 세션을 확인하고 있습니다.</p>
            ) : (
              <form className="admin-login-form" onSubmit={submitLogin}>
                <label>
                  <span>관리자 비밀번호</span>
                  <input
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                  />
                </label>
                {pageError || loginError ? (
                  <p className="admin-form-error" role="alert">
                    {loginError || pageError}
                  </p>
                ) : null}
                <button
                  type="submit"
                  className="primary-button"
                  disabled={isLoginSubmitting}
                >
                  {isLoginSubmitting ? <RefreshCw size={16} /> : <CheckCircle2 size={16} />}
                  로그인
                </button>
              </form>
            )}
          </section>
        </main>
      </>
    );
  }

  return (
    <>
      <TopBar
        appName={data.city.appName}
        backHref="/"
        backLabel="처음으로"
        showAdminLink={false}
      />
      <main className="page page-admin">
        <section className="panel admin-dashboard-head">
          <div>
            <p className="eyebrow">Operations</p>
            <h1>관리자 대시보드</h1>
            <p className="section-helper">
              방문 흐름과 장소 좌표 수정 상태를 한 화면에서 확인합니다.
            </p>
          </div>
          <div className="admin-head-actions">
            <button type="button" className="ghost-button" onClick={() => void loadAdminData()}>
              <RefreshCw size={16} />
              새로고침
            </button>
            <button type="button" className="ghost-button" onClick={() => void submitLogout()}>
              <LogOut size={16} />
              로그아웃
            </button>
          </div>
        </section>

        <section className="admin-metric-grid" aria-label="접속 통계 요약">
          <MetricCard
            icon={<Activity size={18} />}
            label="전체 방문"
            value={formatNumber(currentStats.totalVisits)}
            helper="개인정보 없이 세션 방문만 집계"
          />
          <MetricCard
            icon={<BarChart3 size={18} />}
            label="오늘 방문"
            value={formatNumber(getTodayVisitCount(currentStats))}
            helper="서버 기준 일자"
          />
          <MetricCard
            icon={<MapPin size={18} />}
            label="장소 조회"
            value={formatNumber(
              Object.values(currentStats.placeViews).reduce((sum, value) => sum + value, 0),
            )}
            helper="장소 카드 선택 이벤트"
          />
          <MetricCard
            icon={<CheckCircle2 size={18} />}
            label="퀴즈 완료"
            value={formatNumber(currentStats.quizCompletions)}
            helper={`관리자 로그인 ${formatNumber(currentStats.adminLogins)}회`}
          />
        </section>

        <section className="admin-dashboard-grid">
          <article className="panel admin-chart-panel">
            <div className="section-title">
              <div>
                <p className="eyebrow">Trend</p>
                <h2>최근 7일 방문</h2>
              </div>
            </div>
            <BarList rows={visitRows} />
          </article>
          <article className="panel admin-chart-panel">
            <div className="section-title">
              <div>
                <p className="eyebrow">Schools</p>
                <h2>학교 선택 순위</h2>
              </div>
            </div>
            <BarList rows={schoolRows} />
          </article>
          <article className="panel admin-chart-panel">
            <div className="section-title">
              <div>
                <p className="eyebrow">Categories</p>
                <h2>카테고리 조회</h2>
              </div>
            </div>
            <BarList rows={categoryRows} />
          </article>
          <article className="panel admin-chart-panel">
            <div className="section-title">
              <div>
                <p className="eyebrow">Pages</p>
                <h2>페이지별 방문</h2>
              </div>
            </div>
            <BarList rows={pageRows} />
          </article>
          <article className="panel admin-chart-panel">
            <div className="section-title">
              <div>
                <p className="eyebrow">Places</p>
                <h2>장소 조회 순위</h2>
              </div>
            </div>
            <BarList rows={placeRows} />
          </article>
          <article className="panel admin-chart-panel">
            <div className="section-title">
              <div>
                <p className="eyebrow">Logs</p>
                <h2>최근 이벤트</h2>
              </div>
            </div>
            <div className="admin-log-list">
              {currentStats.recentEvents.slice(0, 8).map((event) => (
                <div className="admin-log-row" key={event.id}>
                  <strong>{event.label}</strong>
                  <span>{event.detail}</span>
                  <time>{new Date(event.createdAt).toLocaleString('ko-KR')}</time>
                </div>
              ))}
              {!currentStats.recentEvents.length ? (
                <p className="section-helper">아직 기록된 이벤트가 없습니다.</p>
              ) : null}
            </div>
          </article>
        </section>

        <section className="panel admin-places-panel">
          <div className="section-title">
            <div>
              <p className="eyebrow">Places</p>
              <h2>장소 정보 관리</h2>
            </div>
            <p className="section-helper">
              seed 데이터는 보존하고 관리자 수정값만 별도로 저장합니다.
            </p>
          </div>

          <div className="admin-place-tools">
            <label className="search-field admin-search-field">
              <Search size={16} />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="장소명, 주소, 세부 카테고리 검색"
              />
            </label>
            <label>
              <span>카테고리</span>
              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
              >
                <option value="all">전체</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>권역</span>
              <select value={regionFilter} onChange={(event) => setRegionFilter(event.target.value)}>
                <option value="all">전체</option>
                {regions.map((region) => (
                  <option key={region} value={region}>
                    {region}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>좌표 상태</span>
              <select
                value={coordinateFilter}
                onChange={(event) =>
                  setCoordinateFilter(event.target.value as 'all' | CoordinateStatus)
                }
              >
                <option value="all">전체</option>
                {Object.entries(COORDINATE_STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="admin-toggle">
              <input
                type="checkbox"
                checked={needsReviewOnly}
                onChange={(event) => setNeedsReviewOnly(event.target.checked)}
              />
              수정 필요만
            </label>
          </div>

          <div className="admin-place-workbench">
            <aside className="admin-place-list" aria-label="장소 목록">
              <div className="admin-list-count">
                {formatNumber(filteredPlaces.length)}개 / 전체 {formatNumber(places.length)}개
              </div>
              {filteredPlaces.map((place) => (
                <button
                  type="button"
                  key={place.id}
                  className={`admin-place-row ${place.id === selectedPlace?.id ? 'active' : ''}`}
                  onClick={() => setSelectedId(place.id)}
                >
                  <strong>{place.name}</strong>
                  <span>{place.category}</span>
                  <small>
                    {place.regionName || place.district} ·{' '}
                    {COORDINATE_STATUS_LABELS[place.coordinateStatus ?? 'needs_review']}
                  </small>
                  {overrides[place.id] ? <i>수정됨</i> : null}
                </button>
              ))}
              {!filteredPlaces.length ? (
                <p className="section-helper">조건에 맞는 장소가 없습니다.</p>
              ) : null}
            </aside>

            <article className="admin-place-editor">
              {selectedPlace && form ? (
                <>
                  <div className="admin-editor-head">
                    <div>
                      <p className="eyebrow">Selected</p>
                      <h3>{selectedPlace.name}</h3>
                      <p className="section-helper">{selectedPlace.address}</p>
                    </div>
                    <div className="admin-save-actions">
                      <button
                        type="button"
                        className="ghost-button"
                        onClick={() => void resetPlace()}
                        disabled={!overrides[selectedPlace.id] || saveState === 'saving'}
                      >
                        <RotateCcw size={16} />
                        초기화
                      </button>
                      <button
                        type="button"
                        className="primary-button"
                        onClick={() => void savePlace()}
                        disabled={saveState === 'saving'}
                      >
                        <Save size={16} />
                        저장
                      </button>
                    </div>
                  </div>

                  <div className="admin-form-grid">
                    <label>
                      <span>장소명</span>
                      <input
                        value={form.name}
                        onChange={(event) => updateForm('name', event.target.value)}
                      />
                    </label>
                    <label>
                      <span>카테고리</span>
                      <select
                        value={form.category}
                        onChange={(event) => updateForm('category', event.target.value)}
                      >
                        {categories.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <span>세부 카테고리</span>
                      <input
                        value={form.subCategory}
                        onChange={(event) => updateForm('subCategory', event.target.value)}
                      />
                    </label>
                    <label>
                      <span>주소</span>
                      <input
                        value={form.address}
                        onChange={(event) => updateForm('address', event.target.value)}
                      />
                    </label>
                    <label>
                      <span>위도(lat)</span>
                      <input
                        type="number"
                        step="0.000001"
                        value={form.lat}
                        onChange={(event) => updateForm('lat', event.target.value)}
                      />
                    </label>
                    <label>
                      <span>경도(lng)</span>
                      <input
                        type="number"
                        step="0.000001"
                        value={form.lng}
                        onChange={(event) => updateForm('lng', event.target.value)}
                      />
                    </label>
                    <label>
                      <span>지도 검색어</span>
                      <input
                        value={form.mapQuery}
                        onChange={(event) => updateForm('mapQuery', event.target.value)}
                      />
                    </label>
                    <label>
                      <span>좌표 상태</span>
                      <select
                        value={form.coordinateStatus}
                        onChange={(event) =>
                          updateForm('coordinateStatus', event.target.value as CoordinateStatus)
                        }
                      >
                        {Object.entries(COORDINATE_STATUS_LABELS).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <AdminKakaoCoordinatePicker
                    name={form.name}
                    address={form.address}
                    mapQuery={form.mapQuery}
                    lat={lat}
                    lng={lng}
                    coordinateStatus={form.coordinateStatus}
                    onCoordinateChange={handleCoordinateChange}
                  />

                  <div className="admin-long-form">
                    <label>
                      <span>요약</span>
                      <textarea
                        value={form.summary}
                        onChange={(event) => updateForm('summary', event.target.value)}
                      />
                    </label>
                    <label>
                      <span>쉬운 설명</span>
                      <textarea
                        value={form.easyDescription}
                        onChange={(event) => updateForm('easyDescription', event.target.value)}
                      />
                    </label>
                    <label>
                      <span>중요성 설명</span>
                      <textarea
                        value={form.importance}
                        onChange={(event) => updateForm('importance', event.target.value)}
                      />
                    </label>
                    <label>
                      <span>탐험 미션</span>
                      <textarea
                        value={form.challenge}
                        onChange={(event) => updateForm('challenge', event.target.value)}
                      />
                    </label>
                    <label>
                      <span>핵심 낱말</span>
                      <input
                        value={form.keywords}
                        onChange={(event) => updateForm('keywords', event.target.value)}
                        placeholder="쉼표로 구분"
                      />
                    </label>
                    <label>
                      <span>자세히 보기 링크</span>
                      <input
                        value={form.learnMoreUrl}
                        onChange={(event) => updateForm('learnMoreUrl', event.target.value)}
                      />
                    </label>
                    <label>
                      <span>출처 링크</span>
                      <textarea
                        value={form.sourceLinks}
                        onChange={(event) => updateForm('sourceLinks', event.target.value)}
                        placeholder="제목 | https://example.com"
                      />
                    </label>
                    <label>
                      <span>좌표 근거 메모</span>
                      <textarea
                        value={form.coordinateBasis}
                        onChange={(event) => updateForm('coordinateBasis', event.target.value)}
                      />
                    </label>
                    <label>
                      <span>좌표 근거 URL</span>
                      <input
                        value={form.coordinateSourceUrl}
                        onChange={(event) => updateForm('coordinateSourceUrl', event.target.value)}
                      />
                    </label>
                  </div>

                  <div className="admin-change-box">
                    <strong>저장 전 변경 요약</strong>
                    {changedFields.length ? (
                      <p>{changedFields.join(', ')}</p>
                    ) : (
                      <p>기본 데이터와 다른 필드가 없습니다.</p>
                    )}
                    {draft?.errors.length ? (
                      <ul className="admin-error-list" role="alert">
                        {draft.errors.map((error) => (
                          <li key={error}>
                            <CircleAlert size={14} />
                            {error}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {saveMessage ? (
                      <p className={`admin-save-message ${saveState}`}>{saveMessage}</p>
                    ) : null}
                  </div>
                </>
              ) : (
                <p className="section-helper">장소를 선택하세요.</p>
              )}
            </article>
          </div>
        </section>
      </main>
    </>
  );
}

export default AdminPage;
