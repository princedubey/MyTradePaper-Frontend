<div align="center">
  <img src="docs/logo.png" alt="MyTradePaper logo" width="88">

# MyTradePaper — Paper Trading for Indian Stocks

**A free stock market simulator for learning to invest in NSE stocks with virtual money**

[![License: MIT](https://img.shields.io/badge/License-MIT-2dd4a7.svg)](LICENSE)
![Next.js](https://img.shields.io/badge/Next.js-React-000000?logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Flutter](https://img.shields.io/badge/Flutter-02569B?logo=flutter&logoColor=white)

[Web app](https://github.com/princedubey/MyTradePaper-Frontend) · [Backend API](https://github.com/princedubey/MyTradePaper-Backend) · [Mobile app](https://github.com/princedubey/MyTradePaper-Mobile) · [Get started](#get-started)

</div>

![MyTradePaper home page for paper trading Indian stocks](docs/screenshots/landing-desktop.webp)

Every new user receives **₹2,50,000** in virtual funds. Users can research NSE-listed companies, place simulated trades, and review how their portfolio performs. The application is educational and handles no real money.

## Screenshots

### Research individual stocks

![Reliance Industries stock chart and market movers in MyTradePaper](docs/screenshots/stock-desktop.webp)

### Search the market

![Search for NSE stocks and view top market movers](docs/screenshots/search-desktop.webp)

### Light theme

![MyTradePaper home page in the light theme](docs/screenshots/landing-light.webp)

### Mobile experience

<p align="center">
  <img src="docs/screenshots/landing-mobile.webp" alt="MyTradePaper responsive website on a phone" width="280">
  &nbsp;&nbsp;
  <img src="docs/screenshots/mobile-app.webp" alt="MyTradePaper Flutter mobile app showing the Markets screen" width="280">
</p>

## Get started

You need Node.js 22.18 or later. Run the [backend](https://github.com/princedubey/MyTradePaper-Backend), then open a second terminal:

```bash
git clone https://github.com/princedubey/MyTradePaper-Frontend.git
cd MyTradePaper-Frontend
npm ci
cp -n .env.example .env.local
npm run dev -- --port 3001
```

Visit [localhost:3001](http://localhost:3001). The `-n` option preserves an existing `.env.local` file.

## Product guide

| Area | Capabilities |
| --- | --- |
| Market discovery | Search more than 2,000 NSE stocks, browse sector maps, and follow indices and daily movers. |
| Company research | View charts, financials, exchange filings, shareholding patterns, and comparable companies. |
| Simulated trading | Place market orders, queue orders outside market hours, and review estimated charges. |
| Personal portfolio | Monitor cash and holdings, compare daily and overall returns, manage a watchlist, and export orders. |
| Connected assistants | Connect MCP clients through OAuth or manage personal API keys in Settings. |
| Installable app | Add the website to a phone or desktop home screen. |

## How the frontend is organized

```text
web-app/
├── app/             Pages, route handlers, components, and shared libraries
│   ├── components/  Navigation, authentication, and reusable interface elements
│   └── lib/         API client, formatting, and application logic
├── public/          Static files, app icons, and the service worker
├── scripts/         Browser checks and stock-list maintenance
└── docs/            Analytics, market reference, and product plans
```

The interface is built with Next.js, React, TypeScript, and Tailwind CSS. Price charts use TradingView Lightweight Charts. Configure the site's connection to the API using the variables in [.env.example](.env.example).

## Before submitting changes

Run these commands from the root of this repository:

```bash
npm run typecheck
npm run lint
npm run build
```

Follow the [frontend development guide](CONTRIBUTING.md) when editing the interface.

## Further reading

- [Backend guide](https://github.com/princedubey/MyTradePaper-Backend)
- [Mobile app guide](https://github.com/princedubey/MyTradePaper-Mobile)
- [Analytics](docs/analytics.md)
- [Indian market reference](docs/research.md)
- [Product roadmap](docs/improvement-plan.md)

## Frequently asked questions

### Does MyTradePaper use real money?
No. MyTradePaper is an educational paper trading simulator. Every new account starts with ₹2,50,000 in virtual funds.

### Which stocks can I trade?
You can search and trade stocks and ETFs listed on India's National Stock Exchange (NSE).

### Can I use MyTradePaper on my phone?
Yes. The website adapts to phones and can be installed as a progressive web app. There is also a [Flutter app for iOS and Android](https://github.com/princedubey/MyTradePaper-Mobile).

## License

Distributed under the [MIT License](LICENSE).
