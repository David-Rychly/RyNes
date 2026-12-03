"use client";

import { createContext, useContext, type ComponentProps } from "react";
import Link from "next/link";

/** Closes the full-page menu. Provided by `FullPageMenu`. */
export const CloseMenuContext = createContext<() => void>(() => {});

/** A link inside the menu: a real link for assistive tech, and choosing it closes the menu. */
export function MenuLink({ onClick, ...props }: ComponentProps<typeof Link>) {
  const close = useContext(CloseMenuContext);
  return (
    <Link
      {...props}
      onClick={(event) => {
        onClick?.(event);
        close();
      }}
    />
  );
}
