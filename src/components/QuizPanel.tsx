import { useState } from 'react';

import { getStableQuizOptions } from '../lib/quizOptions';
import type { Grade, QuizQuestion } from '../types';

interface QuizPanelProps {
  grade: Grade;
  quizzes: QuizQuestion[];
  onComplete?: (score: number, total: number) => void;
}

function QuizPanel({ grade, quizzes, onComplete }: QuizPanelProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [submittedAnswers, setSubmittedAnswers] = useState<number[]>([]);

  const current = quizzes[currentIndex];
  const complete = currentIndex >= quizzes.length;
  const displayOptions = current
    ? getStableQuizOptions(current, currentIndex)
    : [];
  const score = submittedAnswers.reduce((total, answer, index) => {
    return total + (answer === quizzes[index]?.answerIndex ? 1 : 0);
  }, 0);

  if (!quizzes.length) {
    return (
      <section className="panel empty-state">
        <p>{grade}학년용 퀴즈가 아직 없어요.</p>
      </section>
    );
  }

  if (complete) {
    return (
      <section className="panel quiz-shell">
        <p className="eyebrow">퀴즈 완료</p>
        <h2>
          {quizzes.length}문제 중 {score}문제를 맞혔어요
        </h2>
        <p className="section-helper">
          다시 풀어 보면서 설명 문장을 읽으면 장소와 사실 연결이 더 또렷해져요.
        </p>
        <button
          type="button"
          className="primary-button"
          onClick={() => {
            setCurrentIndex(0);
            setSelectedAnswer(null);
            setSubmittedAnswers([]);
          }}
        >
          다시 풀기
        </button>
      </section>
    );
  }

  return (
    <section className="panel quiz-shell">
      <div className="quiz-topline">
        <p className="eyebrow">
          {currentIndex + 1} / {quizzes.length}
        </p>
        <div className="quiz-progress">
          <span style={{ width: `${((currentIndex + 1) / quizzes.length) * 100}%` }} />
        </div>
      </div>
      <h2>{current.question}</h2>
      <div className="quiz-options">
        {displayOptions.map((option) => (
          <button
            key={`${option.originalIndex}-${option.label}`}
            type="button"
            className={`quiz-option${
              selectedAnswer === option.originalIndex ? ' active' : ''
            }`}
            onClick={() => setSelectedAnswer(option.originalIndex)}
          >
            <span>{String.fromCharCode(65 + option.displayIndex)}</span>
            {option.label}
          </button>
        ))}
      </div>
      <div className="quiz-feedback">
        {selectedAnswer === null ? (
          <p>정답을 고르면 해설과 함께 다음 문제로 넘어갈 수 있어요.</p>
        ) : (
          <>
            <strong>
              {selectedAnswer === current.answerIndex ? '정답이에요!' : '다시 확인해 볼까요?'}
            </strong>
            <p>{current.explanation}</p>
            {selectedAnswer !== current.answerIndex && current.wrongAnswerHint ? (
              <p className="quiz-review-hint">힌트: {current.wrongAnswerHint}</p>
            ) : null}
            {current.reviewLink ? (
              <a className="quiz-review-link" href={current.reviewLink}>
                다시 볼 자료 열기
              </a>
            ) : null}
          </>
        )}
      </div>
      <button
        type="button"
        className="primary-button"
        disabled={selectedAnswer === null}
        onClick={() => {
          if (selectedAnswer === null) {
            return;
          }

          const nextSubmittedAnswers = [...submittedAnswers, selectedAnswer];
          const nextScore = nextSubmittedAnswers.reduce((total, answer, index) => {
            return total + (answer === quizzes[index]?.answerIndex ? 1 : 0);
          }, 0);

          if (nextSubmittedAnswers.length === quizzes.length) {
            onComplete?.(nextScore, quizzes.length);
          }

          setSubmittedAnswers((previous) => [...previous, selectedAnswer]);
          setSelectedAnswer(null);
          setCurrentIndex((previous) => previous + 1);
        }}
      >
        다음 문제
      </button>
    </section>
  );
}

export default QuizPanel;
