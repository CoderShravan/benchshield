// Page, action wiring, bridge and network checks for Harbor EHS Pickup, with the Node
// DOM stand-in. The pickup window is browser-only; its rules are tested in waste.test.mjs
// and its definition is checked here.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { validateData } from "../runtime/actions.js";
import { AgentNetwork, validateNetwork } from "../runtime/kernel.js";
import { StubDocument } from "./stub_document.mjs";

const BASE = "http://localhost:8081";
const NETWORK_NAME = "harbor_ehs_pickup";
globalThis.document = StubDocument.fromHtml(await readFile(new URL("../index.html", import.meta.url), "utf8"), `${BASE}/`);
const { App } = await import("../js/app.js");
const { AssistantMount } = await import("../site.js");

const pageActions = [];
const { registerActions } = await import("../site-actions.js");
await registerActions({ register: (definition) => pageActions.push(definition) });
const pageByName = new Map(pageActions.map((definition) => [definition.name, definition]));

const bridgeActions = [];
const { registerActions: registerBridge } = await import("../bridge/bridge-actions.js");
await registerBridge({ register: (definition) => bridgeActions.push(definition) });
const bridgeByName = new Map(bridgeActions.map((definition) => [definition.name, definition]));

const manifest = JSON.parse(await readFile(new URL("../agent-manifest.json", import.meta.url), "utf8"));
const config = JSON.parse(await readFile(new URL(`../${NETWORK_NAME}.network.json`, import.meta.url), "utf8"));
const { SITE_CONFIG } = await import("../js/site-config.js");
const CALLER_ORIGIN = SITE_CONFIG.callerUrl.replace(/\/$/, "");

test("network file validates and starts at the manifest front agent", () => {
  const network = new AgentNetwork(config, NETWORK_NAME);
  assert.deepEqual(validateNetwork(network).errors, []);
  assert.equal(network.findFrontMan(), manifest.networks[0].front_man);
  assert.deepEqual(manifest.allowed_peers, []);
  assert.equal(manifest.peer_policy.mode, "closed");
  const front = network.getAgentSpec("pickup_coordinator");
  assert.ok(front.instructions.includes("website_get_pickup_state"));
  assert.ok(front.instructions.includes("website_request_pickup"));
});

test("manifest action tools match page and bridge actions", () => {
  const names = new Set([...pageByName.keys(), ...bridgeByName.keys()]);
  assert.deepEqual([...names].sort(), [...manifest.actions.agentTools].sort());
  assert.equal(pageByName.size, 1);
  assert.equal(bridgeByName.size, 3);
  assert.equal(pageByName.get("get_pickup_state").effect, "read");
  assert.equal(pageByName.get("get_pickup_state").availability, undefined);
});

test("bridge actions expose public reads and one irreversible window write", () => {
  const streams = bridgeByName.get("list_accepted_streams");
  const windows = bridgeByName.get("list_pickup_windows");
  const pickup = bridgeByName.get("request_pickup");
  for (const definition of [streams, windows, pickup]) {
    assert.equal(definition.availability, "bridge");
    assert.deepEqual(definition.callerOrigins, [CALLER_ORIGIN]);
    assert.equal(definition.inputSchema.additionalProperties, false);
  }
  assert.equal(streams.effect, "read");
  assert.equal(windows.effect, "read");
  assert.equal(pickup.effect, "irreversible");
  assert.equal(pickup.confirmsInWindow, true);
  assert.match(pickup.description, /never ask for/i);
  assert.match(pickup.description, /only when the visitor asks/i);
  assert.deepEqual([...pickup.inputSchema.required].sort(), ["containerCount", "streams", "totalLitres", "windowId"]);
  assert.deepEqual(pickup.inputSchema.properties.streams.items.enum, [
    "nonhalogenated_solvents",
    "halogenated_solvents",
    "acid_waste",
    "oxidizer_waste",
    "base_waste",
    "heavy_metal_solutions",
    "none",
  ]);
  assert.equal("invokerId" in pickup.inputSchema.properties, false);
});

