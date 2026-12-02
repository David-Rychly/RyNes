/** How long a finger rests on a field before the wheel opens; shorter than the phone's own long press (~400-500ms). */
const HOLD_MS = 350;
/** Moving further than this before then is a scroll, not a hold. */
const SLOP_PX = 10;
/** One row of the wheel; the finger moves this far for each step. */
export const ROW_PX = 44;

/**
 * The open wheel: where the field is, how far the finger has turned it in rows (`pos`, fractional), and the
 * value that's nearest the middle (`steps`, what letting go keeps).
 */
export type WheelState = { top: number; left: number; width: number; steps: number; pos: number };

export type HoldHandlers = {
  /** The wheel is about to open. */
  open: () => void;
  /** Whether a value exists that many rows away. */
  allowed: (steps: number) => boolean;
  pick: (steps: number) => void;
};

const buzz = (ms: number) => navigator.vibrate?.(ms);

/**
 * Wires the hold-and-slide gesture to a field and returns its cleanup. `show` receives the open wheel, or null.
 *
 * On a real phone the browser's own long press (text selection) takes the touch over and sends `pointercancel`,
 * after which no more pointer events arrive. So a touch is followed through touch events to its end, and the
 * long press is blocked (`contextmenu`, `selectstart`) while a hold is pending or the wheel is open.
 */
export function attachHoldGesture(
  el: HTMLElement,
  on: () => HoldHandlers,
  onShow: (wheel: WheelState | null) => void,
) {
  let timer: number | undefined;
  let origin: { x: number; y: number } | null = null;
  let open: WheelState | null = null;
  let picked = false;
  let frame = 0;

  const show = (next: WheelState | null) => {
    open = next;
    cancelAnimationFrame(frame);
    onShow(next);
  };
  // Finger moves come faster than the screen draws; draw the latest once a frame.
  const showSoon = (next: WheelState) => {
    open = next;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => onShow(next));
  };
  const reset = () => {
    window.clearTimeout(timer);
    timer = undefined;
    origin = null;
  };

  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    reset();
    origin = { x: e.clientX, y: e.clientY };
    timer = window.setTimeout(() => {
      timer = undefined;
      const r = el.getBoundingClientRect();
      el.blur();
      on().open();
      buzz(15);
      try {
        el.setPointerCapture(e.pointerId);
      } catch {}
      show({ top: r.top + r.height / 2, left: r.left, width: r.width, steps: 0, pos: 0 });
    }, HOLD_MS);
  };
  const moveTo = (x: number, y: number) => {
    if (!origin) return;
    if (!open) {
      if (Math.hypot(x - origin.x, y - origin.y) > SLOP_PX) reset();
      return;
    }
    // The wheel turns with the finger, smoothly: dragging up brings the higher values from below to the middle.
    let pos = (origin.y - y) / ROW_PX;
    if (!on().allowed(Math.round(pos))) pos = open.steps;
    const steps = Math.round(pos);
    if (steps !== open.steps) buzz(5);
    showSoon({ ...open, steps, pos });
  };
  const finish = (keep: boolean) => {
    reset();
    if (!open) return;
    if (keep) on().pick(open.steps);
    picked = true;
    show(null);
  };

  // A touch the browser cancels is still followed through touch events, which keep coming.
  const pointerCancel = (e: PointerEvent) => e.pointerType !== "touch" && finish(false);
  // While the wheel is open the finger moves it, not the page; letting go doesn't open the keyboard.
  const touchMove = (e: TouchEvent) => {
    const t = e.touches[0];
    if (t) moveTo(t.clientX, t.clientY);
    if (open && e.cancelable) e.preventDefault();
  };
  const touchEnd = (e: TouchEvent) => {
    finish(e.type === "touchend");
    if (picked && e.cancelable) e.preventDefault();
    picked = false;
  };
  const block = (e: Event) => (timer !== undefined || open) && e.preventDefault();

  const listeners = [
    ["pointerdown", down],
    ["pointermove", (e: PointerEvent) => moveTo(e.clientX, e.clientY)],
    ["pointerup", () => finish(true)],
    ["pointercancel", pointerCancel],
    ["touchmove", touchMove],
    ["touchend", touchEnd],
    ["touchcancel", touchEnd],
    ["contextmenu", block],
    ["selectstart", block],
  ] as const;
  for (const [type, fn] of listeners)
    el.addEventListener(type, fn as EventListener, { passive: false });
  return () => {
    reset();
    for (const [type, fn] of listeners) el.removeEventListener(type, fn as EventListener);
  };
}
