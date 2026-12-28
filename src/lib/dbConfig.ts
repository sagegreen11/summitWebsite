/** Production refuses to run on a temporary in-memory database unless explicitly allowed. */
export function assertDatabaseConfigured(): void {
  if (process.env.DATABASE_URL?.trim()) return;
  if (process.env.CURSOR_APP_ID?.trim()) {
    throw new Error("DATABASE_URL is not set: declare the database in cursor-app.json and publish again");
  }
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_IN_MEMORY_DB !== "1") {
    throw new Error(
      "DATABASE_URL is not set. Production requires a Postgres database. Set ALLOW_IN_MEMORY_DB=1 only for a throwaway preview.",
    );
  }
}
