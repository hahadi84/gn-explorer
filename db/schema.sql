PRAGMA foreign_keys = ON;

CREATE TABLE database_metadata (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE grade_levels (
  id TEXT PRIMARY KEY,
  grade_value INTEGER NOT NULL UNIQUE,
  label TEXT NOT NULL,
  focus TEXT NOT NULL
);

CREATE TABLE source_documents (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('pdf', 'image')),
  role TEXT NOT NULL CHECK (role IN ('student-book', 'teacher-pack', 'cover')),
  file_name TEXT NOT NULL,
  source_path TEXT NOT NULL,
  notes TEXT NOT NULL
);

CREATE TABLE source_document_grade_map (
  source_document_id TEXT NOT NULL,
  grade_value INTEGER NOT NULL,
  PRIMARY KEY (source_document_id, grade_value),
  FOREIGN KEY (source_document_id) REFERENCES source_documents (id) ON DELETE CASCADE,
  FOREIGN KEY (grade_value) REFERENCES grade_levels (grade_value) ON DELETE CASCADE
);

CREATE TABLE regions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL
);

CREATE TABLE place_categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL
);

CREATE TABLE administrative_areas (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  area_type TEXT NOT NULL CHECK (area_type IN ('dong', 'eup', 'myeon')),
  region_id TEXT NOT NULL,
  FOREIGN KEY (region_id) REFERENCES regions (id) ON DELETE RESTRICT
);

CREATE TABLE units (
  id TEXT PRIMARY KEY,
  grade_value INTEGER NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  page_reference TEXT NOT NULL,
  source_document_id TEXT NOT NULL,
  FOREIGN KEY (grade_value) REFERENCES grade_levels (grade_value) ON DELETE RESTRICT,
  FOREIGN KEY (source_document_id) REFERENCES source_documents (id) ON DELETE RESTRICT
);

CREATE TABLE lessons (
  id TEXT PRIMARY KEY,
  unit_id TEXT NOT NULL,
  lesson_code TEXT NOT NULL,
  title TEXT NOT NULL,
  page_reference TEXT NOT NULL,
  summary TEXT NOT NULL,
  FOREIGN KEY (unit_id) REFERENCES units (id) ON DELETE CASCADE
);

CREATE TABLE places (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  region_id TEXT NOT NULL,
  administrative_area_id TEXT NOT NULL,
  summary TEXT NOT NULL,
  page_reference TEXT NOT NULL,
  source_document_id TEXT NOT NULL,
  FOREIGN KEY (region_id) REFERENCES regions (id) ON DELETE RESTRICT,
  FOREIGN KEY (administrative_area_id) REFERENCES administrative_areas (id) ON DELETE RESTRICT,
  FOREIGN KEY (source_document_id) REFERENCES source_documents (id) ON DELETE RESTRICT
);

CREATE TABLE place_grade_map (
  place_id TEXT NOT NULL,
  grade_value INTEGER NOT NULL,
  PRIMARY KEY (place_id, grade_value),
  FOREIGN KEY (place_id) REFERENCES places (id) ON DELETE CASCADE,
  FOREIGN KEY (grade_value) REFERENCES grade_levels (grade_value) ON DELETE CASCADE
);

CREATE TABLE place_category_map (
  place_id TEXT NOT NULL,
  category_id TEXT NOT NULL,
  PRIMARY KEY (place_id, category_id),
  FOREIGN KEY (place_id) REFERENCES places (id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES place_categories (id) ON DELETE CASCADE
);

CREATE TABLE place_lesson_map (
  place_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  PRIMARY KEY (place_id, lesson_id),
  FOREIGN KEY (place_id) REFERENCES places (id) ON DELETE CASCADE,
  FOREIGN KEY (lesson_id) REFERENCES lessons (id) ON DELETE CASCADE
);

CREATE TABLE etymologies (
  id TEXT PRIMARY KEY,
  area_id TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  page_reference TEXT NOT NULL,
  source_document_id TEXT NOT NULL,
  FOREIGN KEY (area_id) REFERENCES administrative_areas (id) ON DELETE RESTRICT,
  FOREIGN KEY (source_document_id) REFERENCES source_documents (id) ON DELETE RESTRICT
);

CREATE TABLE resources (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('website', 'video', 'archive')),
  url TEXT NOT NULL,
  description TEXT NOT NULL,
  page_reference TEXT NOT NULL,
  source_document_id TEXT NOT NULL,
  FOREIGN KEY (source_document_id) REFERENCES source_documents (id) ON DELETE RESTRICT
);

