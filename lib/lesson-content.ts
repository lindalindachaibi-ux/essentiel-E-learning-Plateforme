export type LessonTable = {
  headers: string[];
  rows: string[][];
};

const TABLE_TOKEN_PATTERN = /\[\[lesson-table:([^\]]+)\]\]/;

function isLessonTable(value: unknown): value is LessonTable {
  if (typeof value !== "object" || value === null) return false;

  const table = value as Record<string, unknown>;
  const headers = table.headers;
  const rows = table.rows;
  return (
    Array.isArray(headers) &&
    headers.length > 0 &&
    headers.every((header) => typeof header === "string") &&
    Array.isArray(rows) &&
    rows.every(
      (row) =>
        Array.isArray(row) &&
        row.length === headers.length &&
        row.every((cell) => typeof cell === "string")
    )
  );
}

export function parseLessonContent(content: string): {
  text: string;
  table: LessonTable | null;
} {
  const match = content.match(TABLE_TOKEN_PATTERN);
  if (!match) return { text: content, table: null };

  try {
    const table: unknown = JSON.parse(decodeURIComponent(match[1]));
    if (!isLessonTable(table)) return { text: content, table: null };

    return {
      text: content.replace(match[0], "").trimEnd(),
      table,
    };
  } catch {
    return { text: content, table: null };
  }
}

export function serializeLessonContent(text: string, table: LessonTable | null): string {
  const trimmedText = text.trim();
  if (!table) return trimmedText;

  const token = `[[lesson-table:${encodeURIComponent(JSON.stringify(table))}]]`;
  return trimmedText ? `${trimmedText}\n\n${token}` : token;
}
