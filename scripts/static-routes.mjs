import { copyFileSync, mkdirSync } from "node:fs";

// Same SPA shell, no server rendering. Known deep link works on plain static hosts.
mkdirSync("dist/showcase", { recursive: true });
copyFileSync("dist/index.html", "dist/showcase/index.html");
