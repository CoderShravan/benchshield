// Registers Harbor EHS Pickup's page operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
//
// This module registers the local read for visitors on this page. The three bridge
// actions (list_accepted_streams, list_pickup_windows and request_pickup) live in
// bridge/bridge-actions.js and are offered only when the BenchShield partner calls.
import { App } from "./js/app.js";

/**
 * Describes Harbor EHS Pickup's page operations as actions the agents can call.
 */
class SiteActions {
  /**
   * Register the local pickup page action with the runtime.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
  }

  /**
   * Describe the read action for the pickup page state and page facts.
   *
   * :return: The action definition.
   */
  static readStateAction() {
    return {
      name: "get_pickup_state",
      description:
        "Read the Harbor EHS Pickup page state: accepted waste streams with container rules, the next four demo pickup windows with ids, limits, today's date, demo terms, sources and page facts such as the BenchShield caller link. Changes nothing. Call it before answering about accepted waste or pickup windows on this page.",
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
}

// The runtime calls the module's registerActions export.
export const registerActions = SiteActions.registerActions;
