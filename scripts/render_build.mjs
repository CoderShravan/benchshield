// Render static-site build entry point.
//
// Usage (from the repo root, as configured in render.yaml):
//   node scripts/render_build.mjs benchshield
//   node scripts/render_build.mjs ehs-pickup
//
// Each Render static site builds from its own checkout. This script reads the two
// production origins from Render's environment (RENDER_EXTERNAL_URL for its own site and
// CALLER_ORIGIN / PEER_ORIGIN resolved from the other service by render.yaml), rewrites
// the partner config and network files with scripts/set_origins.mjs, and rebuilds the
// site's published network JSON and bridge files. Nothing outside the site folder is
// published by that service.

import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const SITES = {
  benchshield: {
    hocon: "sites/benchshield/benchshield_desk.hocon",
    manifest: "sites/benchshield/agent-manifest.json",
  },
  "ehs-pickup": {
    hocon: "sites/ehs-pickup/harbor_ehs_pickup.hocon",
    manifest: "sites/ehs-pickup/agent-manifest.json",
  },
};

/**
 * Validate http(s) origins and return them without a trailing slash.
 *
 * :param value: The configured origin.
 * :param label: Environment variable name, for error messages.
 * :return: The normalized origin.
 */
function origin(value, label) {
  let url;
  try {
    url = new URL(String(value || "").trim());
  } catch {
    throw new Error(`${label} is missing or not a URL (got ${JSON.stringify(value || "")}).`);
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error(`${label} must use http or https.`);
  }
  if (url.pathname !== "/" || url.search || url.hash) {
    throw new Error(`${label} must be an origin only, such as ${url.origin}, with no path.`);
  }
  return url.origin;
}

/**
 * Run a Node script and exit on failure.
 *
 * :param label: What the step does, for the log.
 * :param args: Node script path and arguments, relative to the repo root.
 */
function run(label, args) {
  console.log(`render_build: ${label}`);
  const result = spawnSync(process.execPath, args, { cwd: ROOT, stdio: "inherit" });
  if (result.status !== 0) {
    process.exit(result.status || 1);
  }
}

const site = process.argv[2];
const config = SITES[site];
if (!config) {
  console.error("Usage: node scripts/render_build.mjs <benchshield|ehs-pickup>");
  process.exit(2);
}

try {
  const own = origin(process.env.RENDER_EXTERNAL_URL, "RENDER_EXTERNAL_URL");
  const caller = site === "benchshield"
    ? origin(process.env.CALLER_ORIGIN || own, "CALLER_ORIGIN")
    : origin(process.env.CALLER_ORIGIN, "CALLER_ORIGIN");
  const peer = site === "ehs-pickup"
    ? origin(process.env.PEER_ORIGIN || own, "PEER_ORIGIN")
    : origin(process.env.PEER_ORIGIN, "PEER_ORIGIN");
  if (caller === peer) {
    throw new Error("The caller and peer origins must be different sites.");
  }

  console.log(`render_build: ${site} -> caller ${caller}, peer ${peer}`);
  run("point origins at production", ["scripts/set_origins.mjs", "--caller", caller, "--peer", peer]);
  run("rebuild network and bridge files", [
    "tools/agentify/scripts/build_network.mjs",
    config.hocon,
    "--manifest",
    config.manifest,
  ]);
  console.log(`render_build: ${site} ready to publish (${own})`);
} catch (error) {
  console.error(`render_build failed: ${error.message}`);
  process.exit(1);
}
