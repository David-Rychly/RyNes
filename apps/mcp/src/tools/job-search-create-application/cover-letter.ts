// The app has one cover letter field, so the versions go into it one after another, each under its own heading.
// The user deletes the ones they don't want in the editor.

type Version = { title: string; html: string };

// & first, or the &lt; it writes would become &amp;lt;.
const escapeHtml = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/** `<h3>Version 1 · Short and direct</h3>…`, with an empty paragraph between versions. Empty for none. */
export const toCoverLetter = (versions: Version[]) =>
  versions
    .map((v, i) => `<h3>Version ${i + 1} · ${escapeHtml(v.title)}</h3>${v.html}`)
    .join("<p></p>");
