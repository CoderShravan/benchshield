// Tiny DOM builder shared by the two sites' page scripts.
// It uses only methods that exist in browsers and in the Node test DOM stand-in.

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
