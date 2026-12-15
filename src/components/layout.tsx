import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  ChevronRight,
  Compass,
  ExternalLink,
  Fingerprint,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  PlayCircle,
  ScanSearch,
  Settings2,
  ShieldCheck,
  Sparkles,
  UserRound,
  Wallet,
  X,
} from "lucide-react";
import { cn } from "../utils/cn";
import { useApp } from "../context/AppContext";
import {
  FAUCET_URL,
  ONYX_CHAIN_ID,
  ONYX_GNOWEB,
  REALM_PATH,
  walletName,
} from "../lib/gno";
import { shortAddress } from "../lib/reputation";
import { WalletButton } from "./wallet";
import { DataModeBadge } from "./ui";
import { Logo, OnyxMark } from "./brand";

/* -------------------------------------------------------------------------- */
/*  Marketing chrome                                                          */
/* -------------------------------------------------------------------------- */

const marketingLinks = [
  { label: "Protocol", to: "/docs" },
  { label: "Explorer", to: "/explorer" },
  { label: "Demo", to: "/demo" },
  { label: "Issuers", to: "/issuer" },
  { label: "Verify", to: "/verify" },
  { label: "Docs", to: "/docs" },
];

export function MarketingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled ? "glass border-b border-line/80" : "border-b border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-6 px-5 sm:px-8">
        <Link to="/" aria-label="TrustLayer home">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {marketingLinks.map((link) => (
            <Link
              key={link.to + link.label}
              to={link.to}
              className="rounded-lg px-3 py-2 text-[13px] text-slate-400 transition-colors hover:bg-white/[0.04] hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-1.5 rounded-full border border-line/80 bg-white/[0.02] px-2.5 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.1em] text-slate-400 sm:inline-flex">
            <span className="size-1.5 rounded-full bg-mint pulse-dot text-mint" />
            Onyx testnet
          </span>
          <WalletButton size="sm" />
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="rounded-lg border border-line p-2 text-slate-300 lg:hidden"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-line bg-[#070c13]/98 px-5 pb-5 pt-3 backdrop-blur-xl lg:hidden">
          <nav className="flex flex-col">
            {marketingLinks.map((link) => (
              <Link
                key={link.to + link.label}
                to={link.to}
                className="flex items-center justify-between border-b border-line/60 py-3 text-[14px] text-slate-300"
              >
                {link.label}
                <ChevronRight className="size-4 text-slate-600" />
              </Link>
            ))}
            <Link
              to="/connect"
              className="mt-4 flex h-11 items-center justify-center rounded-xl bg-mint text-sm font-medium text-[#03130e]"
            >
              Connect wallet
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

export function MarketingFooter() {
  const columns = [
    {
      title: "Protocol",
      links: [
        { label: "How it works", to: "/docs#how-it-works" },
        { label: "Reputation engine", to: "/docs#reputation" },
        { label: "Verification", to: "/verify" },
        { label: "Live demo guide", to: "/demo" },
        { label: "Issuer network", to: "/issuer" },
      ],
    },
    {
      title: "Developers",
      links: [
        { label: "Documentation", to: "/docs" },
        { label: "Realm API", to: "/docs#contract-api" },
        { label: "Deploy the realm", to: "/docs#deployment" },
        { label: "Security model", to: "/docs#security" },
      ],
    },
    {
      title: "Network",
      links: [
        { label: "Onyx explorer", to: ONYX_GNOWEB, external: true },
        { label: "Faucet", to: FAUCET_URL, external: true },
        { label: "Adena wallet", to: "https://adena.app", external: true },
        { label: "Gno.land docs", to: "https://docs.gno.land", external: true },
      ],
    },
  ];

  return (
    <footer className="relative border-t border-line bg-[#05090f]">
      <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-[13px] leading-relaxed text-slate-500">
              Proof of contribution. Reputation you can verify. A portable reputation layer
              built natively on Gno.land.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-lg border border-line bg-white/[0.02] px-3 py-2 font-mono text-[10.5px] text-slate-500">
              <OnyxMark className="text-mint" />
              {ONYX_CHAIN_ID} · Onyx testnet
            </div>
          </div>
          {columns.map((column) => (
            <div key={column.title}>
              <h4 className="text-[11px] font-medium uppercase tracking-[0.16em] text-slate-400">
                {column.title}
              </h4>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    {"external" in link && link.external ? (
                      <a
                        href={link.to}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[12.5px] text-slate-500 transition-colors hover:text-slate-200"
                      >
                        {link.label}
                        <ExternalLink className="size-3" />
                      </a>
                    ) : (
                      <Link
                        to={link.to}
                        className="text-[12.5px] text-slate-500 transition-colors hover:text-slate-200"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-line/70 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11.5px] text-slate-600">
            © {new Date().getFullYear()} TrustLayer. Testnet software — reputation records are
            public and not financial advice.
          </p>
          <div className="flex items-center gap-4 text-[11.5px] text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-mint" /> Onyx connected
            </span>
            <Link to="/docs#security" className="transition-colors hover:text-slate-300">
              Security
            </Link>
            <span className="font-mono text-[10.5px]">v1.0.0</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* -------------------------------------------------------------------------- */
/*  Application shell                                                         */
/* -------------------------------------------------------------------------- */

const workspaceNav = [
  { label: "Overview", to: "/dashboard", icon: LayoutDashboard },
  { label: "Public profile", to: "/profile", icon: UserRound, dynamic: true },
  { label: "Edit profile", to: "/profile/edit", icon: Settings2 },
  { label: "Attestations", to: "/attestations", icon: History },
  { label: "Issue attestation", to: "/issue", icon: Plus },
];

const protocolNav = [
  { label: "Live demo guide", to: "/demo", icon: PlayCircle },
  { label: "Explorer", to: "/explorer", icon: Compass },
  { label: "Verify a record", to: "/verify", icon: ScanSearch },
  { label: "Issuer console", to: "/issuer", icon: BadgeCheck },
  { label: "Admin registry", to: "/admin", icon: ShieldCheck },
  { label: "Documentation", to: "/docs", icon: BookOpen },
];

const titles: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": { title: "Overview", subtitle: "Your verifiable contribution record" },
  "/profile/edit": { title: "Edit profile", subtitle: "Manage your public identity" },
  "/attestations": { title: "Attestations", subtitle: "Every verified record on your profile" },
  "/issue": { title: "Issue attestation", subtitle: "Sign a verifiable contribution record" },
  "/demo": { title: "Live demo", subtitle: "Guided Onyx deployment and verification" },
  "/explorer": { title: "Explorer", subtitle: "Inspect public reputation and credentials" },
  "/verify": { title: "Verify", subtitle: "Independently check any attestation" },
  "/issuer": { title: "Issuer console", subtitle: "Manage authorized issuance" },
  "/admin": { title: "Admin registry", subtitle: "Issuer permissions and protocol configuration" },
  "/docs": { title: "Documentation", subtitle: "Protocol mechanics, API and deployment" },
  "/connect": { title: "Connect", subtitle: "Set up your Gno wallet and network" },
};

export function NetworkPill() {
  const { network, refreshNetwork } = useApp();
  return (
    <button
      type="button"
      onClick={() => void refreshNetwork()}
      className="group inline-flex items-center gap-2 rounded-full border border-line bg-white/[0.02] px-2.5 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.1em] text-slate-400 transition-colors hover:border-line hover:text-slate-200"
      title="Re-check the Onyx RPC connection"
    >
      {network.checking ? (
        <RefreshCw className="size-3 animate-spin" />
      ) : (
        <span className={cn("size-1.5 rounded-full", network.reachable ? "bg-mint" : "bg-rose")} />
      )}
      <span className="hidden sm:inline">
        {network.checking
          ? "Checking"
          : network.reachable
            ? `Onyx · ${network.height ? `#${Number(network.height).toLocaleString()}` : "online"}`
            : "RPC offline"}
      </span>
    </button>
  );
}

function SidebarLink({
  to,
  label,
  icon: Icon,
  onNavigate,
}: {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  onNavigate?: () => void;
}) {
  return (
    <NavLink
      to={to}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "group flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] transition-colors",
          isActive
            ? "bg-white/[0.06] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
            : "text-slate-400 hover:bg-white/[0.03] hover:text-slate-200",
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon className={cn("size-4", isActive ? "text-mint" : "text-slate-500 group-hover:text-slate-300")} />
          <span className="flex-1">{label}</span>
          {isActive ? <span className="size-1.5 rounded-full bg-mint" /> : null}
        </>
      )}
    </NavLink>
  );
}

function Sidebar({
  onNavigate,
  onConnect,
}: {
  onNavigate?: () => void;
  onConnect: () => void;
}) {
  const { wallet, dataset, disconnect, realm, network } = useApp();
  const profileAddress = wallet.account?.address ?? dataset.profiles[0]?.address ?? "";
  const profileHref = profileAddress ? `/profile/${profileAddress}` : "/explorer";

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center border-b border-line/80 px-5">
        <Link to="/" onClick={onNavigate}>
          <Logo compact />
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5">
        <div className="px-3 pb-2 text-[10px] font-medium uppercase tracking-[0.16em] text-slate-600">
          Workspace
        </div>
        <nav className="space-y-0.5">
          {workspaceNav.map((item) => (
            <SidebarLink
              key={item.to}
              to={item.dynamic ? profileHref : item.to}
              label={item.label}
              icon={item.icon}
              onNavigate={onNavigate}
            />
          ))}
        </nav>

        <div className="mt-6 px-3 pb-2 text-[10px] font-medium uppercase tracking-[0.16em] text-slate-600">
          Protocol
        </div>
        <nav className="space-y-0.5">
          {protocolNav.map((item) => (
            <SidebarLink
              key={item.to}
              to={item.to}
              label={item.label}
              icon={item.icon}
              onNavigate={onNavigate}
            />
          ))}
        </nav>

        <div className="mt-6 rounded-xl border border-line/80 bg-[#080f17] p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-slate-500">
              Realm
            </span>
            <DataModeBadge />
          </div>
          <div className="mt-2 truncate font-mono text-[10.5px] text-slate-500" title={REALM_PATH}>
            {REALM_PATH.replace("gno.land/", "")}
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-slate-500">
            <span className={cn("size-1.5 rounded-full", network.reachable ? "bg-mint" : "bg-rose")} />
            {network.reachable ? "Onyx RPC online" : "Onyx RPC offline"}
            <span className="ml-auto text-slate-600">{ONYX_CHAIN_ID}</span>
          </div>
          <div className="mt-1 text-[10px] text-slate-600">
            {realm.state === "available" ? "Live realm read succeeded" : "Showing preview dataset"}
          </div>
        </div>
      </div>

      <div className="border-t border-line/80 p-3">
        {wallet.status === "connected" && wallet.account ? (
          <div className="rounded-xl border border-line bg-white/[0.02] p-3">
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg bg-mint/10 text-mint">
                <Fingerprint className="size-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate font-mono text-[11px] text-slate-200">
                  {shortAddress(wallet.account.address, 9, 4)}
                </div>
                <div className="text-[10px] text-slate-500">
                  {wallet.provider ?? walletName()} · {wallet.account.chainId}
                </div>
              </div>
              <button
                type="button"
                onClick={() => void disconnect()}
                className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-white/5 hover:text-rose"
                aria-label="Disconnect wallet"
              >
                <LogOut className="size-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={onConnect}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-white/[0.02] py-2.5 text-[12px] text-slate-300 transition-colors hover:border-mint/30 hover:text-mint"
          >
            <Wallet className="size-3.5" /> Connect wallet
          </button>
        )}
      </div>
    </div>
  );
}

export function DataNotice() {
  const { mode, realm, network, refresh } = useApp();
  const isChain = mode === "chain";
  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-xl border px-4 py-3 sm:flex-row sm:items-center sm:justify-between",
        isChain ? "border-mint/20 bg-mint/[0.04]" : "border-amber/20 bg-amber/[0.035]",
      )}
    >
      <div className="flex items-start gap-2.5">
        <span
          className={cn(
            "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border text-[9px]",
            isChain ? "border-mint/40 text-mint" : "border-amber/40 text-amber",
          )}
        >
          {isChain ? <Sparkles className="size-2.5" /> : "!"}
        </span>
        <div className="text-[11.5px] leading-relaxed">
          {isChain ? (
            <span className="text-slate-300">
              Reading live state from <span className="font-mono text-mint">{REALM_PATH}</span> on
              Onyx. Scores are computed from valid attestations.
            </span>
          ) : (
            <span className="text-slate-400">
              <span className="font-medium text-amber">Preview dataset.</span>{" "}
              {network.reachable
                ? "The Onyx RPC is online but no TrustLayer realm is deployed at this path yet."
                : "The Onyx RPC is unreachable from this browser."}{" "}
              <span className="text-slate-500">Live transactions require the deployed realm.</span>
            </span>
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 pl-6 sm:pl-0">
        {realm.error ? (
          <span className="hidden max-w-[220px] truncate text-[10.5px] text-slate-600 lg:block" title={realm.error}>
            {realm.error}
          </span>
        ) : null}
        <Link
          to="/demo"
          className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-1 text-[10.5px] text-slate-400 transition-colors hover:text-mint"
        >
          Demo guide
        </Link>
        {!isChain ? (
          <Link
            to="/docs#deployment"
            className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-1 text-[10.5px] text-slate-400 transition-colors hover:text-mint"
          >
            Deploy realm
          </Link>
        ) : null}
        <button
          type="button"
          onClick={() => void refresh()}
          className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-1 text-[10.5px] text-slate-400 transition-colors hover:text-white"
        >
          <RefreshCw className="size-3" /> Refresh
        </button>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);
  const route = Object.keys(titles)
    .sort((a, b) => b.length - a.length)
    .find((key) => location.pathname === key || location.pathname.startsWith(`${key}/`));
  const meta = titles[route ?? "/dashboard"] ?? {
    title: "TrustLayer",
    subtitle: "Verifiable contribution infrastructure",
  };

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-ink">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] border-r border-line/80 bg-[#060b11] lg:block">
        <Sidebar onConnect={() => setConnectOpen(true)} />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 left-0 w-[280px] border-r border-line bg-[#060b11] shadow-panel animate-fade-in">
            <Sidebar
              onNavigate={() => setMobileOpen(false)}
              onConnect={() => {
                setMobileOpen(false);
                setConnectOpen(true);
              }}
            />
          </div>
        </div>
      ) : null}

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-30 border-b border-line/80 bg-[#060b11]/85 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-line p-2 text-slate-300 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="size-4" />
            </button>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13.5px] font-medium text-white">{meta.title}</div>
              <div className="hidden truncate text-[11px] text-slate-500 sm:block">{meta.subtitle}</div>
            </div>
            <div className="hidden items-center gap-2 md:flex">
              <DataModeBadge />
              <NetworkPill />
            </div>
            <WalletButton size="sm" />
          </div>
        </header>

        <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="space-y-6">
            <DataNotice />
            {children}
          </div>
        </main>
      </div>

      <ConnectModal open={connectOpen} onClose={() => setConnectOpen(false)} />
    </div>
  );
}

/* ConnectModal is imported lazily here to keep wallet UI co-located. */
import { ConnectModal } from "./WalletModal";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow ? (
          <div className="mb-2 flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.16em] text-mint">
            <span className="size-1.5 rounded-full bg-mint" />
            {eyebrow}
          </div>
        ) : null}
        <h1 className="text-[24px] leading-tight font-medium tracking-[-0.035em] text-white sm:text-[30px]">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 text-[13.5px] leading-relaxed text-slate-400">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-ink">
      <MarketingNav />
      <main className="pt-16">{children}</main>
      <MarketingFooter />
    </div>
  );
}

export function ExternalTextLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "inline-flex items-center gap-1 text-[12px] text-slate-400 transition-colors hover:text-mint",
        className,
      )}
    >
      {children}
      <ArrowUpRight className="size-3" />
    </a>
  );
}
