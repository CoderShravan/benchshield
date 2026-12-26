// Registers BenchShield's page operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
//
// Each action wraps a method on the running page (App.page) or the pure chemical data.
// Business rules live in js/bench-store.js and js/compatibility.js. Refusals return
// {ok: false, reason, field} before changing anything; unexpected failures throw.
import { App } from "./js/app.js";
import { ChemicalData } from "./js/chemical-data.js";

/**
 * Describes BenchShield's operations as actions the agents can call.
 */
class SiteActions {
  /**
   * Register every BenchShield action with the runtime.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.addChemicalAction());
    actions.register(SiteActions.removeChemicalAction());
    actions.register(SiteActions.loadSampleBenchAction());
    actions.register(SiteActions.generateLabelsAction());
  }

  /**
   * Describe the read action for the bench state and page facts.
   *
   * :return: The action definition.
   */
  static readStateAction() {
    return {
      name: "get_bench_state",
      description:
        "Read the whole BenchShield bench: inventory with hazard and waste-stream labels, flagged incompatible pairs with guidance and sources, storage zones, generated labels, the catalog ids, sample benches, today's date and page facts such as the Harbor EHS Pickup partner link. Call it before answering about the bench, and again in each turn that needs it: the visitor can also use the page.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: SiteActions.readState,
    };
  }

  /**
   * Return a fresh copy of the page state.
   *
   * :return: The page state as plain JSON data.
   */
  static readState() {
    return App.page.getState();
  }

  /**
   * Describe adding one catalog chemical to the visible bench.
   *
   * :return: The action definition.
   */
  static addChemicalAction() {
    return {
      name: "add_chemical",
      description:
        "Call it only when the visitor asks, with an id from website_get_bench_state. Add that catalog chemical to the visible bench and recompute risks, zones and labels. Adding one already present is a no-op. Returns the updated state or ok false with a reason. Does not look up chemicals outside the catalog.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id"],
        properties: {
          id: {
            type: "string",
            enum: ChemicalData.catalogIds(),
            description: "Chemical id from website_get_bench_state.catalog.",
          },
        },
      },
      execute: SiteActions.addChemical,
    };
  }

  /**
   * Add a chemical through the page's own method.
   *
   * :param args: The validated arguments with id.
   * :return: The updated state or a refusal.
   */
  static addChemical(args) {
    return App.page.addChemical(args.id);
  }

  /**
   * Describe removing one catalog chemical from the visible bench.
   *
   * :return: The action definition.
   */
  static removeChemicalAction() {
    return {
      name: "remove_chemical",
      description:
        "Call it only when the visitor asks, with an id from website_get_bench_state. Remove that chemical from the visible bench and recompute risks, zones and labels. Refuses with ok false when it is not on the bench. Returns the updated state.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id"],
        properties: {
          id: {
            type: "string",
            enum: ChemicalData.catalogIds(),
            description: "Chemical id from website_get_bench_state.inventory.",
          },
        },
      },
      execute: SiteActions.removeChemical,
    };
  }

  /**
   * Remove a chemical through the page's own method.
   *
   * :param args: The validated arguments with id.
   * :return: The updated state or a refusal.
   */
  static removeChemical(args) {
    return App.page.removeChemical(args.id);
  }

  /**
   * Describe replacing the bench with a sample bench.
   *
   * :return: The action definition.
   */
  static loadSampleBenchAction() {
    return {
      name: "load_sample_bench",
      description:
        "Call it only when the visitor asks to load, reset or try a sample bench. Replace the visible inventory with the named sample preset from website_get_bench_state and recompute risks, zones and labels. Returns the updated state, or ok false with a reason.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["preset"],
        properties: {
          preset: {
            type: "string",
            enum: ChemicalData.presetIds(),
            description: "Sample preset id from website_get_bench_state.presets.",
          },
        },
      },
      execute: SiteActions.loadSampleBench,
    };
  }

  /**
   * Load a sample bench through the page's own method.
   *
   * :param args: The validated arguments with preset.
   * :return: The updated state or a refusal.
   */
  static loadSampleBench(args) {
    return App.page.loadSampleBench(args.preset);
  }

  /**
   * Describe generating printable storage labels.
   *
   * :return: The action definition.
   */
  static generateLabelsAction() {
    return {
      name: "generate_storage_labels",
      description:
        "Call it only when the visitor asks for labels or a printable storage sheet. Generate a labelled card for every chemical on the visible bench with its storage zone, hazard group and hazard text, and show the sheet in the page. Refuses when the bench is empty. Returns the labels and the updated state.",
      effect: "write",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: SiteActions.generateLabels,
    };
  }

  /**
   * Generate labels through the page's own method.
   *
   * :return: The updated state with labels, or a refusal.
   */
  static generateLabels() {
    return App.page.generateLabels();
  }
}

// The runtime calls the module's registerActions export.
export const registerActions = SiteActions.registerActions;
