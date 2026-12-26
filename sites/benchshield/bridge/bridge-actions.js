// The reads BenchShield shares with other agent sites through its action bridge.
// bridge/agent-manifest.json loads this module in the bridge frame, which has no page.
// Both reads return only public catalog and encoded-rule facts, so they are shared with
// every caller origin ("*").
import { ChemicalData } from "../js/chemical-data.js";
import { Compatibility } from "../js/compatibility.js";

/**
 * Shares the public catalog, and the deterministic compatibility check, with callers.
 */
class BridgeActions {
  /**
   * Every site on the web. These reads return only public facts from the published files.
   */
  static EVERY_SITE = ["*"];

  /**
   * Register the shared reads with the bridge's registry.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(BridgeActions.listChemicalsAction());
    actions.register(BridgeActions.checkCompatibilityAction());
  }

  /**
   * Describe the shared read of the public chemical catalog.
   *
   * :return: The action definition.
   */
  static listChemicalsAction() {
    return {
      name: "list_bench_chemicals",
      description:
        "List the chemicals in the BenchShield public catalog with their ids, storage groups and waste streams. Changes nothing. Call it before website_check_compatibility to get valid chemical ids.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: BridgeActions.listChemicals,
    };
  }

  /**
   * Return the public catalog.
   *
   * :return: The catalog and the sources behind the rules.
   */
  static listChemicals() {
    return {
      catalog: ChemicalData.catalog().map((chemical) => ({
        id: chemical.id,
        name: chemical.name,
        formula: chemical.formula,
        group: chemical.group,
        groupLabel: chemical.groupLabel,
        hazard: chemical.hazard,
        wasteStream: chemical.wasteStream,
        wasteStreamLabel: chemical.wasteStreamLabel,
      })),
      note: "BenchShield is a small teaching catalog; this is not a complete chemical inventory.",
    };
  }

  /**
   * Describe the shared deterministic compatibility check.
   *
   * :return: The action definition.
   */
  static checkCompatibilityAction() {
    return {
      name: "check_compatibility",
      description:
        "Check a list of catalog chemical ids with BenchShield's encoded segregation rules. Changes nothing. Returns flagged pairs with danger or caution guidance, sources and a storage-zone plan. Use ids from website_list_bench_chemicals. It does not look up unknown chemicals or replace an SDS review.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["chemicalIds"],
        properties: {
          chemicalIds: {
            type: "array",
            minItems: 2,
            maxItems: 14,
            items: {
              type: "string",
              enum: ChemicalData.catalogIds(),
            },
            description: "Catalog chemical ids to check together, each once.",
          },
        },
      },
      execute: BridgeActions.checkCompatibility,
    };
  }

  /**
   * Run the deterministic engine for a list of chemical ids.
   *
   * :param args: The validated arguments with chemicalIds.
   * :return: The compatibility analysis, or ok false with a reason.
   */
  static checkCompatibility(args) {
    return Compatibility.analyze(args.chemicalIds);
  }
}

// The bridge calls the module's registerActions export.
export const registerActions = BridgeActions.registerActions;
