// The job posting and cover letter are kept as simple HTML. What's pasted from a job board can carry anything, so
// it's cleaned to a few formatting tags before it's ever put on the page.

const KEEP = new Set(["P", "BR", "H2", "H3", "H4", "B", "STRONG", "I", "EM", "U", "UL", "OL", "LI", "A", "BLOCKQUOTE"]);
/** Dropped with everything inside them. */
const DROP = new Set(["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "TEMPLATE", "SVG", "MATH", "HEAD", "TITLE", "META", "LINK"]);
/** Headings shrink to the one size the editor offers. */
const RENAME: Record<string, string> = { H2: "h3", H4: "h3", STRONG: "b", EM: "i", DIV: "p" };

function clean(node: Node, doc: Document): Node[] {
  if (node.nodeType === Node.TEXT_NODE) return [doc.createTextNode(node.textContent ?? "")];
  if (node.nodeType !== Node.ELEMENT_NODE) return [];
  const el = node as Element;
  if (DROP.has(el.tagName)) return [];
  const children = [...el.childNodes].flatMap((child) => clean(child, doc));
  const tag = RENAME[el.tagName] ?? (KEEP.has(el.tagName) ? el.tagName.toLowerCase() : null);
  // Anything else (span, font, table…) gives way to its contents.
  if (!tag) return children;
  const out = doc.createElement(tag);
  const href = el.getAttribute("href");
  if (tag === "a" && href && /^https?:\/\//i.test(href)) {
    out.setAttribute("href", href);
    out.setAttribute("target", "_blank");
    out.setAttribute("rel", "noopener noreferrer");
  }
  out.append(...children);
  return [out];
}

/** Keeps only formatting tags and http(s) links; no attributes, scripts or styles. Browser only. */
export function sanitizeHtml(html: string): string {
  if (!html.trim()) return "";
  const doc = new DOMParser().parseFromString(html, "text/html");
  const box = doc.createElement("div");
  box.append(...[...doc.body.childNodes].flatMap((node) => clean(node, doc)));
  return box.innerHTML;
}

/** The words in some HTML, for searching. Works on the server too. */
export const textOf = (html: string) =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");

/** True when the HTML has no words in it, like an emptied editor's `<p><br></p>`. */
export const isBlankHtml = (html: string) => textOf(html).trim() === "";
