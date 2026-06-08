"use client";

import { useEffect, useRef } from "react";
import { useAuthStore } from "@/lib/store/auth-store";

export function Providers({ children }: { children: React.ReactNode }) {
  const { setUser, setGuest, setLoading } = useAuthStore();
  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;

    const init = async () => {
      const guestId = localStorage.getItem("guest_id");
      if (guestId) {
        setGuest(true);
      }

      const isSupabaseConfigured =
        process.env.NEXT_PUBLIC_SUPABASE_URL &&
        !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("placeholder") &&
        !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("your-supabase");

      if (!isSupabaseConfigured) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const { createClient } = await import("@/lib/supabase/client");
        const supabase = createClient();
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 3000);

        const { data: { session } } = await supabase.auth.getSession();

        clearTimeout(timeout);

        if (session?.user) {
          const res = await fetch("/api/auth/user");
          if (res.ok) {
            const userData = await res.json();
            setUser(userData);
          }
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      }
      setLoading(false);
    };

    init();
  }, [setUser, setGuest, setLoading]);

  return <>{children}</>;
}
