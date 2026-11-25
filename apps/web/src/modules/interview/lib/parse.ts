import { withAnswerCode } from "./code-blocks";

/** One answered question, as written in a topic's Markdown file. */
export type Question = {
  slug: string;
  title: string;
  /** The original wordings from the scraped interviews that this answer covers. */
  asked: string[];
  /** Markdown: the technical answer. */
  answer: string;
  /**
   * Markdown, from `### In plain words`: the same answer told casually, developer to developer, followed by
   * the technical answer's code blocks (the section itself holds only prose).
   */
  plain: string | null;
  /** Markdown, from the `### Go deeper` section, if there is one. */
  deeper: string | null;
};

// The optional sections after the answer, in any order. The capture group keeps their names in the split.
const SECTION_HEADING = /^### (In plain words|Go deeper)[ \t]*$/m;

/**
 * Reads a topic file. Each question is a `## ` heading, then `> ` lines with the original wordings,
 * then the answer, then optionally `### In plain words` and `### Go deeper`.
 */
export function parseQuestions(markdown: string): Question[] {
  const used = new Set<string>();
  return markdown
    .replace(/\r\n/g, "\n")
    .split(/^## /m)
    .slice(1)
    .map((block) => {
      const question = parseQuestion(block);
      question.slug = uniqueSlug(question.slug, used);
      return question;
    });
}

function parseQuestion(block: string): Question {
  const [titleLine = "", ...lines] = block.split("\n");
  let i = 0;
  while (i < lines.length && lines[i].trim() === "") i++;
  const asked: string[] = [];
  while (i < lines.length && lines[i].startsWith(">")) {
    asked.push(lines[i].replace(/^>\s?/, "").trim());
    i++;
  }
  const [answer = "", ...sections] = lines.slice(i).join("\n").split(SECTION_HEADING);
  const section = (name: string) => {
    const at = sections.indexOf(name);
    return at >= 0 ? sections[at + 1]?.trim() || null : null;
  };
  const title = titleLine.trim();
  const plain = section("In plain words");
  return {
    slug: slugify(title),
    title,
    asked,
    answer: answer.trim(),
    plain: plain ? withAnswerCode(plain, answer) : null,
    deeper: section("Go deeper"),
  };
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`'"?!.,()/:]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 64)
    .replace(/-$/, "");
}

function uniqueSlug(slug: string, used: Set<string>): string {
  let candidate = slug;
  for (let n = 2; used.has(candidate); n++) candidate = `${slug}-${n}`;
  used.add(candidate);
  return candidate;
}

/** Splits text on `inline code` so wordings can show code without a Markdown renderer. */
export function splitInlineCode(text: string): { code: boolean; text: string }[] {
  return text
    .split("`")
    .map((part, index) => ({ code: index % 2 === 1, text: part }))
    .filter((part) => part.text !== "");
}
