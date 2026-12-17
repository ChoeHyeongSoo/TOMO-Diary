import "server-only";
import { Pool, type PoolClient, type QueryResultRow } from "pg";

// Vercel 함수 인스턴스 하나에 풀 하나를 둔다. 실제 연결 수는 Supabase 트랜잭션 풀러가
// 나눠 쓰므로 풀은 작게 잡고, 쉬는 연결은 빨리 닫는다.
// 개발 서버는 코드가 바뀔 때마다 이 모듈을 다시 읽으므로 globalThis에 보관해 풀이 쌓이지 않게 한다.
const globalForDb = globalThis as typeof globalThis & { tomoPool?: Pool };

function getPool(): Pool {
  if (globalForDb.tomoPool) return globalForDb.tomoPool;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL이 없다. web/.env.example을 참고해 설정한다.");
  }

  const pool = new Pool({
    connectionString,
    max: 3,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 5_000,
  });
  // 쉬고 있는 연결이 끊겼을 때 처리하지 않으면 프로세스가 죽는다.
  pool.on("error", (error) => {
    console.error("[db] idle client error", error);
  });

  globalForDb.tomoPool = pool;
  return pool;
}

export async function query<T extends QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const result = await getPool().query<T>(text, params);
  return result.rows;
}

// 여러 쿼리를 한 트랜잭션으로 묶는다. fn이 throw하면 전부 되돌린다.
export async function transaction<T>(
  fn: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query("begin");
    const result = await fn(client);
    await client.query("commit");
    return result;
  } catch (error) {
    await client.query("rollback").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}
