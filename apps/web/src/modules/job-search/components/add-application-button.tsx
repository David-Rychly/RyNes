import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@repo/ui/components/button";

export function AddApplicationButton() {
  return (
    <Button size="sm" nativeButton={false} render={<Link href="/job-search/applications/new" />}>
      <Plus strokeWidth={1.75} />
      Add application
    </Button>
  );
}
