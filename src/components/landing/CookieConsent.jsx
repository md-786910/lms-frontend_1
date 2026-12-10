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
      <div className="mx-auto max-w-5xl overflow-hidden rounded-[12px] border border-[color:var(--mk-line-strong)] bg-[color:var(--mk-surface)] font-[family-name:var(--mk-font-sans)] shadow-[var(--mk-shadow-pop)]">
        <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1fr_auto] lg:items-start">
          <div className="flex gap-4">
            <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[color:var(--mk-sunken)] text-[color:var(--mk-ink-2)] sm:flex">
              <Cookie className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="mk-h4">Cookie preferences</h2>
                  <p className="mk-small mt-2 max-w-3xl">
                    We use essential browser storage for login/session behavior and core site operation.
                    Optional cookies or storage are used only if you accept them. Read the{" "}
                    <Link to="/company/cookie-policy" className="mk-link">
                      Cookie Policy
                    </Link>
                    .
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsVisible(false)}
                  className="mk-iconbtn h-11 w-11 shrink-0 border-transparent"
                  aria-label="Close cookie notice"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {isManaging && (
                <div className="mt-5 grid gap-3">
                  {preferenceDetails.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      role="switch"
                      aria-checked={!!preferences[item.id]}
                      aria-disabled={item.required || undefined}
                      onClick={() => togglePreference(item.id)}
                      className="mk-focus flex items-center justify-between gap-4 rounded-lg border border-[color:var(--mk-line)] bg-[color:var(--mk-surface)] p-4 text-left transition-colors hover:border-[color:var(--mk-line-strong)]"
                    >
                      <span>
                        <span className="block text-sm font-semibold text-[color:var(--mk-ink)]">{item.title}</span>
                        <span className="mk-caption mt-1 block">{item.description}</span>
                      </span>
                      <span
                        className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${
                          preferences[item.id] ? "bg-[color:var(--mk-primary)]" : "bg-[color:var(--mk-control)]"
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
                  className="mk-btn mk-btn--primary"
                >
                  Save choices
                </button>
                <button
                  type="button"
                  onClick={() => closeWithConsent("rejected", defaultPreferences)}
                  className="mk-btn mk-btn--secondary"
                >
                  Reject optional
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => closeWithConsent("accepted", { essential: true, preferences: true, analytics: true })}
                  className="mk-btn mk-btn--primary"
                >
                  Accept all
                </button>
                <button
                  type="button"
                  onClick={() => closeWithConsent("rejected", defaultPreferences)}
                  className="mk-btn mk-btn--secondary"
                >
                  Reject optional
                </button>
                <button
                  type="button"
                  onClick={() => setIsManaging(true)}
                  className="mk-btn mk-btn--ghost"
                >
                  <Settings2 className="h-4 w-4" aria-hidden="true" />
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
