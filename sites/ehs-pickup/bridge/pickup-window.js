// The pickup request Harbor EHS Pickup shares with the BenchShield partner.
// bridge-actions.js registers it.
//
// A write runs in a window on this site that the visitor sees, never inside the caller's
// page. The window shows the streams, container count, total litres and window, takes
// the visitor's own name, email and room, and returns only a demo reference and summary
// to the calling assistant. The visitor's details stay in this window.

import { LIMITS, STREAM_NOT_ACCEPTED, WasteData } from "../js/waste-data.js";
import { PickupStore } from "../js/waste-store.js";
import { SITE_CONFIG } from "../js/site-config.js";
import { make } from "../js/page-dom.js";

/**
 * Shares one pickup-request write, confirmed in a window on this site.
 */
export class PickupWindow {
  /**
   * The only site allowed to open this window: the configured BenchShield origin.
   */
  static CALLERS = [SITE_CONFIG.callerUrl.replace(/\/$/, "")];

  /**
   * The visitor's own details, which the agents never see.
   */
  static FIELDS = [
    {
      name: "name",
      label: "Your name",
      type: "text",
      autocomplete: "name",
      maxLength: 80,
    },
    {
      name: "email",
      label: "Email",
      type: "email",
      autocomplete: "email",
      maxLength: 120,
    },
    {
      name: "room",
      label: "Lab, room or bench area",
      type: "text",
      autocomplete: "off",
      maxLength: 80,
    },
  ];

  static SITE_NAME = "Harbor EHS Pickup";

  static CONFIRM_LABEL = "Request this demo pickup";