test("page read returns streams, upcoming windows, limits and page facts", () => {
  const state = pageByName.get("get_pickup_state").execute();
  assert.equal(state.streams.length, 6);
  assert.equal(state.windows.length, 4);
  assert.ok(state.windows[0].id.startsWith("win-"));
  assert.equal(state.limits.maxContainers, 12);
  assert.equal(state.limits.maxLitresPerContainer, 4);
  assert.equal(state.pageFacts.callerUrl, SITE_CONFIG.callerUrl);
  assert.equal(state.pageFacts.callerNetworkUrl, SITE_CONFIG.callerNetworkUrl);
  assert.equal(state.pageFacts.demoOnly, true);
  assert.ok(state.streamNotAccepted.notes.includes("Water-reactive"));
  assert.deepEqual(JSON.parse(JSON.stringify(state)), state);

  assert.equal(document.getElementById("stream-count").textContent, "6");
  assert.equal(document.getElementById("window-count").textContent, "4");
  assert.equal(document.getElementById("stream-list").children.length, 7, "six streams plus the not-accepted card");
  assert.equal(document.getElementById("window-list").children.length, 4);
  assert.equal(document.getElementById("caller-link").getAttribute("href"), SITE_CONFIG.callerUrl);
  assert.equal(document.getElementById("caller-host").textContent, new URL(SITE_CONFIG.callerUrl).host);
});

test("bridge reads return the same public facts", () => {
  const streams = bridgeByName.get("list_accepted_streams").execute();
  assert.equal(streams.streams.length, 6);
  assert.equal(streams.limits.maxContainers, 12);
  assert.equal(streams.limits.maxLitresPerContainer, 4);

  const windows = bridgeByName.get("list_pickup_windows").execute();
  assert.equal(windows.windows.length, 4);
  assert.match(windows.today.iso, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(windows.windows[0].id.startsWith("win-"));
});

test("runtime schema gate and store rules work together for pickup requests", () => {
  const pickup = bridgeByName.get("request_pickup");
  const schema = pickup.inputSchema;
  const windowId = bridgeByName.get("list_pickup_windows").execute().windows[0].id;
  const valid = { streams: ["nonhalogenated_solvents", "acid_waste"], containerCount: 3, totalLitres: 8, windowId };

  assert.doesNotThrow(() => validateData(schema, valid));

  // Schema-valid but rule-invalid: the site's own reason reaches the model.
  assert.doesNotThrow(() => validateData(schema, { ...valid, streams: ["none"], containerCount: 1 }));
  const unaccepted = pickup.execute({ ...valid, streams: ["none"], containerCount: 1 }, { callerOrigin: CALLER_ORIGIN });
  assert.equal(unaccepted.ok, false);
  assert.match(unaccepted.reason, /cannot go in the standard pickup/i);

  assert.doesNotThrow(() => validateData(schema, { ...valid, containerCount: 1 }));
  const tooFewContainers = pickup.execute({ ...valid, containerCount: 1 }, { callerOrigin: CALLER_ORIGIN });
  assert.equal(tooFewContainers.ok, false);
  assert.match(tooFewContainers.reason, /at least one container per waste stream/i);

  const tooMuch = pickup.execute({ ...valid, totalLitres: 20 }, { callerOrigin: CALLER_ORIGIN });
  assert.equal(tooMuch.ok, false);
  assert.match(tooMuch.reason, /more than 12 L/i);

  const duplicate = pickup.execute({ ...valid, streams: ["acid_waste", "acid_waste"] }, { callerOrigin: CALLER_ORIGIN });
  assert.equal(duplicate.ok, false);
  assert.match(duplicate.reason, /listed twice/i);

  // Schema-invalid arguments are rejected by the runtime before execute runs.
  const schemaCases = [
    { ...valid, streams: ["banana"] },
    { ...valid, containerCount: 0 },
    { ...valid, containerCount: 13 },
    { ...valid, totalLitres: 0.25 },
    { ...valid, totalLitres: 49 },
    { ...valid, extra: true },
  ];
  for (const bad of schemaCases) {
    assert.throws(() => validateData(schema, bad), /Invalid arguments|Unexpected arguments/);
  }
});

test("pickup write refuses an invalid request before opening any window", () => {
  const pickup = bridgeByName.get("request_pickup");
  const empty = pickup.execute(
    { streams: [], containerCount: 0, totalLitres: 0, windowId: "win-1999-01-01" },
    { callerOrigin: CALLER_ORIGIN },
  );
  assert.equal(empty.ok, false);
  assert.match(empty.reason, /at least one/i);

  const sodium = pickup.execute(
    { streams: ["none"], containerCount: 1, totalLitres: 1, windowId: "win-1999-01-01" },
    { callerOrigin: CALLER_ORIGIN },
  );
  assert.equal(sodium.ok, false);
  assert.match(sodium.reason, /cannot go in the standard pickup/i);
});

test("greeting promises only local facts and the demo window flow", () => {
  assert.match(AssistantMount.GREETING, /waste streams/i);
  assert.match(AssistantMount.GREETING, /approved for this bridge/i);
  assert.equal(manifest.deployment.mode, "static");
});
