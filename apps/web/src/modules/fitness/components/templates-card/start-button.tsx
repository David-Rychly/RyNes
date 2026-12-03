import Link from "next/link";
import { buttonVariants } from "@repo/ui/components/button";

/** Starts a workout from one of the person's own templates. */
export function StartButton({ id, name }: { id: string; name: string }) {
  return (
    <Link
      href={`/fitness/workout?template=${id}`}
      aria-label={`Start ${name}`}
      className={buttonVariants({ variant: "outline", size: "sm" })}
    >
      Start
    </Link>
  );
}