  /**
   * Describe the shared write.
   *
   * :return: The action definition.
   */
  static definition() {
    return {
      name: "request_pickup",
      description:
        "Call it only when the visitor asks, through the calling site, for a waste pickup. Request a demo hazardous-waste pickup in one call. Call website_list_pickup_windows first and use one of its window ids. A window opens on Harbor EHS Pickup, where the visitor checks the streams, container count, total litres and window and types their own name, email and room, so never ask for those details. It returns only once the visitor confirms or cancels there: with ok true, the request is recorded in the demo and a reference is returned with the summary. The calling runtime then closes the window, so the reference appears in the chat. Never ask for or repeat the visitor's name, email or room. This is a demo: no container is collected, no fee is charged and nothing is emailed.",
      effect: "irreversible",
      availability: "bridge",
      callerOrigins: PickupWindow.CALLERS,
      // The form below shows the request and asks the visitor to confirm or cancel, so
      // the bridge's generic dialog of the raw arguments is not needed.
      confirmsInWindow: true,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["streams", "containerCount", "totalLitres", "windowId"],
        properties: {
          streams: {
            type: "array",
            minItems: 1,
            maxItems: 6,
            items: {
              type: "string",
              enum: [...WasteData.streamIds(), STREAM_NOT_ACCEPTED.id],
            },
            description: "Accepted waste stream ids from website_list_accepted_streams, each once. Never pass none: the window refuses it with a reason.",
          },
          containerCount: {
            type: "integer",
            minimum: 1,
            maximum: LIMITS.maxContainers,
            description: "Total number of containers in this pickup, from the visitor. At least one per waste stream.",
          },
          totalLitres: {
            type: "number",
            minimum: 0.5,
            maximum: LIMITS.maxContainers * LIMITS.maxLitresPerContainer,
            description: `Total volume in litres across all containers, from the visitor. At most ${LIMITS.maxLitresPerContainer} L per container.`,
          },
          windowId: {
            type: "string",
            minLength: 8,
            maxLength: 40,
            description: "Pickup window id from website_list_pickup_windows.",
          },
        },
      },
      execute: PickupWindow.start,
    };
  }

  /**
   * Check the request with the site's rules, then ask the visitor in this window.
   *
   * :param args: The validated request.
   * :param context: The bridge call details, with the calling site's origin.
   * :return: A refusal now, or a promise of the result or the visitor's cancel.
   */
  static start(args, context) {
    const store = new PickupStore();
    const problem = store.problem(args);
    if (problem) {
      return { ok: false, reason: problem };
    }
    const state = {
      store,
      request: args,
      caller: PickupWindow.hostOf(context?.callerOrigin),
      done: false,
    };
    return new Promise(PickupWindow.showForm.bind(null, state));
  }

  /**
   * Show what will happen and the details form, and wait for the visitor.
   *
   * :param state: The store, the request, the caller and whether the form is done.
   * @param resolve: Resolves the action with its result.
   */
  static showForm(state, resolve) {
    state.resolve = resolve;
    document.title = "Harbor EHS Pickup - demo pickup request";
    PickupWindow.addStyles();
    document.body.className = "pickup-window";
    const box = make(document, "main", {});
    box.replaceChildren(
      PickupWindow.intro(state),
      PickupWindow.summaryCard(state),
      PickupWindow.form(state, box),
    );
    document.body.replaceChildren(PickupWindow.header(), box);
    state.inputs.name.focus();
  }

  /**
   * Add the site stylesheet and icon to this window's head.
   */
  static addStyles() {
    const sheet = document.createElement("link");
    sheet.rel = "stylesheet";
    sheet.href = new URL("../styles.css", import.meta.url).href;
    const icon = document.createElement("link");
    icon.rel = "icon";
    icon.type = "image/svg+xml";
    icon.href = new URL("../favicon.svg", import.meta.url).href;
    document.head.append(sheet, icon);
  }

  /**
   * Make the site header so the visitor sees whose window this is.
   *
   * :return: The header element.
   */
  static header() {
    return make(document, "header", { class: "window-header" }, [
      make(document, "span", { class: "brand" }, [
        make(document, "span", { class: "brand-mark", text: "EHS" }),
        make(document, "span", { text: PickupWindow.SITE_NAME }),
      ]),
      make(document, "span", { class: "window-tag", text: "Demo pickup request" }),
    ]);
  }

  /**
   * Say which site asked for this and where the visitor's details go.
   *
   * :param state: The window state, with the caller's host.
   * :return: The intro section.
   */
  static intro(state) {
    return make(document, "section", { class: "window-intro" }, [
      make(document, "p", { class: "eyebrow", text: "Request from another site's chat" }),
      make(document, "h1", { text: "Confirm your demo pickup" }),
      make(document, "p", {
        text: `The assistant on ${state.caller} asked us to request this pickup. Check the summary below and type your details here, not in the chat. When you confirm, its assistant gets only the reference and summary, never your name, email or room.`,
      }),
    ]);
  }

  /**
   * Show what will be requested and the demo terms.
   *
   * :param state: The window state with the store and request.
   * :return: The summary section.
   */
  static summaryCard(state) {
    return make(
      document,
      "section",
      { class: "window-card", "aria-label": "What this request includes" },
      [make(document, "h2", { text: "Pickup summary" }), ...PickupWindow.summaryParagraphs(state)],
    );
  }

  /**
   * Make the details form with confirm and Cancel buttons.
   *
   * :param state: The window state. Its inputs and error lines are stored on it.
   * @param box: The window content, replaced once the visitor confirms or cancels.
   * @return: The form.
   */
  static form(state, box) {
    state.inputs = {};
    state.messages = {};
    const requestLine = make(document, "p", { class: "field-error", role: "alert", hidden: true });
    state.messages.request = requestLine;
    const fields = PickupWindow.FIELDS.map((field) => PickupWindow.field(state, field));
    const confirm = make(document, "button", { type: "submit", class: "button button-primary", text: PickupWindow.CONFIRM_LABEL });
    const cancel = make(document, "button", { type: "button", class: "button button-secondary", text: "Cancel", onclick: () => PickupWindow.cancel(state, box) });
    const form = make(document, "form", { class: "window-card", novalidate: "true" }, [
      make(document, "h2", { text: "Your details" }),
      make(document, "p", { class: "window-note", text: "These stay in this window and are not returned to the calling chat. Finish promptly: the calling chat's 90-second turn budget keeps running while this window is open." }),
      requestLine,
      ...fields,
      make(document, "div", { class: "window-actions" }, [confirm, cancel]),
    ]);
    form.addEventListener("submit", (event) => PickupWindow.submit(state, box, event));
    return form;
  }

  /**
   * Make one labelled input with its error line.
   *
   * :param state: The window state; the input and message are stored on it.
   * @param field: One field from FIELDS.
   * @return: The field wrapper.
   */
  static field(state, field) {
    const id = `pickup-${field.name}`;
    const message = make(document, "p", { class: "field-error", id: `${id}-error`, hidden: true });
    const input = make(document, "input", {
      id,
      name: field.name,
      type: field.type,
      autocomplete: field.autocomplete,
      maxlength: field.maxLength,
      required: true,
      "aria-describedby": `${id}-error`,
    });
    state.inputs[field.name] = input;
    state.messages[field.name] = message;
    return make(document, "div", { class: "field" }, [
      make(document, "label", { for: id, text: field.label }),
      input,
      message,
    ]);
  }

  /**
   * Validate the details and request, then record the demo request.
   *
   * :param state: The window state with the store, request and inputs.
   * @param box: The window content, replaced once done.
   * @param event: The submit event.
   */
  static submit(state, box, event) {
    event.preventDefault();
    if (state.done) {
      return;
    }
    const details = {};
    for (const field of PickupWindow.FIELDS) {
      details[field.name] = state.inputs[field.name].value;
    }
    const done = state.store.submit(state.request, details);
    if (!done.ok) {
      PickupWindow.showErrors(state, done.errors);
      return;
    }
    state.done = true;
    box.replaceChildren(PickupWindow.confirmation(state, done));
    state.resolve(PickupWindow.result(done));
  }

  /**
   * Show each error under its field and focus the first invalid input.
   *
   * :param state: The window state with inputs and message elements.
   * @param errors: Errors keyed by field name, empty when valid.
   */
  static showErrors(state, errors) {
    let first = null;
    for (const name of Object.keys(state.messages)) {
      const text = errors[name] || "";
      state.messages[name].textContent = text;
      state.messages[name].hidden = !text;
    }
    for (const field of PickupWindow.FIELDS) {
      const text = errors[field.name] || "";
      state.inputs[field.name].setAttribute("aria-invalid", text ? "true" : "false");
      if (text && !first) {
        first = state.inputs[field.name];
      }
    }
    first?.focus();
  }

  /**
   * Show the reference and what was requested, with the details the visitor typed.
   *
   * :param state: The window state with the request and caller host.
   * @param done: The store's result with reference, summary and visitor.
   * @return: The confirmation section.
   */
  static confirmation(state, done) {
    return make(document, "section", { class: "window-card window-confirmation" }, [
      make(document, "h2", { text: "Demo pickup requested" }),
      make(document, "p", { text: "Your demo reference is" }),
      make(document, "p", { class: "reference", text: done.reference }),
      ...PickupWindow.summaryParagraphs(state),
      make(document, "p", { class: "window-note", text: `Typed by you in this window: ${done.visitor.name}, ${done.visitor.email}, ${done.visitor.room}. These details are not returned to the assistant.` }),
      make(document, "p", { class: "window-note", text: `This window closes now. The chat on ${state.caller} shows the reference and summary; read them there.` }),
    ]);
  }

  /**
   * Make one paragraph element per summary line.
   *
   * @param state: The window state with the store and request.
   * @return: The paragraph elements.
   */
  static summaryParagraphs(state) {
    return state.store.summaryLines(state.request).map((line) => make(document, "p", { text: line }));
  }

  /**
   * End the action without a change after the visitor clicks Cancel.
   *
   * :param state: The window state and resolver.
   * @param box: The window content.
   */
  static cancel(state, box) {
    if (state.done) {
      return;
    }
    state.done = true;
    box.replaceChildren(
      make(document, "section", { class: "window-card" }, [
        make(document, "h2", { text: "Cancelled" }),
        make(document, "p", { text: `Nothing was requested. This window closes now; the chat on ${state.caller} carries on.` }),
      ]),
    );
    state.resolve({
      ok: false,
      reason: "The visitor cancelled in Harbor EHS Pickup's window. Nothing was requested.",
    });
  }

  /**
   * Describe the result for the calling assistant. Never includes the visitor's details.
   *
   * :param done: The store's result.
   * :return: The reference, summary and note.
   */
  static result(done) {
    return {
      ok: true,
      reference: done.reference,
      summary: done.summary,
      note: "Demo pickup requested. The visitor reviewed it and typed their own details in Harbor EHS Pickup's window. Only the reference and summary are returned; visitor details stay in that window. No real collection, fee or email is involved.",
    };
  }

  /**
   * Give the calling site's host for the window text.
   *
   * :param origin: The caller's origin from the bridge.
   * :return: The host, or "another site" when missing or not a URL.
   */
  static hostOf(origin) {
    try {
      return new URL(origin).host;
    } catch {
      return "another site";
    }
  }
}
