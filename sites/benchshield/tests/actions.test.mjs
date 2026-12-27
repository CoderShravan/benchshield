// Page, action wiring, bridge and network checks for BenchShield, using the real page
// code with the Node DOM stand-in. No LLM provider is called.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { AgentNetwork, validateNetwork } from "../runtime/kernel.js";
import { StubDocument } from "./stub_document.mjs";

const BASE = "http://127.0.0.1:8080";
const NETWORK_NAME = "benchshield_desk";
globalThis.document = StubDocument.fromHtml(await readFile(new URL("../index.html", import.meta.url), "utf8"), `${BASE}/`);
const { App } = await import("../js/app.js");
const { AssistantMount } = await import("../site.js");
const { SITE_CONFIG } = await import("../js/site-config.js");
const PARTNER_ORIGIN = new URL(SITE_CONFIG.partnerUrl).origin;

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

/**
 * Collect every button element under a node of the DOM stand-in.
 *
 * :param node: The root node.
 * :return: The buttons in document order.
 */
function buttonsUnder(node) {
  const found = [];
  for (const child of node.children || []) {
    if (child.tag === "button") {
      found.push(child);
    }
    if (child.children) {
      found.push(...buttonsUnder(child));
    }
  }
  return found;
}

test("network file validates and starts at the manifest front agent", () => {
  const network = new AgentNetwork(config, NETWORK_NAME);
  assert.deepEqual(validateNetwork(network).errors, []);
  assert.equal(network.findFrontMan(), manifest.networks[0].front_man);
  assert.equal(manifest.peer_policy.mode, "closed");
  assert.deepEqual(manifest.allowed_peers, [PARTNER_ORIGIN]);
  assert.ok(config.tools.length >= 2, "the network has a front agent and a specialist");
  assert.ok(!JSON.stringify(config).includes("make up a realistic response"));
});

test("manifest action tools match page and bridge actions", async () => {
  const names = new Set([...pageByName.keys(), ...bridgeByName.keys()]);
  assert.deepEqual([...names].sort(), [...manifest.actions.agentTools].sort());
  assert.equal(pageByName.size, 5);
  assert.equal(bridgeByName.size, 2);
  for (const definition of pageActions) {
    assert.equal(definition.availability, undefined);
    assert.equal(typeof definition.execute, "function");
  }
  assert.equal(pageByName.get("get_bench_state").effect, "read");
  for (const name of ["add_chemical", "remove_chemical", "load_sample_bench", "generate_storage_labels"]) {
    const definition = pageByName.get(name);
    assert.equal(definition.effect, "write");
    assert.match(definition.description, /only when the visitor asks/i);
    assert.equal(definition.inputSchema.additionalProperties, false);
  }
  for (const definition of bridgeActions) {
    assert.equal(definition.availability, "bridge");
    assert.deepEqual(definition.callerOrigins, ["*"]);
  }
  const peerManifest = JSON.parse(await readFile(new URL("../../ehs-pickup/agent-manifest.json", import.meta.url), "utf8"));
  const peerDefinitions = [];
  const { registerActions: registerPeerBridge } = await import("../../ehs-pickup/bridge/bridge-actions.js");
  await registerPeerBridge({ register: (definition) => peerDefinitions.push(definition) });
  for (const definition of [...pageActions, ...bridgeActions, ...peerDefinitions]) {
    if (definition.effect !== "read") {
      assert.match(definition.description, /only when the visitor asks/i, `${definition.name} says when to call it`);
    }
  }
  assert.ok(peerManifest.actions.agentTools.includes("request_pickup"));
});

