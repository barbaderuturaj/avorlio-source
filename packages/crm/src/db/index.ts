import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import type { Pool as PgPool } from "pg";
import * as schema from "./schema";

const databaseUrl =
  process.env.DATABASE_URL ??
  "postgresql://user:pass@localhost:5432/seldon_frame?sslmode=require";

type RawQuery = { text: string; values: unknown[] };

function createPgRawSql(pool: PgPool) {
  const fn = ((strings: TemplateStringsArray, ...values: unknown[]) => {
    let text = "";
    for (let i = 0; i < strings.length; i++) {
      text += strings[i];
      if (i < values.length) text += `$${i + 1}`;
    }
    const q: RawQuery & PromiseLike<Record<string, unknown>[]> = {
      text,
      values,
      then(onfulfilled, onrejected) {
        return pool.query(text, values).then((r) => r.rows).then(onfulfilled, onrejected);
      },
    };
    return q;
  }) as unknown as {
    (strings: TemplateStringsArray, ...values: unknown[]): RawQuery &
      PromiseLike<Record<string, unknown>[]>;
    transaction: (queries: Array<RawQuery | PromiseLike<unknown>>) => Promise<unknown[]>;
  };

  fn.transaction = async (queries: Array<RawQuery | PromiseLike<unknown>>) => {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const results: unknown[] = [];
      for (const q of queries) {
        if (q && typeof q === "object" && "text" in q && "values" in q) {
          const res = await client.query((q as RawQuery).text, (q as RawQuery).values);
          results.push(res.rows);
        } else {
          results.push(await q);
        }
      }
      await client.query("COMMIT");
      return results;
    } catch (err) {
      await client.query("ROLLBACK").catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  };

  return fn as unknown as ReturnType<typeof neon>;
}

const useDirectPg = typeof window === "undefined" && Boolean(process.env.NEON_LOCAL_HOST);

let exportedDb: ReturnType<typeof drizzleNeon<typeof schema>>;
let exportedRawSql: ReturnType<typeof neon>;

if (useDirectPg) {
  const { Pool } = eval("require")("pg") as typeof import("pg");
  const globalForPool = globalThis as unknown as { __sfPgPool?: PgPool };
  const pool =
    globalForPool.__sfPgPool ??
    new Pool({
      connectionString: databaseUrl,
      max: 15,
      idleTimeoutMillis: 30_000,
    });
  if (process.env.NODE_ENV !== "production") {
    globalForPool.__sfPgPool = pool;
  }
  exportedDb = drizzlePg(pool, { schema, casing: "snake_case" }) as unknown as ReturnType<
    typeof drizzleNeon<typeof schema>
  >;
  exportedRawSql = createPgRawSql(pool) as unknown as ReturnType<typeof neon>;
} else {
  const sql = neon(databaseUrl);
  exportedDb = drizzleNeon(sql, { schema, casing: "snake_case" });
  exportedRawSql = sql as unknown as ReturnType<typeof neon>;
}

export const rawSql = exportedRawSql;
export const db = exportedDb;

export type DbClient = typeof db;
