import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export type AccountProfile = {
  name: string;
  email: string;
  phone?: string;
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

function accountFromUser(user: {
  email?: string;
  user_metadata?: Record<string, unknown>;
}): AccountProfile | null {
  if (!user.email) return null;

  return {
    name: String(user.user_metadata?.full_name ?? user.email.split("@")[0]),
    email: user.email,
    phone: typeof user.user_metadata?.phone === "string" ? user.user_metadata.phone : "",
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
      setState({
        account: data.session?.user ? accountFromUser(data.session.user) : null,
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
