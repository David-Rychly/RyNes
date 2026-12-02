import { useEffect, useRef, useState } from "react";
import { attachHoldGesture, type HoldHandlers, type WheelState } from "./hold-gesture";

export { ROW_PX, type WheelState } from "./hold-gesture";

/**
 * Hold a field for a moment and a wheel of values opens over it; slide the finger up or down to pick one and
 * let go to keep it. A tap still types, and a quick swipe still scrolls the page. Pass `ref` to the field.
 */
export function useHoldWheel(on: HoldHandlers) {
  const [wheel, setWheel] = useState<WheelState | null>(null);
  const [el, ref] = useState<HTMLElement | null>(null);
  const latest = useRef(on);
  useEffect(() => {
    latest.current = on;
  });

  useEffect(() => {
    if (!el) return;
    return attachHoldGesture(el, () => latest.current, setWheel);
  }, [el]);

  return { wheel, ref };
}
