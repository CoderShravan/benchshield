// The pickup-request rules and in-window store for Harbor EHS Pickup.
//
// Pure state and validation with no DOM, so the page, the partner window and the tests
// share one set of rules. A static site has no server: the store exists only for the
// open window and nothing is sent to a real EHS office.

import {
  MAX_CONTAINERS,
  MAX_LITRES_PER_CONTAINER,
  STREAM_NOT_ACCEPTED,
  WasteData,
} from "./waste-data.js";
import { PickupSchedule } from "./pickup-schedule.js";

const REFERENCE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export class PickupStore {
  /**
   * @param now: The clock used to work out pickup windows. Defaults to now.
   */
  constructor(now = new Date()) {
    this.now = now;
  }

  /**
   * List the accepted streams.
   *
   * :return: Fresh copies of the stream entries.
   */
  streams() {
    return WasteData.list();
  }

  /**
   * List the upcoming pickup windows.
   *
   * :return: The windows.
   */
  windows() {
    return PickupSchedule.upcoming(this.now);
  }

  /**
   * Return the first problem with a pickup request, or null when it is valid.
   *
   * :param args: streams, containerCount, totalLitres and windowId.
   * :return: A plain reason, or null.
   */
  problem(args) {
    if (!args || typeof args !== "object") {
      return "Send a pickup request with streams, containerCount, totalLitres and windowId.";
    }
    if (!Array.isArray(args.streams) || args.streams.length === 0) {
      return "Choose at least one accepted waste stream.";
    }
    const seen = new Set();
    for (const streamId of args.streams) {
      if (typeof streamId !== "string" || !WasteData.find(streamId)) {
        const label = streamId === STREAM_NOT_ACCEPTED.id
          ? "water-reactive metals and other unaccepted waste"
          : `"${String(streamId)}"`;
        return `${label} cannot go in the standard pickup. Contact the EHS office for a separate assessment.`;
      }
      if (seen.has(streamId)) {
        return `The stream "${streamId}" is listed twice. List each stream once.`;
      }
      seen.add(streamId);
    }
    if (!Number.isInteger(args.containerCount) || args.containerCount < 1 || args.containerCount > MAX_CONTAINERS) {
      return `Container count must be a whole number from 1 to ${MAX_CONTAINERS}.`;
    }
    if (args.containerCount < args.streams.length) {
      return `Use at least one container per waste stream: ${args.streams.length} streams need at least ${args.streams.length} containers.`;
    }
    if (typeof args.totalLitres !== "number" || !Number.isFinite(args.totalLitres) || args.totalLitres <= 0) {
      return "Total litres must be a number greater than 0.";
    }
    const capacity = MAX_LITRES_PER_CONTAINER * args.containerCount;
    if (args.totalLitres > capacity) {
      return `Total volume ${args.totalLitres} L is more than ${capacity} L for ${args.containerCount} container(s) at ${MAX_LITRES_PER_CONTAINER} L each. Add containers or split the pickup.`;
    }
    if (typeof args.windowId !== "string" || args.windowId.length === 0) {
      return "Choose one of the upcoming pickup windows from website_list_pickup_windows.";
    }
    if (!PickupSchedule.find(args.windowId, this.now)) {
      return "That pickup window is no longer available. Choose one of the upcoming windows from website_list_pickup_windows.";
    }
    return null;
  }

  /**
   * Validate the visitor's own details, together with the request, for the window form.
   *
   * :param args: The pickup request.
   * :param details: The visitor's name, email and room typed in the partner window.
   * :return: Errors keyed by field name, empty when all is valid.
   */
  detailErrors(args, details) {
    const errors = {};
    const requestProblem = this.problem(args);
    if (requestProblem) {
      errors.request = requestProblem;
    }
    const name = String(details?.name ?? "").trim();
    if (name.length < 2 || name.length > 80) {
      errors.name = "Enter your full name (2 to 80 characters).";
    }
    const email = String(details?.email ?? "").trim();
    if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Enter an email address the EHS desk could use to confirm a real pickup.";
    }
    const room = String(details?.room ?? "").trim();
    if (room.length < 2 || room.length > 80) {
      errors.room = "Enter the lab, room or bench area (2 to 80 characters).";
    }
    return errors;
  }

  /**
   * Build the summary lines shown in the partner window and on its confirmation page.
   *
   * :param args: A valid pickup request.
   * :return: Readable lines describing what is being requested.
   */
  summaryLines(args) {
    const window = PickupSchedule.find(args.windowId, this.now);
    const streamNames = args.streams.map((id) => WasteData.find(id)?.name || id);
    const windowText = window
      ? `${window.dateLabel}, ${window.time} at ${window.location}`
      : args.windowId;
    return [
      `Waste streams: ${streamNames.join("; ")}`,
      `Containers: ${args.containerCount} (at most ${MAX_LITRES_PER_CONTAINER} L each)`,
      `Total volume: ${args.totalLitres} L`,
      `Pickup window: ${windowText}`,
      "Demo request only: no container is collected, no fee is charged and no confirmation email is sent.",
    ];
  }

  /**
   * Submit a validated pickup request. The visitor's details are returned separately so
   * the window can show them, and never become part of the result sent to a caller.
   *
   * :param args: The pickup request.
   * :param details: The visitor's name, email and room.
   * :return: {ok: true, reference, summary, visitor} or {ok: false, errors}.
   */
  submit(args, details) {
    const errors = this.detailErrors(args, details);
    if (Object.keys(errors).length > 0) {
      return { ok: false, errors };
    }
    const window = PickupSchedule.find(args.windowId, this.now);
    const visitor = {
      name: String(details.name).trim(),
      email: String(details.email).trim(),
      room: String(details.room).trim(),
    };
    return {
      ok: true,
      reference: PickupStore.newReference(),
      summary: {
        streams: args.streams.map((id) => ({
          id,
          name: WasteData.find(id).name,
        })),
        containerCount: args.containerCount,
        totalLitres: args.totalLitres,
        window: {
          id: window.id,
          date: window.date,
          dateLabel: window.dateLabel,
          time: window.time,
          location: window.location,
        },
      },
      visitor,
    };
  }

  /**
   * Make a demo reference such as "EHS-7KQ2". Not a real booking identifier.
   *
   * :return: The reference.
   */
  static newReference() {
    const bytes = new Uint8Array(4);
    if (typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.getRandomValues === "function") {
      globalThis.crypto.getRandomValues(bytes);
    } else {
      for (let index = 0; index < bytes.length; index += 1) {
        bytes[index] = Math.floor(Math.random() * 256);
      }
    }
    let suffix = "";
    for (const byte of bytes) {
      suffix += REFERENCE_ALPHABET[byte % REFERENCE_ALPHABET.length];
    }
    return `EHS-${suffix}`;
  }
}
