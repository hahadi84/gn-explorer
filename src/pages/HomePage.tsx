import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, GraduationCap, MapPinned, School2 } from 'lucide-react';
import { Link } from 'react-router-dom';

import HeroSeal from '../components/HeroSeal';
import NoticeModal from '../components/NoticeModal';
import TopBar from '../components/TopBar';
import { getInitialConsonant } from '../lib/hangul';
import { getTodayVisitCount } from '../lib/stats';
import type { CityAppData, Grade, LocalStats } from '../types';

type HomeStage = 'consonant' | 'school' | 'grade';

interface HomePageProps {
  data: CityAppData;
  stats: LocalStats;
  onSchoolPicked: (schoolName: string) => void;
}

function HomePage({ data, stats, onSchoolPicked }: HomePageProps) {
  const consonants = useMemo(
    () =>
      [...new Set(data.schools.map((school) => getInitialConsonant(school.name)))].sort(
        (left, right) => left.localeCompare(right, 'ko'),
      ),
    [data.schools],
  );
  const [stage, setStage] = useState<HomeStage>('consonant');
  const [selectedConsonant, setSelectedConsonant] = useState(
    consonants[0] ?? 'ㄱ',
  );
  const [selectedSchoolId, setSelectedSchoolId] = useState<string | null>(() => {
    const firstSchool = data.schools.find((school) => {
      const initial = getInitialConsonant(school.name);

      return initial === (consonants[0] ?? 'ㄱ');
    });

    return firstSchool?.id ?? null;
  });
  const [selectedGrade, setSelectedGrade] = useState<Grade | null>(null);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const todayVisits = useMemo(() => getTodayVisitCount(stats), [stats]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [stage]);

  const schoolsByConsonant = useMemo(
    () =>
      data.schools.filter(
        (school) => getInitialConsonant(school.name) === selectedConsonant,
      ),
    [data.schools, selectedConsonant],
  );

  const safeSelectedSchoolId =
    selectedSchoolId &&
    schoolsByConsonant.some((school) => school.id === selectedSchoolId)
      ? selectedSchoolId
      : schoolsByConsonant[0]?.id ?? null;

  const selectedSchool =
    data.schools.find((school) => school.id === safeSelectedSchoolId) ?? null;

  const closeNotice = () => {
    setNoticeOpen(false);
  };

  const openNotice = () => {
    setNoticeOpen(true);
  };

  const handleConsonantPick = (consonant: string) => {
    const nextSchools = data.schools.filter(
      (school) => getInitialConsonant(school.name) === consonant,
    );

    setSelectedConsonant(consonant);
    setSelectedSchoolId(nextSchools[0]?.id ?? null);
    setSelectedGrade(null);
    setStage('school');
  };

  const handleSchoolPick = (schoolId: string) => {
    setSelectedSchoolId(schoolId);
    setSelectedGrade(null);
    setStage('grade');
  };

  return (
    <>
      <TopBar
        appName={data.city.appName}
        onInfoClick={openNotice}
        showAdminLink={false}
      />
      <NoticeModal
        notice={data.city.notice}
        open={noticeOpen}
        onClose={closeNotice}
      />

      <main className="page page-home page-home-wizard">
        {stage === 'consonant' ? (
          <section className="home-stage home-stage-hero">
            <div className="hero-seal-wrap">
              <HeroSeal />
            </div>

            <div className="home-copy">
              <h1>우리 학교 주변에서 강릉을 탐험해요</h1>
              <p className="home-question">
                먼저 학교를 고르면 가까운 장소와 오늘의 미션이 열려요.
              </p>
              <div className="home-mission-strip" aria-label="오늘의 탐험 순서">
                <span>1. 학교 고르기</span>
                <span>2. 장소 살펴보기</span>
                <span>3. 미션과 퀴즈 풀기</span>
              </div>
            </div>

            <div className="consonant-board">
              {consonants.map((consonant) => (
                <button
                  key={consonant}
                  type="button"
                  className="consonant-tile"
                  onClick={() => handleConsonantPick(consonant)}
                >
                  {consonant}
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {stage === 'school' ? (
          <section className="home-stage home-stage-select">
            <button
              type="button"
              className="wizard-back"
              onClick={() => setStage('consonant')}
            >
              <ArrowLeft size={18} />
              돌아가기
            </button>

            <div className="stage-heading">
              <h1>학교를 선택해주세요</h1>
              <p className="home-question">
                {selectedConsonant}으로 시작하는 학교 {schoolsByConsonant.length}곳
              </p>
            </div>

            <div className="school-pill-grid">
              {schoolsByConsonant.map((school) => (
                <button
                  key={school.id}
                  type="button"
                  className={`school-pill${
                    school.id === safeSelectedSchoolId ? ' active' : ''
                  }`}
                  onClick={() => handleSchoolPick(school.id)}
                >
                  <strong className="school-pill-name">{school.name}</strong>
                  <span className="school-pill-address">{school.address}</span>
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {stage === 'grade' ? (
          <section className="home-stage home-stage-grade">
            <button
              type="button"
              className="wizard-back"
              onClick={() => setStage('school')}
            >
              <ArrowLeft size={18} />
              돌아가기
            </button>

            <div className="stage-heading">
              <h1>학년을 선택해주세요</h1>
              <p className="selected-school-name">{selectedSchool?.name}</p>
              <p className="selected-school-address">{selectedSchool?.address}</p>
            </div>

            <div className="grade-choice-grid">
              {[
                {
                  grade: 3 as Grade,
                  label: '3학년',
                  subtitle: '우리 고장',
                  image: '/covers/grade-3.png',
                },
                {
                  grade: 4 as Grade,
                  label: '4학년',
                  subtitle: '강릉의 변화',
                  image: '/covers/grade-4.png',
                },
              ].map((item) => (
                <Link
                  key={item.grade}
                  className={`grade-choice-card${
                    selectedGrade === item.grade ? ' active' : ''
                  }`}
                  to={
                    selectedSchool
                      ? `/explore?school=${selectedSchool.id}&grade=${item.grade}`
                      : '#'
                  }
                  onClick={() => {
                    if (!selectedSchool) {
                      return;
                    }

                    setSelectedGrade(item.grade);
                    onSchoolPicked(selectedSchool.name);
                  }}
                >
                  <img
                    className="grade-choice-cover"
                    src={item.image}
                    alt={`${item.label} 표지`}
                  />
                  <div className="grade-choice-copy">
                    <strong>{item.label}</strong>
                    <span>{item.subtitle}</span>
                  </div>
                </Link>
              ))}
            </div>

            <div className="grade-tip-row">
              <div className="grade-tip-card">
                <School2 size={18} />
                <div>
                  <strong>학교 선택 완료</strong>
                  <span>
                    {selectedSchool?.district} · {selectedSchool?.classCount}학급 ·{' '}
                    {selectedSchool?.studentCount.toLocaleString()}명
                  </span>
                  <small className="grade-tip-address">{selectedSchool?.address}</small>
                </div>
              </div>
              <div className="grade-tip-card">
                <GraduationCap size={18} />
                <div>
              <strong>탐험 시작 방식</strong>
              <span>학년 카드를 누르면 추천 장소와 미션이 먼저 보여요.</span>
                </div>
              </div>
            </div>
          </section>
        ) : null}

        <footer className="home-footer">
          <p>
            <MapPinned size={14} />
            오늘 방문 {todayVisits.toLocaleString()}명 · 전체 방문 {stats.totalVisits.toLocaleString()}명
          </p>
          <div className="home-footer-links">
          <Link className="home-footer-link" to="/student">
            학생 탐험 시작
          </Link>
          <Link className="home-footer-link" to="/teacher">
            선생님 수업 준비
          </Link>
          </div>
        </footer>
      </main>
    </>
  );
}

export default HomePage;
