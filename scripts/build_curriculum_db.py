from __future__ import annotations

import json
import sqlite3
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DATA_PATH = ROOT / "src" / "data" / "gangneung-curriculum-db.json"
SCHEMA_PATH = ROOT / "db" / "schema.sql"
SEED_PATH = ROOT / "db" / "seed.sql"
SQLITE_PATH = ROOT / "db" / "gangneung-curriculum.sqlite"


def sql_literal(value: object) -> str:
    if value is None:
        return "NULL"
    if isinstance(value, bool):
        return "1" if value else "0"
    if isinstance(value, (int, float)):
        return str(value)

    escaped = str(value).replace("'", "''")
    return f"'{escaped}'"


def insert_statement(
    table_name: str,
    columns: list[str],
    rows: list[dict[str, object]],
) -> str:
    if not rows:
        return ""

    values_sql = []
    for row in rows:
        values = ", ".join(sql_literal(row[column]) for column in columns)
        values_sql.append(f"  ({values})")

    columns_sql = ", ".join(columns)
    joined_values = ",\n".join(values_sql)
    return f"INSERT INTO {table_name} ({columns_sql}) VALUES\n{joined_values};"


def mapping_rows(
    items: list[dict[str, object]],
    id_key: str,
    values_key: str,
    id_column: str,
    value_column: str,
) -> list[dict[str, object]]:
    rows: list[dict[str, object]] = []

    for item in items:
        item_id = item[id_key]
        for value in item[values_key]:
            rows.append(
                {
                    id_column: item_id,
                    value_column: value,
                }
            )

    return rows


def load_database() -> dict[str, object]:
    return json.loads(DATA_PATH.read_text(encoding="utf-8"))


