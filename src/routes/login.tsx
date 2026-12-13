import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { StoreLayout } from "@/components/Storefront";
import { getSupabaseClient, supabase } from "@/lib/supabase";
import { useAccount, writeFallbackAccount } from "@/lib/account";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Login or Sign Up | Milaava" }] }),
  component: LoginPage,
});

function LoginPage() {
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState("");
  const navigate = useNavigate();
  const { account, loading: checkingSession } = useAccount();

  useEffect(() => {
    if (!checkingSession && account) {
      const target =
        account.platformRole === "platform_admin"
          ? "/admin"
          : account.platformRole === "event_organizer"
            ? "/organizer"
            : account.platformRole === "co_organizer"
              ? "/co-organizer"
              : "/account";
      void navigate({ to: target });
    }
  }, [account, checkingSession, navigate]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");
    const name = String(form.get("name") ?? "");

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
          mode === "signup"
            ? await client.auth.signUp({
                email,
                password,
                options: {
                  data: { full_name: name },
                  emailRedirectTo: `${window.location.origin}/login`,
                },
              })
            : await client.auth.signInWithPassword({ email, password });
        if (result.error) throw result.error;
        if (mode === "signup" && !result.data.session) {
          setPendingVerificationEmail(email);
          setMessage("Check your email to confirm your account.");
        } else {
          const role = result.data.user?.user_metadata?.role ?? result.data.user?.app_metadata?.role;
          const target =
            role === "platform_admin"
              ? "/admin"
              : role === "event_organizer"
                ? "/organizer"
                : role === "co_organizer"
                  ? "/co-organizer"
                  : "/account";
          await navigate({ to: target });
        }
      } else {
        writeFallbackAccount({ name: name || email.split("@")[0], email });
        await navigate({ to: "/account" });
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
        options: { redirectTo: `${window.location.origin}/account` },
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
        options: { emailRedirectTo: `${window.location.origin}/login` },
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
          <p className="page-kicker">CUSTOMER ACCOUNT</p>
          <h1>
            {mode === "login"
              ? "Welcome back"
              : mode === "signup"
                ? "Create your account"
                : "Reset your password"}
          </h1>
          <p className="auth-intro">
            {mode === "login"
              ? "Sign in to review orders and keep your invitation details close."
              : mode === "signup"
                ? "Join Milaava to save designs and manage your orders."
                : "Enter your email address and we will send you a password reset link."}
          </p>
          <div className="auth-tabs" role="tablist" aria-label="Account form">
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
          <form className="auth-form" onSubmit={submit}>
            {mode === "signup" && (
              <label>
                Full name
                <span className="auth-input">
                  <UserRound />
                  <input name="name" placeholder="Your name" required />
                </span>
              </label>
            )}
            <label>
              Email address
              <span className="auth-input">
                <Mail />
                <input name="email" type="email" placeholder="you@example.com" required />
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
                  ? "Login"
                  : mode === "signup"
                    ? "Create account"
                    : "Send reset link"}
            </button>
            {supabase && mode !== "forgot" && (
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
          <p className="auth-order-link">
            Just checking an order? <Link to="/orders">Track it without signing in</Link>
          </p>
        </div>
      </section>
    </StoreLayout>
  );
}
