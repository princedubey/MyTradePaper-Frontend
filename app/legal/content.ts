/**
 * The Terms of Service and Privacy Policy, as data, so both pages share one layout and the
 * wording can change without touching markup. Inline `code` is written with backticks.
 * Keep them in line with what the site and server actually do.
 */
export type Item = string | { lead: string; text: string };
export type Block = { p: string } | { list: Item[] };
export type LegalSection = { id: string; title: string; blocks: Block[] };
export type LegalDoc = { title: string; updated: string; intro: string; sections: LegalSection[] };

export const CONTACT = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";

export const TERMS: LegalDoc = {
  title: "Terms of Service",
  updated: "27 December 2026",
  intro:
    "MyTradePaper is a free educational simulator for NSE stocks. Using the service means you accept the following terms.",
  sections: [
    {
      id: "practice-money",
      title: "Practice money only",
      blocks: [
        {
          p: "Your account contains virtual funds with no monetary value. Funds cannot be withdrawn, and simulated orders are never sent to a broker or exchange. We may correct or reset balances when necessary.",
        },
      ],
    },
    {
      id: "not-advice",
      title: "Not investment advice",
      blocks: [
        {
          p: "Information on this site is provided for education and should not be treated as investment advice. Market data from public sources may contain errors or delays.",
        },
      ],
    },
    {
      id: "account",
      title: "Your account",
      blocks: [
        {
          p: "You must be at least 18 years old to use this service. You are responsible for activity on your account, including actions by connected applications and API keys. Do not misuse the service, circumvent its restrictions, or use it unlawfully. Violations may result in account suspension.",
        },
      ],
    },
    {
      id: "no-warranty",
      title: "No warranty",
      blocks: [
        {
          p: "The service is provided without warranties. To the fullest extent permitted by law, we are not responsible for losses arising from your use of it.",
        },
      ],
    },
    {
      id: "changes",
      title: "Changes and law",
      blocks: [
        {
          p: "The date at the top of this page identifies the current version of these terms, which we may revise. These terms are governed by Indian law, and the courts of Mumbai have jurisdiction.",
        },
      ],
    },
    {
      id: "contact",
      title: "Contact",
      blocks: [{ p: CONTACT ? `Questions or account deletion: ${CONTACT}.` : "For questions or account deletion, contact the MyTradePaper support team." }],
    },
  ],
};

export const PRIVACY: LegalDoc = {
  title: "Privacy Policy",
  updated: "27 December 2026",
  intro:
    "We collect the information needed to operate your practice account. We don't sell your data or show ads. Personal data is handled under India's Digital Personal Data Protection Act, 2023.",
  sections: [
    {
      id: "what-we-collect",
      title: "What we collect",
      blocks: [
        {
          p: "Your username, email and password if you set one (stored only as a hash), or your name, email and photo link from Google sign-in. Sign-in codes we email you are stored only as a hash and deleted within two days. Your profile, practice trades, watchlist and connected apps. Your IP address is used briefly for sign-in limits and bot checks, and isn't stored.",
        },
      ],
    },
    {
      id: "cookies",
      title: "Cookies",
      blocks: [
        {
          p: "Sign-in cookies keep you signed in for up to 7 days, and a few settings are saved in your browser. No tracking cookies.",
        },
      ],
    },
    {
      id: "sharing",
      title: "Who sees it",
      blocks: [
        {
          p: "Google (for sign-in), Cloudflare (when bot protection is enabled), and the configured email provider support parts of MyTradePaper. Your leaderboard entry is public unless you hide it in Settings. Apps you connect see what you allow.",
        },
      ],
    },
    {
      id: "your-rights",
      title: "Your choices",
      blocks: [
        {
          p: "You can change most details in Settings. We may email you about new features; every email has an unsubscribe link, and you can also turn them off in Settings. To see, correct or delete your data, email us, and we'll reply within 30 days.",
        },
      ],
    },
    {
      id: "contact",
      title: "Contact",
      blocks: [{ p: CONTACT ? `Privacy questions and data requests: ${CONTACT}.` : "For privacy questions and data requests, contact the MyTradePaper support team." }],
    },
  ],
};
