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
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState("");
  const navigate = useNavigate();
  const { account, loading: checkingSession } = useAccount();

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

        if (mode === "signup" && !result.data.session) {
          setPendingVerificationEmail(email);
          setMessage("Check your email to confirm your account.");
          return;
        }

        const role = result.data.user?.app_metadata?.role;
        if (portal === "admin" && role !== "platform_admin" && role !== "admin") {
          setMessage("This account does not have administrator permissions.");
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
        writeFallbackAccount({
          name: name || email.split("@")[0] || portal,
          email,
          role: config.fallbackRole,
          platformRole: config.fallbackPlatformRole,
        });
        await navigate({ to: config.targetRoute });
      }
    } catch (error) {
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

  async function handleResendVerification() {
    if (!pendingVerificationEmail) return;
    setLoading(true);
    setMessage("");
    try {
      const client = getSupabaseClient();
      const { error } = await client.auth.resend({
        type: "signup",
        email: pendingVerificationEmail,
        options: { emailRedirectTo: `${window.location.origin}${config.loginRoute}` },
      });
      if (error) throw error;
      setMessage("Verification email resent. Please check your inbox.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not resend verification email.");
    } finally {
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
            <p className="page-kicker !m-0">{config.kicker}</p>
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

            {pendingVerificationEmail && (
              <button
                type="button"
                className="secondary-button"
                onClick={handleResendVerification}
                disabled={loading}
              >
                Resend verification email
              </button>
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

            {supabase && config.allowGoogle && mode !== "forgot" && (
              <button
                type="button"
                className="secondary-button"
                onClick={handleGoogleSignIn}
                disabled={loading || checkingSession}
              >
                Continue with Google
              </button>
            )}
          </form>

          <div className="mt-5 border-t pt-4">
            <p className="mb-2 text-center text-xs font-medium uppercase tracking-wider opacity-60">
              Switch Login Portal
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
              <Link
                to="/login"
                className={`rounded-full border px-3 py-1 transition ${
                  portal === "customer" ? "border-black bg-black text-white" : "hover:bg-neutral-100"
                }`}
              >
                Customer Login
              </Link>
              <Link
                to="/organizer/login"
                className={`rounded-full border px-3 py-1 transition ${
                  portal === "organizer" ? "border-black bg-black text-white" : "hover:bg-neutral-100"
                }`}
              >
                Organizer Login
              </Link>
              <Link
                to="/admin/login"
                className={`rounded-full border px-3 py-1 transition ${
                  portal === "admin" ? "border-black bg-black text-white" : "hover:bg-neutral-100"
                }`}
              >
                Admin Login
              </Link>
            </div>
          </div>

          {portal === "customer" && (
            <p className="auth-order-link">
              Just checking an order? <Link to="/orders">Track it without signing in</Link>
            </p>
          )}
        </div>
      </section>
    </StoreLayout>
  );
}
