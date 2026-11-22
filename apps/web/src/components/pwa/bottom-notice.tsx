import type { ReactNode } from "react";

/** A small note pinned to the bottom of the screen, above the phone's home bar. */
export function BottomNotice({ children }: { children: ReactNode }) {
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      <div className="pointer-events-auto flex max-w-md items-center gap-3 rounded-lg border bg-surface-3 px-4 py-3 shadow-lg">
        {children}
      </div>
    </div>
  );
}
