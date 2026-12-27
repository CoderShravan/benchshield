// Mounts the Harbor EHS Pickup assistant inside the page. index.html loads it with:
//   <script type="module" src="site.js"></script>
//
// The only irreversible write on this site, request_pickup, is shared through the action
// bridge and runs in a window on this origin where the visitor confirms it. The runtime's
// own confirmation and consent callbacks handle everything on this page.

/**
 * Boots the browser runtime in the page's assistant section.
 */
export class AssistantMount {
  /**
   * The first chat message once the visitor has a key.
   */
  static GREETING =
    "I can explain which waste streams Harbor EHS Pickup accepts and when the next demo pickup windows are. BenchShield and other agentic sites approved for this bridge can also ask me to open a demo pickup request for their visitor.";

  /**
   * Boot the runtime and report the result in the status line.
   *
   * :return: The runtime engine, or null when boot failed.
   */
  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      // Load the runtime here, so a missing or broken runtime is reported too.
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
      });
      AssistantMount.engine = booted.engine;
      AssistantMount.defaultConsent = booted.engine.onConsent;
      booted.engine.onConsent = AssistantMount.consent;
      AssistantMount.bindPrompts();
      AssistantMount.accessibleConversation();
      const needsKey = AssistantMount.needsKey(booted.engine);
      status.textContent = needsKey
        ? "Assistant needs your AI provider key. Add it in AI model settings below, or browse the streams and windows without a key."
        : "Assistant connected to this page.";
      if (!needsKey) {
        AssistantMount.greet();
      }
      return booted.engine;
    } catch (error) {
      // The page must keep working without the assistant.
      status.textContent = "The assistant could not load. You can still read the streams and windows directly.";
      console.error("Assistant startup failed", error);
      return null;
    }
  }

  /**
   * Tell whether the chat needs the visitor's key before it can answer.
   *
   * :param engine: The runtime's engine.
   * :return: True when the site uses a real model, does not pay for it, and has no key.
   */
  static needsKey(engine) {
    return !engine.mockLLM
      && !engine.publisherFundedLLM
      && (!engine.byokKey || engine.byokKey === "demo");
  }

  /**
   * Let "Try asking" chips fill the chat box and focus it. They never send on their own:
   * the visitor still chooses to press Send, and can edit the question first.
   */
  static bindPrompts() {
    for (const chip of document.querySelectorAll(".prompt-chip[data-prompt]")) {
      chip.addEventListener("click", () => {
        const input = document.querySelector("#ns-input");
        if (!input) {
          return;
        }
        input.value = chip.dataset.prompt || "";
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.focus();
      });
    }
  }

  /**
   * Make the runtime's scrollable conversation log keyboard-focusable (WCAG 2.1.1).
   */
  static accessibleConversation() {
    const log = document.querySelector("#ns-msgs");
    if (log) {
      log.setAttribute("tabindex", "0");
      log.setAttribute("aria-label", "Conversation");
    }
  }

  /**
   * Show the greeting in the runtime's first chat bubble.
   */
  static greet() {
    const first = document.querySelector("#ns-msgs .ns-msg.bot");
    if (first) {
      first.textContent = AssistantMount.GREETING;
    }
  }

  /**
   * Ask the visitor, with the runtime's consent card, whether to contact a partner site.
   * Focus the card while it waits, then put focus back in the chat.
   *
   * :param info: What the card shows, such as the partner's label and host and the request.
   * :return: The card's answer: "allow", "always" or "decline".
   */
  static async consent(info) {
    const answer = AssistantMount.defaultConsent(info);
    AssistantMount.focusConsentCard();
    const decision = await answer;
    AssistantMount.keepFocusInChat();
    return decision;
  }

  /**
   * Name the newest consent card after its title and move focus to that title when focus
   * is in the chat or on the page body, never from a field the visitor is typing in.
   */
  static focusConsentCard() {
    const cards = document.querySelectorAll("#ns-msgs .ns-consent");
    const card = cards[cards.length - 1];
    const title = card ? card.querySelector(".ns-consent-title") : null;
    if (!title) {
      return;
    }
    card.setAttribute("role", "group");
    card.setAttribute("aria-label", title.textContent);
    const active = document.activeElement;
    if (active && active !== document.body && !active.closest("#agent-app")) {
      return;
    }
    title.tabIndex = -1;
    title.focus();
  }

  /**
   * Put focus back in the chat input when the consent card left it on the page body.
   */
  static keepFocusInChat() {
    if (document.activeElement === document.body || document.activeElement === null) {
      document.querySelector("#ns-input")?.focus();
    }
  }
}

// Boot only in a browser. Node tests import this file only for its static data.
if (typeof window !== "undefined") {
  await AssistantMount.start();
}
