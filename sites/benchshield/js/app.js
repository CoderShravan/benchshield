// Starts the BenchShield page and renders the running bench state.
//
// App.page is the single running page. The page's own buttons, the assistant actions
// in site-actions.js and the tests all call the same methods on this object.

import { BenchStore } from "./bench-store.js";
import { ChemicalData, SOURCES } from "./chemical-data.js";
import { SITE_CONFIG } from "./site-config.js";
import { make } from "./page-dom.js";

/**
 * Creates the running page when the module loads.
 */
export class App {
  static page = null;

  /**
   * Start the page from the document the site is loaded in.
   *
   * :param doc: The browser document, or the test document stand-in.
   * :return: The running BenchPage.
   */
  static start(doc) {
    const page = new BenchPage(doc, new BenchStore(), SITE_CONFIG);
    page.start();
    return page;
  }
}

/**
 * The BenchShield page: binds controls and renders the bench from a BenchStore.
 */
class BenchPage {
  /**
   * The element ids this page needs. A missing id fails fast.
   */
  static ELEMENTS = [
    "stat-chemicals",
    "stat-danger",
    "stat-caution",
    "chemical-select",
    "add-chemical",
    "preset-select",
    "load-preset",
    "bench-message",
    "inventory-list",
    "compatibility-panel",
    "zone-grid",
    "generate-labels",
    "print-labels",
    "label-panel",
    "label-count",
    "partner-link",
    "partner-host",
  ];

  /**
   * @param doc: The document.
   * @param store: The bench store.
   * @param config: The site configuration with partner links.
   */
  constructor(doc, store, config) {
    this.doc = doc;
    this.store = store;
    this.config = config;
    this.el = {};
    for (const id of BenchPage.ELEMENTS) {
      this.el[id] = doc.getElementById(id);
    }
  }

  /**
   * Fill the selects, bind the page's buttons and draw the first view.
   */
  start() {
    this.fillChemicalSelect();
    this.fillPresetSelect();
    this.el["partner-link"].setAttribute("href", this.config.partnerUrl);
    this.el["partner-link"].textContent = `Open ${this.config.partnerLabel}`;
    this.el["partner-host"].textContent = new URL(this.config.partnerUrl).host;

    this.el["add-chemical"].addEventListener("click", () => {
      const select = this.el["chemical-select"];
      const result = this.addChemical(select.value);
      if (result.ok) {
        select.value = "";
      }
    });
    this.el["load-preset"].addEventListener("click", () => {
      const select = this.el["preset-select"];
      const result = this.loadSampleBench(select.value);
      if (result.ok) {
        select.value = "";
      }
    });
    this.el["generate-labels"].addEventListener("click", () => this.generateLabels());
    this.el["print-labels"].addEventListener("click", () => {
      if (typeof window !== "undefined" && typeof window.print === "function") {
        window.print();
      }
    });
    this.render();
  }

  /**
   * Fill the chemical dropdown from the catalog.
   */
  fillChemicalSelect() {
    const select = this.el["chemical-select"];
    const options = [make(this.doc, "option", { value: "", text: "Choose a chemical..." })];
    for (const chemical of ChemicalData.catalog()) {
      options.push(
        make(this.doc, "option", {
          value: chemical.id,
          text: `${chemical.name} - ${chemical.groupLabel}`,
        }),
      );
    }
    select.append(...options);
  }

  /**
   * Fill the sample-bench dropdown from the presets.
   */
  fillPresetSelect() {
    const select = this.el["preset-select"];
    const options = [make(this.doc, "option", { value: "", text: "Load a sample bench..." })];
    for (const preset of ChemicalData.presets()) {
      options.push(make(this.doc, "option", { value: preset.id, text: preset.name }));
    }
    select.append(...options);
  }

  /**
   * Return a fresh copy of the page state for the assistant and tests.
   *
   * :return: The state as plain JSON data.
   */
  getState() {
    return {
      ...this.store.snapshot(),
      catalog: ChemicalData.catalog(),
      presets: ChemicalData.presets(),
      pageFacts: BenchStore.pageFacts(this.config),
    };
  }

