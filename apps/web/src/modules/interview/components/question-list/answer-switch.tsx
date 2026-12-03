"use client";

import { useState, type ReactNode } from "react";
import { Code, Coffee } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@repo/ui/components/toggle-group";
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
      <ToggleGroup
        aria-label="How the answer is told"
        variant="outline"
        spacing={0}
        value={[mode]}
        onValueChange={(next) => next[0] && setMode(next[0] as AnswerMode)}
      >
        {OPTIONS.map(({ mode: option, label, Icon }) => (
          <ToggleGroupItem
            key={option}
            value={option}
            className="text-muted-foreground aria-pressed:text-foreground"
          >
            <Icon data-icon="inline-start" strokeWidth={1.75} aria-hidden />
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="flex min-w-0 flex-col gap-4">{mode === "technical" ? technical : plain}</div>
    </div>
  );
}
