import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Compass, Home } from "lucide-react";
import { FriendlyEmpty } from "@/components/kit";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-lp-canvas px-4">
      <div className="lp-tone--blue w-full max-w-md overflow-hidden rounded-2xl border border-[color:var(--t-border)] bg-lp-surface text-center shadow-sm">
        <div className="px-4 pt-8" style={{ background: "linear-gradient(180deg, var(--t-soft) 0%, var(--lp-surface) 100%)" }}>
          <h1 className="text-[64px] leading-none font-semibold tracking-[-0.03em] text-[color:var(--t-strong)]">404</h1>
        </div>
        <FriendlyEmpty
          tone="violet"
          icon={Compass}
          title="Oops! Page not found"
          description="Looks like this page wandered off. Let's get you back somewhere familiar."
          className="pb-4 pt-4"
        />
        <div className="px-4 pb-8">
          <a href="/" className="inline-flex h-11 items-center gap-2 rounded-lg bg-lp-primary px-4 text-[15px] font-semibold text-[color:var(--lp-on-primary)] shadow-sm transition-colors hover:bg-lp-primary-hover">
            <Home className="h-4 w-4" />
            Return to home
          </a>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