  /**
   * Record a page notice without moving focus.
   *
   * :param text: The message.
   * :param isError: True for a refusal or failure.
   */
  setMessage(text, isError) {
    const node = this.el["bench-message"];
    node.textContent = text;
    node.className = isError ? "notice notice-error" : "notice notice-ok";
    node.hidden = !text;
  }

  /**
   * Show a store result's message and redraw after a change.
   *
   * :param result: The store result.
   * :return: The same result.
   */
  showResult(result) {
    if (!result.ok) {
      this.setMessage(result.reason, true);
      return result;
    }
    this.setMessage(result.message, false);
    this.render();
    return result;
  }

  /**
   * Add one chemical through the store and redraw on success.
   *
   * :param id: The catalog chemical id.
   * :return: The store result, with the updated state when ok.
   */
  addChemical(id) {
    return this.showResult(this.store.addChemical(id));
  }

  /**
   * Remove one chemical through the store and redraw on success.
   *
   * :param id: The catalog chemical id.
   * :return: The store result, with the updated state when ok.
   */
  removeChemical(id) {
    return this.showResult(this.store.removeChemical(id));
  }

  /**
   * Replace the bench with one sample preset and redraw on success.
   *
   * :param presetId: The sample preset id.
   * :return: The store result, with the updated state when ok.
   */
  loadSampleBench(presetId) {
    return this.showResult(this.store.loadSampleBench(presetId));
  }

  /**
   * Generate storage labels for the current bench and redraw on success.
   *
   * :return: The store result, with the updated state when ok.
   */
  generateLabels() {
    return this.showResult(this.store.generateStorageLabels());
  }

  /**
   * Draw every bench panel from the current store snapshot.
   */
  render() {
    const state = this.store.snapshot();
    this.el["stat-chemicals"].textContent = String(state.analysis.counts.chemicals);
    this.el["stat-danger"].textContent = String(state.analysis.counts.danger);
    this.el["stat-caution"].textContent = String(state.analysis.counts.caution);
    this.renderInventory(state.inventory);
    this.renderRisks(state);
    this.renderZones(state.analysis.zones);
    this.renderLabels(state.labels, state.inventory.length);
  }

  /**
   * Draw the inventory rows with their remove buttons.
   *
   * :param inventory: The described chemicals on the bench.
   */
  renderInventory(inventory) {
    const list = this.el["inventory-list"];
    if (inventory.length === 0) {
      list.replaceChildren(
        make(this.doc, "li", { class: "empty-state" }, [
          make(this.doc, "p", { text: "Your bench is empty. Add a chemical from the list or load a sample bench to see its risks and storage plan." }),
        ]),
      );
      return;
    }
    const rows = inventory.map((chemical) => {
      const remove = make(this.doc, "button", {
        class: "button button-quiet",
        type: "button",
        "aria-label": `Remove ${chemical.name}`,
        text: "Remove",
        onclick: () => this.removeChemical(chemical.id),
      });
      return make(this.doc, "li", { class: "chem-row" }, [
        make(this.doc, "div", { class: "chem-main" }, [
          make(this.doc, "span", { class: "chem-name", text: chemical.name }),
          make(this.doc, "span", { class: "chem-formula", text: chemical.formula }),
        ]),
        make(this.doc, "div", { class: "chem-meta" }, [
          make(this.doc, "span", { class: `chip chip-${chemical.group}`, text: chemical.groupLabel }),
          make(this.doc, "p", { class: "chem-hazard", text: chemical.hazard }),
        ]),
        remove,
      ]);
    });
    list.replaceChildren(...rows);
  }

