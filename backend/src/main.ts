import { createApp } from "./app";
import { readConfig } from "./config";

async function main() {
  const config = readConfig();
  const app = await createApp();
  app.enableShutdownHooks();
  await app.listen(config.PORT, config.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1");
}

void main().catch((error: unknown) => {
  console.error("API failed to start.", error instanceof Error ? error.message : "");
  process.exitCode = 1;
});
