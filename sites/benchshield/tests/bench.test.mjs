// Deterministic engine and bench store checks. No DOM, no model calls.
import assert from "node:assert/strict";
import test from "node:test";
import { BenchStore } from "../js/bench-store.js";
import { ChemicalData, CHEMICAL_PRESETS, SOURCES, STORAGE_GROUPS, WASTE_STREAMS } from "../js/chemical-data.js";
import { Compatibility } from "../js/compatibility.js";

/**
 * Return the flagged pairs of a set as "code:level" strings, for compact assertions.
 *
 * :param ids: Catalog chemical ids.
 * :return: The codes with their levels.
 */
function codes(ids) {
  return Compatibility.analyze(ids).pairs.map((pair) => `${pair.code}:${pair.level}`);
}

test("catalog, presets and sources are internally consistent", () => {
  assert.equal(ChemicalData.catalog().length, 19);
  assert.equal(new Set(ChemicalData.catalogIds()).size, 19);
  for (const chemical of ChemicalData.catalog()) {
    assert.ok(chemical.id && chemical.name && chemical.formula, "every chemical has an id, name and formula");
    assert.ok(STORAGE_GROUPS[chemical.group], `${chemical.id} uses a known storage group`);
    assert.ok(WASTE_STREAMS[chemical.wasteStream], `${chemical.id} uses a known waste stream label`);
    assert.ok(chemical.hazard && chemical.sdsNote, `${chemical.id} has hazard and SDS notes`);
  }
  for (const source of SOURCES) {
    assert.match(source.url, /^https:\/\//);
  }
  assert.equal(ChemicalData.presetIds().length, CHEMICAL_PRESETS.length);
  for (const preset of CHEMICAL_PRESETS) {
    assert.ok(preset.chemicalIds.length >= 2, `${preset.id} has at least two chemicals`);
    for (const id of preset.chemicalIds) {
      assert.ok(ChemicalData.find(id), `${preset.id} references known chemical ${id}`);
    }
  }
});

test("chlorine hazard bench flags both gas-forming pairs and acid-base neutralization", () => {
  const result = Compatibility.analyze(["bleach", "hydrochloric-acid", "ammonia-solution"]);
  assert.equal(result.ok, true);
  assert.deepEqual(codes(result.chemicalIds), ["bleach-ammonia:danger", "bleach-acid:danger", "acid-base:danger"]);
  assert.equal(result.counts.danger, 3);
  assert.equal(result.counts.caution, 0);
  assert.equal(result.counts.pairsChecked, 3);
  for (const pair of result.pairs) {
    assert.ok(pair.guidance.length > 20);
    assert.ok(pair.sourceIds.length >= 1);
  }
});

test("oxidizers are flagged with flammable and chlorinated solvents", () => {
  assert.ok(codes(["nitric-acid", "acetone"]).includes("oxidizer-flammable:danger"));
  assert.ok(codes(["hydrogen-peroxide", "isopropanol"]).includes("oxidizer-flammable:danger"));
  assert.ok(codes(["nitric-acid", "dichloromethane"]).includes("oxidizer-halogenated:danger"));
  assert.ok(codes(["nitric-acid", "hydrochloric-acid"]).includes("nitric-hydrochloric:caution"));
});

test("acids, bases, solvent families and water-reactive metals follow the rules", () => {
  assert.ok(codes(["hydrochloric-acid", "sodium-hydroxide"]).includes("acid-base:danger"));
  assert.ok(codes(["acetic-acid", "acetone"]).includes("acid-flammable:caution"));
  assert.ok(codes(["chloroform", "toluene"]).includes("flammable-halogenated:caution"));
  assert.ok(codes(["sodium-metal", "hydrochloric-acid"]).includes("water-reactant-acid:danger"));
  assert.ok(codes(["sodium-metal", "isopropanol"]).includes("water-reactant-alcohol:danger"));
  assert.ok(codes(["sodium-metal", "ammonia-solution"]).includes("water-reactant-base:danger"));
  assert.ok(codes(["sodium-metal", "bleach"]).includes("water-reactant-bleach:danger"));
  assert.ok(codes(["sodium-metal", "hexane"]).includes("water-reactant-solvent:caution"));
});

test("low-hazard and heavy-metal salts make no flagged pair", () => {
  const result = Compatibility.analyze(["sodium-bicarbonate", "copper-sulfate"]);
  assert.equal(result.ok, true);
  assert.deepEqual(result.pairs, []);
  assert.equal(result.counts.danger, 0);
  assert.equal(result.counts.caution, 0);
  assert.equal(result.counts.pairsChecked, 1);
});

test("analyze rejects bad input and handles duplicates", () => {
  assert.equal(Compatibility.analyze("bleach").ok, false);
  assert.equal(Compatibility.analyze(["bleach", "unobtainium"]).ok, false);
  const duplicate = Compatibility.analyze(["acetone", "acetone", "nitric-acid"]);
  assert.equal(duplicate.ok, true);
  assert.deepEqual(duplicate.chemicalIds, ["acetone", "nitric-acid"]);
  assert.equal(duplicate.counts.chemicals, 2);
});

test("zones group every chemical once in display order", () => {
  const result = Compatibility.analyze(["bleach", "acetone", "acetone", "nitric-acid", "sodium-hydroxide"]);
  const ids = result.zones.flatMap((zone) => zone.chemicalIds);
  assert.equal(new Set(ids).size, 4);
  assert.deepEqual(
    result.zones.map((zone) => zone.group),
    ["flammable", "oxidizer", "base", "bleach"],
  );
  const bleachZone = result.zones.find((zone) => zone.group === "bleach");
  assert.equal(bleachZone.name, "Bleach shelf (ventilated)");
  assert.deepEqual(bleachZone.chemicalIds, ["bleach"]);
});

test("waste summary groups by stream and lists unaccepted chemicals", () => {
  const result = Compatibility.analyze(["acetone", "hexane", "bleach", "sodium-metal", "sodium-bicarbonate"]);
  assert.ok(result.ok);
  const waste = Compatibility.wasteSummary(result.chemicals);
  const solvents = waste.streams.find((stream) => stream.streamId === "nonhalogenated_solvents");
  assert.deepEqual(solvents.chemicals.map((chemical) => chemical.id), ["acetone", "hexane"]);
  assert.ok(waste.streams.some((stream) => stream.streamId === "oxidizer_waste"));
  assert.deepEqual(waste.notAccepted.map((chemical) => chemical.id), ["sodium-metal", "sodium-bicarbonate"]);
});

test("store add, remove, duplicate, unknown and version behavior", () => {
  const store = new BenchStore();
  assert.equal(store.snapshot().inventory.length, 6);
  assert.equal(store.version, 1);

  const added = store.addChemical("acetic-acid");
  assert.equal(added.ok, true);
  assert.equal(added.added, true);
  assert.equal(added.version, 2);
  assert.ok(added.inventory.some((chemical) => chemical.id === "acetic-acid"));

  const duplicate = store.addChemical("acetic-acid");
  assert.equal(duplicate.ok, true);
  assert.equal(duplicate.added, false);
  assert.equal(duplicate.alreadyPresent, true);
  assert.equal(duplicate.version, 2);
  assert.equal(duplicate.inventory.filter((chemical) => chemical.id === "acetic-acid").length, 1);

  const unknown = store.addChemical("unobtainium");
  assert.equal(unknown.ok, false);
  assert.equal(unknown.field, "id");
  assert.equal(store.version, 2);

  const absent = store.removeChemical("acetic-acid");
  assert.equal(absent.ok, true);
  assert.equal(absent.version, 3);
  assert.ok(!absent.inventory.some((chemical) => chemical.id === "acetic-acid"));

  const missing = store.removeChemical("acetic-acid");
  assert.equal(missing.ok, false);
  assert.equal(missing.field, "id");
  assert.equal(store.version, 3);
});

test("sample preset replaces inventory and clears labels", () => {
  const store = new BenchStore();
  store.generateStorageLabels();
  assert.ok(store.snapshot().labels.length > 0);
  const result = store.loadSampleBench("chlorine-hazard");
  assert.equal(result.ok, true);
  assert.deepEqual(result.inventory.map((chemical) => chemical.id), ["bleach", "hydrochloric-acid", "ammonia-solution"]);
  assert.equal(result.analysis.counts.danger, 3);
  assert.deepEqual(result.labels, []);
  assert.equal(store.loadSampleBench("nope").ok, false);
});

test("labels are generated, numbered, cleared on change and refused when empty", () => {
  const store = new BenchStore(["acetone", "bleach"]);
  const first = store.generateStorageLabels();
  assert.equal(first.ok, true);
  assert.equal(first.labelCount, 2);
  assert.deepEqual(first.labels.map((label) => label.code), ["BS-01-01", "BS-01-02"]);
  assert.equal(first.labels[0].zoneName, "Flammable cabinet");
  assert.match(first.labels[0].generatedOn, /^\d{4}-\d{2}-\d{2}$/);

  const second = store.generateStorageLabels();
  assert.deepEqual(second.labels.map((label) => label.code), ["BS-02-01", "BS-02-02"]);

  store.removeChemical("bleach");
  assert.deepEqual(store.snapshot().labels, []);

  store.removeChemical("acetone");
  const empty = store.generateStorageLabels();
  assert.equal(empty.ok, false);
  assert.match(empty.reason, /at least one chemical/i);
});

test("snapshots are copies and page facts expose the partner without secrets", () => {
  const store = new BenchStore(["acetone", "nitric-acid"]);
  const snapshot = store.snapshot();
  snapshot.inventory[0].name = "Changed";
  snapshot.analysis.pairs.length = 0;
  const fresh = store.snapshot();
  assert.notEqual(fresh.inventory[0].name, "Changed");
  assert.equal(fresh.analysis.pairs.length, 1);

  const facts = BenchStore.pageFacts({
    partnerLabel: "Harbor EHS Pickup",
    partnerUrl: "https://peer.example/",
    partnerNetworkUrl: "https://peer.example/harbor_ehs_pickup",
    demoNote: "Demo.",
  });
  assert.equal(facts.partnerNetworkUrl, "https://peer.example/harbor_ehs_pickup");
  assert.ok(facts.disclaimer.includes("EHS"));
  assert.ok(facts.sources.length >= 4);
  assert.ok(!JSON.stringify(facts).includes("sk-"));
});
