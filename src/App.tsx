import { useEffect } from "react";
import { HashRouter, Route, Routes, useLocation, Link } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import { Toaster } from "./components/ui";
import { MarketingFooter, MarketingNav } from "./components/layout";
import Landing from "./pages/Landing";
import Connect from "./pages/Connect";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";
import Attestations from "./pages/Attestations";
import AttestationDetail from "./pages/AttestationDetail";
import Issue from "./pages/Issue";
import Explorer from "./pages/Explorer";
import Verify from "./pages/Verify";
import IssuerConsole from "./pages/IssuerConsole";
import Admin from "./pages/Admin";
import Docs from "./pages/Docs";
import Demo from "./pages/Demo";

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.replace(/^#/, ""));
      const target = document.getElementById(id);
      if (target) {
        window.setTimeout(
          () => target.scrollIntoView({ behavior: "smooth", block: "start" }),
          80,
        );
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, hash]);
  return null;
}

function NotFound() {
  return (
    <div className="min-h-screen bg-ink">
      <MarketingNav />
      <main className="flex min-h-[70vh] items-center justify-center px-6 pt-16">
        <div className="max-w-md text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-line bg-[#0c141e] font-mono text-[15px] text-mint">
            404
          </div>
          <h1 className="mt-5 text-[24px] font-medium tracking-tight text-white">
            This route does not resolve
          </h1>
          <p className="mt-2 text-[13px] leading-relaxed text-slate-500">
            The page you requested is not part of the TrustLayer protocol. Return to the explorer or
            open the documentation.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Link to="/">
              <button className="inline-flex h-11 items-center rounded-xl bg-mint px-5 text-sm font-medium text-[#03130e]">
                Back home
              </button>
            </Link>
            <Link to="/docs">
              <button className="inline-flex h-11 items-center rounded-xl border border-line bg-[#101a25] px-5 text-sm text-slate-200">
                Documentation
              </button>
            </Link>
          </div>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/connect" element={<Connect />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile/edit" element={<EditProfile />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/:address" element={<Profile />} />
          <Route path="/attestations" element={<Attestations />} />
          <Route path="/attestations/:id" element={<AttestationDetail />} />
          <Route path="/issue" element={<Issue />} />
          <Route path="/explorer" element={<Explorer />} />
          <Route path="/verify" element={<Verify />} />
          <Route path="/issuer" element={<IssuerConsole />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/docs" element={<Docs />} />
          <Route path="/demo" element={<Demo />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Toaster />
      </HashRouter>
    </AppProvider>
  );
}
