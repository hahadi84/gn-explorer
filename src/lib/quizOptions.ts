import type { QuizQuestion } from '../types';

export interface DisplayQuizOption {
  label: string;
  originalIndex: number;
  displayIndex: number;
}

function stableNumber(value: string) {
  return Array.from(value).reduce((hash, char) => {
    return (hash * 31 + char.charCodeAt(0)) >>> 0;
  }, 0);
}

function rotateItems<T>(items: T[], offset: number) {
  if (!items.length) {
    return items;
  }

  const safeOffset = offset % items.length;
  return [...items.slice(safeOffset), ...items.slice(0, safeOffset)];
}

export function getStableQuizOptions(
  quiz: QuizQuestion,
  sequenceIndex = 0,
): DisplayQuizOption[] {
  const indexedOptions = quiz.options.map((label, originalIndex) => ({
    label,
    originalIndex,
  }));
  const correctOption = indexedOptions[quiz.answerIndex];

  if (!correctOption || indexedOptions.length < 2) {
    return indexedOptions.map((option, displayIndex) => ({
      ...option,
      displayIndex,
    }));
  }

  const distractors = indexedOptions.filter(
    (option) => option.originalIndex !== quiz.answerIndex,
  );
  const distractorOffset =
    stableNumber(`${quiz.id}:${quiz.question}`) % Math.max(distractors.length, 1);
  const rotatedDistractors = rotateItems(distractors, distractorOffset);
  const correctSlot = sequenceIndex % indexedOptions.length;
  const displayOptions = [...rotatedDistractors];

  displayOptions.splice(correctSlot, 0, correctOption);

  return displayOptions.map((option, displayIndex) => ({
    ...option,
    displayIndex,
  }));
}
