import "server-only";
import { query } from "@/server/db";

export type DatabaseHealth = { database: "ok" } | { database: "unavailable" };

export async function checkDatabase(): Promise<DatabaseHealth> {
  try {
    await query("select 1");
    return { database: "ok" };
  } catch (error) {
    console.error("[health] database check failed", error);
    return { database: "unavailable" };
  }
}
