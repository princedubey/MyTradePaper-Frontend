# Usage Analytics

MyTradePaper supports optional analytics through [Umami Cloud](https://umami.is). Collection is off until both `NEXT_PUBLIC_UMAMI_WEBSITE_ID` and `NEXT_PUBLIC_UMAMI_DOMAINS` are configured.

## Configuration

| Setting | Value |
| --- | --- |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | The website ID from your Umami project |
| `NEXT_PUBLIC_UMAMI_DOMAINS` | The domains on which analytics may run |

Implementation: [`app/lib/analytics.ts`](../app/lib/analytics.ts) and [`app/components/analytics/Umami.tsx`](../app/components/analytics/Umami.tsx).

## Privacy rules

- Analytics uses no cookies. Visits are counted with a hash that changes daily.
- Browsers sending Do Not Track or Global Privacy Control are excluded.
- Only configured domains are tracked.
- Page views contain the URL path and the referring site's origin. Query strings and fragments are omitted, except for the campaign code described below.
- `/auth`, `/connect`, and `/logout` do not send page views because their URLs may contain authentication tokens or authorization requests.
- Event properties are limited to the values listed below. They exclude personal information, stock symbols, trade amounts, quantities, tokens, and identifiers.
- Orders submitted through MCP or API keys are recorded in the server's order log, using the `source` column, and do not generate website analytics events.

## Event catalog

To add an event, define it in `EventName` and document it here. Record meaningful user actions, excluding passive behavior such as hovering, scrolling, and typing.

### Acquisition and authentication

| Event | Data | When |
| --- | --- | --- |
| `cta-click` | `place`: hero, try-it, market, search, closing, navbar, menu, footer, dashboard-card, stock, connect; `target`: signup, login, agents, dashboard, stock, explore | A sign-up, sign-in, agents, dashboard or Explore link is pressed |
| `faq-open` | `question`: 1–n | A landing-page question is opened |
| `sign-in-prompt` | `for`: trade, watchlist | A signed-out visitor tries to trade or star a stock |
| `sign-up` | `method`: email-code, google, password | An account is made: with an emailed code, by a first Google sign-in, or (before codes) the password form |
| `sign-up-failed` | `reason`: missing-field, taken, rate-limit, security-check, error | The sign-up form is refused |
| `sign-in` | `method`: email-code, password, google | Someone signs in to an account they already have |
| `sign-in-failed` | `method`; `reason`: wrong-password, rate-limit, security-check, refused, error | A sign-in fails |
| `code-sent`, `code-resent` | `purpose`: signin, signup, password | A sign-in, sign-up or password code is emailed (resent: a new one from the code step) |
| `code-failed` | `purpose`; `reason`: wrong, expired, too-many, typo, blocked-domain, rate-limit, security-check, unavailable, error | A code isn't sent (typo, throwaway or dead domain, limits) or a code typed is refused |

### Orders and watchlists

| Event | Data | When |
| --- | --- | --- |
| `trade-open` | `side`: buy, sell | Buy or Sell is pressed on a stock page |
| `order` | `side`; `source`: web; `queued`: true when placed while the market is closed | An order goes through |
| `first-order` | `queued` | The account's first order (checked once per browser) |
| `order-failed` | `side`; `reason`: not-enough-cash, not-enough-shares, signed-out, error | An order is refused |
| `order-cancel` | `result`: cancelled, already-filled | A waiting order is cancelled |
| `watchlist-add`, `watchlist-remove` | none | A stock is starred or unstarred |

### Market discovery and research

| Event | Data | When |
| --- | --- | --- |
| `search-pick` | `from`: results, recent, movers; `position` | A search result is opened |
| `chart-range` | `range` | A chart range is chosen |
| `chart-type` | `type`: line, candles | The chart type is switched |
| `financials-open` | none | The Financials tab is opened |
| `filings-open` | none | The Filings tab is opened |
| `filing-click` | none | A filing is opened in the viewer |
| `filing-ask-ai` | `app`: Claude, ChatGPT, Gemini, copy | A filing is sent to an AI app, or its prompt copied |
| `filings-error` | none | Filings didn't load |
| `shareholding-open` | none | The Shareholding tab is opened |
| `movers-cap` | `cap`: large, mid, small | The company size on Explore's movers is switched |
| `map-universe` | `universe`: 50, 100, 500 | The Explore market map's index is switched |
| `map-sector-open` | none | A sector on the market map is opened (zoomed in, on larger screens and phones) |
| `map-stock-open` | none | A stock tile on the market map is tapped |
| `leaderboard-period` | `period` | The leaderboard period is switched |
| `portfolio-view` | `view`: total, today | The portfolio return view is switched |

### Account settings and integrations

| Event | Data | When |
| --- | --- | --- |
| `theme-change` | `theme`: light, dark, system | The theme is changed |
| `profile-save` | `fields`: which settings changed, like `displayName` or `pattern` (never the new value) | Profile settings are saved |
| `password-add`, `google-link` | none | A sign-in method is added |
| `password-change` | none | A password is changed with an emailed code |
| `app-trades` | `mode`: autopilot, confirm | A connected app's trading mode is changed |
| `app-disconnect` | none | A connected app is removed |
| `api-key-create` | `scope` | An API key is made |
| `api-key-revoke` | none | An API key is turned off |
| `email-updates` | `on`: yes, no; `from`: settings, link | Product update emails are turned on or off, in Settings or from an email's unsubscribe link |

### AI assistants

| Event | Data | When |
| --- | --- | --- |
| `agent-app-pick` | `app`: claude, chatgpt, cursor, claude-code, other | An app is picked on /agents |
| `agent-copy` | `what`: prompt, server-address, setup-code; `app` | Something is copied on /agents |
| `agent-open-app` | `app`: Claude, ChatGPT | A Claude or ChatGPT chip in the /agents intro is pressed, opening that app with the prompt |
| `agent-connect-started` | `access`: read, trade (what the app asked for) | A signed-in person reaches an app's approval page |
| `agent-connect-finished` | `result`: allowed, denied; `access` | They answer it |

### Installation and errors

| Event | Data | When |
| --- | --- | --- |
| `install-click` | `device`: ios, other | Install is pressed on the install card |
| `app-installed` | none | The browser reports MyTradePaper was installed |
| `page-error` | none | A page crashed and showed "Something went wrong" |

## Campaign tracking

Shared links can include a campaign code, for example `https://example.com/?r=c1`. Record the meaning of each code in the table below.

| Code | Campaign |
| --- | --- |
| — | No campaigns are currently registered. |

A valid code contains 1–12 letters or digits. When a visitor arrives, the site includes the code in the initial page view, attaches it to the visit as `campaign`, and removes it from the address bar.

In Umami, filter page views by query strings containing `r=c1`, or filter sessions where `campaign` equals `c1`. Use sequential codes for new campaigns.

## Suggested reports

| Report | Configuration |
| --- | --- |
| Registration funnel | `/` → `/signup` → `sign-up` |
| First trade funnel | `/` → `sign-in` → `first-order` |
| Assistant connection funnel | `/agents` → `agent-copy` → `agent-connect-finished` |
| Trading funnel | Stock page → `trade-open` → `order` |
| Conversion goals | `sign-up`, `first-order`, `agent-connect-finished` |
| Returning visitors | Use Umami's retention report to compare weekly activity. |
| Event breakdowns | Group `cta-click` by `place`, `order-failed` by `reason`, `agent-copy` by `app`, and `sign-in` by `method`. |
