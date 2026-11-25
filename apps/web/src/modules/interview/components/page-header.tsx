import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { interviewModule } from "../module";

/** The module's icon, the page title and one line under it; topic pages get a link back to the index. */
export function PageHeader({ title, description, back }: { title: string; description: ReactNode; back?: boolean }) {
  const Icon = interviewModule.icon;

  return (
    <header className="flex max-w-4xl flex-col gap-4">
      {back ? (
        <Link
          href={interviewModule.href}
          className="inline-flex w-fit items-center gap-1.5 type-small text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden />
          {interviewModule.name}
        </Link>
      ) : null}
      <div className="flex items-center gap-4">
        <span className="grid size-13 shrink-0 place-items-center rounded-md bg-primary-soft text-primary">
          <Icon className="size-6" strokeWidth={1.75} />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="type-h1">{title}</h1>
          <p className="text-muted-foreground">{description}</p>
        </div>
      </div>
    </header>
  );
}
