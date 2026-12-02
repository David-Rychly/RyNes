import { useEffect, useRef, useState, type RefObject } from "react";
import { attachHoldGesture, type HoldHandlers, type WheelState } from "./hold-gesture";

export { ROW_PX, type WheelState } from "./hold-gesture";

/**
 * Hold a field for a moment and a wheel of values opens over it; slide the finger up or down to pick one and
 * let go to keep it. A tap still types, and a quick swipe still scrolls the page.
 */
export function useHoldWheel(ref: RefObject<HTMLInputElement | null>, on: HoldHandlers) {
  const [wheel, setWheel] = useState<WheelState | null>(null);
  const latest = useRef(on);
  useEffect(() => {
    latest.current = on;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return attachHoldGesture(el, () => latest.current, setWheel);
  }, [ref]);

  return wheel;
}
