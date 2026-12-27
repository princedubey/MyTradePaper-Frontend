"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3, ChevronRight, Clock3, Download, FileText, LayoutGrid,
  Minus, PieChart, Plus, Search, Star, Wallet,
} from "lucide-react";
import { track } from "@/app/lib/analytics";
import { AuthSwitch } from "@/app/components/auth/AuthState";
import { Avatar } from "@/app/components/ds/Avatar";
import { Change } from "@/app/components/ds/Change";
import { Skeleton, SkeletonText } from "@/app/components/ds/Skeleton";
import { PriceChart, measured, type Hover } from "@/app/components/ds/PriceChart";
import { RollingNumber } from "@/app/components/ds/RollingNumber";
import { LogoMark } from "@/app/components/ds/Logo";
import { IndexCards } from "@/app/components/ds/IndexCards";
import { AppTile } from "@/app/components/agents/AppTile";
import { AGENT_APPS } from "@/app/lib/agent/apps";
import { titleCase } from "@/app/lib/text";
import { FAQ } from "@/app/lib/faq";
import { haptic } from "@/app/lib/haptics";
import { Spark } from "@/app/components/landing/Spark";
import { marketOpen } from "@/app/components/landing/market";
import {
  getCandles,
  getDayLine,
  getIndices,
  getMarketCapLeaders,
  getMovers,
  getQuote,
  type Candles,
  type IndexQuote,
  type MarketCapRow,
  type Mover,
  type Point,
  type Quote,
  type Range,
} from "@/app/lib/api";
import { pct, price, rupees, signedRupees } from "@/app/lib/format";
import { cn } from "@/app/lib/utils";
import { INDICES, getIndexDay, type IndexId } from "@/app/lib/indices";
import s from "./landing.module.css";
import { HeroBackground } from "@/app/components/landing/HeroBackground";

const REFRESH_MS = 60_000;
const START_CASH = 250000;

function useLive() {
  const [leaders, setLeaders] = useState<MarketCapRow[] | null>(null);
  const [hero, setHero] = useState<{ quote: Quote; candles: Candles; name: string } | null>(null);
  const [heroFailed, setHeroFailed] = useState(false);
  const [indices, setIndices] = useState<IndexQuote[] | null>(null);
  const [movers, setMovers] = useState<Mover[] | null>(null);
  // The movers request failed, as opposed to answering with no moves (Groww's lists are
  // empty for a while before the open).
  const [moversDown, setMoversDown] = useState(false);
  const [sparks, setSparks] = useState<Record<string, Point[]>>({});
  const [days, setDays] = useState<Partial<Record<IndexId, Point[]>>>({});
  const [open, setOpen] = useState(true);

  useEffect(() => {
    let alive = true;
    async function load() {
      getIndices().then((x) => alive && setIndices(x)).catch(() => alive && setIndices([]));
      INDICES.forEach((x) =>
        getIndexDay(x.id)
          .then((pts) => alive && setDays((d) => ({ ...d, [x.id]: pts })))
          .catch(() => alive && setDays((d) => ({ ...d, [x.id]: d[x.id] ?? [] }))),
      );
      // Movers don't depend on the leaders, so both are asked for at once.
      const moversP = getMovers(10).catch(() => null);
      const lead = await getMarketCapLeaders().catch(() => [] as MarketCapRow[]);
      if (!alive) return;
      setLeaders(lead);
      const top = lead[0];
      if (top) {
        Promise.all([getQuote(top.symbol), getCandles(top.symbol)])
          .then(([quote, candles]) => {
            if (!alive) return;
            setHero({ quote, candles, name: titleCase(top.name) });
            setHeroFailed(false);
          })
          .catch(() => alive && setHeroFailed(true));
      } else {
        setHeroFailed(true);
      }
      const m = await moversP;
      if (!alive) return;
      setMoversDown(!m);
      if (!m) return setMovers((x) => x ?? []);
      const all = [...m.gainers, ...m.losers];
      // The five biggest moves today, up or down.
      const five = [...all].sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct)).slice(0, 5);
      setMovers(five);
      five.forEach((f) =>
        getDayLine(f.symbol)
          .then((pts) => alive && setSparks((s) => ({ ...s, [f.symbol]: pts })))
          .catch(() => alive && setSparks((s) => ({ ...s, [f.symbol]: s[f.symbol] ?? [] })))
      );
    }
    // Refresh only while someone can see the page and prices can move: a hidden tab, or a
    // closed market after the first load, would only spend requests on the same numbers.
    let loaded = false;
    const tick = () => {
      const isOpen = marketOpen();
      setOpen(isOpen);
      if (document.hidden || (loaded && !isOpen)) return;
      loaded = true;
      load();
    };
    const onVisible = () => {
      if (!document.hidden && (!loaded || marketOpen())) tick();
    };
    tick();
    const t = setInterval(tick, REFRESH_MS);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      alive = false;
      clearInterval(t);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return { leaders, hero, heroFailed, indices, days, movers, moversDown, sparks, open };
}



