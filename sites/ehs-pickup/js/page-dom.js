// Tiny DOM builder shared by the page script and tests. It uses only methods that exist
// in browsers and in the Node test DOM stand-in. Each site keeps its own copy because
// every site in this repo is deployed as a self-contained static bundle.

/**
 * Make an element.
 *
 * :param doc: The document to create the element in.
 * :param tag: The tag name.
 * :param props: Properties, attributes and "on<event>" handlers.
 * :param children: Child nodes or text, nested arrays are flattened.
 * :return: The new element.
 */
export function make(doc, tag, props = {}, children = []) {
  const node = doc.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value === undefined || value === null || value === false) {
      continue;
    }
    if (key === "text") {
      node.textContent = String(value);
    } else if (key === "class") {
      node.className = String(value);
    } else if (key === "value") {
      node.value = value;
    } else if (key === "disabled") {
      node.disabled = Boolean(value);
    } else if (key === "hidden") {
      node.hidden = Boolean(value);
    } else if (key.startsWith("on") && typeof value === "function") {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else {
      node.setAttribute(key, String(value));
    }
  }
  const list = Array.isArray(children) ? children : [children];
  for (const child of list.flat(Infinity)) {
    if (child === null || child === undefined || child === false) {
      continue;
    }
    node.append(typeof child === "object" ? child : String(child));
  }
  return node;
}

/**
 * Format an ISO date (YYYY-MM-DD) as a short label without timezone drift.
 *
 * :param iso: The ISO date.
 * :return: The label, such as "Tue, Jan 5, 2027", or the input when malformed.
 */
export function formatIsoDate(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
  if (!match) {
    return String(iso);
  }
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

/**
 * Return a local date as YYYY-MM-DD.
 *
 * :param now: The clock.
 * :return: The ISO date.
 */
export function localIsoDate(now) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
