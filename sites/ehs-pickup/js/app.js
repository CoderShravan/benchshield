// Starts the Harbor EHS Pickup page and renders its streams and pickup windows.
//
// App.page is the single running page. The page's own view, the assistant actions in
// site-actions.js and the tests read the same data.

import { PickupSchedule } from "./pickup-schedule.js";
import { PickupStore } from "./waste-store.js";
import {
  DEMO_TERMS,
  LIMITS,
  SOURCES,
  STREAM_NOT_ACCEPTED,
  WasteData,
} from "./waste-data.js";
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
   * :return: The running PickupPage.
   */
  static start(doc) {
    const page = new PickupPage(doc, new PickupStore(), SITE_CONFIG);
    page.start();
    return page;
  }
}

/**
 * The Harbor EHS Pickup page: draws accepted streams, pickup windows and the caller link.
 */
class PickupPage {
  /**
   * The element ids this page needs. A missing id fails fast.
   */
  static ELEMENTS = [
    "stream-list",
    "window-list",
    "stream-count",
    "window-count",
    "next-window-day",
    "next-window-date",
    "next-window-time",
    "next-window-location",
    "next-window-slots",
    "caller-link",
    "caller-host",
  ];

  /**
   * @param doc: The document.
   * @param store: The pickup store.
   * @param config: The site configuration with the caller link.
   */
  constructor(doc, store, config) {
    this.doc = doc;
    this.store = store;
    this.config = config;
    this.el = {};
    for (const id of PickupPage.ELEMENTS) {
      this.el[id] = doc.getElementById(id);
    }
  }

  /**
   * Set the caller link and draw the stream and window lists.
   */
  start() {
    this.el["caller-link"].setAttribute("href", this.config.callerUrl);
    this.el["caller-host"].textContent = new URL(this.config.callerUrl).host;
    this.render();
  }

  /**
   * Return a fresh copy of the page state for the assistant and tests.
   *
   * :return: The state as plain JSON data.
   */
  getState() {
    const today = PickupSchedule.today();
    return {
      today,
      streams: this.store.streams(),
      windows: this.store.windows(),
      limits: { ...LIMITS },
      streamNotAccepted: { ...STREAM_NOT_ACCEPTED },
      demoTerms: [...DEMO_TERMS],
      sources: SOURCES.map((source) => ({ ...source })),
      pageFacts: {
        callerLabel: this.config.callerLabel,
        callerUrl: this.config.callerUrl,
        callerNetworkUrl: this.config.callerNetworkUrl,
        demoNote: this.config.demoNote,
        demoOnly: true,
        capabilities: [
          "Read accepted waste streams, container notes and upcoming demo pickup windows.",
          "Share accepted streams and pickup windows with the BenchShield partner through the action bridge.",
          "Open this site's pickup-request window for BenchShield after its visitor asks, where the visitor reviews the request, types their own name, email and room and confirms.",
        ],
        cannotDo: [
          "Arrange a real collection, take payment or send confirmation email or text.",
          "Accept water-reactive metals, unknown chemicals or any stream not listed.",
          "See the caller's chat, key, bench inventory or visitor details, or keep a request after the window closes.",
        ],
      },
    };
  }

  /**
   * Draw the stream rows, ticket-style window cards, hero pass and their counts.
   */
  render() {
    const streams = this.store.streams();
    const windows = this.store.windows();
    this.el["stream-count"].textContent = String(streams.length);
    this.el["window-count"].textContent = String(windows.length);

    const streamRows = streams.map((stream, index) =>
      make(this.doc, "article", { class: "stream-row" }, [
        make(this.doc, "span", { class: "stream-index", text: String(index + 1).padStart(2, "0") }),
        make(this.doc, "div", { class: "stream-head" }, [
          make(this.doc, "span", { class: "stream-id", text: stream.id }),
          make(this.doc, "h3", { class: "stream-name", text: stream.name }),
          make(this.doc, "p", { class: "stream-examples", text: `Examples: ${stream.examples}` }),
        ]),
        make(this.doc, "div", { class: "stream-rules" }, [
          make(this.doc, "p", { class: "stream-rule", text: stream.containerRule }),
          make(this.doc, "p", { class: "stream-note", text: stream.notes }),
        ]),
      ]),
    );
    streamRows.push(
      make(this.doc, "article", { class: "stream-row stream-row-muted" }, [
        make(this.doc, "span", { class: "stream-index", text: String(streams.length + 1).padStart(2, "0") }),
        make(this.doc, "div", { class: "stream-head" }, [
          make(this.doc, "span", { class: "stream-id", text: "not accepted" }),
          make(this.doc, "h3", { class: "stream-name", text: STREAM_NOT_ACCEPTED.name }),
        ]),
        make(this.doc, "div", { class: "stream-rules" }, [
          make(this.doc, "p", { class: "stream-note", text: STREAM_NOT_ACCEPTED.notes }),
        ]),
      ]),
    );
    this.el["stream-list"].replaceChildren(...streamRows);

    const windowCards = windows.map((window) =>
      make(this.doc, "article", { class: "window-card", "data-window": window.id }, [
        make(this.doc, "div", { class: "window-top" }, [
          make(this.doc, "span", { class: "window-day", text: window.weekday }),
          make(this.doc, "code", { class: "window-id", text: window.id }),
        ]),
        make(this.doc, "h3", { class: "window-date", text: window.dateLabel }),
        make(this.doc, "p", { class: "window-time", text: window.time }),
        make(this.doc, "p", { class: "window-location", text: window.location }),
        make(this.doc, "div", { class: "window-foot" }, [
          make(this.doc, "span", { class: "window-slots", text: `${window.slotsLeft} of ${window.slotsTotal} demo slots open` }),
          make(this.doc, "span", { class: "window-stamp", text: "Demo" }),
        ]),
      ]),
    );
    this.el["window-list"].replaceChildren(...windowCards);
    this.renderNextWindow(windows[0]);
  }

  /**
   * Put the next pickup window on the hero pass.
   *
   * :param window: The next window, or undefined when none is available.
   */
  renderNextWindow(window) {
    this.el["next-window-day"].textContent = window ? window.weekday : "\u2014";
    this.el["next-window-date"].textContent = window ? window.dateLabel : "No window available";
    this.el["next-window-time"].textContent = window ? window.time : "";
    this.el["next-window-location"].textContent = window ? window.location : "";
    this.el["next-window-slots"].textContent = window
      ? `${window.slotsLeft} of ${window.slotsTotal} demo slots open`
      : "";
  }
}

App.page = App.start(document);