export default function Landing() {
  const live = useLive();
  return (
    <div className={s.page} id="top">
      <Hero live={live} />
      <Intro />
      <Research />
      <Tour live={live} />
      <Market live={live} />
      <Agents />
      <Also />
      <Faq />
      <Closing />
    </div>
  );
}

type Live = ReturnType<typeof useLive>;

function More({ href, children, onClick }: { href: string; children: React.ReactNode; onClick?: () => void }) {
  return (
    <Link href={href} className={s.more} onClick={onClick}>
      {children}<ChevronRight size={18} strokeWidth={2} aria-hidden />
    </Link>
  );
}

function StartButton({ place }: { place: string }) {
  return (
    <AuthSwitch
      signedIn={
        <Link href="/dashboard" className={s.primary} onClick={() => track("cta-click", { place, target: "dashboard" })}>
          Go to dashboard
        </Link>
      }
      signedOut={
        <Link href="/signup" className={s.primary} onClick={() => track("cta-click", { place, target: "signup" })}>
          Start paper trading
        </Link>
      }
    />
  );
}

function Unavailable({ className }: { className?: string }) {
  return (
    <div className={cn(s.unavailable, className)}>
      <BarChart3 size={30} strokeWidth={1.4} aria-hidden />
      <p>Market data is currently unavailable.</p>
      <More href="/stocks">Browse stocks</More>
    </div>
  );
}

function Hero({ live }: { live: Live }) {
  return (
    <section className={s.hero}>
      <HeroBackground />
      <div className={s.heroCopy}>
        <h1>
          Free paper trading<br />
          <span className={s.soft}>for Indian stocks</span>
        </h1>
        <p className={s.heroSub}>
          Practice buying and selling Indian stocks with ₹2,50,000 in virtual money.
          Research companies and track your portfolio without risking real money.
        </p>
        <div className={s.actions}>
          <StartButton place="hero" />
          <More href="/stocks" onClick={() => track("cta-click", { place: "hero", target: "explore" })}>
            Browse stocks
          </More>
        </div>
        <p className={s.heroNote}>Free to join. No payment details needed.</p>
      </div>

      <div className={s.stage}>
        <div className={s.stageGlow} aria-hidden />
        <div className={s.devices}>
        <div className={s.laptop}>
          <div className={s.screen}>
            <div className={s.windowBar} aria-hidden>
              <span className={s.dots}><i /><i /><i /></span>
              <span className={s.windowTitle}><LogoMark size={16} shadow={false} /> MyTradePaper</span>
              <span className={s.windowEnd}>Virtual portfolio</span>
            </div>
            <div className={s.screenBody}>
              <aside className={s.sidebar} aria-label="Explore MyTradePaper">
                <Link href="/stocks"><Search size={16} /> Discover</Link>
                <a href="#practice"><Wallet size={16} /> Practice</a>
                <a href="#market"><BarChart3 size={16} /> Markets</a>
                <div className={s.sideLabel}>Leading companies</div>
                {(live.leaders ?? Array.from({ length: 4 }, () => null)).slice(0, 4).map((p, i) =>
                  p ? (
                    <Link key={p.symbol} href={`/stocks/${encodeURIComponent(p.symbol)}`} className={s.sideStock}>
                      <Avatar symbol={p.symbol} size={26} />
                      <span className={s.sideName}>{p.symbol}</span>
                      <span className={cn(s.sideChange, p.change >= 0 ? "text-positive" : "text-negative")}>{pct(p.changePct)}</span>
                    </Link>
                  ) : (
                    <div key={i} className={s.sideStock}><Skeleton className="h-6 w-full" /></div>
                  )
                )}
              </aside>
              <div className={s.mainChart}>
                <HeroStock live={live} />
              </div>
            </div>
          </div>
          <div className={s.laptopBase} aria-hidden><span /></div>
        </div>
        <HeroPhone live={live} />
        </div>
      </div>
    </section>
  );
}

