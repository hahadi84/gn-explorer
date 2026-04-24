# 강릉 대탐험 앱

강릉 지역화 교재를 바탕으로 만든 React + Vite 기반 학습용 웹앱입니다.

## 포함된 데이터

- 앱 화면용 시드 데이터: `src/data/seed.ts`
- 자료집 기반 커리큘럼 DB 원본: `src/data/gangneung-curriculum-db.json`
- SQL 스키마: `db/schema.sql`
- SQL 시드: `db/seed.sql`
- SQLite 산출물: `db/gangneung-curriculum.sqlite`

## 주요 명령어

```bash
npm install
npm run dev
npm run build
npm run lint
npm run db:build
```

## 커리큘럼 DB 구성

- 출처 문서: 학생용 교재, 교사용 자료꾸러미, 표지 이미지
- 학년/단원/차시: 3학년 2개 단원, 4학년 4개 단원
- 장소: 강릉 5개 권역 기준 대표 장소
- 지명 유래: 동 지역과 읍면 지역 19건
- 자료 링크: 웹사이트, 영상, 아카이브 40건
- 활동지: 놀이판, 만들기, 역할놀이 등 21건
- 사투리/핵심 개념: 수업 마무리용 용어와 팩트 카드

## DB 재생성

`npm run db:build`를 실행하면 JSON 원본을 읽어서 아래 두 파일을 다시 만듭니다.

- `db/seed.sql`
- `db/gangneung-curriculum.sqlite`

교재 내용이 추가되면 JSON만 수정한 뒤 같은 명령을 다시 실행하면 됩니다.

## 카카오맵 사용하기

기본 지도는 OpenStreetMap 기반으로 동작합니다. 카카오맵으로 바꾸려면 아래 순서로 설정합니다.

1. [Kakao 지도 Web API 가이드](https://apis.map.kakao.com/web/guide/)를 참고해 카카오디벨로퍼스에서 앱을 만듭니다.
2. 카카오디벨로퍼스에서 `앱 설정 > 앱 > 플랫폼 키`로 이동해 `Web 플랫폼 등록`을 추가합니다.
3. `사이트 도메인`에 실제 접속 주소를 등록합니다.
   - 로컬 개발 예시: `http://127.0.0.1:5173`
   - 함께 등록 권장: `http://localhost:5173`
4. 같은 화면에서 `JavaScript 키`를 복사합니다.
5. 프로젝트 루트에 `.env.local` 파일을 만들고 아래처럼 입력합니다.

```bash
VITE_USE_KAKAO_MAP=true
VITE_KAKAO_MAP_APP_KEY=여기에_자바스크립트_키
VITE_KAKAO_MAP_LIBRARIES=services
```

6. 개발 서버를 다시 실행하면 지도 컴포넌트가 카카오맵으로 자동 전환됩니다.

`VITE_KAKAO_MAP_LIBRARIES`는 선택 사항이지만, `services`를 켜 두면 주소 검색·좌표 변환 같은 기능을 이후에 추가하기 쉽습니다.
키가 없거나 설정이 꺼져 있으면 자동으로 OpenStreetMap 지도를 계속 사용합니다.
