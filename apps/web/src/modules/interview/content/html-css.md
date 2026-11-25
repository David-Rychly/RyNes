## What is the difference between relative, absolute, fixed and sticky positioning?

> Difference between relative, absolute, fixed, and sticky positioning
> Practical scenarios for using different CSS positioning

- `static` (the default) follows normal flow; `top`/`left` don't apply.
- `relative` stays in flow and shifts visually from its own position. It also becomes the **containing block** for absolute children.
- `absolute` leaves the flow and is placed relative to the nearest positioned ancestor. Use it for badges, dropdowns and overlays inside a card.
- `fixed` leaves the flow and is placed relative to the viewport. Use it for a bottom nav or a toast area.
- `sticky` behaves like relative until the element hits its offset while scrolling, then sticks inside its parent. Use it for table headers and section titles.

```css
.card { position: relative; }
.card .badge { position: absolute; top: 8px; right: 8px; }
.list-header { position: sticky; top: 0; }
```

### In plain words

`relative` stays in the flow and becomes the anchor for absolute children. `absolute` is placed against that anchor. `fixed` is placed against the viewport. `sticky` scrolls normally until it hits its offset, then sticks.

### Go deeper

- `sticky` silently does nothing when an ancestor has `overflow: hidden/auto`, or when the parent is no taller than the element.
- A `transform`, `filter` or `contain` on an ancestor makes it the containing block even for `fixed` children, a classic bug with modals inside animated containers. Render modals in a portal at the end of `body`, or use the native `<dialog>` top layer.

## What is semantic HTML and why does it matter?

> Basic HTML concepts and semantic HTML elements

Semantic elements say what content **is**: `header`, `nav`, `main`, `article`, `section`, `aside`, `footer`, `button`, `label`, `h1`–`h6`, `ul`/`li`, `table`. Screen readers use them to navigate (landmarks, heading lists), browsers give them built-in behaviour (a `button` is focusable and works with Enter and Space), and search engines understand the page better.

```html
<main>
  <h1>Home tasks</h1>
  <section aria-labelledby="today">
    <h2 id="today">Today</h2>
    <ul><li><button type="button">Take out the bins</button></li></ul>
  </section>
</main>
```

### In plain words

Use elements for what they are, not just divs. Screen readers navigate by landmarks and headings, and real buttons get keyboard support for free.

### Go deeper

The first rule of ARIA: don't use ARIA if a native element does the job. A `<div onClick>` needs `role="button"`, `tabIndex` and key handlers to match a `<button>`. Use one `h1` per page and don't skip heading levels.

## CSS Grid or Flexbox? When do you use each?

> Explain CSS Grid vs Flexbox and when to use each.
> Grid (CSS & Tailwind topics list)

**Flexbox** is one-dimensional: items in a row *or* a column, with sizes driven by their content. Use it for toolbars, button groups, centring, and nav items. **Grid** is two-dimensional: rows *and* columns at once, with the layout driven by the container. Use it for page layouts, card grids, and anything that must line up in both directions.

```css
.toolbar { display: flex; align-items: center; gap: 8px; }
.toolbar .spacer { flex: 1; }

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); /* responsive without media queries */
  gap: 16px;
}
```

### In plain words

Flexbox for one direction (a toolbar, a row of buttons), Grid for two (page layouts, card galleries). The `auto-fill` + `minmax` trick gives you a responsive grid without media queries.

### Go deeper

`subgrid` lets nested elements align to the parent grid's tracks (card titles and footers lining up across cards). Both support `gap`, so you rarely need margins between items.

## How do you build responsive designs?

> How do you implement responsive design in modern web apps?
> Responsive Design, Media Queries (CSS & Tailwind topics list)

Start mobile-first: design for the narrow screen, then add `min-width` media queries for larger ones. Use fluid layouts (Grid with `minmax`, Flexbox `wrap`, percentages), relative units (`rem`, `%`, `vw`), fluid type with `clamp()`, and responsive images (`srcset`, `sizes`, `<picture>`). Container queries style a component by **its own** width, not the viewport's.

```css
.title { font-size: clamp(1.5rem, 1rem + 2vw, 2.75rem); }

@media (min-width: 768px) { .layout { grid-template-columns: 240px 1fr; } }

.card-list { container-type: inline-size; }
@container (min-width: 500px) { .card { flex-direction: row; } }
```

Don't forget the `<meta name="viewport" content="width=device-width, initial-scale=1">` tag, touch targets of at least 44 px, and media features like `prefers-reduced-motion`.

### In plain words

Mobile-first: write the phone layout by default, then add `min-width` media queries as space grows. Use fluid units, `clamp()` for type, and container queries when a component should react to its own width.
## What are CSS variables (custom properties)?

> CSS Variables (CSS & Tailwind topics list)

Custom properties (`--name: value`) are variables that **cascade and inherit** like other properties, and can change at runtime, unlike Sass variables. They're the base of theming and design tokens.

```css
:root { --primary: oklch(0.7 0.15 250); --radius-md: 8px; }
[data-theme="ember"] { --primary: oklch(0.72 0.17 45); }

.button { background: var(--primary); border-radius: var(--radius-md); }
.button.small { --radius-md: 6px; } /* overridden for this subtree only */
```

This app does exactly that: each color scheme is a `data-theme` on `<html>` that redefines the token variables.

### In plain words