function HeroStock({ live }: { live: Live }) {
  const h = live.hero;
  const [range, setRange] = useState<Range>("1D");
  const [hover, setHover] = useState<Hover>(null);
  if (!h && live.heroFailed) return <Unavailable className={s.chartUnavailable} />;
  if (!h) {
    return (
      <div className="min-w-0">
        <span className="flex w-fit items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 rounded-full bg-muted animate-pulse" />
          <span className="min-w-0">
            <SkeletonText className="text-sm font-semibold" bar="w-32" />
            <SkeletonText className="text-xs" bar="w-20" />
          </span>
        </span>
        <span className="relative block mt-4">
          <RollingNumber value="₹0,000.00" className="num block text-[32px] md:text-[40px] leading-none font-semibold tracking-tight invisible" />
          <Skeleton className="absolute left-0 top-1/2 -translate-y-1/2 h-8 md:h-10 w-48" />
        </span>
        <div className="text-sm leading-5 mt-2.5 min-h-5">
          <Skeleton className="inline-block align-middle h-3.5 w-32" />
        </div>
        <PriceChart className="mt-4" data={null} range="1D" onRange={() => {}} height={260} />
      </div>
    );
  }
  const { quote: q, candles, name } = h;
  const shown = hover?.v ?? q.ltp;
  const m = measured(hover, range, true);
  const from = range === "1D" ? q.prevClose : candles[range][0]?.[1];
  const delta = from ? shown - from : q.change;
  const deltaPct = from ? (delta / from) * 100 : q.changePct;
  const label = hover ? "" : range === "1D" ? (live.open ? "today" : "at close") : { "1W": "past week", "1M": "past month", "1Y": "past year" }[range];
  return (
    <div className="min-w-0">
      <Link href={`/stocks/${encodeURIComponent(q.symbol)}`} className="flex w-fit max-w-full items-center gap-2.5 group">
        <Avatar symbol={q.symbol} size={36} />
        <span className="min-w-0">
          <span className="block text-sm font-semibold truncate group-hover:text-brand">{name}</span>
          <span className="block text-xs text-muted-foreground">{q.symbol} · NSE</span>
        </span>
      </Link>
      <RollingNumber
        value={m ? m.big : `₹${price(shown)}`}
        className={cn("num block text-[32px] md:text-[40px] leading-none font-semibold tracking-tight mt-4", m && (m.up ? "text-positive" : "text-negative"))}
      />
      {m ? (
        <p className="text-sm leading-5 mt-2.5 block min-h-5 whitespace-nowrap overflow-hidden text-ellipsis text-muted-foreground num">{m.sub}</p>
      ) : (
        <Change change={delta} changePct={deltaPct} suffix={label} className="text-sm leading-5 mt-2.5 block min-h-5 whitespace-nowrap" />
      )}
      <PriceChart
        className="mt-4"
        data={candles}
        range={range}
        onRange={(r) => {
          setRange(r);
          setHover(null);
        }}
        prevClose={q.prevClose}
        height={260}
        onHover={setHover}
      />
    </div>
  );
}

