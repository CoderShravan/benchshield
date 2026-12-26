// Point the two sites at given origins and rewrite the files that hold them.
//
// Usage:
//   node scripts/set_origins.mjs --caller https://benchshield.pages.dev --peer https://harbor-ehs.pages.dev
//   node scripts/set_origins.mjs --reset   (back to the local development origins)
//
// Local defaults:
//   caller http://127.0.0.1:8080    peer http://localhost:8081
//
// It updates:
//   - sites/benchshield/benchshield_desk.hocon (partner URL and link label key)
//   - sites/benchshield/agent-manifest.json (allowed_peers and the policy note)
//   - sites/benchshield/js/site-config.js and index.html (partner link, fallback href)
//   - sites/ehs-pickup/js/site-config.js and index.html (caller link, fallback href)
// After running it, rebuild the networks with `npm run build:networks`.

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LOCAL = { caller: "http://127.0.0.1:8080", peer: "http://localhost:8081" };
const CALLER_NETWORK = "benchshield_desk";
const PEER_NETWORK = "harbor_ehs_pickup";

/**
 * Parse the CLI flags into normalized origins.
 *
 * :param argv: The process arguments after the script name.
 * :return: {caller, peer}, both origins without a trailing slash.
 */
function parseArgs(argv) {
  const values = {};
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--reset") {
      return { ...LOCAL };
    }
    if (arg === "--caller" || arg === "--peer") {
      const value = argv[index + 1];
      if (!value) {
        throw new Error(`${arg} needs an origin, such as https://benchshield.pages.dev`);
      }
      values[arg.slice(2)] = value;
      index += 1;
    } else if (arg === "--help" || arg === "-h") {
      console.log("Usage: node scripts/set_origins.mjs [--caller ORIGIN] [--peer ORIGIN] | [--reset]");
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return {
    caller: normalizeOrigin(values.caller ?? LOCAL.caller, "caller"),
    peer: normalizeOrigin(values.peer ?? LOCAL.peer, "peer"),
  };
}

/**
 * Validate an origin and return it without a trailing slash.
 *
 * :param value: The user-supplied URL.
 * :param label: "caller" or "peer", for the error message.
 * :return: The normalized origin.
 */
function normalizeOrigin(value, label) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`The ${label} value "${value}" is not a URL.`);
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error(`The ${label} URL must use http or https.`);
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new Error(`The ${label} value must be a bare origin with no credentials, query or hash.`);
  }
  if (url.pathname !== "/") {
    throw new Error(`The ${label} value must be an origin only, such as ${url.origin}, with no path.`);
  }
  return url.origin;
}

/**
 * Replace every occurrence of an old value in a file.
 *
 * :param relative: Path relative to the repo root.
 * :param from: Current value.
 * :param to: New value.
 */
async function swap(relative, from, to) {
  const file = path.join(ROOT, relative);
  const before = await readFile(file, "utf8");
  const after = from === to ? before : before.split(from).join(to);
  await writeFile(file, after);
}

/**
 * Replace one field value in a JS config file written by this repo.
 *
 * :param relative: Path relative to the repo root.
 * :param field: The config field name.
 * :param value: The new string value.
 */
async function setConfigField(relative, field, value) {
  const file = path.join(ROOT, relative);
  const before = await readFile(file, "utf8");
  const pattern = new RegExp(`(${field}:\\s*")[^"]*(")`);
  if (!pattern.test(before)) {
    throw new Error(`Could not find ${field} in ${relative}.`);
  }
  await writeFile(file, before.replace(pattern, `$1${value}$2`));
}

/**
 * Read one string field from a JS config file.
 *
 * :param relative: Path relative to the repo root.
 * :param field: The config field name.
 * :return: The value.
 */
async function readConfigField(relative, field) {
  const text = await readFile(path.join(ROOT, relative), "utf8");
  const match = new RegExp(`${field}:\\s*"([^"]*)"`).exec(text);
  if (!match) {
    throw new Error(`Could not read ${field} from ${relative}.`);
  }
  return match[1];
}

/**
 * Rewrite the files for the requested origins.
 */
async function main() {
  const origins = parseArgs(process.argv.slice(2));
  const callerConfig = "sites/benchshield/js/site-config.js";
  const peerConfig = "sites/ehs-pickup/js/site-config.js";

  const oldPeerOrigin = normalizeOrigin(await readConfigField(callerConfig, "partnerUrl"), "current peer");
  const oldCallerOrigin = normalizeOrigin(await readConfigField(peerConfig, "callerUrl"), "current caller");
  const { caller, peer } = origins;

  // Caller site: hocon, manifest, config and the fallback partner link.
  const hoconPath = `sites/benchshield/${CALLER_NETWORK}.hocon`;
  await swap(hoconPath, oldPeerOrigin, peer);
  const manifestPath = path.join(ROOT, "sites/benchshield/agent-manifest.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  manifest.allowed_peers = [peer];
  manifest.peer_policy = {
    ...manifest.peer_policy,
    mode: "closed",
    note: "Calls only the Harbor EHS Pickup partner in allowed_peers, after the visitor agrees. Other agent sites may call this site's public bridge reads.",
  };
  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  await setConfigField(callerConfig, "partnerUrl", `${peer}/`);
  await setConfigField(callerConfig, "partnerNetworkUrl", `${peer}/${PEER_NETWORK}`);
  await swap("sites/benchshield/index.html", oldPeerOrigin, peer);

  // Partner site: caller config and the fallback caller link.
  const callerUrl = `${caller}/`;
  await setConfigField(peerConfig, "callerUrl", callerUrl);
  await setConfigField(peerConfig, "callerNetworkUrl", `${caller}/${CALLER_NETWORK}`);
  await swap("sites/ehs-pickup/index.html", oldCallerOrigin, caller);

  console.log(`Caller origin: ${caller}`);
  console.log(`Peer origin:   ${peer}`);
  console.log(`Partner tool:  ${peer}/${PEER_NETWORK}`);
  console.log(`Peer caller:   ${caller}`);
}

main().catch((error) => {
  console.error(`set_origins failed: ${error.message}`);
  process.exit(1);
});