def build_seed_sql(data: dict[str, object]) -> str:
    metadata = data["metadata"]
    source_documents = data["sourceDocuments"]
    grade_levels = data["gradeLevels"]
    regions = data["regions"]
    place_categories = data["placeCategories"]
    administrative_areas = data["administrativeAreas"]
    units = data["units"]
    lessons = data["lessons"]
    places = data["places"]
    etymologies = data["etymologies"]
    resources = data["resources"]
    activities = data["activities"]
    glossary_terms = data["glossaryTerms"]
    fact_cards = data["factCards"]

    statements = []

    statements.append(
        insert_statement(
            "database_metadata",
            ["key", "value"],
            [{"key": key, "value": value} for key, value in metadata.items()],
        )
    )

    statements.append(
        insert_statement(
            "grade_levels",
            ["id", "grade_value", "label", "focus"],
            [
                {
                    "id": level["id"],
                    "grade_value": level["gradeValue"],
                    "label": level["label"],
                    "focus": level["focus"],
                }
                for level in grade_levels
            ],
        )
    )

    statements.append(
        insert_statement(
            "source_documents",
            ["id", "title", "kind", "role", "file_name", "source_path", "notes"],
            [
                {
                    "id": item["id"],
                    "title": item["title"],
                    "kind": item["kind"],
                    "role": item["role"],
                    "file_name": item["fileName"],
                    "source_path": item["sourcePath"],
                    "notes": item["notes"],
                }
                for item in source_documents
            ],
        )
    )

    statements.append(
        insert_statement(
            "source_document_grade_map",
            ["source_document_id", "grade_value"],
            mapping_rows(
                source_documents,
                "id",
                "gradeValues",
                "source_document_id",
                "grade_value",
            ),
        )
    )

    statements.append(
        insert_statement(
            "regions",
            ["id", "name", "description"],
            regions,
        )
    )

    statements.append(
        insert_statement(
            "place_categories",
            ["id", "name", "description"],
            place_categories,
        )
    )

    statements.append(
        insert_statement(
            "administrative_areas",
            ["id", "name", "area_type", "region_id"],
            [
                {
                    "id": item["id"],
                    "name": item["name"],
                    "area_type": item["areaType"],
                    "region_id": item["regionId"],
                }
                for item in administrative_areas
            ],
        )
    )

    statements.append(
        insert_statement(
            "units",
            [
                "id",
                "grade_value",
                "title",
                "summary",
                "page_reference",
                "source_document_id",
            ],
            [
                {
                    "id": item["id"],
                    "grade_value": item["gradeValue"],
                    "title": item["title"],
                    "summary": item["summary"],
                    "page_reference": item["pageReference"],
                    "source_document_id": item["sourceDocumentId"],
                }
                for item in units
            ],
        )
    )

    statements.append(
        insert_statement(
            "lessons",
            ["id", "unit_id", "lesson_code", "title", "page_reference", "summary"],
            [
                {
                    "id": item["id"],
                    "unit_id": item["unitId"],
                    "lesson_code": item["lessonCode"],
                    "title": item["title"],
                    "page_reference": item["pageReference"],
                    "summary": item["summary"],
                }
                for item in lessons
            ],
        )
    )

    statements.append(
        insert_statement(
            "places",
            [
                "id",
                "name",
                "region_id",
                "administrative_area_id",
                "summary",
                "page_reference",
                "source_document_id",
            ],
            [
                {
                    "id": item["id"],
                    "name": item["name"],
                    "region_id": item["regionId"],
                    "administrative_area_id": item["administrativeAreaId"],
                    "summary": item["summary"],
                    "page_reference": item["pageReference"],
                    "source_document_id": item["sourceDocumentId"],
                }
                for item in places
            ],
        )
    )

    statements.append(
        insert_statement(
            "place_grade_map",
            ["place_id", "grade_value"],
            mapping_rows(places, "id", "gradeValues", "place_id", "grade_value"),
        )
    )
    statements.append(
        insert_statement(
            "place_category_map",
            ["place_id", "category_id"],
            mapping_rows(places, "id", "categoryIds", "place_id", "category_id"),
        )
    )
    statements.append(
        insert_statement(
            "place_lesson_map",
            ["place_id", "lesson_id"],
            mapping_rows(places, "id", "lessonIds", "place_id", "lesson_id"),
        )
    )

    statements.append(
        insert_statement(
            "etymologies",
            ["id", "area_id", "title", "summary", "page_reference", "source_document_id"],
            [
                {
                    "id": item["id"],
                    "area_id": item["areaId"],
                    "title": item["title"],
                    "summary": item["summary"],
                    "page_reference": item["pageReference"],
                    "source_document_id": item["sourceDocumentId"],
                }
                for item in etymologies
            ],
        )
    )

    statements.append(
        insert_statement(
            "resources",
            [
                "id",
                "title",
                "kind",
                "url",
                "description",
                "page_reference",
                "source_document_id",
            ],
            [
                {
                    "id": item["id"],
                    "title": item["title"],
                    "kind": item["kind"],
                    "url": item["url"],
                    "description": item["description"],
                    "page_reference": item["pageReference"],
                    "source_document_id": item["sourceDocumentId"],
                }
                for item in resources
            ],
        )
    )
    statements.append(
        insert_statement(
            "resource_grade_map",
            ["resource_id", "grade_value"],
            mapping_rows(resources, "id", "gradeValues", "resource_id", "grade_value"),
        )
    )
    statements.append(
        insert_statement(
            "resource_unit_map",
            ["resource_id", "unit_id"],
            mapping_rows(resources, "id", "unitIds", "resource_id", "unit_id"),
        )
    )
    statements.append(
        insert_statement(
            "resource_lesson_map",
            ["resource_id", "lesson_id"],
            mapping_rows(resources, "id", "lessonIds", "resource_id", "lesson_id"),
        )
    )

    statements.append(
        insert_statement(
            "activities",
            [
                "id",
                "title",
                "kind",
                "description",
                "attachment_name",
                "page_reference",
                "source_document_id",
            ],
            [
                {
                    "id": item["id"],
                    "title": item["title"],
                    "kind": item["kind"],
                    "description": item["description"],
                    "attachment_name": item["attachmentName"],
                    "page_reference": item["pageReference"],
                    "source_document_id": item["sourceDocumentId"],
                }
                for item in activities
            ],
        )
    )
    statements.append(
        insert_statement(
            "activity_grade_map",
            ["activity_id", "grade_value"],
            mapping_rows(activities, "id", "gradeValues", "activity_id", "grade_value"),
        )
    )
    statements.append(
        insert_statement(
            "activity_unit_map",
            ["activity_id", "unit_id"],
            mapping_rows(activities, "id", "unitIds", "activity_id", "unit_id"),
        )
    )
    statements.append(
        insert_statement(
            "activity_lesson_map",
            ["activity_id", "lesson_id"],
            mapping_rows(activities, "id", "lessonIds", "activity_id", "lesson_id"),
        )
    )

    statements.append(
        insert_statement(
            "glossary_terms",
            ["id", "term", "meaning", "page_reference", "source_document_id"],
            [
                {
                    "id": item["id"],
                    "term": item["term"],
                    "meaning": item["meaning"],
                    "page_reference": item["pageReference"],
                    "source_document_id": item["sourceDocumentId"],
                }
                for item in glossary_terms
            ],
        )
    )
    statements.append(
        insert_statement(
            "glossary_grade_map",
            ["glossary_id", "grade_value"],
            mapping_rows(
                glossary_terms,
                "id",
                "gradeValues",
                "glossary_id",
                "grade_value",
            ),
        )
    )

    statements.append(
        insert_statement(
            "fact_cards",
            ["id", "title", "body", "page_reference", "source_document_id"],
            [
                {
                    "id": item["id"],
                    "title": item["title"],
                    "body": item["body"],
                    "page_reference": item["pageReference"],
                    "source_document_id": item["sourceDocumentId"],
                }
                for item in fact_cards
            ],
        )
    )
    statements.append(
        insert_statement(
            "fact_grade_map",
            ["fact_id", "grade_value"],
            mapping_rows(fact_cards, "id", "gradeValues", "fact_id", "grade_value"),
        )
    )
    statements.append(
        insert_statement(
            "fact_unit_map",
            ["fact_id", "unit_id"],
            mapping_rows(fact_cards, "id", "unitIds", "fact_id", "unit_id"),
        )
    )
    statements.append(
        insert_statement(
            "fact_lesson_map",
            ["fact_id", "lesson_id"],
            mapping_rows(fact_cards, "id", "lessonIds", "fact_id", "lesson_id"),
        )
    )

    return "\n\n".join(statement for statement in statements if statement) + "\n"


def write_outputs(seed_sql: str) -> None:
    schema_sql = SCHEMA_PATH.read_text(encoding="utf-8")
    SEED_PATH.write_text(seed_sql, encoding="utf-8")

    if SQLITE_PATH.exists():
        SQLITE_PATH.unlink()

    connection = sqlite3.connect(SQLITE_PATH)
    try:
        connection.executescript(schema_sql)
        connection.executescript(seed_sql)
        connection.commit()
    finally:
        connection.close()


def main() -> None:
    data = load_database()
    seed_sql = build_seed_sql(data)
    write_outputs(seed_sql)

    print("Gangneung curriculum database generated.")
    print(f"- JSON source : {DATA_PATH}")
    print(f"- SQL schema  : {SCHEMA_PATH}")
    print(f"- SQL seed    : {SEED_PATH}")
    print(f"- SQLite file : {SQLITE_PATH}")


if __name__ == "__main__":
    main()