function HeroPhone({ live }: { live: Live }) {
  const picks = (live.leaders ?? []).slice(1, 4);
  return (
    <div className={s.phone} aria-hidden>
      <div className={s.phoneScreen}>
        <div className={s.phoneStatus}><span>9:41</span><span className={s.island} /><span className={s.battery} /></div>
        <div className={s.phoneTitle}>Top companies</div>
        <div className={s.phoneSub}>NSE-listed stocks</div>
        <div className={s.phoneBalance}>
          <span>Your starting balance</span>
          <strong>₹2,50,000</strong>
          <small>Virtual funds</small>
        </div>
        <div className={s.phoneList}>
          {[0, 1, 2].map((i) => {
            const p = picks[i];
            return (
              <div key={i} className={s.phoneRow}>
                {p ? (
                  <>
                    <Avatar symbol={p.symbol} size={28} />
                    <span className={s.phoneStock}>
                      <b>{p.symbol}</b>
                      <small className={p.change >= 0 ? "text-positive" : "text-negative"}>{pct(p.changePct)}</small>
                    </span>
                  </>
                ) : (
                  <span className={s.phonePlaceholder} />
                )}
              </div>
            );
          })}
        </div>
        <div className={s.phoneHome} />
      </div>
    </div>
  );
}

function Intro() {
  return (
    <section className={s.intro}>
      <div className={s.wrap}>
        <h2>
          Learn stock trading<br />
          <span className={s.soft}>without using real money</span>
        </h2>
        <div className={s.stats}>
          <div><strong>₹2.5 lakh</strong><span>Virtual money in every new account</span></div>
          <div><strong>2,000+</strong><span>NSE-listed companies you can trade</span></div>
          <div><strong>₹0</strong><span>Free to create an account and use</span></div>
        </div>
      </div>
    </section>
  );
}

const RESEARCH = [
  { icon: BarChart3, title: "Financials", text: "View the company’s revenue, profits, and other financial data." },
  { icon: FileText, title: "Exchange filings", text: "Read announcements the company has submitted to the stock exchange." },
  { icon: PieChart, title: "Shareholding", text: "See who owns shares in the company." },
  { icon: LayoutGrid, title: "Peer companies", text: "Compare the company with similar businesses." },
];

