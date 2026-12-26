// The actions Harbor EHS Pickup shares with the BenchShield partner through its bridge.
// bridge/agent-manifest.json loads this module in the bridge frame, which has no page.
//
// The two reads return public stream and window facts. The one write, request_pickup,
// opens this site's pickup window (pickup-window.js) so the visitor confirms and types
// their own details on this origin. Reads and the write are shared only with the
// configured BenchShield origin.

import { PickupSchedule } from "../js/pickup-schedule.js";
import { LIMITS, STREAM_NOT_ACCEPTED, WasteData } from "../js/waste-data.js";
import { SITE_CONFIG } from "../js/site-config.js";
import { PickupWindow } from "./pickup-window.js";

/**
 * Shares Harbor EHS Pickup's accepted streams, pickup windows and request window.
 */
class BridgeActions {
  /**
   * The exact origin allowed to call these shared actions: BenchShield.
   */
  static CALLERS = [SITE_CONFIG.callerUrl.replace(/\/$/, "")];

  /**
   * Register the shared reads and the pickup write with the bridge's registry.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(BridgeActions.acceptedStreamsAction());
    actions.register(BridgeActions.pickupWindowsAction());
    actions.register(PickupWindow.definition());
  }

  /**
   * Describe the shared read of accepted waste streams.
   *
   * :return: The action definition.
   */
  static acceptedStreamsAction() {
    return {
      name: "list_accepted_streams",
      description:
        "List the waste streams Harbor EHS Pickup accepts in a demo pickup, each with an id, examples, container rule and keep-separate notes, plus the container limit. Changes nothing. Call it before website_request_pickup to choose valid stream ids.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: BridgeActions.listAcceptedStreams,
    };
  }

  /**
   * Return the accepted streams and limits.
   *
   * :return: The streams, limits and unaccepted note.
   */
  static listAcceptedStreams() {
    return {
      streams: WasteData.list(),
      limits: { ...LIMITS },
      notAccepted: { ...STREAM_NOT_ACCEPTED },
    };
  }

  /**
   * Describe the shared read of upcoming demo pickup windows.
   *
   * :return: The action definition.
   */
  static pickupWindowsAction() {
    return {
      name: "list_pickup_windows",
      description:
        "List the next four demo pickup windows with ids, dates, weekdays, times, location and open slots, and today's date. Changes nothing. Call it before website_request_pickup and use one of its window ids.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: BridgeActions.listPickupWindows,
    };
  }

  /**
   * Return today and the upcoming windows from the visitor's clock.
   *
   * :return: Today and the windows.
   */
  static listPickupWindows() {
    const now = new Date();
    return {
      today: PickupSchedule.today(now),
      windows: PickupSchedule.upcoming(now),
    };
  }
}

// The bridge calls the module's registerActions export.
export const registerActions = BridgeActions.registerActions;
