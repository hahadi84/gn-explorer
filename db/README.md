# 강릉 커리큘럼 DB

이 폴더는 강릉 대탐험 자료집을 구조화한 SQL 산출물을 담습니다.

## 파일

- `schema.sql`: 정규화된 테이블 구조
- `seed.sql`: JSON 원본에서 생성한 INSERT 문
- `gangneung-curriculum.sqlite`: 로컬 SQLite 데이터베이스

## 테이블 묶음

- 기본 정보: `database_metadata`, `grade_levels`, `source_documents`
- 수업 구조: `units`, `lessons`
- 공간 정보: `regions`, `administrative_areas`, `places`, `etymologies`
- 학습 리소스: `resources`, `activities`, `glossary_terms`, `fact_cards`
- 연결 테이블: 장소·자료·활동과 학년/단원/차시 관계를 저장하는 `*_map` 테이블

## 갱신 방법

프로젝트 루트에서 아래 명령을 실행합니다.

```bash
npm run db:build
```