function Research() {
  const [active, setActive] = useState(0);
  const current = RESEARCH[active];
  return (
    <section className={s.section} id="discover">
      <div className={s.wrap}>
        <div className={s.research}>
          <div className={s.researchCopy}>
            <h2>Research companies<br />before you trade</h2>
            <p className={s.researchSub}>
              View company financials, exchange announcements, and shareholder information. Compare companies to help decide which stocks to trade.
            </p>
            <Link href="/stocks" className={s.darkLink}>Search stocks<ChevronRight size={18} aria-hidden /></Link>
          </div>
          <div className={s.researchVisual}>
            <div className={s.researchOrbit} aria-hidden>
              <div className={s.orbitOne} />
              <div className={s.orbitTwo} />
              <div className={s.orbitThree} />
              <div className={s.orb}>
                <current.icon size={76} strokeWidth={1.1} />
              </div>
            </div>
            <div className={s.researchPanel}>
              <div className={s.researchTabs} role="tablist" aria-label="Company research">
                {RESEARCH.map((r, i) => (
                  <button
                    key={r.title}
                    type="button"
                    role="tab"
                    id={`research-tab-${i}`}
                    aria-selected={active === i}
                    aria-controls="research-panel"
                    tabIndex={active === i ? 0 : -1}
                    onClick={() => setActive(i)}
                    onKeyDown={(e) => {
                      let next = i;
                      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % RESEARCH.length;
                      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i + RESEARCH.length - 1) % RESEARCH.length;
                      else if (e.key === "Home") next = 0;
                      else if (e.key === "End") next = RESEARCH.length - 1;
                      else return;
                      e.preventDefault();
                      setActive(next);
                      document.getElementById(`research-tab-${next}`)?.focus();
                    }}
                  >
                    <r.icon size={18} strokeWidth={1.7} aria-hidden />
                    <span>{r.title}</span>
                  </button>
                ))}
              </div>
              <div id="research-panel" role="tabpanel" aria-labelledby={`research-tab-${active}`} className={s.researchDetail}>
                <strong>{current.title}</strong>
                <p>{current.text}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function TicketCard({ live }: { live: Live }) {
  const h = live.hero;
  const [qty, setQty] = useState(5);
  const most = h ? Math.max(1, Math.min(99, Math.floor(START_CASH / h.quote.ltp))) : 99;
  const count = Math.min(qty, most);
  if (!h && live.heroFailed) return <Unavailable className={s.tradeCard} />;
  return (
    <div className={s.tradeCard}>
      <div className={s.cardTop}>
        {h ? (
          <>
            <Avatar symbol={h.quote.symbol} size={36} />
            <div className="min-w-0 flex-1">
              <div className={s.cardTitle}>Buy {h.quote.symbol}</div>
              <div className={s.small}>Interactive order preview</div>
            </div>
          </>
        ) : (
          <>
            <Skeleton className="h-9 w-9 shrink-0" />
            <div><SkeletonText className={s.cardTitle} bar="w-28" /><SkeletonText className={s.small} bar="w-36" /></div>
          </>
        )}
      </div>
      <div className={s.quantity}>
        <button type="button" aria-label="One share fewer" disabled={!h || count <= 1} onClick={() => setQty(Math.max(1, count - 1))}>
          <Minus size={20} />
        </button>
        <div className={s.quantityValue} aria-live="polite">
          <RollingNumber value={String(count)} />
          <span>{count === 1 ? "share" : "shares"}</span>
        </div>
        <button type="button" aria-label="One share more" disabled={!h || count >= most} onClick={() => setQty(Math.min(most, count + 1))}>
          <Plus size={20} />
        </button>
      </div>
      <div className={s.summary}>
        <div><span>Price per share</span><b>{h ? rupees(h.quote.ltp) : <Skeleton className="h-4 w-20" />}</b></div>
        <div><span>Order value</span><b>{h ? rupees(h.quote.ltp * count) : <Skeleton className="h-4 w-20" />}</b></div>
        <div><span>Virtual cash remaining</span><b>{h ? rupees(START_CASH - h.quote.ltp * count) : <Skeleton className="h-4 w-20" />}</b></div>
      </div>
      {h ? (
        <Link
          href={`/stocks/${encodeURIComponent(h.quote.symbol)}`}
          className={cn(s.primary, s.full)}
          onClick={() => track("cta-click", { place: "try-it", target: "stock" })}
        >
          Explore {h.quote.symbol} and trade
        </Link>
      ) : (
        <Skeleton className={cn(s.full, "h-12")} />
      )}
    </div>
  );
}

// Example holdings. Prices are live; the quantities and buy prices are illustrative.
const EXAMPLE_QTY = [6, 14, 25];
const EXAMPLE_GAIN = [0.06, -0.03, 0.11];
const COLORS = ["#087f6b", "#6e8ef5", "#f0a35e"];

function PortfolioCard({ live }: { live: Live }) {
  const picks = (live.leaders ?? []).slice(1, 4);
  const holdings = picks.map((p, i) => ({ ...p, qty: EXAMPLE_QTY[i], cost: p.ltp * EXAMPLE_QTY[i] * (1 - EXAMPLE_GAIN[i]) }));
  const value = holdings.reduce((sum, h) => sum + h.ltp * h.qty, 0);
  const cost = holdings.reduce((sum, h) => sum + h.cost, 0);
  const cash = START_CASH - cost;
  if (live.leaders && !picks.length) return <Unavailable className={s.tradeCard} />;
  const loaded = picks.length > 0;
  return (
    <div className={s.tradeCard}>
      <div className={s.small}>Sample portfolio value</div>
      <div className={s.portfolioValue}>{loaded ? rupees(cash + value) : <Skeleton className="h-9 w-52 max-w-full" />}</div>
      <div className={s.portfolioChange}>
        {loaded ? (
          <Change change={value - cost} changePct={cost ? ((value - cost) / cost) * 100 : 0} suffix="overall" className="text-sm" />
        ) : <Skeleton className="h-4 w-40" />}
      </div>
      <div className={s.allocation} aria-hidden>
        {loaded ? (
          <>
            {holdings.map((h, i) => <span key={h.symbol} style={{ flex: Math.max(0, h.ltp * h.qty), background: COLORS[i] }} />)}
            {cash > 0 && <span style={{ flex: cash, background: "rgb(var(--input))" }} />}
          </>
        ) : <span style={{ flex: 1, background: "rgb(var(--muted))" }} />}
      </div>
      <div className={s.holdings}>
        {(loaded ? holdings : [null, null, null]).map((h, i) => {
          if (!h) return (
            <div key={i} className={s.holding}>
              <Skeleton className="h-8 w-8 shrink-0" />
              <div className="flex-1"><Skeleton className="h-4 w-24" /></div>
              <Skeleton className="h-4 w-20" />
            </div>
          );
          const pnl = h.ltp * h.qty - h.cost;
          return (
            <div key={h.symbol} className={s.holding}>
              <Avatar symbol={h.symbol} size={32} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{h.symbol}</div>
                <div className={s.small}>{h.qty} shares</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold tabular-nums">{rupees(h.ltp * h.qty)}</div>
                <div className={cn("text-xs tabular-nums", pnl >= 0 ? "text-positive" : "text-negative")}>{signedRupees(pnl)}</div>
              </div>
            </div>
          );
        })}
      </div>
      <p className={s.sampleNote}>Illustrative holdings valued at the latest available prices.</p>
    </div>
  );
}

function Tour({ live }: { live: Live }) {
  return (
    <section className={cn(s.section, s.gray)} id="practice">
      <div className={s.wrap}>
        <div className={s.heading}>
          <h2>Buy and sell stocks<br /><span className={s.soft}>with virtual money</span></h2>
          <p>Change the number of shares below to see the cost of a trade.<br className="hidden md:block" /> Track your stocks in a sample portfolio.</p>
        </div>
        <div className={s.tourGrid}>
          <div className={s.tourTile}>
            <div className={s.tileCopy}>
              <h3>Place a practice order</h3>
              <p>Choose a company, decide how many shares to buy, and review the estimated charges before placing your order.</p>
            </div>
            <TicketCard live={live} />
          </div>
          <div className={s.tourTile}>
            <div className={s.tileCopy}>
              <h3>Track your portfolio</h3>
              <p>View your available cash, the stocks you own, and your profits or losses.</p>
            </div>
            <PortfolioCard live={live} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Market({ live }: { live: Live }) {
  return (
    <section id="market" className={s.section}>
      <div className={s.wrap}>
        <div className={s.heading}>
          <h2>Track Indian<br /><span className={s.soft}>stock market prices</span></h2>
          <p>View major stock indices and the stocks with the largest price changes today.</p>
        </div>
        <div className={s.marketStatus}>
          <span><i className={live.open ? s.liveDot : undefined} />{live.open ? "NSE is open" : "NSE is closed"}</span>
          <More href="/stocks" onClick={() => track("cta-click", { place: "market", target: "explore" })}>View all stocks</More>
        </div>
        <div className={s.indices}>
          {live.indices && live.indices.length === 0 ? (
            <p className={s.empty}>Index values are currently unavailable.</p>
          ) : <IndexCards indices={live.indices} days={live.days} layout="row" />}
        </div>
        <div className={s.movers}>
          <div className={s.moversHead}>
            <h3>Today’s top gainers and losers</h3>
            <span>Company prices</span>
          </div>
          {(live.movers ?? Array.from({ length: 5 }, () => null)).map((m, i) =>
            m ? (
              <Link key={m.symbol} href={`/stocks/${encodeURIComponent(m.symbol)}`} className={cn(s.mover, "row-hover")}>
                <span className="flex items-center gap-3 min-w-0">
                  <Avatar symbol={m.symbol} name={m.name} />
                  <span className="min-w-0">
                    <span className="block font-medium truncate">{titleCase(m.name)}</span>
                    <span className="block text-sm text-muted-foreground">{m.symbol}</span>
                  </span>
                </span>
                <span className="hidden md:block"><Spark points={live.sparks[m.symbol]} up={m.change >= 0} /></span>
                <span className="text-right tabular-nums font-medium">
                  ₹{price(m.ltp)}
                  <Change change={m.change} changePct={m.changePct} mode="pct" className="md:hidden block text-sm font-normal" />
                </span>
                <Change change={m.change} changePct={m.changePct} mode="pct" className="hidden md:block text-right" />
              </Link>
            ) : (
              <div key={i} aria-hidden className={s.mover}>
                <span className="flex items-center gap-3 min-w-0">
                  <span className="h-10 w-10 shrink-0 rounded-full bg-muted animate-pulse" />
                  <span className="min-w-0 flex-1">
                    <SkeletonText className="font-medium" bar="w-40" />
                    <SkeletonText className="text-sm" bar="w-20" />
                  </span>
                </span>
                <span className="hidden md:block" />
                <span className="flex flex-col items-end">
                  <SkeletonText className="font-medium" bar="w-20" />
                  <SkeletonText className="md:hidden text-sm" bar="w-12" />
                </span>
                <SkeletonText className="hidden md:block text-right" bar="w-12" />
              </div>
            )
          )}
          {live.movers && live.movers.length === 0 && (
            <p className={s.empty}>
              {live.moversDown ? "We couldn’t load the latest prices. Please check back shortly." : "The biggest moves will appear here once trading begins."}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function Agents() {
  return (
    <section className={s.agentSection} id="assistants">
      <div className={s.wrap}>
        <div className={s.agents}>
          <div className={s.agentCopy}>
            <h2>Connect your<br /><span className={s.soft}>AI assistant</span></h2>
            <p>Connect MyTradePaper to Claude, ChatGPT, Cursor, and other apps that support MCP. Use your assistant to research stocks and check your portfolio.</p>
            <More href="/agents" onClick={() => track("cta-click", { place: "assistants", target: "agents" })}>Connect your assistant</More>
          </div>
          <div className={s.agentVisual}>
            <div className={s.agentApps}>
              {AGENT_APPS.slice(0, 4).map((a) => (
                <div key={a.name}>
                  <AppTile app={a} size={52} named={false} />
                  <span>{a.name}</span>
                </div>
              ))}
            </div>
            <div className={s.chat}>
              <div className={s.chatUser}>Which companies should I look into today?</div>
              <div className={s.chatReply}>
                <LogoMark size={28} shadow={false} />
                <p>Start with today’s biggest movers, then compare their financials and recent exchange announcements.</p>
              </div>
              <span className={s.chatNote}>Example conversation</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Also() {
  return (
    <section className={cn(s.section, s.gray)}>
      <div className={s.wrap}>
        <div className={s.heading}>
          <h2>More paper trading features</h2>
        </div>
        <div className={s.bento}>
          <article className={cn(s.bentoCard, s.clockCard)}>
            <div>
              <h3>Place orders when<br />the market is closed</h3>
              <p>Place an order after the market closes. It will execute at 9:16 AM IST on the next trading day.</p>
            </div>
            <div className={s.clockVisual} aria-hidden>
              <div className={s.clock}>
                {Array.from({ length: 12 }, (_, i) => <i key={i} style={{ transform: `rotate(${i * 30}deg)` }} />)}
                <span className={s.hourHand} />
                <span className={s.minuteHand} />
                <b />
              </div>
              <div className={s.orderToast}>
                <span><Clock3 size={20} /></span>
                <div><strong>Order queued</strong><small>Next trading day · 9:16 AM</small></div>
              </div>
            </div>
          </article>
          <article className={cn(s.bentoCard, s.watchCard)}>
            <div>
              <h3>Save stocks to<br />your watchlist</h3>
              <p>Add companies to your watchlist to follow their prices and find them again easily.</p>
            </div>
            <div className={s.watchVisual} aria-hidden>
              <div><span className={s.star}><Star size={30} fill="currentColor" strokeWidth={1} /></span></div>
              <div className={s.watchNote}><Star size={18} fill="currentColor" /><span>Saved to your watchlist</span></div>
            </div>
          </article>
          <article className={s.smallCard}>
            <PieChart size={30} strokeWidth={1.5} aria-hidden />
            <h3>View profits and losses</h3>
            <p>See profits from completed sales separately from gains and losses on shares you still hold.</p>
          </article>
          <article className={s.smallCard}>
            <Download size={30} strokeWidth={1.5} aria-hidden />
            <h3>Download your order history</h3>
            <p>Download your orders as a CSV file and explore your trading patterns in any spreadsheet.</p>
          </article>
          <article className={s.smallCard}>
            <LogoMark size={32} shadow={false} />
            <h3>Install the app</h3>
            <p>Add MyTradePaper to your phone or computer for quick access.</p>
          </article>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className={s.section} id="faq">
      <div className={cn(s.wrap, s.faqWrap)}>
        <div className={s.heading}>
          <h2>Frequently asked questions</h2>
          <p>Common questions about using MyTradePaper.</p>
        </div>
        <div className={s.faq}>
          {FAQ.map(([q, a], i) => {
            const on = open === i;
            return (
              <div key={q} className={s.faqItem}>
                <h3>
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    aria-expanded={on}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => {
                      haptic("select");
                      if (!on) track("faq-open", { question: i + 1 });
                      setOpen(on ? null : i);
                    }}
                    className={s.faqButton}
                  >
                    {q}
                    <Plus size={22} strokeWidth={1.6} aria-hidden className={cn(s.faqIcon, on && s.faqIconOpen)} />
                  </button>
                </h3>
                <div
                  id={`faq-a-${i}`}
                  role="region"
                  aria-labelledby={`faq-q-${i}`}
                  inert={!on}
                  className={s.faqAnswer}
                  style={{ gridTemplateRows: on ? "1fr" : "0fr" }}
                >
                  <div><p>{a}</p></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Closing() {
  return (
    <section className={s.closing}>
      <div className={s.wrap}>
        <LogoMark size={64} shadow={false} className="mx-auto mb-8" />
        <AuthSwitch
          signedIn={<h2>Continue your<br /><span className={s.soft}>paper trading</span></h2>}
          signedOut={<h2>Start paper trading<br /><span className={s.soft}>for free today</span></h2>}
        />
        <AuthSwitch
          signedIn={<p>Open your dashboard to view your portfolio and place trades.</p>}
          signedOut={<p>Create a free account and get ₹2,50,000 in virtual money.</p>}
        />
        <div className={s.actions}><StartButton place="closing" /></div>
      </div>
    </section>
  );
}
