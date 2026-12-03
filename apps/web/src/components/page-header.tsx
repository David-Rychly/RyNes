import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ModuleDefinition } from "@/modules/types";

/**
 * The module's icon, the page title and one line under it. Subpages get a link back: `true` to the module's first
 * page, or a page of their own.
 */
export function PageHeader({
  module,
  title,
  description,
  back,
}: {
  module: ModuleDefinition;
  title: string;
  description?: ReactNode;
  back?: boolean | { href: string; label: string };
}) {
  const Icon = module.icon;
  const backTo = back === true ? { href: module.href, label: module.name } : back || null;

  return (
    <header className="flex max-w-4xl flex-col gap-4">
      {backTo ? (
        <Link
          href={backTo.href}
          className="inline-flex w-fit items-center gap-1.5 type-small text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden />
          {backTo.label}
        </Link>
      ) : null}
      <div className="flex items-center gap-4">
        <span className="grid size-13 shrink-0 place-items-center rounded-md bg-primary-soft text-primary-strong">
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
