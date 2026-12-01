import { useEffect, useRef, useState, type RefObject } from "react";

/** How long a finger rests on a field before the wheel opens. */
const HOLD_MS = 500;
/** Moving further than this before then is a scroll, not a hold. */
const SLOP_PX = 10;
/** One row of the wheel; the finger moves this far for each step. */
export const ROW_PX = 44;

/** The open wheel: where the field is, and how many rows the finger has moved from it. */
export type WheelState = { top: number; left: number; width: number; steps: number };

const buzz = (ms: number) => navigator.vibrate?.(ms);

/**
 * Hold a field for half a second and a wheel of values opens over it; slide the finger up or down to pick one and
 * let go to keep it. A tap still types, and a quick swipe still scrolls the page.
 */
export function useHoldWheel(
  ref: RefObject<HTMLInputElement | null>,
  on: {
    /** The wheel is about to open. */
    open: () => void;
    /** Whether a value exists that many rows away. */
    allowed: (steps: number) => boolean;
    pick: (steps: number) => void;
  },
) {
  const [wheel, setWheel] = useState<WheelState | null>(null);
  const latest = useRef(on);
  useEffect(() => {
    latest.current = on;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer: number | undefined;
    let origin: { x: number; y: number } | null = null;
    let open: WheelState | null = null;
    let picked = false;

    const show = (next: WheelState | null) => {
      open = next;
      setWheel(next);
    };
    const reset = () => {
      window.clearTimeout(timer);
      timer = undefined;
      origin = null;
    };

    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      origin = { x: e.clientX, y: e.clientY };
      timer = window.setTimeout(() => {
        const r = el.getBoundingClientRect();
        el.blur();
        latest.current.open();
        buzz(15);
        try {
          el.setPointerCapture(e.pointerId);
        } catch {}
        show({ top: r.top + r.height / 2, left: r.left, width: r.width, steps: 0 });
      }, HOLD_MS);
    };
    const move = (e: PointerEvent) => {
      if (!origin) return;
      if (!open) {
        if (Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > SLOP_PX) reset();
        return;
      }
      const steps = Math.round((e.clientY - origin.y) / ROW_PX);
      if (steps !== open.steps && latest.current.allowed(steps)) {
        buzz(5);
        show({ ...open, steps });
      }
    };
    const up = () => {
      reset();
      if (!open) return;
      latest.current.pick(open.steps);
      picked = true;
      show(null);
    };
    // While the wheel is open the finger moves it, not the page; letting go doesn't open the keyboard.
    const touchMove = (e: TouchEvent) => open && e.cancelable && e.preventDefault();
    const touchEnd = (e: TouchEvent) => {
      if (picked && e.cancelable) e.preventDefault();
      picked = false;
    };
    const contextMenu = (e: Event) => (timer !== undefined || open) && e.preventDefault();

    const listeners = [
      ["pointerdown", down],
      ["pointermove", move],
      ["pointerup", up],
      ["pointercancel", up],
      ["touchmove", touchMove],
      ["touchend", touchEnd],
      ["contextmenu", contextMenu],
    ] as const;
    for (const [type, fn] of listeners)
      el.addEventListener(type, fn as EventListener, { passive: false });
    return () => {
      reset();
      for (const [type, fn] of listeners) el.removeEventListener(type, fn as EventListener);
    };
  }, [ref]);

  return wheel;
}
