import { Pool } from "pg";

export function createPool(connectionString: string, max: number) {
  return new Pool({
    connectionString,
    max,
    enableChannelBinding: true,
    connectionTimeoutMillis: 5_000,
    idleTimeoutMillis: 30_000,
    query_timeout: 12_000,
  });
}
