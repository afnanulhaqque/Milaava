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
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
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
        const result =
          mode === "signup"
            ? await client.auth.signUp({
                email,
                password,
                options: { data: { full_name: name } },
              })
            : await client.auth.signInWithPassword({ email, password });
        if (result.error) throw result.error;
        if (mode === "signup" && !result.data.session) {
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

  return (
    <StoreLayout>
      <section className="auth-page page-width">
        <div className="auth-card">
          <p className="page-kicker">CUSTOMER ACCOUNT</p>
          <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
          <p className="auth-intro">
            {mode === "login"
              ? "Sign in to review orders and keep your invitation details close."
              : "Join Milaava to save designs and manage your orders."}
          </p>
          <div className="auth-tabs" role="tablist" aria-label="Account form">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className={mode === "login" ? "active" : ""}
              onClick={() => setMode("login")}
            >
              Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              className={mode === "signup" ? "active" : ""}
              onClick={() => setMode("signup")}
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
            {message && (
              <p className="auth-message" role="alert">
                {message}
              </p>
            )}
            <button type="submit" className="primary-button" disabled={loading || checkingSession}>
              {loading ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
            </button>
          </form>
          <p className="auth-order-link">
            Just checking an order? <Link to="/orders">Track it without signing in</Link>
          </p>
        </div>
      </section>
    </StoreLayout>
  );
}
