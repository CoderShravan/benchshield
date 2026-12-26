// Start both sites for local development: caller on http://127.0.0.1:8080 and the peer
// on http://localhost:8081. Different host names keep local key cookies apart.
//
// Usage: npm run dev    (stop both with Ctrl+C)

import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SERVER = path.join(ROOT, "tools/agentify/scripts/serve_site.mjs");
const SITES = [
  { dir: "sites/benchshield", port: "8080", host: "127.0.0.1" },
  { dir: "sites/ehs-pickup", port: "8081", host: "localhost" },
];

const children = SITES.map(({ dir, port, host }) => {
  const child = spawn(process.execPath, [SERVER, path.join(ROOT, dir), "--port", port, "--open-as", host], {
    cwd: ROOT,
    stdio: "inherit",
  });
  child.on("exit", (code) => {
    if (code && code !== 0) {
      console.error(`${dir} stopped with code ${code}`);
    }
  });
  return child;
});

/**
 * Stop both servers.
 */
function stopAll() {
  for (const child of children) {
    if (!child.killed) {
      child.kill();
    }
  }
}

process.on("SIGINT", () => {
  stopAll();
  process.exit(0);
});
process.on("SIGTERM", stopAll);
