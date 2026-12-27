# Indian Equity Market Reference

This reference documents the NSE equity market rules used by MyTradePaper, as recorded in December 2026. Check for exchange updates before changing the calendar or fee calculations.

## Trading sessions

All times are Indian Standard Time (IST). Source: [Zerodha's market session guide](https://support.zerodha.com/category/trading-and-markets/trading-faqs/market-sessions/articles/what-are-pre-market-and-post-market-sessions-and-orders).

| Time | Exchange activity |
| --- | --- |
| 09:00–09:08 | Pre-open order collection. Market and limit orders are accepted until 09:05, followed by limit orders only. Collection ends randomly between 09:08 and 09:10. |
| 09:10–09:12 | Pre-open orders are matched at a single opening price. |
| 09:12–09:15 | Transition to the regular session. |
| **09:15–15:30** | **Regular continuous trading.** |
| 15:00–15:30 | Period used to calculate the volume-weighted closing price for stocks without futures and options. |
| 15:30–15:45 | Closing auction for stocks with futures and options. |
| 15:50–16:00 | Post-close session, accepting market orders at the closing price. |

The simulator accepts immediate orders during regular trading hours on trading days. Orders submitted at other times are queued until the next session opens. The shared calendar is defined in [`app/lib/market-hours.ts`](../app/lib/market-hours.ts).

## Exchange holidays in 2026

The calendar comes from the NSE circular dated 12 December 2025 ([copy of the circular](https://rhnvrm.github.io/stock-market-circulars/circulars/nse/2025/nse-2025-12-12-64f77fa4407e27e6-trading-holidays-for-the-calendar-year-2026)) and includes a subsequently announced holiday.

<details>
<summary>View the 2026 holiday calendar</summary>

| Date | Day | Occasion |
| --- | --- | --- |
| 15 Jan 2026 | Thu | Maharashtra municipal elections (special holiday announced later: [Business Standard](https://www.business-standard.com/markets/news/stock-market-holiday-january-15-maharashtra-elections-126011500103_1.html), [Angel One](https://www.angelone.in/announcements/market/trading-holiday-on-15-jan-2026-on-account-of-municipal-elections-in-maharashtra)) |
| 26 Jan 2026 | Mon | Republic Day |
| 3 Mar 2026 | Tue | Holi |
| 26 Mar 2026 | Thu | Shri Ram Navami |
| 31 Mar 2026 | Tue | Shri Mahavir Jayanti |
| 3 Apr 2026 | Fri | Good Friday |
| 14 Apr 2026 | Tue | Dr. Baba Saheb Ambedkar Jayanti |
| 1 May 2026 | Fri | Maharashtra Day |
| 28 May 2026 | Thu | Bakri Id |
| 26 Jun 2026 | Fri | Muharram |
| 14 Sep 2026 | Mon | Ganesh Chaturthi |
| 2 Oct 2026 | Fri | Mahatma Gandhi Jayanti |
| 20 Oct 2026 | Tue | Dussehra |
| 10 Nov 2026 | Tue | Diwali Balipratipada |
| 24 Nov 2026 | Tue | Prakash Gurpurb Sri Guru Nanak Dev |
| 25 Dec 2026 | Fri | Christmas |

</details>

Additional holidays fell on weekends: 15 February (Mahashivratri), 21 March (Id-Ul-Fitr), 15 August (Independence Day), and 8 November (Diwali Laxmi Pujan).

[Choice](https://choiceindia.com/news/muhurat-trading-2026-date-timings-market-holidays) reported Muhurat trading on Sunday, 8 November 2026, from 14:20 to 15:30. This time was reported in the news and was not specified in the NSE circular.

## Transaction charges

The following rates are based on [Zerodha's charges](https://www.zerodha.com/charges), except where another source is linked. The frontend estimates are implemented in [`app/lib/charges.ts`](../app/lib/charges.ts).

| Fee | Delivery trades | Intraday trades |
| --- | --- | --- |
| Securities transaction tax (STT) | 0.1% on purchases and sales | 0.025% on sales only |
| NSE transaction charge | 0.00307% per side, effective 1 March 2026 ([circular copy](https://rhnvrm.github.io/stock-market-circulars/circulars/nse/2026/nse-2026-02-27-f0042baf6ef37ea8-revision-in-transaction-charges)) | Same as delivery |
| SEBI turnover fee | 0.0001%, or ₹10 per crore | Same as delivery |
| Stamp duty on purchases | 0.015% | 0.003% |
| GST | 18% of brokerage, transaction charges, and SEBI fees | Same as delivery |
| Example brokerage at Zerodha | ₹0 | 0.03% per executed order, capped at ₹20 |
| Example depository charge at Zerodha | ₹15.34 per stock per selling day | Not applicable |

The 2026 budget increased STT for futures and options from 1 April 2026; equity delivery and intraday rates remained the same ([Groww](https://groww.in/blog/what-is-stt), [Business Standard](https://www.business-standard.com/markets/news/markets-fm-hikes-stt-on-fo-trades-surprise-move-126020100888_1.html)). Brokerage and depository charges differ between brokers.

### Example: a ₹1,00,000 trade

| Transaction | Approximate charges |
| --- | --- |
| Delivery purchase | ₹118.74: ₹100 STT + ₹3.07 transaction charge + ₹0.10 SEBI fee + ₹0.57 GST + ₹15 stamp duty |
| Delivery sale | ₹103.74, plus any depository charge |
| Intraday purchase and sale | ₹82.70, assuming ₹20 brokerage on each side |

Display estimates to the paisa and label them as approximate. The exact rounding applied to STT on contract notes has not been verified.

## Settlement and price limits

- **Settlement:** all equities have settled on the next trading day (T+1) since 27 January 2023 ([Business Standard](https://bsppd.business-standard.com/amp/article/markets/stock-markets-achieve-complete-transition-to-t-1-settlement-regime-123012700707_1.html)). An optional same-day settlement beta began in March 2024 ([Business Standard](https://www.business-standard.com/markets/capital-market-news/sebi-introduces-beta-version-of-t-0-rolling-settlement-cycle-on-optional-basis-124032100799_1.html)).
- **Broker account behavior:** newly purchased shares may be marked T1 until the next trading day. Proceeds from a sale can generally be reused immediately, while withdrawal is available after settlement.
- **Stock price bands:** fixed bands are typically 2%, 5%, 10%, or 20% around the previous close. The exchange rejects orders outside the applicable band. Stocks with derivatives, or stocks included in indices with derivatives, use dynamic price ranges.
- **Market-wide circuit breakers:** index movements of 10%, 15%, and 20% trigger trading halts whose duration depends on the time of day ([Upstox](https://upstox.com/help-center/what-are-price-bands-and-circuit-breakers-41535/), [SEBI](https://www.sebi.gov.in/legal/circulars/jun-2001/index-based-market-wide-circuit-breaker-in-compulsory-rolling-settlement_17986.html)).
- **Order quantities:** equity cash trades can be as small as one share. Lot sizes and freeze quantities apply to futures and options.
