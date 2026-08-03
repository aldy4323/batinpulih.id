import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  membership_status: "free" | "premium";
  membership_expires_at: string | null;
  pin_hash: string | null;
  created_at: string;
};

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  isAdmin: boolean;
  isPremium: boolean;
  loading: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadProfile = async (userId: string) => {
    let [{ data: prof }, { data: roles }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", userId),
    ]);

    // Fallback: If profile row doesn't exist yet, create it from Supabase auth.getUser()
    if (!prof) {
      const { data: userData } = await supabase.auth.getUser();
      if (userData?.user) {
        const u = userData.user;
        const newProf = {
          id: u.id,
          email: u.email || null,
          full_name: (u.user_metadata?.full_name as string) || (u.email ? u.email.split("@")[0] : "Teman"),
          membership_status: "free" as const,
        };
        const { data: createdProf } = await supabase
          .from("profiles")
          .upsert(newProf)
          .select("*")
          .maybeSingle();

        if (createdProf) {
          prof = createdProf;
        }

        // Ensure user_roles has entry
        await supabase
          .from("user_roles")
          .upsert({ user_id: u.id, role: "user" }, { onConflict: "user_id,role" });
        
        roles = [{ role: "user" }];
      }
    }

    setProfile((prof as Profile) ?? null);
    const hasAdminRole = Boolean(roles?.some((r) => r.role === "admin"));
    setIsAdmin(hasAdminRole);
  };

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      setSession(data.session);
      if (data.session?.user) await loadProfile(data.session.user.id);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession);
      if (event === "SIGNED_OUT") {
        setProfile(null);
        setIsAdmin(false);
        return;
      }
      if (newSession?.user) {
        setTimeout(() => {
          void loadProfile(newSession.user.id);
        }, 0);
      }
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const refresh = async () => {
    if (session?.user) await loadProfile(session.user.id);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setIsAdmin(false);
  };

  const isPremium =
    profile?.membership_status === "premium" &&
    (!profile.membership_expires_at || new Date(profile.membership_expires_at) > new Date());

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        profile,
        isAdmin,
        isPremium: Boolean(isPremium),
        loading,
        refresh,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth harus dipakai di dalam AuthProvider");
  return ctx;
}
