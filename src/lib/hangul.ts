const CHOSEONG = [
  'ㄱ',
  'ㄲ',
  'ㄴ',
  'ㄷ',
  'ㄸ',
  'ㄹ',
  'ㅁ',
  'ㅂ',
  'ㅃ',
  'ㅅ',
  'ㅆ',
  'ㅇ',
  'ㅈ',
  'ㅉ',
  'ㅊ',
  'ㅋ',
  'ㅌ',
  'ㅍ',
  'ㅎ',
];

export function getInitialConsonant(text: string): string {
  const [first] = text.trim();

  if (!first) {
    return '';
  }

  const code = first.charCodeAt(0);
  const hangulBase = 0xac00;
  const hangulLast = 0xd7a3;

  if (code < hangulBase || code > hangulLast) {
    return first.toUpperCase();
  }

  const offset = code - hangulBase;
  const index = Math.floor(offset / 588);

  return CHOSEONG[index] ?? first;
}
