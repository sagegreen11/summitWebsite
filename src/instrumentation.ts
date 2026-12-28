import { assertDatabaseConfigured } from "./lib/dbConfig";

export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NEXT_PHASE === "phase-production-build") return;
  try {
    assertDatabaseConfigured();
  } catch (error) {
    console.error(`Startup failed: ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  }
}
