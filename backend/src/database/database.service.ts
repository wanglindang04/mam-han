import { Injectable, Logger, OnApplicationShutdown } from "@nestjs/common";
import { attachDatabasePool } from "@vercel/functions";
import type { PoolClient, QueryResultRow } from "pg";
import { readConfig } from "../config";
import { createPool } from "./pool";

@Injectable()
export class DatabaseService implements OnApplicationShutdown {
  private readonly logger = new Logger(DatabaseService.name);
  private readonly pool = this.makePool();

  private makePool() {
    const { DATABASE_URL, DB_POOL_MAX } = readConfig();
    const pool = createPool(DATABASE_URL, DB_POOL_MAX);
    pool.on("error", () => this.logger.error("An idle PostgreSQL connection was lost"));
    // Vercel Fluid: đóng kết nối rảnh trước khi instance bị tạm dừng. Ngoài Vercel hàm này không làm gì.
    attachDatabasePool(pool);
    return pool;
  }

  query<T extends QueryResultRow>(sql: string, parameters: unknown[] = []) {
    return this.pool.query<T>(sql, parameters);
  }

  async transaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    let discard = false;
    try {
      await client.query("BEGIN");
      const result = await work(client);
      await client.query("COMMIT");
      return result;
    } catch (error) {
      try {
        await client.query("ROLLBACK");
      } catch {
        discard = true;
      }
      throw error;
    } finally {
      client.release(discard);
    }
  }

  async onApplicationShutdown() {
    await this.pool.end();
  }
}
