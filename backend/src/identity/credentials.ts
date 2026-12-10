import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);
const dummyHash = `scrypt-v1:${"0".repeat(32)}:${"0".repeat(128)}`;

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const key = await derive(password, salt, 64) as Buffer;
  return `scrypt-v1:${salt}:${key.toString("hex")}`;
}

export async function verifyPassword(password: string, hash: string | undefined) {
  const [version, salt, key] = (hash ?? dummyHash).split(":");
  if (version !== "scrypt-v1" || !/^[a-f0-9]{32}$/.test(salt) || !/^[a-f0-9]{128}$/.test(key)) {
    return false;
  }
  const actual = await derive(password, salt, 64) as Buffer;
  const matches = timingSafeEqual(actual, Buffer.from(key, "hex"));
  return hash !== undefined && matches;
}
