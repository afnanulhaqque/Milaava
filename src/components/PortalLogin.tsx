import { Link, useNavigate } from "@tanstack/react-router";
import {
  CalendarDays,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { StoreLayout } from "@/components/Storefront";
import {
  getRecaptchaToken,
  loadRecaptchaScript,
  RECAPTCHA_SITE_KEY,
  verifyRecaptchaToken,
} from "@/lib/recaptcha";
import { getSupabaseClient, supabase } from "@/lib/supabase";
import { useAccount, writeFallbackAccount, type PlatformRole } from "@/lib/account";

export type LoginPortal = "customer" | "organizer" | "admin";

const PORTAL_CONFIG: Record<
  LoginPortal,
  {
    kicker: string;
    title: string;
    signupTitle: string;
    forgotTitle: string;
    intro: string;
    signupIntro: string;
    forgotIntro: string;
    badge: string;
    targetRoute: "/account" | "/organizer" | "/admin";
    loginRoute: "/login" | "/organizer/login" | "/admin/login";
    allowSignup: boolean;
    allowGoogle: boolean;
    fallbackRole: "customer" | "admin";
    fallbackPlatformRole: PlatformRole;
    emailPlaceholder: string;
    accentClass: string;
    icon: typeof UserRound;
    features: string[];
  }
> = {
  customer: {
    kicker: "CUSTOMER PORTAL",
    title: "Customer Sign In",
    signupTitle: "Create customer account",
    forgotTitle: "Reset your password",
    intro: "Sign in to review your invitation orders, approve designs, and download final files.",
    signupIntro: "Join Milaava to save favorite designs and track your invitation orders.",
    forgotIntro: "Enter your email address and we will send you a password reset link.",
    badge: "Customer Account",
    targetRoute: "/account",
    loginRoute: "/login",
    allowSignup: true,
    allowGoogle: true,
    fallbackRole: "customer",
    fallbackPlatformRole: "guest",
    emailPlaceholder: "you@example.com",
    accentClass: "border-rose-200 bg-rose-50/70 text-rose-800",
    icon: UserRound,
    features: ["Track orders & previews", "Approve designs & request revisions", "Download final files"],
  },
  organizer: {
    kicker: "EVENT ORGANIZER PORTAL",
    title: "Organizer Sign In",
    signupTitle: "Create organizer account",
    forgotTitle: "Reset organizer password",
    intro: "Manage your wedding, mehndi, and corporate events, guest RSVPs, and QR check-ins.",
    signupIntro: "Create an organizer workspace to launch event pages and manage guest lists.",
    forgotIntro: "Enter your organizer email address to receive a password reset link.",
    badge: "Organizer Workspace",
    targetRoute: "/organizer",
    loginRoute: "/organizer/login",
    allowSignup: true,
    allowGoogle: true,
    fallbackRole: "customer",
    fallbackPlatformRole: "event_organizer",
    emailPlaceholder: "organizer@example.com",
    accentClass: "border-amber-200 bg-amber-50/70 text-amber-900",
    icon: CalendarDays,
    features: ["Create & manage event pages", "Track RSVPs & guest lists", "On-site QR check-in scanner"],
  },
  admin: {
    kicker: "STUDIO ADMIN PORTAL",
    title: "Admin Sign In",
    signupTitle: "Admin Sign In",
    forgotTitle: "Reset admin password",
    intro: "Restricted access for Milaava Studio administrators to manage orders, payments, and catalog.",
    signupIntro: "Admin accounts are provisioned by the studio.",
    forgotIntro: "Enter your administrator email address to receive a password reset link.",
    badge: "Restricted Access",
    targetRoute: "/admin",
    loginRoute: "/admin/login",
    allowSignup: false,
    allowGoogle: false,
    fallbackRole: "admin",
    fallbackPlatformRole: "platform_admin",
    emailPlaceholder: "admin@milaava.pk",
    accentClass: "border-slate-300 bg-slate-100 text-slate-900",
    icon: ShieldCheck,
    features: ["Verify payments & manage orders", "Upload previews & final files", "Catalog, packages & reports"],
  },
};

export function PortalLogin({ portal }: { portal: LoginPortal }) {
  const config = PORTAL_CONFIG[portal];
  const Icon = config.icon;
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<number>(0);
  const navigate = useNavigate();
  const [pendingOrderModal, setPendingOrderModal] = useState<string | null>(null);
  const { account, loading: checkingSession } = useAccount();

  useEffect(() => {
    if (mode !== "forgot" && RECAPTCHA_SITE_KEY) {
      void loadRecaptchaScript();
    }
  }, [mode]);

  useEffect(() => {
    if (checkingSession || !account) return;
    if (portal === "admin") {
      if (account.role === "admin" || account.platformRole === "platform_admin") {
        void navigate({ to: "/admin" });
      }
      return;
    }
    if (portal === "organizer") {
      if (
        account.platformRole === "event_organizer" ||
        account.platformRole === "platform_admin" ||
        account.role === "admin"
      ) {
        void navigate({ to: "/organizer" });
      }
      return;
    }
    const pendingOrder = sessionStorage.getItem("mim-pending-order-alert");
    if (pendingOrder && portal === "customer") {
      sessionStorage.removeItem("mim-pending-order-alert");
      setPendingOrderModal(pendingOrder);
      return;
    }

    const target =
      account.platformRole === "platform_admin" || account.role === "admin"
        ? "/admin"
        : account.platformRole === "event_organizer"
          ? "/organizer"
          : account.platformRole === "co_organizer"
            ? "/co-organizer"
            : "/account";
    void navigate({ to: target });
  }, [account, checkingSession, navigate, portal]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const now = Date.now();
    if (mode === "login" && lockoutUntil > now) {
      const secondsLeft = Math.ceil((lockoutUntil - now) / 1000);
      setMessage(`Too many failed attempts. Please wait ${secondsLeft}s before trying again.`);
      return;
    }

    if (mode !== "forgot" && RECAPTCHA_SITE_KEY) {
      const action = mode === "signup" ? "SIGNUP" : "LOGIN";
      const token = await getRecaptchaToken(action);
      if (!token) {
        setMessage("Unable to verify reCAPTCHA. Please try again.");
        return;
      }
      const verification = await verifyRecaptchaToken(token, action);
      if (!verification.ok) {
        setMessage("reCAPTCHA verification failed. Please try again.");
        return;
      }
    }

    setLoading(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const name = String(form.get("name") ?? "").trim();

    try {
      if (supabase) {
        const client = getSupabaseClient();
        if (mode === "forgot") {
          const { error } = await client.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/reset-password`,
          });
          if (error) throw error;
          setMessage("Password reset link sent. Check your email.");
          return;
        }
        const result =
          mode === "signup" && config.allowSignup
            ? await client.auth.signUp({
                email,
                password,
                options: {
                  data: { full_name: name, requested_portal: portal },
                  emailRedirectTo: `${window.location.origin}${config.loginRoute}`,
                },
              })
            : await client.auth.signInWithPassword({ email, password });

        if (result.error) throw result.error;
        setFailedAttempts(0);
        setLockoutUntil(0);

        if (mode === "signup" && !result.data.session) {
          if (result.data.user?.identities?.length === 0) {
            setMessage("An account with this email already exists. Please sign in instead.");
          } else {
            setMessage("Account created. Please sign in now.");
          }
          setMode("login");
          return;
        }

        const role = result.data.user?.app_metadata?.["role"];
        if (portal === "admin" && role !== "platform_admin" && role !== "admin") {
          setMessage("This account does not have administrator permissions.");
          return;
        }

        const pendingOrder = sessionStorage.getItem("mim-pending-order-alert");
        if (pendingOrder && portal === "customer") {
          sessionStorage.removeItem("mim-pending-order-alert");
          setPendingOrderModal(pendingOrder);
          return;
        }

        const target =
          portal === "admin"
            ? "/admin"
            : portal === "organizer"
              ? "/organizer"
              : role === "platform_admin" || role === "admin"
                ? "/admin"
                : role === "event_organizer"
                  ? "/organizer"
                  : role === "co_organizer"
                    ? "/co-organizer"
                    : "/account";
        await navigate({ to: target });
      } else {
        if (!import.meta.env.DEV) {
          throw new Error("Authentication service is not configured.");
        }
        const isAdminEmail = email.trim().toLowerCase() === "admin@milaava.pk";
        writeFallbackAccount({
          name: isAdminEmail ? "Milaava Studio Admin" : name || email.split("@")[0] || "Customer",
          email: email.trim(),
          role: isAdminEmail ? "admin" : "customer",
          platformRole: isAdminEmail ? "platform_admin" : "guest",
        });
        const pendingOrder = sessionStorage.getItem("mim-pending-order-alert");
        if (pendingOrder && portal === "customer" && !isAdminEmail) {
          sessionStorage.removeItem("mim-pending-order-alert");
          setPendingOrderModal(pendingOrder);
          return;
        }
        await navigate({ to: isAdminEmail ? "/admin" : "/account" });
      }
    } catch (error) {
      if (mode === "login") {
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);
        if (nextAttempts >= 5) {
          setLockoutUntil(Date.now() + 30_000);
          setFailedAttempts(0);
          setMessage("Too many failed login attempts. Please wait 30 seconds before trying again.");
          return;
        }
      }
      setMessage(error instanceof Error ? error.message : "We could not complete that request.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setLoading(true);
    setMessage("");
    try {
      const client = getSupabaseClient();
      const { error } = await client.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}${config.targetRoute}` },
      });
      if (error) throw error;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not start Google sign-in.");
      setLoading(false);
    }
  }

  return (
    <StoreLayout>
      <section className="auth-page page-width">
        <div className="auth-card">
          <div className="mb-4 flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${config.accentClass}`}
            >
              <Icon className="h-3.5 w-3.5" />
              {config.badge}
            </span>
            <p className="page-kicker m-0!">{config.kicker}</p>
          </div>

          <h1>
            {mode === "login"
              ? config.title
              : mode === "signup"
                ? config.signupTitle
                : config.forgotTitle}
          </h1>
          <p className="auth-intro">
            {mode === "login"
              ? config.intro
              : mode === "signup"
                ? config.signupIntro
                : config.forgotIntro}
          </p>

          <ul className="mb-5 space-y-1.5 rounded-xl border bg-neutral-50/80 p-3 text-xs text-neutral-700">
            {config.features.map((feature) => (
              <li key={feature} className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 shrink-0 opacity-70" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>

          {config.allowSignup && mode !== "forgot" && (
            <div className="auth-tabs" role="tablist" aria-label={`${portal} form`}>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                className={mode === "login" ? "active" : ""}
                onClick={() => {
                  setMode("login");
                  setMessage("");
                }}
              >
                Login
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signup"}
                className={mode === "signup" ? "active" : ""}
                onClick={() => {
                  setMode("signup");
                  setMessage("");
                }}
              >
                Sign up
              </button>
            </div>
          )}

          <form className="auth-form" onSubmit={submit}>
            {mode === "signup" && config.allowSignup && (
              <label>
                Full name
                <span className="auth-input">
                  <UserRound />
                  <input name="name" placeholder="Your full name" required />
                </span>
              </label>
            )}
            <label>
              Email address
              <span className="auth-input">
                <Mail />
                <input
                  name="email"
                  type="email"
                  placeholder={config.emailPlaceholder}
                  required
                />
              </span>
            </label>
            {mode !== "forgot" && (
              <>
                <label>
                  Password
                  <span className="auth-input">
                    <LockKeyhole />
                    <input
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="At least 8 characters"
                      minLength={8}
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff /> : <Eye />}
                    </button>
                  </span>
                </label>

                {RECAPTCHA_SITE_KEY && (
                  <div
                    className="flex items-center gap-2.5 rounded-lg border px-3 py-2 text-xs"
                    style={{
                      background: "color-mix(in srgb, var(--primary) 5%, var(--card))",
                      borderColor: "var(--border)",
                      color: "var(--muted-foreground)",
                    }}
                  >
                    <ShieldCheck
                      className="h-4 w-4 shrink-0"
                      style={{ color: "var(--primary)" }}
                      aria-hidden="true"
                    />
                    <p className="m-0 leading-snug">
                      Protected by{" "}
                      <span className="font-semibold" style={{ color: "var(--foreground)" }}>
                        reCAPTCHA
                      </span>{" "}
                      ·{" "}
                      <a
                        href="https://policies.google.com/privacy"
                        target="_blank"
                        rel="noreferrer"
                        className="underline hover:opacity-80"
                        style={{ color: "var(--primary)" }}
                      >
                        Privacy
                      </a>{" "}
                      &amp;{" "}
                      <a
                        href="https://policies.google.com/terms"
                        target="_blank"
                        rel="noreferrer"
                        className="underline hover:opacity-80"
                        style={{ color: "var(--primary)" }}
                      >
                        Terms
                      </a>
                    </p>
                  </div>
                )}
              </>
            )}

            {mode === "login" && (
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "-0.25rem" }}>
                <button
                  type="button"
                  onClick={() => {
                    setMode("forgot");
                    setMessage("");
                  }}
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    fontSize: "0.875rem",
                    textDecoration: "underline",
                    cursor: "pointer",
                    color: "inherit",
                  }}
                >
                  Forgot password?
                </button>
              </div>
            )}

            {mode === "forgot" && (
              <button
                type="button"
                className="text-left text-xs underline opacity-80"
                onClick={() => {
                  setMode("login");
                  setMessage("");
                }}
              >
                Back to sign in
              </button>
            )}

            {message && (
              <p className="auth-message" role="alert">
                {message}
              </p>
            )}

            <button type="submit" className="primary-button" disabled={loading || checkingSession}>
              {loading
                ? "Please wait..."
                : mode === "login"
                  ? `Sign in to ${portal === "admin" ? "Admin Studio" : portal === "organizer" ? "Organizer" : "Account"}`
                  : mode === "signup"
                    ? "Create account"
                    : "Send reset link"}
            </button>
          </form>

          {config.allowGoogle && mode !== "forgot" && supabase && (
            <>
              <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground">
                <span className="h-px flex-1 bg-border" />
                <span>or</span>
                <span className="h-px flex-1 bg-border" />
              </div>
              <button
                type="button"
                className="secondary-button w-full inline-flex items-center justify-center gap-2"
                onClick={() => void handleGoogleSignIn()}
                disabled={loading || checkingSession}
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Continue with Google
              </button>
            </>
          )}

          {portal === "customer" && (
            <p className="auth-order-link">
              Just checking an order? <Link to="/orders">Track it without signing in</Link>
            </p>
          )}
        </div>
      </section>

      {pendingOrderModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pending-order-modal-title"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            display: "grid",
            placeItems: "center",
            padding: "1.25rem",
            background: "rgba(18, 26, 22, 0.55)",
            backdropFilter: "blur(4px)",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 420,
              background: "var(--background)",
              color: "var(--foreground)",
              border: "1px solid var(--border)",
              borderRadius: "1.1rem",
              padding: "1.75rem 1.5rem 1.5rem",
              boxShadow: "0 24px 60px rgba(0, 0, 0, 0.25)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: 52,
                height: 52,
                margin: "0 auto 1rem",
                borderRadius: "999px",
                display: "grid",
                placeItems: "center",
                background: "color-mix(in srgb, var(--primary) 12%, transparent)",
                color: "var(--primary)",
                fontSize: "1.5rem",
                fontWeight: 700,
              }}
              aria-hidden="true"
            >
              ✓
            </div>
            <h2
              id="pending-order-modal-title"
              style={{
                margin: "0 0 0.5rem",
                fontSize: "1.35rem",
                fontFamily: "var(--font-display)",
              }}
            >
              Login Successful!
            </h2>
            <p
              style={{
                margin: "0 0 1.4rem",
                fontSize: "0.9rem",
                lineHeight: 1.55,
                color: "var(--muted-foreground)",
              }}
            >
              Aap login ho chuke hain. Ab <strong>{pendingOrderModal}</strong> ka order
              complete kar lo.
            </p>
            <button
              type="button"
              className="primary-button"
              style={{ width: "100%", justifyContent: "center" }}
              onClick={() => {
                setPendingOrderModal(null);
                void navigate({ to: "/checkout" });
              }}
            >
              Okay
            </button>
          </div>
        </div>
      )}
    </StoreLayout>
  );
}
