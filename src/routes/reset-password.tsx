import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { useState, type FormEvent } from "react";
import { StoreLayout } from "@/components/Storefront";
import { getSupabaseClient } from "@/lib/supabase";
import { createPageHead } from "@/lib/seo";

export const Route = createFileRoute("/reset-password")({
  head: () =>
    createPageHead({
      title: "Reset Password | Milaava",
      path: "/reset-password",
      noindex: true,
    }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirmPassword = String(form.get("confirmPassword") ?? "");

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      setLoading(false);
      return;
    }

    try {
      const { error } = await getSupabaseClient().auth.updateUser({ password });
      if (error) throw error;
      setMessage("Password updated. Redirecting to login...");
      setTimeout(() => {
        void navigate({ to: "/login" });
      }, 1200);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not reset password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <StoreLayout>
      <section className="auth-page page-width">
        <div className="auth-card">
          <p className="page-kicker">ACCOUNT RECOVERY</p>
          <h1>Set a new password</h1>
          <p className="auth-intro">Enter your new password below to regain access to your account.</p>
          <form className="auth-form" onSubmit={submit}>
            <label>
              New password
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
            <label>
              Confirm new password
              <span className="auth-input">
                <LockKeyhole />
                <input
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="Re-enter your password"
                  minLength={8}
                  required
                />
              </span>
            </label>
            {message && (
              <p className="auth-message" role="alert">
                {message}
              </p>
            )}
            <button type="submit" className="primary-button" disabled={loading}>
              {loading ? "Updating..." : "Update password"}
            </button>
          </form>
          <p className="auth-order-link">
            Remembered your password? <Link to="/login">Back to login</Link>
          </p>
        </div>
      </section>
    </StoreLayout>
  );
}
