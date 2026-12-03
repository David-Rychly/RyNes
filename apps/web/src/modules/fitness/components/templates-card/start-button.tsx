import Link from "next/link";
import { Button } from "@repo/ui/components/button";

/** Starts a workout from one of the person's own templates. */
export function StartButton({ id, name }: { id: string; name: string }) {
  return (
    <Button
      variant="outline"
      size="sm"
      nativeButton={false}
      render={<Link href={`/fitness/workout?template=${id}`} aria-label={`Start ${name}`} />}
    >
      Start
    </Button>
  );
}
