# Frontend Development Guide

Use this guide when adding or changing the MyTradePaper interface. All paths below are relative to `web-app/`.

## 1. Visual language

| Token | Purpose | Examples |
| --- | --- | --- |
| `brand` | Application identity and completed or active states | Teal check marks, receipts, Buy buttons, "Filled", "Live", and status indicators |
| `positive` | An increase in a financial value | Rising prices, profits, gainers, and chart movements |
| `negative` | A decrease in a financial value | Falling prices, losses, and chart movements |

## 2. Overlays and motion

Every overlay needs both an opening and a closing animation.

| Element | Implementation |
| --- | --- |
| Sheets, dialogs, and full-screen viewers | Use `Sheet`, or `useSheetMotion` from `app/components/ds/sheet-motion.ts`. Keep the element mounted until `onHidden`. |
| Menus | Apply `.menu-pop` and control visibility with `data-closed`. Keep closed menus in the DOM. |
| Hover hints | Use `Tooltip` from `app/components/ds/Tooltip.tsx`. ESLint rejects `title` attributes used for this purpose. |

On phones, sheets slide up from the bottom. On larger screens, they use a brief fade and scale with the same easing and duration. When the user prefers reduced motion, use a simple fade or disable the animation. Avoid bouncing effects and movement on hover.

## 3. Authentication-dependent content

Pages are generated as static HTML. Before the first paint, the inline script in `app/lib/auth-script.ts` reads the sign-in cookie and sets `data-auth="in"` or `data-auth="out"` on the `<html>` element.

- Render content that depends on authentication with `AuthSwitch`, `SignedIn`, or `SignedOut` from `app/components/auth/AuthState.tsx`.
- Use `useLoggedIn()` only in effects and event handlers. Conditional rendering based on that hook can briefly show signed-out content to a signed-in user.
- Authentication wrappers use `display: contents`. Arrange their children by applying `flex flex-col gap-*` to the parent.
- Store values needed by server components, including the initial authentication script, in plain modules outside `"use client"` files.

## 4. Loading without layout shift

Reserve the final space for every element before its data arrives.

- **Text:** use `<SkeletonText className="…" bar="w-24" />` with the same typography classes as the loaded text.
- **Stock lists:** use `<RowSkeleton rows={n} />`. Share one constant between the data selection and the skeleton.
- **Additional sections:** provide a matching placeholder for any content that appears after loading.
- **Account-dependent sections:** wrap holdings, orders, watchlists, and positions in `<Hold id="…">` from `app/components/ds/Hold.tsx`. This stores the rendered height and restores it before the next visit paints. Use `<RowSkeleton hold="…">` with the same ID inside it.
- **Fonts:** keep `display: "optional"` to prevent text from reflowing when fonts load.
- **Images:** give logos and pictures fixed dimensions, as `Avatar` does.

## 5. Adding and checking pages

1. Register the page in `PUBLIC` or `PRIVATE` in `scripts/load-check.mjs`, or both if both visitor types can open it.
2. Add simulated responses for new API requests to the `API` table in that script.
3. Check the page in a browser on desktop and mobile, including its loading and signed-in states.
4. Make sure the **Load check** workflow passes.

The Load check opens pages for signed-in and signed-out visitors at three screen sizes, in light and dark themes, while delaying prices, fonts, and logos. Any layout shift or incorrect authentication state fails the check. Each screen-size and theme combination runs as a separate job.

For pull requests, `scripts/load-check-pages.mjs` traces imports to select affected pages. Changes to shared layouts, navigation, styles, public assets, or configuration run every page. Pushes to `main` also run every page, as do changes to pages that have not been registered. Changes limited to documentation and unrelated scripts skip the browser checks.
