"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Copy } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { toast } from "@repo/ui/components/sonner";
import type { CreatedResult } from "../../lib";

/** Copies someone's template into the person's own and opens the copy. */
export function CopyButton({
  id,
  name,
  copy,
}: {
  id: string;
  name: string;
  copy: (id: string) => Promise<CreatedResult>;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="outline"
      size="sm"
      aria-label={`Copy ${name}`}
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await copy(id);
          if (result.status === "failed") toast.error(result.error);
          else router.push(`/fitness/templates/${result.id}`);
        })
      }
    >
      <Copy strokeWidth={1.75} />
      {pending ? "Copying…" : "Copy"}
    </Button>
  );
}
