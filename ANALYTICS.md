# Google Analytics 설정

이 프로젝트는 `VITE_GA_MEASUREMENT_ID` 환경변수가 있을 때만 Google Analytics 4를 활성화합니다.

## 1. 측정 ID 준비

Google Analytics 4 속성에서 웹 스트림을 만들고 `G-`로 시작하는 측정 ID를 확인합니다.

예시:

```bash
VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

## 2. 로컬 개발 환경

프로젝트 루트의 `.env.local`에 아래 값을 추가합니다.

```bash
VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

저장 후 개발 서버를 다시 시작합니다.

## 3. Netlify 운영 환경

Netlify 프로젝트의 `Project configuration > Environment variables`에서 아래 변수를 추가합니다.

```bash
VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

저장 후 다시 배포하면 운영 사이트에서 페이지 조회와 주요 이벤트가 전송됩니다.

## 4. 수집되는 이벤트

- `page_view`: 라우트가 바뀔 때마다 전송
- `select_school`: 학교 선택 시 전송
- `view_place_category`: 탐방 카테고리 조회 시 전송
- `open_local_admin`: 로컬 관리실 진입 시 전송
