"use client";

import { useState, type ReactNode } from "react";
import { Code, Coffee } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import type { AnswerMode } from "../types";

const OPTIONS: { mode: AnswerMode; label: string; Icon: typeof Code }[] = [
  { mode: "technical", label: "Technical", Icon: Code },
  { mode: "plain", label: "Plain words", Icon: Coffee },
];

/**
 * One question's answer, with a switch between the technical version and the plain-words one
 * (the same thing explained to a developer over coffee). Each question switches on its own.
 */
export function AnswerSwitch({
  technical,
  plain,
  initialMode = "technical",
}: {
  technical: ReactNode;
  plain: ReactNode;
  initialMode?: AnswerMode;
}) {
  const [mode, setMode] = useState<AnswerMode>(initialMode);

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div role="group" aria-label="How the answer is told" className="flex w-fit gap-1 rounded-md border border-input bg-secondary p-1">
        {OPTIONS.map(({ mode: option, label, Icon }) => (
          <button
            key={option}
            type="button"
            aria-pressed={mode === option}
            onClick={() => setMode(option)}
            className={cn(
              "flex h-7 cursor-pointer items-center gap-1.5 rounded-sm px-2.5 type-small font-semibold transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              mode === option ? "bg-surface-3 text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="size-3.5" strokeWidth={1.75} aria-hidden />
            {label}
          </button>
        ))}
      </div>
      <div className="flex min-w-0 flex-col gap-4">{mode === "technical" ? technical : plain}</div>
    </div>
  );
}
