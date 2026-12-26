// The running bench state for one visitor tab: inventory, labels and version.
//
// Pure state and rules, with no DOM and no model calls. The page, the actions and the
// tests share this class.

import { ChemicalData, CHEMICAL_PRESETS, SOURCES } from "./chemical-data.js";
import { Compatibility } from "./compatibility.js";

export class BenchStore {
  /**
   * Create a bench, starting with the first sample preset so the page is useful at once.
   *
   * :param initialIds: Optional starting chemical ids. Defaults to the first preset.
   */
  constructor(initialIds = CHEMICAL_PRESETS[0].chemicalIds) {
    this.ids = [];
    for (const id of initialIds) {
      if (ChemicalData.find(id) && !this.ids.includes(id)) {
        this.ids.push(id);
      }
    }
    this.version = 1;
    this.labels = [];
    this.labelRun = 0;
  }

  /**
   * Return a plain snapshot of the bench state and its analysis.
   *
   * :return: The snapshot.
   */
  snapshot() {
    const analysis = Compatibility.analyze(this.ids);
    return {
      version: this.version,
      inventory: analysis.chemicals,
      analysis: {
        pairs: analysis.pairs,
        counts: analysis.counts,
        zones: analysis.zones,
        sources: analysis.sources,
      },
      waste: Compatibility.wasteSummary(analysis.chemicals),
      labels: this.labels.map((label) => ({ ...label })),
      labelRun: this.labelRun,
      today: BenchStore.today(),
    };
  }

  /**
   * Today's date as YYYY-MM-DD and as a weekday label, from the visitor's clock.
   *
   * :return: The date facts.
   */
  static today() {
    const now = new Date();
    const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const label = now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
    return { iso, label };
  }

  /**
   * Add one catalog chemical to the bench. Adding one already present is a no-op.
   *
   * :param id: The chemical id from the catalog.
   * :return: The updated snapshot and what happened, or ok false with a reason.
   */
  addChemical(id) {
    const chemical = ChemicalData.find(id);
    if (!chemical) {
      return { ok: false, reason: `"${String(id)}" is not in the BenchShield catalog.`, field: "id" };
    }
    if (this.ids.includes(id)) {
      return {
        ok: true,
        added: false,
        alreadyPresent: true,
        message: `${chemical.name} is already on the bench.`,
        ...this.snapshot(),
      };
    }
    this.ids.push(id);
    this.version += 1;
    this.labels = [];
    return {
      ok: true,
      added: true,
      message: `${chemical.name} was added to the bench. Labels need to be generated again.`,
      ...this.snapshot(),
    };
  }

  /**
   * Remove one catalog chemical from the bench.
   *
   * :param id: The chemical id.
   * :return: The updated snapshot, or ok false with a reason.
   */
  removeChemical(id) {
    const chemical = ChemicalData.find(id);
    if (!chemical) {
      return { ok: false, reason: `"${String(id)}" is not in the BenchShield catalog.`, field: "id" };
    }
    if (!this.ids.includes(id)) {
      return { ok: false, reason: `${chemical.name} is not on the bench, so it cannot be removed.`, field: "id" };
    }
    this.ids = this.ids.filter((present) => present !== id);
    this.version += 1;
    this.labels = [];
    return {
      ok: true,
      removed: true,
      message: `${chemical.name} was removed from the bench. Labels need to be generated again.`,
      ...this.snapshot(),
    };
  }

  /**
   * Replace the bench with one of the sample benches.
   *
   * :param presetId: The preset id.
   * :return: The updated snapshot, or ok false with a reason.
   */
  loadSampleBench(presetId) {
    const preset = ChemicalData.findPreset(presetId);
    if (!preset) {
      return { ok: false, reason: `"${String(presetId)}" is not a sample bench.`, field: "preset" };
    }
    this.ids = [...preset.chemicalIds];
    this.version += 1;
    this.labels = [];
    return {
      ok: true,
      loaded: true,
      preset: preset.id,
      message: `Loaded the "${preset.name}" sample bench.`,
      ...this.snapshot(),
    };
  }

  /**
   * Build a printable label sheet for the current bench. Undoable by generating again.
   *
   * :return: The snapshot with the new labels, or ok false when the bench is empty.
   */
  generateStorageLabels() {
    if (this.ids.length === 0) {
      return { ok: false, reason: "Add at least one chemical before generating storage labels." };
    }
    const analysis = Compatibility.analyze(this.ids);
    this.labelRun += 1;
    const run = String(this.labelRun).padStart(2, "0");
    this.labels = analysis.chemicals.map((chemical, index) => ({
      code: `BS-${run}-${String(index + 1).padStart(2, "0")}`,
      chemicalId: chemical.id,
      name: chemical.name,
      formula: chemical.formula,
      groupLabel: chemical.groupLabel,
      zoneName: chemical.zoneName,
      hazard: chemical.hazard,
      generatedOn: BenchStore.today().iso,
    }));
    return {
      ok: true,
      generated: true,
      labelCount: this.labels.length,
      message: `Generated ${this.labels.length} storage label(s).`,
      ...this.snapshot(),
    };
  }

  /**
   * Describe the page facts that the read action gives the agent.
   *
   * :param config: Site configuration with partner link and labels.
   * :return: The page facts.
   */
  static pageFacts(config) {
    return {
      partnerLabel: config.partnerLabel,
      partnerUrl: config.partnerUrl,
      partnerNetworkUrl: config.partnerNetworkUrl,
      partnerCallNote:
        "Waste pickup is scheduled by asking the Harbor EHS Pickup partner network. Its request form opens in Harbor EHS Pickup's own window, where the visitor confirms and types their own contact details.",
      sources: SOURCES.map((source) => ({ ...source })),
      demoNote: config.demoNote,
      disclaimer:
        "BenchShield is an educational demo. Its compatibility rules cover a small catalog and do not replace supplier SDS documents, your institution's EHS rules or emergency advice.",
      emergencyNote:
        "If someone is exposed or a mixture releases gas, leave the area, call emergency services and contact your local poison control centre. This site cannot give medical advice.",
      capabilities: [
        "Read the bench inventory, compatibility findings and storage plan.",
        "Add or remove catalog chemicals and load a sample bench.",
        "Generate printable storage labels for the current bench.",
        "Ask Harbor EHS Pickup to schedule a demo waste pickup after the visitor agrees and confirms in the partner's window.",
      ],
      cannotDo: [
        "Look up full SDS documents or identify unknown chemicals from a photo or formula.",
        "Replace an EHS risk assessment, give medical advice or handle an emergency.",
        "Buy chemicals, arrange disposal outside the demo Harbor EHS Pickup partner, or keep data after the tab closes.",
      ],
    };
  }
}
