import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Compass, Home } from "lucide-react";
import { FriendlyEmpty } from "@/components/kit";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-lp-canvas px-4">
      <div className="w-full max-w-md overflow-hidden rounded-xl border border-lp-border bg-lp-surface text-center shadow-sm">
        <div className="border-b border-lp-border bg-lp-canvas px-6 pt-8 pb-6">
          <p className="text-xs font-semibold uppercase tracking-[.08em] text-lp-primary-ink">
            Error 404
          </p>
          <h1 className="mt-1 text-[56px] font-semibold leading-none tracking-[-0.03em] text-lp-ink">
            404
          </h1>
        </div>
        <FriendlyEmpty
          tone="blue"
          icon={Compass}
          title="Page not found"
          description="Looks like this page wandered off. Let's get you back somewhere familiar."
          className="pb-4 pt-6"
        />
        <div className="px-6 pb-8">
          <Button asChild className="h-10 gap-2 px-5">
            <Link to="/">
              <Home className="h-4 w-4" />
              Return to home
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
