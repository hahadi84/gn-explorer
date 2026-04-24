import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  CheckCircle2,
  ChevronDown,
  GraduationCap,
  Lightbulb,
  MapPinned,
  NotebookPen,
  RefreshCcw,
  Sparkles,
  Target,
} from 'lucide-react';

import TopBar from '../components/TopBar';
import { getStableQuizOptions } from '../lib/quizOptions';
import type { CityAppData, ContentType, Grade, LearningContent } from '../types';
import { useSearchParams } from 'react-router-dom';

interface StudentPageProps {
  data: CityAppData;
}

type ReadingMode = 'summary' | 'questions' | 'mission';
type StudentStepId = 'words' | 'reading' | 'quiz' | 'cards' | 'mission';

const CONTENT_FILTERS: Array<'전체' | ContentType> = [
  '전체',
  '읽기',
  '활동',
  '자료',
  '영상',
  '미션',
];

const CONTENT_LABELS: Record<ContentType, string> = {
  읽기: '읽기',
  활동: '활동',
  자료: '자료',
  영상: '영상',
  미션: '미션',
};

const STUDENT_STEPS: Array<{
  id: StudentStepId;
  title: string;
  subtitle: string;
}> = [
  {
    id: 'words',
    title: '핵심 낱말 준비',
    subtitle: '핵심 낱말을 뒤집으며 먼저 익혀요.',
  },
  {
    id: 'reading',
    title: '읽기 탐험',
    subtitle: '짧게 읽고, 생각 질문과 해 볼 일을 고릅니다.',
  },
  {
    id: 'quiz',
    title: '바로 확인 퀴즈',
    subtitle: '배운 내용을 즉답 퀴즈로 확인해요.',
  },
  {
    id: 'cards',
    title: '활동 카드 실천',
    subtitle: '카드를 펼쳐 보고 단계별로 체크하며 따라가요.',
  },
  {
    id: 'mission',
    title: '마무리 미션',
    subtitle: '오늘의 탐험 목표를 스스로 완성해요.',
  },
];

function toggleStringItem(items: string[], target: string) {
  return items.includes(target)
    ? items.filter((item) => item !== target)
    : [...items, target];
}

function toggleNumberItem(items: number[], target: number) {
  return items.includes(target)
    ? items.filter((item) => item !== target)
    : [...items, target].sort((left, right) => left - right);
}

function getCompletedCount(
  contentId: string,
  completedSteps: Record<string, number[]>,
) {
  return completedSteps[contentId]?.length ?? 0;
}

function getRelatedPlaceText(
  content: LearningContent,
  relatedPlaceNames: Record<string, string>,
) {
  const placeNames = content.relatedPlaceIds
    .map((placeId) => relatedPlaceNames[placeId])
    .filter(Boolean);

  return placeNames.length
    ? placeNames.join(' · ')
    : '학교 주변과 연결해서 생각해 보기';
}

function getInitialStep(value: string | null): StudentStepId {
  if (value === 'reading' || value === 'quiz' || value === 'cards' || value === 'mission') {
    return value;
  }

  return 'words';
}

function getQuizReviewTarget(
  quiz: CityAppData['quizzes'][number],
  relatedPlaceById: Record<string, CityAppData['places'][number]>,
) {
  if (quiz.relatedPlaceId && relatedPlaceById[quiz.relatedPlaceId]) {
    return relatedPlaceById[quiz.relatedPlaceId];
  }

  const normalizedText = `${quiz.question} ${quiz.explanation} ${quiz.options.join(' ')}`.replace(/\s/g, '');

  return (
    Object.values(relatedPlaceById).find((place) =>
      normalizedText.includes(place.name.replace(/\s/g, '')),
    ) ?? null
  );
}

