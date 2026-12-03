import Link from "next/link";
import { Plus } from "lucide-react";
import { buttonVariants } from "@repo/ui/components/button";

export function AddApplicationButton() {
  return (
    <Link href="/job-search/applications/new" className={buttonVariants()}>
      <Plus strokeWidth={1.75} />
      Add application
    </Link>
  );
}
