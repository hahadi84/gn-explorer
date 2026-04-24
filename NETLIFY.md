# Netlify Deployment Guide

이 프로젝트는 Netlify에 바로 배포할 수 있도록 `netlify.toml` 기준으로 준비되어 있습니다.

## 1. 필요한 환경 변수

프로젝트 루트에 `.env.local`을 두고 로컬에서 먼저 확인합니다.

```bash
VITE_USE_KAKAO_MAP=true
VITE_KAKAO_MAP_APP_KEY=여기에_카카오_JavaScript_키
VITE_KAKAO_MAP_LIBRARIES=services
```

Netlify 배포 시에는 같은 값을 Netlify UI의 환경 변수에도 넣어야 합니다.

- `VITE_USE_KAKAO_MAP`
- `VITE_KAKAO_MAP_APP_KEY`
- `VITE_KAKAO_MAP_LIBRARIES`

## 2. Netlify 로그인

```bash
npx netlify login
```

로그인 상태 확인:

```bash
npx netlify status
```

## 3. 사이트 연결

기존 Netlify 사이트가 있으면:

```bash
npx netlify link
```

새 사이트를 만들면서 연결하려면:

```bash
npx netlify init
```

## 4. 로컬 Netlify 환경으로 확인

```bash
npm run netlify:dev
```

기본 앱은 `5173`, Netlify Dev 진입점은 `8888`로 열립니다.

## 5. 미리보기 배포

```bash
npm run netlify:deploy
```

## 6. 운영 배포

```bash
npm run netlify:deploy:prod
```

## 7. 현재 프로젝트에 들어간 Netlify 설정

- 빌드 명령: `npm run build`
- 배포 폴더: `dist`
- SPA 라우팅용 리다이렉트: `/* -> /index.html`
- 정적 자산 캐시 헤더: `/assets/*`
- 기본 보안 헤더: `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`

## 8. 배포 전 체크리스트

- `npm run lint`
- `npm run build`
- 카카오 디벨로퍼스에 배포 도메인 등록
- Netlify 환경 변수 입력
- 배포 후 `/explore?...` 직접 진입 URL 정상 동작 확인
