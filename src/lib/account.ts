import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export type PlatformRole = "platform_admin" | "event_organizer" | "co_organizer" | "guest";

export type AccountProfile = {
  name: string;
  email: string;
  phone?: string;
  role?: "customer" | "viewer" | "editor" | "admin";
  platformRole?: PlatformRole;
};

type AccountState = {
  account: AccountProfile | null;
  loading: boolean;
};

const ACCOUNT_STORAGE_KEY = "mim-account";

export function readFallbackAccount(): AccountProfile | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = JSON.parse(
      localStorage.getItem(ACCOUNT_STORAGE_KEY) ?? "null",
    ) as AccountProfile | null;
    return stored?.email ? stored : null;
  } catch {
    return null;
  }
}

export function writeFallbackAccount(account: AccountProfile) {
  localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(account));
}

export function clearFallbackAccount() {
  localStorage.removeItem(ACCOUNT_STORAGE_KEY);
}

function resolvePlatformRole(raw: unknown): PlatformRole {
  if (
    raw === "platform_admin" ||
    raw === "event_organizer" ||
    raw === "co_organizer" ||
    raw === "guest"
  ) {
    return raw;
  }
  return "guest";
}

function accountFromUser(user: {
  email?: string;
  user_metadata?: Record<string, unknown>;
  app_metadata?: Record<string, unknown>;
}): AccountProfile | null {
  if (!user.email) return null;

  const platformRole = resolvePlatformRole(user.app_metadata?.role ?? user.user_metadata?.role);
  return {
    name: String(user.user_metadata?.full_name ?? user.email.split("@")[0]),
    email: user.email,
    phone: typeof user.user_metadata?.phone === "string" ? user.user_metadata.phone : "",
    role:
      platformRole === "platform_admin" || user.app_metadata?.role === "admin"
        ? "admin"
        : user.app_metadata?.role === "editor" || user.app_metadata?.role === "viewer"
          ? (user.app_metadata.role as "editor" | "viewer")
          : "customer",
    platformRole,
  };
}

export function useAccount() {
  const [state, setState] = useState<AccountState>({ account: null, loading: true });

  useEffect(() => {
    let mounted = true;

    if (!supabase) {
      setState({ account: readFallbackAccount(), loading: false });
      return;
    }

    const syncSession = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (!mounted) return;
      if (error) throw error;
      let account = data.session?.user ? accountFromUser(data.session.user) : null;
      if (account && data.session?.user) {
        const { data: profile } = await supabase
          .from("user_profiles")
          .select("role")
          .eq("user_id", data.session.user.id)
          .maybeSingle();
        if (profile?.role === "admin" || profile?.role === "editor" || profile?.role === "viewer") {
          account = { ...account, role: profile.role };
        }
      }
      setState({
        account,
        loading: false,
      });
    };

    void syncSession().catch((error) => {
      console.error("Could not restore your account session.", error);
      if (mounted) setState({ account: null, loading: false });
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setState({
        account: session?.user ? accountFromUser(session.user) : null,
        loading: false,
      });
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  function refresh(account: AccountProfile) {
    setState({ account, loading: false });
  }

  return { ...state, refresh };
}