test("get_bench_state returns plain, fresh state with catalog and page facts", () => {
  const state = pageByName.get("get_bench_state").execute();
  assert.equal(state.version, 1);
  assert.equal(state.inventory.length, 6);
  assert.equal(state.catalog.length, 19);
  assert.equal(state.presets.length, 3);
  assert.ok(state.analysis.pairs.length > 0);
  assert.ok(state.analysis.zones.length > 0);
  assert.match(state.today.iso, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(state.pageFacts.partnerLabel, SITE_CONFIG.partnerLabel);
  assert.equal(state.pageFacts.partnerNetworkUrl, SITE_CONFIG.partnerNetworkUrl);
  assert.deepEqual(JSON.parse(JSON.stringify(state)), state);
  const again = pageByName.get("get_bench_state").execute();
  assert.notEqual(again, state);
  assert.deepEqual(again.inventory, state.inventory);
});

test("add, remove and preset actions drive the store and the visible page", () => {
  const add = pageByName.get("add_chemical").execute({ id: "acetic-acid" });
  assert.equal(add.ok, true);
  assert.ok(App.page.getState().inventory.some((chemical) => chemical.id === "acetic-acid"));
  assert.match(document.getElementById("bench-message").textContent, /Acetic acid/);
  assert.equal(document.getElementById("stat-chemicals").textContent, "7");

  const bridgeResult = bridgeByName.get("check_compatibility").execute({ chemicalIds: ["bleach", "hydrochloric-acid"] });
  assert.equal(bridgeResult.ok, true);
  assert.equal(bridgeResult.pairs[0].code, "bleach-acid");

  const remove = pageByName.get("remove_chemical").execute({ id: "acetic-acid" });
  assert.equal(remove.ok, true);
  assert.ok(!App.page.getState().inventory.some((chemical) => chemical.id === "acetic-acid"));

  const refused = pageByName.get("remove_chemical").execute({ id: "acetic-acid" });
  assert.equal(refused.ok, false);
  assert.match(refused.reason, /not on the bench/i);
  assert.match(document.getElementById("bench-message").textContent, /not on the bench/i);

  const loaded = pageByName.get("load_sample_bench").execute({ preset: "chlorine-hazard" });
  assert.equal(loaded.ok, true);
  assert.deepEqual(App.page.getState().inventory.map((chemical) => chemical.id), ["bleach", "hydrochloric-acid", "ammonia-solution"]);
  assert.equal(document.getElementById("stat-danger").textContent, "3");
  assert.equal(document.getElementById("stat-caution").textContent, "0");
});

test("generate_storage_labels updates the visible label sheet and inventory changes clear it", () => {
  const labels = pageByName.get("generate_storage_labels").execute({});
  assert.equal(labels.ok, true);
  assert.equal(labels.labelCount, 3);
  assert.equal(document.getElementById("print-labels").disabled, false);
  assert.equal(document.getElementById("label-count").textContent, "3 labels ready");
  assert.equal(document.getElementById("label-panel").children.length, 3);

  pageByName.get("add_chemical").execute({ id: "acetone" });
  assert.equal(document.getElementById("print-labels").disabled, true);
  assert.equal(document.getElementById("label-count").textContent, "No labels generated yet");
  assert.equal(document.getElementById("label-panel").children.length, 1);
});

test("manual controls call the same page methods", () => {
  App.page.loadSampleBench("makerspace-starter");
  const addSelect = document.getElementById("chemical-select");
  addSelect.value = "hexane";
  document.getElementById("add-chemical").dispatch("click");
  assert.ok(App.page.getState().inventory.some((chemical) => chemical.id === "hexane"));
  assert.equal(addSelect.value, "");

  const before = App.page.getState().inventory.length;
  const firstRemove = buttonsUnder(document.getElementById("inventory-list"))[0];
  firstRemove.dispatch("click");
  assert.equal(App.page.getState().inventory.length, before - 1);

  const presetChips = buttonsUnder(document.getElementById("preset-chips"));
  assert.equal(presetChips.length, 3);
  const solventChip = presetChips.find((button) => button.textContent === "Solvent shelf");
  assert.ok(solventChip, "the Solvent shelf sample chip is rendered");
  solventChip.dispatch("click");
  assert.deepEqual(App.page.getState().inventory.map((chemical) => chemical.id), ["acetone", "hexane", "dichloromethane", "nitric-acid"]);

  const beforeBad = App.page.getState().version;
  const result = App.page.addChemical("unobtainium");
  assert.equal(result.ok, false);
  assert.equal(App.page.getState().version, beforeBad);
  assert.match(document.getElementById("bench-message").textContent, /not in the BenchShield catalog/i);
});

test("empty bench refuses labels and shows empty states", () => {
  for (const chemical of App.page.getState().inventory) {
    App.page.removeChemical(chemical.id);
  }
  assert.equal(App.page.getState().inventory.length, 0);
  const refused = pageByName.get("generate_storage_labels").execute({});
  assert.equal(refused.ok, false);
  assert.match(refused.reason, /at least one chemical/i);
  assert.equal(document.getElementById("print-labels").disabled, true);
  assert.match(document.getElementById("inventory-list").children[0].children[0].textContent, /empty/i);
  App.page.loadSampleBench("makerspace-starter");
});

test("bridge reads return catalog, compatibility and refusals", () => {
  const catalog = bridgeByName.get("list_bench_chemicals").execute();
  assert.equal(catalog.catalog.length, 19);
  assert.ok(catalog.catalog.every((chemical) => chemical.id && chemical.groupLabel));

  const check = bridgeByName.get("check_compatibility").execute({ chemicalIds: ["bleach", "ammonia-solution"] });
  assert.equal(check.ok, true);
  assert.equal(check.pairs[0].code, "bleach-ammonia");
  assert.equal(check.counts.danger, 1);

  const bad = bridgeByName.get("check_compatibility").execute({ chemicalIds: ["bleach", "unobtainium"] });
  assert.equal(bad.ok, false);
  assert.match(bad.reason, /Unknown chemical id/);

  const checkSchema = bridgeByName.get("check_compatibility").inputSchema.properties.chemicalIds;
  assert.equal(checkSchema.maxItems, 14);
  assert.equal(checkSchema.items.enum.length, 19);
});

test("consent copy and greeting promise only what the site can do", () => {
  assert.match(AssistantMount.GREETING, /Harbor EHS Pickup/);
  assert.match(AssistantMount.GREETING, /confirm in its own window/i);
  const front = new AgentNetwork(config, NETWORK_NAME).getAgentSpec("safety_advisor");
  assert.ok(front.instructions.includes("website_get_bench_state"));
  assert.ok(front.instructions.includes("harbor_ehs_pickup"));
});
