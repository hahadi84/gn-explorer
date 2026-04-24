import { useMemo, useState } from 'react';
import {
  BookCopy,
  BookOpenText,
  FileText,
  GraduationCap,
  Lightbulb,
  MapPinned,
  PackageSearch,
} from 'lucide-react';

import TopBar from '../components/TopBar';
import { curriculumDb } from '../data/curriculumDb';
import type { CityAppData, ContentType, Grade } from '../types';

interface TeacherPageProps {
  data: CityAppData;
}

const CONTENT_TYPE_LABELS: ContentType[] = ['읽기', '활동', '자료', '영상', '미션'];
type TeacherTimeFilter = '전체' | '10분' | '20분' | '40분';

function getEstimatedMinutes(type: ContentType) {
  if (type === '읽기' || type === '자료' || type === '영상') {
    return 10;
  }

  if (type === '미션') {
    return 20;
  }

  return 40;
}

function getEstimatedTimeLabel(type: ContentType) {
  const minutes = getEstimatedMinutes(type);

  if (minutes === 10) {
    return '약 10분';
  }

  if (minutes === 20) {
    return '약 20분';
  }

  return '약 40분';
}

function getAssessmentMethod(content: CityAppData['contents'][number]) {
  if (content.assessmentMethod) {
    return content.assessmentMethod;
  }

  if ((content.activityTypes ?? []).includes('비교')) {
    return '활동 결과물 평가: 비교표에 공통점과 차이점, 근거가 들어 있는지 확인합니다.';
  }

  if ((content.activityTypes ?? []).includes('분류')) {
    return '관찰 평가: 학생이 장소나 자료를 알맞은 기준으로 나누는지 확인합니다.';
  }

  if (content.type === '읽기' || content.type === '자료') {
    return '쓰기 평가: 탐구 질문에 한두 문장으로 답할 수 있는지 확인합니다.';
  }

  if (content.type === '영상') {
    return '말하기 평가: 본 자료에서 알게 된 점을 짝에게 설명할 수 있는지 확인합니다.';
  }

  return '퀴즈·말하기 평가: 핵심 낱말과 장소의 역할을 연결해 설명할 수 있는지 확인합니다.';
}

function getStudentLink(content: CityAppData['contents'][number], grade: Grade) {
  return content.studentLink ?? `/student?grade=${grade}&content=${content.id}`;
}

