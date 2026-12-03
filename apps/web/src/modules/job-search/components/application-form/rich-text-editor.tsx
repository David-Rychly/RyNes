"use client";

import { useEffect, useRef, type ClipboardEvent } from "react";
import { Bold, Heading, Italic, List, ListOrdered, RemoveFormatting, type LucideIcon } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { sanitizeHtml } from "../../lib";

// execCommand is deprecated but is still the only built-in way to format a contenteditable, and every browser
// supports it. Nothing else here depends on it.
const exec = (command: string, value?: string) => document.execCommand(command, false, value);

const TOOLS: { label: string; icon: LucideIcon; run: () => void; divider?: boolean }[] = [
  { label: "Bold", icon: Bold, run: () => exec("bold") },
  { label: "Italic", icon: Italic, run: () => exec("italic") },
  {
    label: "Heading",
    icon: Heading,
    run: () => exec("formatBlock", /h3/i.test(document.queryCommandValue("formatBlock")) ? "p" : "h3"),
  },
  { label: "Bulleted list", icon: List, run: () => exec("insertUnorderedList") },
  { label: "Numbered list", icon: ListOrdered, run: () => exec("insertOrderedList") },
  {
    label: "Clear formatting",
    icon: RemoveFormatting,
    divider: true,
    run: () => {
      exec("removeFormat");
      exec("formatBlock", "p");
    },
  },
];

const CONTENT =
  "min-h-60 max-h-140 overflow-y-auto rounded-md border border-input bg-secondary px-4 py-3 outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&_a]:text-primary-strong [&_a]:underline [&_b]:font-semibold [&_h3]:mt-4 [&_h3]:mb-1 [&_h3]:type-h3 [&_h3:first-child]:mt-0 [&_li]:my-0.5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6";

/**
 * Formatted text, pasted straight from a job board. It's uncontrolled: `initialHtml` is put in once, and every
 * change is handed back through `onChange`. Whatever comes in, pasted or saved, is cleaned first.
 */
export function RichTextEditor({
  labelledBy,
  initialHtml,
  onChange,
}: {
  labelledBy: string;
  initialHtml: string;
  onChange: (html: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.innerHTML = sanitizeHtml(initialHtml);
  }, [initialHtml]);

  const emit = () => onChange(ref.current?.innerHTML ?? "");
  const onPaste = (e: ClipboardEvent) => {
    e.preventDefault();
    const html = e.clipboardData.getData("text/html");
    if (html) exec("insertHTML", sanitizeHtml(html));
    else exec("insertText", e.clipboardData.getData("text/plain"));
    emit();
  };

  return (
    <div className="flex flex-col gap-2">
      <div
        role="toolbar"
        aria-label="Formatting"
        className="flex flex-wrap gap-1 rounded-md border bg-surface-side p-1"
      >
        {TOOLS.map(({ label, icon: Icon, run, divider }) => (
          <span key={label} className="flex gap-1">
            {divider ? <span aria-hidden className="mx-1 my-2 w-px bg-border" /> : null}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={label}
              title={label}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                ref.current?.focus();
                run();
                emit();
              }}
            >
              <Icon strokeWidth={1.75} />
            </Button>
          </span>
        ))}
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-labelledby={labelledBy}
        tabIndex={0}
        onInput={emit}
        onPaste={onPaste}
        className={CONTENT}
      />
    </div>
  );
}
