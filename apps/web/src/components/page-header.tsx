import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ModuleDefinition } from "@/modules/types";

/** The module's icon, the page title and one line under it. Subpages get a link back to the module's first page. */
export function PageHeader({
  module,
  title,
  description,
  back,
}: {
  module: ModuleDefinition;
  title: string;
  description?: ReactNode;
  back?: boolean;
}) {
  const Icon = module.icon;

  return (
    <header className="flex max-w-4xl flex-col gap-4">
      {back ? (
        <Link
          href={module.href}
          className="inline-flex w-fit items-center gap-1.5 type-small text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden />
          {module.name}
        </Link>
      ) : null}
      <div className="flex items-center gap-4">
        <span className="grid size-13 shrink-0 place-items-center rounded-md bg-primary-soft text-primary">
          <Icon className="size-6" strokeWidth={1.75} />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="type-h1">{title}</h1>
          {description ? <p className="text-muted-foreground">{description}</p> : null}
        </div>
      </div>
    </header>
  );
}
