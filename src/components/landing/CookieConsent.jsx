import { useEffect, useState } from "react";
import { Cookie, Settings2, X } from "lucide-react";
import { Link } from "react-router-dom";

const CONSENT_KEY = "leanport_cookie_consent";

const defaultPreferences = {
  essential: true,
  preferences: false,
  analytics: false,
};

const preferenceDetails = [
  {
    id: "essential",
    title: "Essential",
    description: "Required for login state, route protection, security, and core site behavior.",
    required: true,
  },
  {
    id: "preferences",
    title: "Preferences",
    description: "Remembers non-essential choices such as cookie banner status and interface preferences.",
  },
  {
    id: "analytics",
    title: "Analytics",
    description: "Reserved for optional product usage insights if analytics are added later.",
  },
];

const getSavedConsent = () => {
  try {
    const saved = window.localStorage.getItem(CONSENT_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

const saveConsent = (status, preferences) => {
  const payload = {
    status,
    preferences: { ...defaultPreferences, ...preferences, essential: true },
    updatedAt: new Date().toISOString(),
  };

  window.localStorage.setItem(CONSENT_KEY, JSON.stringify(payload));
  window.dispatchEvent(new CustomEvent("leanport-cookie-consent-change", { detail: payload }));
  return payload;
};

const CookieConsent = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isManaging, setIsManaging] = useState(false);
  const [preferences, setPreferences] = useState(defaultPreferences);

  useEffect(() => {
    const saved = getSavedConsent();

    if (saved?.preferences) {
      setPreferences({ ...defaultPreferences, ...saved.preferences, essential: true });
      setIsVisible(false);
    } else {
      setIsVisible(true);
    }

    const openSettings = () => {
      const latest = getSavedConsent();
      setPreferences({ ...defaultPreferences, ...latest?.preferences, essential: true });
      setIsManaging(true);
      setIsVisible(true);
    };

    window.addEventListener("leanport-open-cookie-settings", openSettings);
    return () => window.removeEventListener("leanport-open-cookie-settings", openSettings);
  }, []);

  const closeWithConsent = (status, nextPreferences) => {
    saveConsent(status, nextPreferences);
    setPreferences({ ...defaultPreferences, ...nextPreferences, essential: true });
    setIsVisible(false);
    setIsManaging(false);
  };

  const togglePreference = (id) => {
    if (id === "essential") return;
    setPreferences((current) => ({ ...current, [id]: !current[id] }));
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[120] px-4 pb-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-lp-border bg-lp-surface shadow-lg">
        <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1fr_auto] lg:items-start">
          <div className="flex gap-4">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-lp-primary text-white sm:flex">
              <Cookie className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-lp-ink">Cookie preferences</h2>
                  <p className="mt-2 max-w-3xl text-sm leading-6 text-lp-ink-muted">
                    We use essential browser storage for login/session behavior and core site operation.
                    Optional cookies or storage are used only if you accept them. Read the{" "}
                    <Link to="/company/cookie-policy" className="font-medium text-lp-primary-ink hover:underline">
                      Cookie Policy
                    </Link>
                    .
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsVisible(false)}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm text-lp-ink-subtle transition-colors hover:bg-lp-hover hover:text-lp-ink"
                  aria-label="Close cookie notice"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {isManaging && (
                <div className="mt-5 grid gap-3">
                  {preferenceDetails.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => togglePreference(item.id)}
                      className="flex items-center justify-between gap-4 rounded-lg border border-lp-border bg-lp-surface p-4 text-left transition-colors hover:bg-lp-hover hover:border-lp-border-strong"
                    >
                      <span>
                        <span className="block text-sm font-semibold text-lp-ink">{item.title}</span>
                        <span className="mt-1 block text-[13px] leading-[18px] text-lp-ink-muted">{item.description}</span>
                      </span>
                      <span
                        className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${
                          preferences[item.id] ? "bg-lp-primary" : "bg-lp-border-strong"
                        } ${item.required ? "opacity-70" : ""}`}
                      >
                        <span
                          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-all ${
                            preferences[item.id] ? "left-[18px]" : "left-0.5"
                          }`}
                        />
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:w-60 lg:flex-col">
            {isManaging ? (
              <>
                <button
                  type="button"
                  onClick={() => closeWithConsent("custom", preferences)}
                  className="inline-flex h-10 items-center justify-center rounded-full bg-lp-primary px-5 text-sm font-medium text-white shadow-[0_1px_2px_rgba(37,99,235,.25)] transition-colors hover:bg-lp-primary-hover"
                >
                  Save choices
                </button>
                <button
                  type="button"
                  onClick={() => closeWithConsent("rejected", defaultPreferences)}
                  className="inline-flex h-10 items-center justify-center rounded-full border border-lp-border bg-lp-surface px-5 text-sm font-medium text-lp-ink shadow-xs transition-colors hover:bg-lp-hover hover:border-lp-border-strong"
                >
                  Reject optional
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => closeWithConsent("accepted", { essential: true, preferences: true, analytics: true })}
                  className="inline-flex h-10 items-center justify-center rounded-full bg-lp-primary px-5 text-sm font-medium text-white shadow-[0_1px_2px_rgba(37,99,235,.25)] transition-colors hover:bg-lp-primary-hover"
                >
                  Accept all
                </button>
                <button
                  type="button"
                  onClick={() => closeWithConsent("rejected", defaultPreferences)}
                  className="inline-flex h-10 items-center justify-center rounded-full border border-lp-border bg-lp-surface px-5 text-sm font-medium text-lp-ink shadow-xs transition-colors hover:bg-lp-hover hover:border-lp-border-strong"
                >
                  Reject optional
                </button>
                <button
                  type="button"
                  onClick={() => setIsManaging(true)}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium text-lp-ink-muted transition-colors hover:bg-lp-hover hover:text-lp-ink"
                >
                  <Settings2 className="h-4 w-4" />
                  Manage choices
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookieConsent;