CREATE TABLE resource_grade_map (
  resource_id TEXT NOT NULL,
  grade_value INTEGER NOT NULL,
  PRIMARY KEY (resource_id, grade_value),
  FOREIGN KEY (resource_id) REFERENCES resources (id) ON DELETE CASCADE,
  FOREIGN KEY (grade_value) REFERENCES grade_levels (grade_value) ON DELETE CASCADE
);

CREATE TABLE resource_unit_map (
  resource_id TEXT NOT NULL,
  unit_id TEXT NOT NULL,
  PRIMARY KEY (resource_id, unit_id),
  FOREIGN KEY (resource_id) REFERENCES resources (id) ON DELETE CASCADE,
  FOREIGN KEY (unit_id) REFERENCES units (id) ON DELETE CASCADE
);

CREATE TABLE resource_lesson_map (
  resource_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  PRIMARY KEY (resource_id, lesson_id),
  FOREIGN KEY (resource_id) REFERENCES resources (id) ON DELETE CASCADE,
  FOREIGN KEY (lesson_id) REFERENCES lessons (id) ON DELETE CASCADE
);

CREATE TABLE activities (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('worksheet', 'board-game', 'craft', 'card', 'song', 'roleplay')),
  description TEXT NOT NULL,
  attachment_name TEXT NOT NULL,
  page_reference TEXT NOT NULL,
  source_document_id TEXT NOT NULL,
  FOREIGN KEY (source_document_id) REFERENCES source_documents (id) ON DELETE RESTRICT
);

CREATE TABLE activity_grade_map (
  activity_id TEXT NOT NULL,
  grade_value INTEGER NOT NULL,
  PRIMARY KEY (activity_id, grade_value),
  FOREIGN KEY (activity_id) REFERENCES activities (id) ON DELETE CASCADE,
  FOREIGN KEY (grade_value) REFERENCES grade_levels (grade_value) ON DELETE CASCADE
);

CREATE TABLE activity_unit_map (
  activity_id TEXT NOT NULL,
  unit_id TEXT NOT NULL,
  PRIMARY KEY (activity_id, unit_id),
  FOREIGN KEY (activity_id) REFERENCES activities (id) ON DELETE CASCADE,
  FOREIGN KEY (unit_id) REFERENCES units (id) ON DELETE CASCADE
);

CREATE TABLE activity_lesson_map (
  activity_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  PRIMARY KEY (activity_id, lesson_id),
  FOREIGN KEY (activity_id) REFERENCES activities (id) ON DELETE CASCADE,
  FOREIGN KEY (lesson_id) REFERENCES lessons (id) ON DELETE CASCADE
);

CREATE TABLE glossary_terms (
  id TEXT PRIMARY KEY,
  term TEXT NOT NULL,
  meaning TEXT NOT NULL,
  page_reference TEXT NOT NULL,
  source_document_id TEXT NOT NULL,
  FOREIGN KEY (source_document_id) REFERENCES source_documents (id) ON DELETE RESTRICT
);

CREATE TABLE glossary_grade_map (
  glossary_id TEXT NOT NULL,
  grade_value INTEGER NOT NULL,
  PRIMARY KEY (glossary_id, grade_value),
  FOREIGN KEY (glossary_id) REFERENCES glossary_terms (id) ON DELETE CASCADE,
  FOREIGN KEY (grade_value) REFERENCES grade_levels (grade_value) ON DELETE CASCADE
);

CREATE TABLE fact_cards (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  page_reference TEXT NOT NULL,
  source_document_id TEXT NOT NULL,
  FOREIGN KEY (source_document_id) REFERENCES source_documents (id) ON DELETE RESTRICT
);

CREATE TABLE fact_grade_map (
  fact_id TEXT NOT NULL,
  grade_value INTEGER NOT NULL,
  PRIMARY KEY (fact_id, grade_value),
  FOREIGN KEY (fact_id) REFERENCES fact_cards (id) ON DELETE CASCADE,
  FOREIGN KEY (grade_value) REFERENCES grade_levels (grade_value) ON DELETE CASCADE
);

CREATE TABLE fact_unit_map (
  fact_id TEXT NOT NULL,
  unit_id TEXT NOT NULL,
  PRIMARY KEY (fact_id, unit_id),
  FOREIGN KEY (fact_id) REFERENCES fact_cards (id) ON DELETE CASCADE,
  FOREIGN KEY (unit_id) REFERENCES units (id) ON DELETE CASCADE
);

CREATE TABLE fact_lesson_map (
  fact_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  PRIMARY KEY (fact_id, lesson_id),
  FOREIGN KEY (fact_id) REFERENCES fact_cards (id) ON DELETE CASCADE,
  FOREIGN KEY (lesson_id) REFERENCES lessons (id) ON DELETE CASCADE
);
