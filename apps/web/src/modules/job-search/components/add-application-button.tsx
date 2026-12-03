import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@repo/ui/components/button";

export function AddApplicationButton() {
  return (
    <Button asChild size="sm">
      <Link href="/job-search/applications/new">
        <Plus strokeWidth={1.75} />
        Add application
      </Link>
    </Button>
  );
}
