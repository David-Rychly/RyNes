import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { CodeBlock } from "./code-block";
import { PROSE_ELEMENTS } from "./prose-elements";

const COMPONENTS: Components = {
  ...PROSE_ELEMENTS,
  // Fenced blocks arrive as <pre><code class="language-x">; CodeBlock renders its own <pre>.
  pre: ({ children }) => <>{children}</>,
  code: ({ className, children }) => {
    const lang = /language-(\S+)/.exec(className ?? "")?.[1];
    if (!lang) {
      return <code className="rounded-sm bg-surface-3 px-1 py-px font-mono text-[0.88em]">{children}</code>;
    }
    return <CodeBlock code={String(children).replace(/\n$/, "")} lang={lang} />;
  },
};

/** An answer, rendered on the server: text with the app's type styles and highlighted code. */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={COMPONENTS}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