function StudentPage({ data }: StudentPageProps) {
  const [searchParams] = useSearchParams();
  const requestedGrade = Number(searchParams.get('grade')) === 4 ? 4 : 3;
  const requestedContentId = searchParams.get('content');
  const requestedQuizId = searchParams.get('quiz');
  const requestedStep = searchParams.get('step');
  const requestedContent = requestedContentId
    ? data.contents.find((content) => content.id === requestedContentId)
    : null;
  const requestedQuiz = requestedQuizId
    ? data.quizzes.find((quiz) => quiz.id === requestedQuizId)
    : null;
  const initialGrade =
    requestedContent?.grades[0] ?? requestedQuiz?.grades[0] ?? requestedGrade;
  const [grade, setGrade] = useState<Grade>(initialGrade);
  const [currentStep, setCurrentStep] = useState<StudentStepId>(
    requestedQuiz
      ? 'quiz'
      : requestedContent?.type === '읽기'
        ? 'reading'
        : requestedContent
          ? 'cards'
          : getInitialStep(requestedStep),
  );
  const [activeType, setActiveType] = useState<'전체' | ContentType>('전체');
  const [flippedWordIds, setFlippedWordIds] = useState<string[]>([]);
  const [selectedQuizAnswers, setSelectedQuizAnswers] = useState<
    Record<string, number>
  >({});
  const [activeReadingId, setActiveReadingId] = useState<string | null>(
    requestedContent?.type === '읽기' ? requestedContent.id : null,
  );
  const [visitedReadingIds, setVisitedReadingIds] = useState<string[]>(
    requestedContent?.type === '읽기' ? [requestedContent.id] : [],
  );
  const [readingMode, setReadingMode] = useState<ReadingMode>('summary');
  const [openMaterialIds, setOpenMaterialIds] = useState<string[]>(
    requestedContent && requestedContent.type !== '읽기' ? [requestedContent.id] : [],
  );
  const [completedStepsByContentId, setCompletedStepsByContentId] = useState<
    Record<string, number[]>
  >({});
  const [activeMissionId, setActiveMissionId] = useState<string | null>(
    requestedContent && requestedContent.type !== '읽기' ? requestedContent.id : null,
  );
  const [reviewedWrongQuizIds, setReviewedWrongQuizIds] = useState<string[]>([]);
  const deepLinkMessage =
    (requestedContentId && !requestedContent) || (requestedQuizId && !requestedQuiz)
      ? '자료를 찾지 못했어요. 다른 활동을 골라 볼까요?'
      : '';

  const gradeContents = useMemo(
    () => data.contents.filter((content) => content.grades.includes(grade)),
    [data.contents, grade],
  );

  const filteredContents = useMemo(
    () =>
      gradeContents.filter(
        (content) => activeType === '전체' || content.type === activeType,
      ),
    [activeType, gradeContents],
  );

  const glossaryContents = useMemo(
    () =>
      gradeContents
        .filter((content) => content.title.startsWith('낱말 익히기'))
        .slice(0, 8),
    [gradeContents],
  );

  const featuredReadings = useMemo(
    () => gradeContents.filter((content) => content.type === '읽기').slice(0, 6),
    [gradeContents],
  );

  const missionCards = useMemo(
    () =>
      gradeContents
        .filter((content) => content.type !== '읽기')
        .slice(0, 6),
    [gradeContents],
  );

  const relatedPlaceNames = useMemo(
    () => Object.fromEntries(data.places.map((place) => [place.id, place.name])),
    [data.places],
  );
  const relatedPlaceById = useMemo(
    () => Object.fromEntries(data.places.map((place) => [place.id, place])),
    [data.places],
  );

  const quickQuizzes = useMemo(
    () => {
      const gradeQuizzes = data.quizzes.filter((quiz) => quiz.grades.includes(grade));
      const requestedQuiz = requestedQuizId
        ? gradeQuizzes.find((quiz) => quiz.id === requestedQuizId)
        : null;
      const base = requestedQuiz
        ? [requestedQuiz, ...gradeQuizzes.filter((quiz) => quiz.id !== requestedQuiz.id)]
        : gradeQuizzes;

      return base.slice(0, 5);
    },
    [data.quizzes, grade, requestedQuizId],
  );

  const activeReading =
    featuredReadings.find((content) => content.id === activeReadingId) ??
    featuredReadings[0] ??
    null;

  const activeMission =
    missionCards.find((content) => content.id === activeMissionId) ??
    missionCards[0] ??
    null;

  const availableStudentSteps = useMemo(
    () =>
      STUDENT_STEPS.filter(
        (step) => step.id !== 'words' || glossaryContents.length > 0,
      ),
    [glossaryContents.length],
  );

  const answeredQuizCount = Object.keys(selectedQuizAnswers).length;
  const correctQuizCount = quickQuizzes.filter(
    (quiz) => selectedQuizAnswers[quiz.id] === quiz.answerIndex,
  ).length;
  const wrongQuizIds = quickQuizzes
    .filter((quiz) => {
      const selected = selectedQuizAnswers[quiz.id];
      return selected !== undefined && selected !== quiz.answerIndex;
    })
    .map((quiz) => quiz.id);
  const reviewedWrongCount = wrongQuizIds.filter((quizId) =>
    reviewedWrongQuizIds.includes(quizId),
  ).length;

  const completedActivityCards = filteredContents.filter((content) => {
    const completedCount = getCompletedCount(content.id, completedStepsByContentId);
    return content.steps.length > 0 && completedCount === content.steps.length;
  }).length;

  const completedMissionCards = missionCards.filter((content) => {
    const completedCount = getCompletedCount(content.id, completedStepsByContentId);
    return content.steps.length > 0 && completedCount === content.steps.length;
  }).length;

  const effectiveCurrentStep = availableStudentSteps.some(
    (step) => step.id === currentStep,
  )
    ? currentStep
    : availableStudentSteps[0]?.id ?? STUDENT_STEPS[0].id;
  const currentStepIndex = availableStudentSteps.findIndex(
    (step) => step.id === effectiveCurrentStep,
  );
  const safeCurrentStepIndex = Math.max(currentStepIndex, 0);
  const currentStepMeta =
    availableStudentSteps[safeCurrentStepIndex] ??
    availableStudentSteps[0] ??
    STUDENT_STEPS[0];

  const stepProgress = {
    words: glossaryContents.length
      ? Math.round((flippedWordIds.length / glossaryContents.length) * 100)
      : 0,
    reading: featuredReadings.length
      ? Math.round((visitedReadingIds.length / featuredReadings.length) * 100)
      : 0,
    quiz: quickQuizzes.length
      ? Math.round((answeredQuizCount / quickQuizzes.length) * 100)
      : 0,
    cards: filteredContents.length
      ? Math.round((completedActivityCards / filteredContents.length) * 100)
      : 0,
    mission: missionCards.length
      ? Math.round((completedMissionCards / missionCards.length) * 100)
      : 0,
  } satisfies Record<StudentStepId, number>;

  const overallProgress = Math.round(
    (availableStudentSteps.reduce(
      (total, step) => total + stepProgress[step.id],
      0,
    ) /
      Math.max(availableStudentSteps.length, 1)) *
      1,
  );

  const spotlightKeywords = useMemo(
    () =>
      [...new Set(gradeContents.flatMap((content) => content.keywords))]
        .filter(Boolean)
        .slice(0, 8),
    [gradeContents],
  );

  const handleQuizAnswer = (quizId: string, answerIndex: number) => {
    setSelectedQuizAnswers((previous) => ({
      ...previous,
      [quizId]: answerIndex,
    }));
    setReviewedWrongQuizIds((previous) => previous.filter((id) => id !== quizId));
  };

  const handleGradeChange = (value: Grade) => {
    setGrade(value);
    setCurrentStep('words');
    setActiveType('전체');
    setFlippedWordIds([]);
    setSelectedQuizAnswers({});
    setReviewedWrongQuizIds([]);
    setActiveReadingId(null);
    setVisitedReadingIds([]);
    setReadingMode('summary');
    setOpenMaterialIds([]);
    setCompletedStepsByContentId({});
    setActiveMissionId(null);
  };

  const handleReadingSelect = (contentId: string) => {
    setActiveReadingId(contentId);
    setVisitedReadingIds((previous) => toggleStringItem(previous, contentId));
  };

  const resetQuizAnswers = () => {
    setSelectedQuizAnswers({});
    setReviewedWrongQuizIds([]);
  };


  const toggleWordCard = (contentId: string) => {
    setFlippedWordIds((previous) => toggleStringItem(previous, contentId));
  };

  const toggleMaterialOpen = (contentId: string) => {
    setOpenMaterialIds((previous) => toggleStringItem(previous, contentId));
  };

  const toggleContentStep = (contentId: string, stepIndex: number) => {
    setCompletedStepsByContentId((previous) => ({
      ...previous,
      [contentId]: toggleNumberItem(previous[contentId] ?? [], stepIndex),
    }));
  };

  const moveStep = (direction: -1 | 1) => {
    const nextIndex = safeCurrentStepIndex + direction;
    if (nextIndex < 0 || nextIndex >= availableStudentSteps.length) {
      return;
    }
    setCurrentStep(availableStudentSteps[nextIndex].id);
  };

  return (
    <>
      <TopBar
        appName={`${data.city.appName} 학생용`}
        backHref="/"
        backLabel="처음으로"
        showAdminLink={false}
      />

      <main className="page page-student">
        <section className="panel student-hero">
          <div className="student-hero-copy">
            <p className="eyebrow">Student Studio</p>
            <h1>강릉 학생용 콘텐츠</h1>
            <p className="hero-subtitle">
              오늘의 탐험을 한 단계씩 따라가며 낱말, 읽기, 퀴즈, 활동,
              미션까지 차례대로 완성해 보세요.
            </p>
          </div>

          <div className="student-grade-switch" role="tablist" aria-label="학년 선택">
            {[3, 4].map((value) => (
              <button
                key={value}
                type="button"
                className={`student-grade-chip${grade === value ? ' active' : ''}`}
                onClick={() => handleGradeChange(value as Grade)}
              >
                <GraduationCap size={16} />
                {value}학년
              </button>
            ))}
          </div>

          <div className="student-route-overview">
            <div className="student-route-progress">
              <strong>오늘의 학습 루트</strong>
              <span>전체 진행률 {overallProgress}%</span>
            </div>
            <div className="student-route-keywords">
              {spotlightKeywords.map((keyword) => (
                <span key={keyword} className="student-tag">
                  #{keyword}
                </span>
              ))}
            </div>
          </div>
        </section>

        {deepLinkMessage ? (
          <section className="panel student-deeplink-note" role="status" aria-live="polite">
            <p>{deepLinkMessage}</p>
          </section>
        ) : null}

        <section className="summary-grid student-summary-grid">
          <div className="panel summary-card student-summary-card">
            <BookOpenText size={18} />
            <strong>
              {gradeContents.filter((content) => content.type === '읽기').length}개
            </strong>
            <span>읽기 카드</span>
          </div>
          <div className="panel summary-card student-summary-card">
            <NotebookPen size={18} />
            <strong>{completedActivityCards}개</strong>
            <span>완료한 활동 카드</span>
          </div>
          <div className="panel summary-card student-summary-card">
            <Sparkles size={18} />
            <strong>{glossaryContents.length}개</strong>
            <span>뒤집기 낱말 카드</span>
          </div>
          <div className="panel summary-card student-summary-card">
            <CheckCircle2 size={18} />
            <strong>
              {correctQuizCount}/{quickQuizzes.length}
            </strong>
            <span>퀴즈 정답 수</span>
          </div>
        </section>

        <section className="panel student-stage-panel">
          <div className="student-stage-header">
            <div>
              <p className="eyebrow">Step {safeCurrentStepIndex + 1}</p>
              <h2>{currentStepMeta.title}</h2>
              <p className="student-stage-subtitle">{currentStepMeta.subtitle}</p>
            </div>
            <div className="student-stage-actions">
              <button
                type="button"
                className="student-step-nav"
                onClick={() => moveStep(-1)}
                disabled={safeCurrentStepIndex === 0}
              >
                <ArrowLeft size={16} />
                이전
              </button>
              <button
                type="button"
                className="student-step-nav primary"
                onClick={() => moveStep(1)}
                disabled={safeCurrentStepIndex === availableStudentSteps.length - 1}
              >
                다음
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          <div className="student-stepper" role="tablist" aria-label="학생 학습 단계">
            {availableStudentSteps.map((step, index) => (
              <button
                key={step.id}
                type="button"
                className={`student-step-chip${
                  effectiveCurrentStep === step.id ? ' active' : ''
                }`}
                onClick={() => setCurrentStep(step.id)}
              >
                <span className="student-step-number">{index + 1}</span>
                <span className="student-step-copy">
                  <strong>{step.title}</strong>
                  <small>{stepProgress[step.id]}%</small>
                </span>
              </button>
            ))}
          </div>

          {effectiveCurrentStep === 'words' ? (
            <div className="student-stage-content">
              <div className="student-stage-intro">
                <div className="student-stage-kpi">
                  <strong>뒤집은 카드</strong>
                  <span>
                    {flippedWordIds.length}/{glossaryContents.length}
                  </span>
                </div>
                <div className="student-stage-kpi">
                  <strong>오늘의 말하기 미션</strong>
                  <span>
                    가장 어려운 낱말 하나를 골라 친구에게 직접 설명해 보세요.
                  </span>
                </div>
              </div>

              <div className="student-word-grid">
                {glossaryContents.map((content) => {
                  const flipped = flippedWordIds.includes(content.id);
                  const term = content.title.replace(/^낱말 익히기:\s*/, '');

                  return (
                    <button
                      key={content.id}
                      type="button"
                      className={`student-word-card${flipped ? ' flipped' : ''}`}
                      onClick={() => toggleWordCard(content.id)}
                    >
                      <div className="student-word-card-front">
                        <span className="student-card-badge">눌러서 뒤집기</span>
                        <strong>{term}</strong>
                        <p>{content.keywords[0] ?? '강릉 탐험 낱말'}</p>
                      </div>
                      <div className="student-word-card-back">
                        <strong>{term}</strong>
                        <p>{content.factHighlights[0] ?? content.summary}</p>
                        <span>
                          {content.questionPrompts[0] ?? '친구에게 설명해 보세요.'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {effectiveCurrentStep === 'reading' ? (
            <div className="student-stage-content">
              <div className="student-stage-intro">
                <div className="student-stage-kpi">
                  <strong>살펴본 읽기 카드</strong>
                  <span>
                    {visitedReadingIds.length}/{featuredReadings.length}
                  </span>
                </div>
                <div className="student-stage-kpi">
                  <strong>읽기 팁</strong>
                  <span>한눈에 보기 → 생각 질문 → 읽고 해보기 순서로 진행해 보세요.</span>
                </div>
              </div>

              <div className="student-reading-shell">
                <div className="student-reading-nav">
                  {featuredReadings.map((content) => (
                    <button
                      key={content.id}
                      type="button"
                      className={`student-reading-tab${
                        activeReading?.id === content.id ? ' active' : ''
                      }`}
                      onClick={() => handleReadingSelect(content.id)}
                    >
                      <span className="student-card-type">
                        {CONTENT_LABELS[content.type]}
                      </span>
                      <strong>{content.title}</strong>
                      <small>{content.duration}</small>
                    </button>
                  ))}
                </div>

                {activeReading ? (
                  <article className="student-reading-stage">
                    <div className="student-reading-stage-head">
                      <div>
                        <span className="student-card-type">
                          {CONTENT_LABELS[activeReading.type]}
                        </span>
                        <h3>{activeReading.title}</h3>
                      </div>
                      <span className="student-card-meta">{activeReading.duration}</span>
                    </div>

                    <div className="student-reading-mode">
                      <button
                        type="button"
                        className={`student-reading-mode-chip${
                          readingMode === 'summary' ? ' active' : ''
                        }`}
                        onClick={() => setReadingMode('summary')}
                      >
                        한눈에 보기
                      </button>
                      <button
                        type="button"
                        className={`student-reading-mode-chip${
                          readingMode === 'questions' ? ' active' : ''
                        }`}
                        onClick={() => setReadingMode('questions')}
                      >
                        생각 질문
                      </button>
                      <button
                        type="button"
                        className={`student-reading-mode-chip${
                          readingMode === 'mission' ? ' active' : ''
                        }`}
                        onClick={() => setReadingMode('mission')}
                      >
                        읽고 해보기
                      </button>
                    </div>

                    {readingMode === 'summary' ? (
                      <div className="student-reading-section">
                        <p>{activeReading.summary}</p>
                        <div className="student-highlight-box">
                          <Lightbulb size={15} />
                          <span>
                            {activeReading.factHighlights[0] ?? activeReading.outcome}
                          </span>
                        </div>
                        <div className="student-material-places">
                          <MapPinned size={15} />
                          <span>
                            {getRelatedPlaceText(activeReading, relatedPlaceNames)}
                          </span>
                        </div>
                      </div>
                    ) : null}

                    {readingMode === 'questions' ? (
                      <div className="student-reading-section">
                        <ul className="student-point-list">
                          {activeReading.questionPrompts.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {readingMode === 'mission' ? (
                      <div className="student-reading-section">
                        <div className="student-material-section">
                          <strong>읽은 뒤 해 볼 일</strong>
                          <ul>
                            {activeReading.steps.map((step) => (
                              <li key={step}>{step}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="student-material-section">
                          <strong>준비하면 좋은 것</strong>
                          <ul>
                            {activeReading.materials.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ) : null}
                  </article>
                ) : null}
              </div>
            </div>
          ) : null}

          {effectiveCurrentStep === 'quiz' ? (
            <div className="student-stage-content">
              <div className="student-stage-intro">
                <div className="student-stage-kpi">
                  <strong>응답한 문제</strong>
                  <span>
                    {answeredQuizCount}/{quickQuizzes.length}
                  </span>
                </div>
                <div className="student-stage-kpi">
                  <strong>정답 수</strong>
                  <span>
                    {correctQuizCount}/{quickQuizzes.length}
                  </span>
                </div>
                <div className="student-stage-kpi">
                  <strong>오답 복습 완료</strong>
                  <span>
                    {reviewedWrongCount}/{wrongQuizIds.length}
                  </span>
                </div>
                <button
                  type="button"
                  className="student-reset-button"
                  onClick={resetQuizAnswers}
                >
                  <RefreshCcw size={14} />
                  다시 풀기
                </button>
              </div>

              <div className="student-quiz-list">
                {quickQuizzes.map((quiz, quizIndex) => {
                  const selectedAnswer = selectedQuizAnswers[quiz.id];
                  const answered = selectedAnswer !== undefined;
                  const displayOptions = getStableQuizOptions(quiz, quizIndex);
                  const reviewPlace = getQuizReviewTarget(quiz, relatedPlaceById);
                  const reviewContent = quiz.relatedContentId
                    ? data.contents.find((content) => content.id === quiz.relatedContentId)
                    : null;
                  const reviewPlaceHref = reviewPlace
                    ? `/explore?school=${data.schools[0]?.id ?? 'school-11'}&grade=${grade}&place=${reviewPlace.id}`
                    : null;
                  const isWrong =
                    answered && selectedAnswer !== quiz.answerIndex;
                  const reviewDone = reviewedWrongQuizIds.includes(quiz.id);

                  return (
                    <article key={quiz.id} className="student-quiz-card">
                      <strong>{quiz.question}</strong>
                      <div className="student-quiz-options">
                        {displayOptions.map((option) => {
                          const isSelected = selectedAnswer === option.originalIndex;
                          const isCorrect = quiz.answerIndex === option.originalIndex;
                          const optionClassName = answered
                            ? isCorrect
                              ? 'student-quiz-option correct'
                              : isSelected
                                ? 'student-quiz-option wrong'
                                : 'student-quiz-option'
                            : 'student-quiz-option';

                          return (
                            <button
                              key={`${option.originalIndex}-${option.label}`}
                              type="button"
                              className={`${optionClassName}${isSelected ? ' selected' : ''}`}
                              onClick={() => handleQuizAnswer(quiz.id, option.originalIndex)}
                            >
                              <span className="student-quiz-index">{option.displayIndex + 1}</span>
                              <span>{option.label}</span>
                            </button>
                          );
                        })}
                      </div>
                      {answered ? (
                        <p
                          className={`student-quiz-answer${
                            selectedAnswer === quiz.answerIndex ? ' correct' : ' wrong'
                          }`}
                        >
                          <strong>
                            {selectedAnswer === quiz.answerIndex
                              ? '맞아요!'
                              : '다시 생각해 봐요.'}
                          </strong>
                          <span>정답: {quiz.options[quiz.answerIndex]} · {quiz.explanation}</span>
                          {isWrong && quiz.wrongAnswerHint ? (
                            <span className="student-quiz-review">
                              힌트: {quiz.wrongAnswerHint}
                            </span>
                          ) : null}
                          <span className="student-quiz-review-links">
                            {reviewPlace && reviewPlaceHref ? (
                              <a href={reviewPlaceHref}>
                                {reviewPlace.name} 다시 보기
                              </a>
                            ) : null}
                            {reviewContent ? (
                              <a href={`/student?grade=${grade}&content=${reviewContent.id}`}>
                                {reviewContent.title} 다시 보기
                              </a>
                            ) : null}
                          </span>
                          {isWrong ? (
                            <button
                              type="button"
                              className="student-quiz-review-done"
                              onClick={() =>
                                setReviewedWrongQuizIds((previous) =>
                                  previous.includes(quiz.id)
                                    ? previous
                                    : [...previous, quiz.id],
                                )
                              }
                            >
                              {reviewDone ? '오답 복습 완료됨' : '오답 복습 완료'}
                            </button>
                          ) : null}
                        </p>
                      ) : (
                        <p className="student-quiz-hint">
                          보기 중 하나를 누르면 바로 결과를 확인할 수 있어요.
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          ) : null}

          {effectiveCurrentStep === 'cards' ? (
            <div className="student-stage-content">
              <div className="student-stage-intro student-stage-intro-wrap">
                <div className="student-stage-kpi">
                  <strong>완료한 카드</strong>
                  <span>
                    {completedActivityCards}/{filteredContents.length}
                  </span>
                </div>
                <div className="student-type-filter">
                  {CONTENT_FILTERS.map((type) => (
                    <button
                      key={type}
                      type="button"
                      className={`student-type-chip${activeType === type ? ' active' : ''}`}
                      onClick={() => setActiveType(type)}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="student-material-grid">
                {filteredContents.map((content) => {
                  const open = openMaterialIds.includes(content.id);
                  const completedCount = getCompletedCount(
                    content.id,
                    completedStepsByContentId,
                  );
                  const totalSteps = Math.max(content.steps.length, 1);
                  const progress = Math.round((completedCount / totalSteps) * 100);

                  return (
                    <article
                      key={content.id}
                      className={`student-material-card${open ? ' open' : ''}`}
                    >
                      <div className="student-material-head">
                        <div>
                          <span className="student-card-type">
                            {CONTENT_LABELS[content.type]}
                          </span>
                          <h3>{content.title}</h3>
                        </div>
                        <button
                          type="button"
                          className="student-material-toggle"
                          onClick={() => toggleMaterialOpen(content.id)}
                          aria-expanded={open}
                        >
                          <ChevronDown size={16} />
                        </button>
                      </div>

                      <p className="student-material-summary">{content.summary}</p>

                      <div className="student-progress-track" aria-hidden="true">
                        <span
                          className="student-progress-fill"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <p className="student-progress-copy">
                        진행률 {progress}% · {completedCount}/{content.steps.length || 1}
                        단계 완료
                      </p>

                      {open ? (
                        <div className="student-material-body">
                          <div className="student-material-places">
                            <MapPinned size={15} />
                            <span>{getRelatedPlaceText(content, relatedPlaceNames)}</span>
                          </div>

                          <div className="student-material-section">
                            <strong>이 카드로 배우는 것</strong>
                            <ul>
                              {content.factHighlights.slice(0, 3).map((item) => (
                                <li key={item}>{item}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="student-material-section">
                            <strong>생각 질문</strong>
                            <ul>
                              {content.questionPrompts.slice(0, 3).map((item) => (
                                <li key={item}>{item}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="student-material-section">
                            <strong>직접 해 보기</strong>
                            <div className="student-check-list">
                              {content.steps.map((step, index) => {
                                const checked =
                                  completedStepsByContentId[content.id]?.includes(index) ??
                                  false;

                                return (
                                  <button
                                    key={step}
                                    type="button"
                                    className={`student-check-item${
                                      checked ? ' active' : ''
                                    }`}
                                    onClick={() => toggleContentStep(content.id, index)}
                                  >
                                    <span className="student-check-box" aria-hidden="true">
                                      {checked ? '✓' : ''}
                                    </span>
                                    <span>{step}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="student-material-footer">
                            <div className="student-mission-tags">
                              {content.keywords.slice(0, 4).map((keyword) => (
                                <span key={keyword} className="student-tag">
                                  #{keyword}
                                </span>
                              ))}
                            </div>
                            {content.linkUrl ? (
                              <a
                                className="student-resource-link"
                                href={content.linkUrl}
                                target="_blank"
                                rel="noreferrer"
                              >
                                자료 열기
                              </a>
                            ) : null}
                          </div>
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            </div>
          ) : null}

          {effectiveCurrentStep === 'mission' ? (
            <div className="student-stage-content">
              <div className="student-stage-intro">
                <div className="student-stage-kpi">
                  <strong>완료한 미션</strong>
                  <span>
                    {completedMissionCards}/{missionCards.length}
                  </span>
                </div>
                <div className="student-stage-kpi">
                  <strong>마무리 팁</strong>
                  <span>가장 기억에 남는 장소를 한 문장으로 정리해 보세요.</span>
                </div>
              </div>

              <div className="student-mission-shell">
                <div className="student-mission-nav">
                  {missionCards.map((content) => {
                    const completedCount = getCompletedCount(
                      content.id,
                      completedStepsByContentId,
                    );
                    return (
                      <button
                        key={content.id}
                        type="button"
                        className={`student-mission-tab${
                          activeMission?.id === content.id ? ' active' : ''
                        }`}
                        onClick={() => setActiveMissionId(content.id)}
                      >
                        <span className="student-card-type">
                          {CONTENT_LABELS[content.type]}
                        </span>
                        <strong>{content.title}</strong>
                        <small>
                          {completedCount}/{content.steps.length || 1} 단계 완료
                        </small>
                      </button>
                    );
                  })}
                </div>

                {activeMission ? (
                  <article className="student-mission-stage">
                    <div className="student-mission-stage-head">
                      <div>
                        <span className="student-card-type">
                          {CONTENT_LABELS[activeMission.type]}
                        </span>
                        <strong>{activeMission.title}</strong>
                      </div>
                      <span className="student-mission-goal">
                        <Target size={15} />
                        {activeMission.outcome}
                      </span>
                    </div>

                    <p>{activeMission.summary}</p>

                    <div className="student-material-places">
                      <MapPinned size={15} />
                      <span>{getRelatedPlaceText(activeMission, relatedPlaceNames)}</span>
                    </div>

                    <div className="student-check-list">
                      {activeMission.steps.map((step, index) => {
                        const checked =
                          completedStepsByContentId[activeMission.id]?.includes(index) ??
                          false;

                        return (
                          <button
                            key={step}
                            type="button"
                            className={`student-check-item${checked ? ' active' : ''}`}
                            onClick={() => toggleContentStep(activeMission.id, index)}
                          >
                            <span className="student-check-box" aria-hidden="true">
                              {checked ? '✓' : ''}
                            </span>
                            <span>{step}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="student-mission-footer">
                      <div className="student-mission-tags">
                        {activeMission.keywords.slice(0, 5).map((keyword) => (
                          <span key={keyword} className="student-tag">
                            #{keyword}
                          </span>
                        ))}
                      </div>
                      <p className="student-mission-note">
                        준비물: {activeMission.materials.join(' · ') || '교과서와 탐험 노트'}
                      </p>
                    </div>
                  </article>
                ) : null}
              </div>
            </div>
          ) : null}
        </section>

        {data.fieldTripActivities?.length ? (
          <section className="panel student-fieldtrip-panel">
            <div className="section-title">
              <div>
                <p className="eyebrow">Field Trip</p>
                <h2>현장 체험 모드</h2>
              </div>
              <p className="section-helper">
                체험 전·중·후에 무엇을 볼지 차례대로 확인해요.
              </p>
            </div>
            <div className="student-fieldtrip-grid">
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
                  <article key={activity.id} className="student-fieldtrip-card">
                    <span className="student-card-type">{phaseLabel}</span>
                    <h3>{activity.title}</h3>
                    <p>{activity.learningGoal}</p>
                    {placeNames.length ? (
                      <div className="student-material-places">
                        <MapPinned size={15} />
                        <span>{placeNames.join(' · ')}</span>
                      </div>
                    ) : null}
                    <ul>
                      {activity.checklist.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <div className="student-highlight-box">
                      <Lightbulb size={15} />
                      <span>{activity.studentPrompt}</span>
                    </div>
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

export default StudentPage;