  /**
   * Draw the flagged pairs, or the empty and all-clear states.
   *
   * :param state: The store snapshot.
   */
  renderRisks(state) {
    const panel = this.el["compatibility-panel"];
    const pairs = state.analysis.pairs;
    if (state.inventory.length === 0) {
      panel.replaceChildren(
        make(this.doc, "div", { class: "empty-state" }, [
          make(this.doc, "p", { text: "Nothing to check yet. Add at least two chemicals to see flagged pairs." }),
        ]),
      );
      return;
    }
    if (pairs.length === 0) {
      panel.replaceChildren(
        make(this.doc, "div", { class: "empty-state empty-clear" }, [
          make(this.doc, "p", { class: "empty-title", text: "No flagged pair in this set." }),
          make(this.doc, "p", {
            text: "That only means none of the encoded rules matched these chemicals. It is not proof the bench is safe: check every SDS and your EHS rules.",
          }),
        ]),
      );
      return;
    }
    const sourceTitles = new Map(SOURCES.map((source) => [source.id, source.title]));
    const cards = pairs.map((pair) => {
      const sources = pair.sourceIds.map((id) => sourceTitles.get(id) || id).join("; ");
      return make(this.doc, "article", { class: `risk-card risk-${pair.level}` }, [
        make(this.doc, "div", { class: "risk-head" }, [
          make(this.doc, "span", { class: `risk-badge risk-badge-${pair.level}`, text: pair.level === "danger" ? "DANGER" : "CAUTION" }),
          make(this.doc, "h3", { class: "risk-title", text: pair.title }),
        ]),
        make(this.doc, "p", { class: "risk-pair", text: `${pair.a.name} + ${pair.b.name}` }),
        make(this.doc, "p", { class: "risk-guidance", text: pair.guidance }),
        make(this.doc, "p", { class: "risk-source", text: `Sources: ${sources}` }),
      ]);
    });
    panel.replaceChildren(...cards);
  }

  /**
   * Draw the storage-zone plan cards.
   *
   * :param zones: Non-empty zones from the engine.
   */
  renderZones(zones) {
    const grid = this.el["zone-grid"];
    if (zones.length === 0) {
      grid.replaceChildren(
        make(this.doc, "div", { class: "empty-state" }, [
          make(this.doc, "p", { text: "Storage zones appear here once the bench has chemicals." }),
        ]),
      );
      return;
    }
    const cards = zones.map((zone) => {
      const items = zone.chemicalNames.map((name) => make(this.doc, "li", { text: name }));
      return make(this.doc, "article", { class: `zone-card tone-${zone.tone}` }, [
        make(this.doc, "span", { class: "zone-sign", text: zone.sign }),
        make(this.doc, "h3", { class: "zone-name", text: zone.name }),
        make(this.doc, "p", { class: "zone-guidance", text: zone.guidance }),
        make(this.doc, "ul", { class: "zone-list" }, items),
      ]);
    });
    grid.replaceChildren(...cards);
  }

  /**
   * Draw the generated label sheet preview.
   *
   * :param labels: Generated labels, or an empty list.
   * :param benchSize: Number of chemicals on the bench.
   */
  renderLabels(labels, benchSize) {
    const panel = this.el["label-panel"];
    const hasLabels = labels.length > 0;
    this.el["print-labels"].disabled = !hasLabels;
    this.el["label-count"].textContent = hasLabels ? `${labels.length} label${labels.length === 1 ? "" : "s"} ready` : "No labels generated yet";
    if (!hasLabels) {
      panel.replaceChildren(
        make(this.doc, "div", { class: "empty-state" }, [
          make(this.doc, "p", {
            text: benchSize === 0
              ? "Add chemicals first, then generate storage labels."
              : "Generate storage labels to get a printable card for each chemical with its zone and hazard group.",
          }),
        ]),
      );
      return;
    }
    const cards = labels.map((label) =>
      make(this.doc, "article", { class: "label-card" }, [
        make(this.doc, "div", { class: "label-top" }, [
          make(this.doc, "span", { class: "label-code", text: label.code }),
          make(this.doc, "span", { class: "label-zone", text: label.zoneName }),
        ]),
        make(this.doc, "h3", { class: "label-name", text: label.name }),
        make(this.doc, "p", { class: "label-formula", text: label.formula }),
        make(this.doc, "p", { class: "label-group", text: label.groupLabel }),
        make(this.doc, "p", { class: "label-hazard", text: label.hazard }),
        make(this.doc, "p", { class: "label-foot", text: `BenchShield demo label - ${label.generatedOn}` }),
      ]),
    );
    panel.replaceChildren(...cards);
  }
}

App.page = App.start(document);