function TeacherPage({ data }: TeacherPageProps) {
  const [grade, setGrade] = useState<Grade>(3);
  const [activeType, setActiveType] = useState<'전체' | ContentType>('전체');
  const [activeLessonTitle, setActiveLessonTitle] = useState('전체');
  const [activeRegionName, setActiveRegionName] = useState('전체');
  const [activeTime, setActiveTime] = useState<TeacherTimeFilter>('전체');
  const [activeActivityType, setActiveActivityType] = useState('전체');

  const units = useMemo(
    () => curriculumDb.units.filter((unit) => unit.gradeValue === grade),
    [grade],
  );
  const lessons = useMemo(
    () =>
      curriculumDb.lessons.filter((lesson) =>
        units.some((unit) => unit.id === lesson.unitId),
      ),
    [units],
  );
  const gradeLearningContents = useMemo(
    () => data.contents.filter((content) => content.grades.includes(grade)),
    [data.contents, grade],
  );
  const sourceDocuments = useMemo(
    () =>
      curriculumDb.sourceDocuments.filter((source) =>
        source.gradeValues.includes(grade),
      ),
    [grade],
  );
  const relatedPlaceNames = useMemo(
    () => Object.fromEntries(data.places.map((place) => [place.id, place.name])),
    [data.places],
  );
  const relatedPlaceById = useMemo(
    () => Object.fromEntries(data.places.map((place) => [place.id, place])),
    [data.places],
  );
  const lessonFilterOptions = useMemo(
    () => [
      '전체',
      ...new Set(gradeLearningContents.flatMap((content) => content.lessonTitles)),
    ],
    [gradeLearningContents],
  );
  const regionFilterOptions = useMemo(
    () => [
      '전체',
      ...new Set(
        gradeLearningContents.flatMap((content) =>
          content.relatedPlaceIds
            .map((placeId) => relatedPlaceById[placeId]?.regionName)
            .filter(Boolean),
        ),
      ),
    ],
    [gradeLearningContents, relatedPlaceById],
  );
  const activityTypeOptions = useMemo(
    () => [
      '전체',
      ...new Set(gradeLearningContents.flatMap((content) => content.activityTypes ?? [])),
    ],
    [gradeLearningContents],
  );
  const learningContents = useMemo(
    () =>
      gradeLearningContents.filter((content) => {
        const matchesType = activeType === '전체' || content.type === activeType;
        const matchesLesson =
          activeLessonTitle === '전체' ||
          content.lessonTitles.includes(activeLessonTitle);
        const contentRegions = content.relatedPlaceIds
          .map((placeId) => relatedPlaceById[placeId]?.regionName)
          .filter(Boolean);
        const matchesRegion =
          activeRegionName === '전체' || contentRegions.includes(activeRegionName);
        const estimatedMinutes = getEstimatedMinutes(content.type);
        const matchesTime =
          activeTime === '전체' ||
          (activeTime === '10분' && estimatedMinutes <= 10) ||
          (activeTime === '20분' && estimatedMinutes <= 20) ||
          (activeTime === '40분' && estimatedMinutes <= 40);
        const matchesActivityType =
          activeActivityType === '전체' ||
          content.activityTypes?.includes(activeActivityType);

        return (
          matchesType &&
          matchesLesson &&
          matchesRegion &&
          matchesTime &&
          matchesActivityType
        );
      }),
    [
      activeActivityType,
      activeLessonTitle,
      activeRegionName,
      activeTime,
      activeType,
      gradeLearningContents,
      relatedPlaceById,
    ],
  );

  const totalRelatedPlaces = useMemo(() => {
    return new Set(
      learningContents.flatMap((content) => content.relatedPlaceIds),
    ).size;
  }, [learningContents]);

  return (
    <>
      <TopBar
        appName={`${data.city.appName} 교사용`}
        backHref="/"
        backLabel="처음으로"
        showAdminLink={false}
      />

      <main className="page page-teacher">
        <section className="panel teacher-hero">
          <div className="teacher-hero-copy">
            <p className="eyebrow">Teacher Studio</p>
            <h1>강릉 교사용 수업 준비실</h1>
            <p className="hero-subtitle">
              학년별 단원, 차시, 학습 자료, 핵심 질문을 한 화면에서 보고
              수업 흐름을 바로 잡을 수 있게 정리했습니다.
            </p>
          </div>

          <div className="teacher-grade-switch" role="tablist" aria-label="학년 선택">
            {[3, 4].map((value) => (
              <button
                key={value}
                type="button"
                className={`teacher-grade-chip${grade === value ? ' active' : ''}`}
                onClick={() => {
                  setGrade(value as Grade);
                  setActiveType('전체');
                  setActiveLessonTitle('전체');
                  setActiveRegionName('전체');
                  setActiveTime('전체');
                  setActiveActivityType('전체');
                }}
              >
                <GraduationCap size={16} />
                {value}학년
              </button>
            ))}
          </div>
        </section>

        <section className="summary-grid teacher-summary-grid">
          <div className="panel summary-card teacher-summary-card">
            <BookCopy size={18} />
            <strong>{units.length}개</strong>
            <span>{grade}학년 단원</span>
          </div>
          <div className="panel summary-card teacher-summary-card">
            <BookOpenText size={18} />
            <strong>{lessons.length}차시</strong>
            <span>연결 차시</span>
          </div>
          <div className="panel summary-card teacher-summary-card">
            <PackageSearch size={18} />
            <strong>{learningContents.length}개</strong>
            <span>학습 자료 카드</span>
          </div>
          <div className="panel summary-card teacher-summary-card">
            <MapPinned size={18} />
            <strong>{totalRelatedPlaces}곳</strong>
            <span>연결 장소</span>
          </div>
        </section>

        <section className="teacher-layout">
          <article className="panel teacher-panel">
            <div className="section-title">
              <div>
                <p className="eyebrow">Units</p>
                <h2>{grade}학년 단원과 차시</h2>
              </div>
              <p className="section-helper">단원 요약과 차시 흐름을 먼저 볼 수 있어요.</p>
            </div>

            <div className="teacher-unit-list">
              {units.map((unit) => {
                const unitLessons = lessons.filter((lesson) => lesson.unitId === unit.id);

                return (
                  <section key={unit.id} className="teacher-unit-card">
                    <div className="teacher-unit-head">
                      <div>
                        <p className="teacher-unit-page">{unit.pageReference}쪽</p>
                        <h3>{unit.title}</h3>
                      </div>
                      <span className="teacher-unit-chip">
                        {unitLessons.length}차시
                      </span>
                    </div>
                    <p className="teacher-unit-summary">{unit.summary}</p>
                    <ul className="teacher-lesson-list">
                      {unitLessons.map((lesson) => (
                        <li key={lesson.id}>
                          <strong>
                            {lesson.lessonCode} {lesson.title}
                          </strong>
                          <span>{lesson.summary}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          </article>

          <aside className="panel teacher-side">
            <div className="section-title">
              <div>
                <p className="eyebrow">Sources</p>
                <h2>교재 출처 문서</h2>
              </div>
            </div>
            <div className="teacher-source-list">
              {sourceDocuments.map((source) => (
                <div key={source.id} className="teacher-source-card">
                  <strong>{source.title}</strong>
                  <span>{source.fileName}</span>
                  <small>{source.notes}</small>
                </div>
              ))}
            </div>
          </aside>
        </section>

        <section className="panel teacher-panel teacher-materials-panel">
          <div className="section-title">
            <div>
              <p className="eyebrow">Materials</p>
              <h2>{grade}학년 학습 자료</h2>
            </div>
            <div className="teacher-filter-stack" aria-label="교사용 자료 필터">
              <div className="teacher-type-filter">
                <button
                  type="button"
                  className={`teacher-type-chip${activeType === '전체' ? ' active' : ''}`}
                  onClick={() => setActiveType('전체')}
                >
                  전체
                </button>
                {CONTENT_TYPE_LABELS.map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={`teacher-type-chip${activeType === type ? ' active' : ''}`}
                    onClick={() => setActiveType(type)}
                  >
                    {type}
                  </button>
                ))}
              </div>
              <div className="teacher-select-filter">
                <label>
                  차시
                  <select
                    value={activeLessonTitle}
                    onChange={(event) => setActiveLessonTitle(event.target.value)}
                    aria-label="차시 필터"
                  >
                    {lessonFilterOptions.map((lessonTitle) => (
                      <option key={lessonTitle} value={lessonTitle}>
                        {lessonTitle}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  권역
                  <select
                    value={activeRegionName}
                    onChange={(event) => setActiveRegionName(event.target.value)}
                    aria-label="권역 필터"
                  >
                    {regionFilterOptions.map((regionName) => (
                      <option key={regionName} value={regionName}>
                        {regionName}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  시간
                  <select
                    value={activeTime}
                    onChange={(event) =>
                      setActiveTime(event.target.value as TeacherTimeFilter)
                    }
                    aria-label="수업 시간 필터"
                  >
                    {(['전체', '10분', '20분', '40분'] as TeacherTimeFilter[]).map(
                      (time) => (
                        <option key={time} value={time}>
                          {time}
                        </option>
                      ),
                    )}
                  </select>
                </label>
                <label>
                  활동
                  <select
                    value={activeActivityType}
                    onChange={(event) => setActiveActivityType(event.target.value)}
                    aria-label="활동 유형 필터"
                  >
                    {activityTypeOptions.map((activityType) => (
                      <option key={activityType} value={activityType}>
                        {activityType}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          </div>

          {learningContents.length ? (
          <div className="teacher-material-grid">
            {learningContents.map((content) => (
              <article key={content.id} className="teacher-material-card">
                <div className="teacher-material-head">
                  <span className="teacher-material-type">{content.type}</span>
                  <span className="teacher-material-duration">{content.duration}</span>
                </div>
                <h3>{content.title}</h3>
                <p className="teacher-material-summary">{content.summary}</p>

                <div className="teacher-material-meta">
                  <span>학습 목표 {content.outcome}</span>
                  <span>예상 시간 {getEstimatedTimeLabel(content.type)}</span>
                  <span>
                    활동 유형 {(content.activityTypes ?? [content.type]).join(' · ')}
                  </span>
                  <span>단원 {content.unitTitles.join(' · ') || '강릉 학습 자료'}</span>
                  <span>차시 {content.lessonTitles.join(' · ') || '탐구 차시'}</span>
                  <span>준비물 {content.materials.join(' · ') || '탐구 노트'}</span>
                  <span>
                    장소{' '}
                    {content.relatedPlaceIds
                      .map((placeId) => relatedPlaceNames[placeId])
                      .filter(Boolean)
                      .join(' · ') || '학교 중심 탐구'}
                  </span>
                </div>

                <div className="teacher-material-section">
                  <strong>핵심 포인트</strong>
                  <ul>
                    {content.factHighlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="teacher-material-section">
                  <strong>생각 질문</strong>
                  <ul>
                    {content.questionPrompts.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="teacher-material-section">
                  <strong>학생 활동</strong>
                  <ul>
                    {content.steps.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="teacher-material-section teacher-assessment-box">
                  <strong>평가 방법</strong>
                  <p>{getAssessmentMethod(content)}</p>
                </div>

                <div className="teacher-material-footer">
                  <div className="teacher-material-tags">
                    {content.keywords.map((keyword) => (
                      <span key={keyword} className="teacher-tag">
                        #{keyword}
                      </span>
                    ))}
                  </div>
                  <div className="teacher-tip-box">
                    <Lightbulb size={15} />
                    <span>{content.teacherTip}</span>
                  </div>
                  <div className="teacher-card-actions">
                    <a
                      className="teacher-action-link"
                      href={getStudentLink(content, grade)}
                      aria-label={`${content.title} 학생 활동 링크 열기`}
                    >
                      학생 링크 열기
                    </a>
                    {content.linkUrl ? (
                      <a
                        className="teacher-action-link accent"
                        href={content.linkUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${content.sourceTitle}에서 ${content.title} 자료 열기`}
                      >
                        {content.sourceTitle} 자료 열기
                      </a>
                    ) : null}
                  </div>
                  {content.sourceLinks?.length ? (
                    <div className="teacher-source-link-row">
                      {content.sourceLinks.map((source) => (
                        <a
                          key={source.url}
                          href={source.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${source.title} 새 창에서 열기`}
                        >
                          {source.title}
                        </a>
                      ))}
                    </div>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
          ) : (
            <div className="empty-state compact">
              <p>선택한 조건에 맞는 자료가 없어요. 필터를 하나 줄여 보세요.</p>
            </div>
          )}
        </section>

        <section className="panel teacher-panel teacher-checklist-panel">
          <div className="section-title">
            <div>
              <p className="eyebrow">Use Guide</p>
              <h2>수업에서 바로 쓰는 흐름</h2>
            </div>
          </div>
          <div className="teacher-check-grid">
            <div className="teacher-check-card">
              <FileText size={18} />
              <strong>10분 도입</strong>
              <span>지도에서 장소 1곳을 보여 주고 “무엇을 하는 곳일까?” 질문으로 시작해요. 정리는 장소 역할 한 문장으로 합니다.</span>
            </div>
            <div className="teacher-check-card">
              <BookOpenText size={18} />
              <strong>20분 탐구</strong>
              <span>추천 장소 3곳을 비교하고 공통점과 차이점을 짝과 말해요. 비교표 근거를 평가합니다.</span>
            </div>
            <div className="teacher-check-card">
              <MapPinned size={18} />
              <strong>40분 한 차시</strong>
              <span>지도 탐색, 활동지, 발표, 마무리 퀴즈를 한 흐름으로 운영해요. 발표에는 장소와 생활 연결이 들어가야 합니다.</span>
            </div>
            <div className="teacher-check-card">
              <FileText size={18} />
              <strong>체험 전 10분</strong>
              <span>방문 장소, 핵심 낱말 3개, 예상 질문 1개를 미리 고르게 합니다.</span>
            </div>
            <div className="teacher-check-card">
              <BookOpenText size={18} />
              <strong>체험 중 관찰</strong>
              <span>안내판 낱말, 사람들의 이용 모습, 자연·생활 요소를 체크하게 합니다.</span>
            </div>
            <div className="teacher-check-card">
              <MapPinned size={18} />
              <strong>체험 후 20분</strong>
              <span>“이 장소는 강릉의 ____을 보여 준다” 문장으로 정리하고 퀴즈로 확인합니다.</span>
            </div>
          </div>
        </section>

        {data.fieldTripActivities?.length ? (
          <section className="panel teacher-panel teacher-checklist-panel">
            <div className="section-title">
              <div>
                <p className="eyebrow">Field Trip</p>
                <h2>현장 체험 전·중·후 수업 흐름</h2>
              </div>
            </div>
            <div className="teacher-check-grid">
              {data.fieldTripActivities.map((activity) => {
                const phaseLabel =
                  activity.phase === 'before'
                    ? '체험 전'
                    : activity.phase === 'during'
                      ? '체험 중'
                      : '체험 후';
                const placeNames = activity.placeIds
                  .map((placeId) => relatedPlaceNames[placeId])
                  .filter(Boolean)
                  .slice(0, 3);

                return (
                  <article key={activity.id} className="teacher-check-card">
                    <FileText size={18} />
                    <strong>{phaseLabel}: {activity.title}</strong>
                    <span>{activity.learningGoal}</span>
                    <small>{placeNames.join(' · ')}</small>
                    <span>발문: {activity.teacherPrompt}</span>
                    <span>평가: {activity.assessmentMethod}</span>
                  </article>
                );
              })}
            </div>
          </section>
        ) : null}
      </main>
    </>
  );
}

export default TeacherPage;