Variables that cascade and can change at runtime, unlike Sass ones. Override them on a parent and everything inside updates; that's how theming works, including this app's color schemes.

### Go deeper

`var(--x, fallback)` provides a default. `@property` registers a typed variable (`syntax: "<color>"`), which makes it animatable. JavaScript can read and set them: `el.style.setProperty("--progress", "40%")`.

## How do you use Tailwind's @apply, @layer, dark mode and custom breakpoints?

> CSS & Tailwind: @apply, @layer, Dark Mode, Custom Breakpoints, Spacing

- **`@apply`** inlines utilities into your own CSS class. Use it sparingly, for things you can't put in markup (third-party HTML, prose); prefer components for reuse.
- **`@layer`** puts CSS into the `base`, `components` or `utilities` cascade layer, so utilities always override component styles regardless of source order.
- **Dark mode**: `dark:` variants follow `prefers-color-scheme` by default. Switch to a class or attribute with a custom variant.
- **Breakpoints and spacing**: in Tailwind v4, theme values are CSS variables in `@theme`. Spacing comes from one `--spacing` base (`p-4` = `calc(var(--spacing) * 4)`).

```css
@import "tailwindcss";

@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));

@theme {
  --breakpoint-xs: 30rem;   /* enables xs:… */
  --spacing: 0.25rem;
}

@layer components {
  .prose a { @apply text-primary underline underline-offset-2; }
}
```

### In plain words

`@apply` pulls utilities into your own class, `@layer` controls which styles win, dark mode is a variant you can point at a class or attribute, and in v4 you add breakpoints as theme variables.

### Go deeper

In v4, `@utility` defines your own utilities that work with variants (`hover:`, `md:`), as this app's `p-card` and `type-*` utilities do. Also mention design tokens: Tailwind is most maintainable when the theme maps to the design system rather than arbitrary values like `p-[13px]`.

## How do you put 5 divs in a row without flex, margin or padding?

> Inline 5 `<div>` Elements in a Row, without flex, margin, or padding (hint: display: inline-block)

```css
.row > div { display: inline-block; width: 20%; }
```

Watch for the gap: whitespace between inline-block elements in the HTML renders as a space, so 5 × 20% plus spaces wraps. Fix it with `font-size: 0` on the parent (and reset it on the children), or remove the whitespace in the HTML.

Other answers: `display: grid; grid-template-columns: repeat(5, 1fr)` on the parent, `display: table-cell` on the children, or `float: left` (the old way).

### In plain words

`inline-block` with 20% width. The gotcha is the whitespace between the tags in your HTML: it renders as a gap and pushes the fifth one down, so zero out the parent's font size.
## How do you make a website accessible (WCAG)?

> What are web accessibility standards (WCAG) and how do you implement them?

WCAG are the W3C guidelines, organised as **POUR**: perceivable, operable, understandable, robust. Most companies target **level AA**. In practice:

- Semantic HTML and correct headings; labels on every input; meaningful `alt` text.
- Everything works with the **keyboard**, with a visible focus ring and a logical order. Dialogs trap focus and return it on close.
- Contrast of at least 4.5:1 for text; never color alone to show status (add an icon or a word).
- ARIA only where HTML falls short (`aria-expanded`, `aria-live` for async messages).
- Respect `prefers-reduced-motion` and zoom to 200%.

Test with axe or Lighthouse (automated checks catch maybe 30–40%), then manually with the keyboard and a screen reader (VoiceOver, NVDA).

### In plain words

Semantic HTML, labels on inputs, alt text, enough contrast, everything works with a keyboard and a visible focus ring, and never colour alone to show meaning. Run axe or Lighthouse, then actually try it with a keyboard and a screen reader.

### Go deeper

The European Accessibility Act has applied since June 2025, so accessibility is a legal requirement for many EU products. Put a11y checks in CI: Storybook's a11y addon (used in this repo), `jest-axe`, or Playwright with `@axe-core/playwright`.

## A CSS animation is janky on mobile. How do you find and fix it?

> A CSS animation is janky on mobile devices—how do you identify and fix the issue?

**Find**: record it in the Chrome DevTools Performance panel with CPU throttling, or remote-debug the real phone. Look for long frames and purple *Layout* or green *Paint* blocks during the animation; turn on "Paint flashing" and "Layer borders" in Rendering.

**Fix**: animate only `transform` and `opacity`, which the compositor handles without layout or paint. Avoid animating `width`, `height`, `top`, `left`, `box-shadow` or `filter` on large areas.

```css
.drawer { transform: translateX(-100%); transition: transform 200ms ease-out; }
.drawer.open { transform: translateX(0); }
.drawer { will-change: transform; } /* only on elements that really animate */
```

Also: avoid layout thrashing in JavaScript (reading `offsetHeight` after writing styles in a loop), use `requestAnimationFrame` instead of `setInterval`, reduce what's animated at once, and respect `prefers-reduced-motion`.

### In plain words

Record it in the Performance panel with CPU throttling and look for layout and paint work on every frame. Usually the fix is to animate `transform` and `opacity` instead of `left`, `width` or `top`, because those can run on the GPU.

### Go deeper

Too many `will-change` layers use up GPU memory, which also causes jank on low-end phones. CSS animations, the Web Animations API and scroll-driven animations of `transform` and `opacity` run on the compositor, off the main thread, so they stay smooth even when JavaScript is busy. A `requestAnimationFrame` loop in JavaScript doesn't.
