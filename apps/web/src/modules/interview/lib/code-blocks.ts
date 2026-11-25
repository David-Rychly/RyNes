// A fenced block at the start of a line: ```lang … ```. Answers keep their code at the top level, not in lists.
const FENCED_BLOCK = /^```[^\n]*\n[\s\S]*?^```[ \t]*$/gm;

/** The fenced code blocks in a Markdown text, in order. */
export function codeBlocks(markdown: string): string[] {
  return markdown.match(FENCED_BLOCK) ?? [];
}

/**
 * The plain-words answer as shown: its own prose, then the same code as the technical answer.
 * The code lives once, in the technical answer, so the two versions never drift apart.
 */
export function withAnswerCode(plain: string, answer: string): string {
  return [plain, ...codeBlocks(answer)].join("\n\n");
}
