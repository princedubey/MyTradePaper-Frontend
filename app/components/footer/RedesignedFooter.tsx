"use client";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { LogoMark } from "@/app/components/ds/Logo";
import { HomeLink } from "@/app/components/ds/HomeLink";
import { ThemeSwitch } from "@/app/components/theme/ThemeToggle";
import { AuthSwitch } from "@/app/components/auth/AuthState";
import { track } from "@/app/lib/analytics";
import { cn } from "@/app/lib/utils";
import { COLUMNS, LEGAL, type FooterColumn } from "./links";
import { FLink, MarketLine } from "./parts";
import s from "./footer.module.css";

const year = new Date().getFullYear();

const extra: FooterColumn[] = [
  {
    title: "Your account",
    links: [
      { label: "Portfolio", href: "/portfolio" },
      { label: "Watchlist", href: "/watchlist" },
      { label: "Order history", href: "/portfolio/orders" },
    ],
  },
];

const titles: Record<string, string> = {
  Markets: "Markets",
  Agents: "AI assistants",
  About: "About",
};

export function RedesignedFooter({ landing }: { landing: boolean }) {
  const columns = [COLUMNS[0], extra[0], ...COLUMNS.slice(1)];
  return (
    <div className={cn(s.inner, !landing && s.other)}>
      <div className={s.top}>
        <div>
          <HomeLink className={s.brand} aria-label="MyTradePaper home">
            <LogoMark size={28} shadow={false} />
            <span>MyTradePaper</span>
          </HomeLink>
          <p className={s.tagline}>Free paper trading<br />for the Indian stock market.</p>
        </div>
        <AuthSwitch
          signedIn={<Link href="/dashboard" className={s.topLink}>Continue to your dashboard <ChevronRight size={16} aria-hidden /></Link>}
          signedOut={<Link href="/signup" className={s.topLink} onClick={() => track("cta-click", { place: "footer", target: "signup" })}>Create your free account <ChevronRight size={16} aria-hidden /></Link>}
        />
      </div>

      <div className={s.directory}>
        <div className={s.status}>
          <MarketLine />
          <p>Research stocks and place orders<br />at any time of day.</p>
          <Link href="/agents" className={s.agentLink} onClick={() => track("cta-click", { place: "footer", target: "agents" })}>
            Connect an AI assistant <ChevronRight size={14} aria-hidden />
          </Link>
        </div>
        <nav aria-label="Footer" className={s.nav}>
          {columns.map((c) => (
            <div key={c.title}>
              <h2>{titles[c.title] ?? c.title}</h2>
              <ul>
                {c.links.map((l) => (
                  <li key={l.href}>
                    <FLink link={l} className={s.link} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className={s.disclaimer}>
        <p>MyTradePaper is an educational simulator. All balances and trades use virtual funds, and nothing here is investment advice. Market prices are based on NSE market data.</p>
      </div>
      <div className={s.bottom}>
        <p>Copyright © {year} Prince Dubey</p>
        <div className={s.legal}>
          {LEGAL.map((l) => <FLink key={l.href} link={l} className={s.link} />)}
          <a href="#top" className={s.back} onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
          }}>Back to top</a>
        </div>
        <ThemeSwitch />
      </div>
    </div>
  );
}
