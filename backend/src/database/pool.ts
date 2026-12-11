import { Pool } from "pg";

// Trên Vercel (Fluid compute) instance tạm ngủ giữa các request: đóng kết nối rảnh sớm để không giữ
// function chạy (tính phí) chỉ để chờ kết nối hết hạn. Máy chủ chạy lâu giữ kết nối 30 giây.
const idleTimeoutMillis = process.env.VERCEL === "1" ? 5_000 : 30_000;

export function createPool(connectionString: string, max: number) {
  return new Pool({
    connectionString,
    max,
    enableChannelBinding: true,
    connectionTimeoutMillis: 5_000,
    idleTimeoutMillis,
    query_timeout: 12_000,
  });
}
