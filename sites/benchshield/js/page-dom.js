// Tiny DOM builders shared by the page script and tests. They use only methods that
// exist in browsers and in the Node test DOM stand-in.

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * Apply properties, attributes and event handlers to an element.
 *
 * :param node: The element to configure.
 * :param props: Properties, attributes and "on<event>" handlers.
 */
function applyProps(node, props) {
  for (const [key, value] of Object.entries(props || {})) {
    if (value === undefined || value === null || value === false) {
      continue;
    }
    if (key === "text") {
      node.textContent = String(value);
    } else if (key === "class") {
      node.setAttribute("class", String(value));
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
}

/**
 * Make an HTML element.
 *
 * :param doc: The document to create the element in.
 * :param tag: The tag name.
 * :param props: Properties, attributes and "on<event>" handlers.
 * :param children: Child nodes or text, nested arrays are flattened.
 * :return: The new element.
 */
export function make(doc, tag, props = {}, children = []) {
  const node = doc.createElement(tag);
  applyProps(node, props);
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
 * Make an SVG element in the SVG namespace, so icons actually paint in browsers.
 * Falls back to createElement in the Node DOM stand-in, which has no createElementNS.
 *
 * :param doc: The document to create the element in.
 * :param tag: The SVG tag name.
 * :param props: Attributes and children props.
 * :param children: SVG child nodes.
 * :return: The new SVG element.
 */
export function svg(doc, tag, props = {}, children = []) {
  const node = typeof doc.createElementNS === "function"
    ? doc.createElementNS(SVG_NS, tag)
    : doc.createElement(tag);
  applyProps(node, props);
  const list = Array.isArray(children) ? children : [children];
  for (const child of list.flat(Infinity)) {
    if (child === null || child === undefined || child === false) {
      continue;
    }
    node.append(typeof child === "object" ? child : String(child));
  }
  return node;
}
