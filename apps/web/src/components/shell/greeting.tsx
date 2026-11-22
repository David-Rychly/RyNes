"use client";

import { useId, type ReactNode } from "react";
import { catchError } from "next/error";
import { Loading, Skeleton } from "@repo/ui/components/skeleton";

// Time of day and the date depend on the viewer's clock and locale. The server renders a
// neutral fallback; an inline script swaps in the real text before first paint, and on
// client-side navigations the component computes it directly.

function greetingNow() {
  const h = new Date().getHours();
  return h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function dateNow() {
  return new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
}

function LiveText({ compute, fallback }: { compute: () => string; fallback: string }) {
  const id = useId();
  const text = typeof window === "undefined" ? fallback : compute();
  return (
    <>
      <span id={id} suppressHydrationWarning>
        {text}
      </span>
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: `{var n=document.getElementById(${JSON.stringify(id)});if(n)n.textContent=(${compute.toString()})()}`,
        }}
      />
    </>
  );
}

/** Without a name ("Good morning") when the signed-in user couldn't be loaded. */
export function Greeting({ name }: { name?: string }) {
  return (
    <>
      <LiveText compute={greetingNow} fallback="Hello" />
      {name ? `, ${name}` : null}
    </>
  );
}

export function TodayDate() {
  return <LiveText compute={dateNow} fallback="Today" />;
}

/** The dashboard's big heading that holds the greeting. */
export function GreetingHeading({ children }: { children: ReactNode }) {
  return (
    <h1 className="type-display text-[44px] leading-[44px] tracking-[-0.035em] text-balance sm:text-[72px] sm:leading-[70px]">
      {children}
    </h1>
  );
}

/** One line of the heading, shown while the signed-in user is loading. */
export function GreetingSkeleton() {
  return (
    <Loading label="Loading your greeting">
      <Skeleton className="h-[44px] w-80 max-w-full sm:h-[70px] sm:w-[36rem]" />
    </Loading>
  );
}

/** If the signed-in user fails to load, greet without a name instead of failing the page. */
export const GreetingBoundary = catchError(function GreetingFallback() {
  return (
    <GreetingHeading>
      <Greeting />
    </GreetingHeading>
  );
});
