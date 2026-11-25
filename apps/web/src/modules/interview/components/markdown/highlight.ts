import "server-only";
import { cacheLife } from "next/cache";
import { createCssVariablesTheme, createHighlighterCore, type HighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

// Colors come from CSS variables (`--shiki-*` in globals.css), mapped to the scheme's tokens.
const THEME = createCssVariablesTheme({ name: "family", variablePrefix: "--shiki-", fontStyle: true });

let highlighter: Promise<HighlighterCore> | undefined;

function getHighlighter() {
  highlighter ??= createHighlighterCore({
    themes: [THEME],
    langs: [
      import("shiki/langs/javascript.mjs"),
      import("shiki/langs/typescript.mjs"),
      import("shiki/langs/tsx.mjs"),
      import("shiki/langs/css.mjs"),
      import("shiki/langs/html.mjs"),
      import("shiki/langs/json.mjs"),
      import("shiki/langs/bash.mjs"),
      import("shiki/langs/http.mjs"),
      import("shiki/langs/sql.mjs"),
      import("shiki/langs/markdown.mjs"),
    ],
    engine: createJavaScriptRegexEngine(),
  });
  return highlighter;
}

/** The code as highlighted HTML (`<pre class="shiki">…`). Cached, so pages that show it stay static. */
export async function highlight(code: string, lang: string): Promise<string> {
  "use cache";
  cacheLife("max");
  const shiki = await getHighlighter();
  const known = shiki.getLoadedLanguages().includes(lang) ? lang : "text";
  return shiki.codeToHtml(code, { lang: known, theme: "family" });
}
