# MyTradePaper — Coding Guidelines

Before editing the frontend, read [CONTRIBUTING.md](CONTRIBUTING.md).

- **Stable loading:** reserve space for loading content with skeletons that match the final layout.
- **Authentication:** render state-dependent content with `AuthSwitch`, `SignedIn`, or `SignedOut` so the initial view matches the user's session.
- **Colors:** use `brand` teal for actions, selections, and success states. Use `positive` and `negative` for price and profit-or-loss movements.
- **Testing:** register new pages in `scripts/load-check.mjs` and keep the Load check workflow passing.
