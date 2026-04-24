/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GA_MEASUREMENT_ID?: string;
  readonly VITE_KAKAO_MAP_APP_KEY?: string;
  readonly VITE_KAKAO_MAP_LIBRARIES?: string;
  readonly VITE_USE_KAKAO_MAP?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
