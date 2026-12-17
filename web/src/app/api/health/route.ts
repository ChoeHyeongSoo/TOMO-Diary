import { connection } from "next/server";
import { checkDatabase } from "@/server/services/health";

export async function GET() {
  // 빌드 때 미리 만들어 두지 않고 요청마다 DB를 확인한다.
  await connection();
  const health = await checkDatabase();
  return Response.json(health, {
    status: health.database === "ok" ? 200 : 503,
  });
}
