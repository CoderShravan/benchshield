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
    "bench-summary",
    "risk-summary",
    "chemical-select",
    "add-chemical",
    "preset-chips",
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
    "preview-rule",
    "preview-title",
    "preview-pair",
    "preview-guidance",
    "preview-level",
    "preview-sources",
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
    this.fillPresetChips();
    this.el["partner-link"].setAttribute("href", this.config.partnerUrl);
    this.el["partner-host"].textContent = new URL(this.config.partnerUrl).host;

    this.el["add-chemical"].addEventListener("click", () => {
      const select = this.el["chemical-select"];
      const result = this.addChemical(select.value);
      if (result.ok) {
        select.value = "";
      }
    });
    this.el["generate-labels"].addEventListener("click", () => {
      this.generateLabels();
    });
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
   * Fill the one-click sample bench buttons.
   */
  fillPresetChips() {
    const chips = ChemicalData.presets().map((preset) =>
      make(this.doc, "button", {
        class: "preset-chip",
        type: "button",
        title: preset.description,
        text: preset.name,
        onclick: () => this.loadSampleBench(preset.id),
      }),
    );
    this.el["preset-chips"].replaceChildren(...chips);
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
   * Give a count a readable noun.
   *
   * :param count: The number.
   * :param word: The singular noun.
   * :return: Such as "3 zones" or "1 zone".
   */
  static plural(count, word) {
    return `${count} ${word}${count === 1 ? "" : "s"}`;
  }

  /**
   * Draw every bench panel from the current store snapshot.
   */
  render() {
    const state = this.store.snapshot();
    const { counts, zones } = state.analysis;
    this.el["stat-chemicals"].textContent = String(counts.chemicals);
    this.el["stat-danger"].textContent = String(counts.danger);
    this.el["stat-caution"].textContent = String(counts.caution);
    this.el["bench-summary"].textContent = counts.chemicals === 0
      ? "Empty bench"
      : `${BenchPage.plural(counts.chemicals, "chemical")} \u00b7 ${BenchPage.plural(zones.length, "zone")}`;
    this.el["risk-summary"].textContent = counts.chemicals === 0
      ? "\u2014"
      : counts.flaggedPairs === 0
        ? "No flagged pairs"
        : `${counts.danger} danger \u00b7 ${counts.caution} caution`;
    this.renderPreview(state);
    this.renderInventory(state.inventory);
    this.renderRisks(state);
    this.renderZones(state.analysis.zones);
    this.renderLabels(state.labels, state.inventory.length);
  }

  /**
   * Show the first finding (danger before caution) in the hero preview inside the
   * hazard label frame, or a plain empty/no-finding state that never calls a bench safe.
   *
   * :param state: The store snapshot.
   */
  renderPreview(state) {
    const panel = this.el["preview-title"];
    const top = state.analysis.pairs[0];
    if (state.inventory.length === 0) {
      this.el["preview-rule"].textContent = "preview";
      this.el["preview-title"].textContent = "No chemicals on the bench";
      this.el["preview-pair"].textContent = "Add chemicals to see interactions.";
      this.el["preview-guidance"].textContent = "The first flagged pair for the current bench appears here as you add chemicals.";
      this.el["preview-level"].textContent = "Preview";
      this.el["preview-level"].className = "severity severity-neutral";
      this.el["preview-sources"].textContent = "Encoded rules for 19 chemicals";
      return;
    }
    if (!top) {
      this.el["preview-rule"].textContent = "no rule";
      this.el["preview-title"].textContent = "No flagged pair in this set";
      this.el["preview-pair"].textContent = "None of the encoded rules matched.";
      this.el["preview-guidance"].textContent = "This does not mean the bench is safe. Check every SDS and your EHS rules.";
      this.el["preview-level"].textContent = "None flagged";
      this.el["preview-level"].className = "severity severity-neutral";
      this.el["preview-sources"].textContent = "Encoded rules only; not a full risk assessment";
      return;
    }
    const titles = new Map(SOURCES.map((source) => [source.id, source.title]));
    this.el["preview-rule"].textContent = top.code;
    this.el["preview-title"].textContent = top.title;
    this.el["preview-pair"].textContent = `${top.a.name} + ${top.b.name}`;
    this.el["preview-guidance"].textContent = top.guidance;
    this.el["preview-level"].textContent = top.level === "danger" ? "Danger" : "Caution";
    this.el["preview-level"].className = `severity severity-${top.level}`;
    this.el["preview-sources"].textContent = `Sources: ${top.sourceIds.map((id) => titles.get(id) || id).join("; ")}`;
    panel.dataset.level = top.level;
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
        make(this.doc, "div", { class: "chem-info" }, [
          make(this.doc, "div", { class: "chem-main" }, [
            make(this.doc, "span", { class: "chem-name", text: chemical.name }),
            make(this.doc, "span", { class: "chem-formula", text: chemical.formula }),
          ]),
          make(this.doc, "div", { class: "chem-meta" }, [
            make(this.doc, "span", { class: `chip chip-${chemical.group}`, text: chemical.groupLabel }),
            make(this.doc, "p", { class: "chem-hazard", text: chemical.hazard }),
          ]),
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
    const rows = pairs.map((pair) => {
      const sources = pair.sourceIds.map((id) => sourceTitles.get(id) || id).join("; ");
      const icon = pair.level === "danger"
        ? make(this.doc, "svg", { class: "finding-icon", viewBox: "0 0 20 20", "aria-hidden": "true", focusable: "false" }, [
          make(this.doc, "path", { d: "M6 1h8l5 5v8l-5 5H6l-5-5V6z", fill: "currentColor" }),
          make(this.doc, "path", { d: "M10 5v6", fill: "none", stroke: "#fff", "stroke-width": "2", "stroke-linecap": "round" }),
          make(this.doc, "circle", { cx: "10", cy: "14", r: "1.2", fill: "#fff" }),
        ])
        : make(this.doc, "svg", { class: "finding-icon", viewBox: "0 0 20 20", "aria-hidden": "true", focusable: "false" }, [
          make(this.doc, "path", { d: "M10 1.5 19 18H1z", fill: "currentColor" }),
          make(this.doc, "path", { d: "M10 7v5", fill: "none", stroke: "#fff", "stroke-width": "2", "stroke-linecap": "round" }),
          make(this.doc, "circle", { cx: "10", cy: "15", r: "1.1", fill: "#fff" }),
        ]);
      return make(this.doc, "article", { class: `risk-row risk-${pair.level}` }, [
        make(this.doc, "div", { class: "risk-head" }, [
          icon,
          make(this.doc, "span", { class: `risk-badge risk-badge-${pair.level}`, text: pair.level === "danger" ? "Danger" : "Caution" }),
          make(this.doc, "h3", { class: "risk-title", text: pair.title }),
        ]),
        make(this.doc, "p", { class: "risk-pair", text: `${pair.a.name} + ${pair.b.name}` }),
        make(this.doc, "p", { class: "risk-guidance", text: pair.guidance }),
        make(this.doc, "p", { class: "risk-source", text: `Sources: ${sources}` }),
      ]);
    });
    panel.replaceChildren(...rows);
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
        make(this.doc, "div", { class: "empty-state empty-state-dark" }, [
          make(this.doc, "p", { text: "Storage zones appear here once the bench has chemicals." }),
        ]),
      );
      return;
    }
    const cards = zones.map((zone) => {
      const items = zone.chemicalNames.map((name) => make(this.doc, "li", { text: name }));
      return make(this.doc, "article", { class: `zone-card tone-${zone.tone}` }, [
        make(this.doc, "div", { class: "zone-top" }, [
          make(this.doc, "span", { class: "zone-sign", text: zone.sign }),
        ]),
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
   * @param benchSize: Number of chemicals on the bench.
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
        make(this.doc, "div", { class: "label-bottom" }, [
          make(this.doc, "span", { class: "label-barcode", "aria-hidden": "true" }),
          make(this.doc, "span", { class: "label-foot", text: `BenchShield demo label \u00b7 ${label.generatedOn}` }),
        ]),
      ]),
    );
    panel.replaceChildren(...cards);
  }
}

App.page = App.start(document);
