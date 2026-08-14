import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { syncLatestUserMembership, checkAndExpireUserMembership } from "@/lib/mayar";
import { isNewDayWIB } from "@/lib/ai-agent";
import { toast } from "sonner";

export type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  membership_status: "free" | "premium";
  membership_expires_at: string | null;
  tier_plan?: string;
  tier_expires_at?: string | null;
  daily_chat_count?: number;
  last_chat_reset?: string | null;
  user_profile_summary?: string | null;
  session_started_at?: string | null;
  pin_hash: string | null;
  is_banned?: boolean;
  created_at: string;
};

export const getEffectiveTier = (
  prof?: {
    tier_plan?: string | null;
    membership_status?: string | null;
    tier_expires_at?: string | null;
    membership_expires_at?: string | null;
  } | null
): string => {
  if (!prof) return "free";
  const expiresAt = prof.tier_expires_at || prof.membership_expires_at;
  if (expiresAt && new Date(expiresAt) <= new Date()) {
    return "free";
  }
  const tier = (prof.tier_plan || "").trim().toLowerCase();
  if (tier && tier !== "free") return tier;
  if (prof.membership_status === "premium") return "premium";
  return "free";
};

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  isAdmin: boolean;
  isPremium: boolean;
  tierPlan: string;
  isBanned: boolean;
  loading: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isBanned, setIsBanned] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadProfile = async (userId: string) => {
    const { data: userData, error: userError } = await supabase.auth.getUser();

    // If user was deleted from auth.users or auth session is invalid
    if (userError || !userData?.user) {
      await supabase.auth.signOut();
      setSession(null);
      setProfile(null);
      setIsAdmin(false);
      setIsBanned(false);
      return;
    }

    let [{ data: prof }, { data: roles }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", userId),
    ]);

    const userEmail = prof?.email || userData.user.email;

    // Fallback: If profile row doesn't exist yet, create it from Supabase auth.getUser()
    if (!prof && userData.user) {
      const u = userData.user;
      const newProf = {
        id: u.id,
        email: u.email || null,
        full_name: (u.user_metadata?.full_name as string) || (u.email ? u.email.split("@")[0] : "Teman"),
        membership_status: "free" as const,
        is_banned: false,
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
      const initialRole = "user";
      await supabase
        .from("user_roles")
        .upsert({ user_id: u.id, role: initialRole }, { onConflict: "user_id,role" });
      
      roles = [{ role: initialRole }];
    }

    const currentProfile = (prof as Profile) ?? null;

    // Check if account is banned
    if (currentProfile?.is_banned) {
      setIsBanned(true);
      await supabase.auth.signOut();
      setSession(null);
      setProfile(null);
      setIsAdmin(false);
      return;
    }

    // Auto-expire membership if past expiration date, then re-fetch profile
    let finalProfile = currentProfile;
    if (
      currentProfile?.id &&
      (
        (currentProfile.tier_plan && currentProfile.tier_plan !== "free") ||
        currentProfile.membership_status === "premium" ||
        Boolean(currentProfile.tier_expires_at) ||
        Boolean(currentProfile.membership_expires_at)
      )
    ) {
      const wasExpired = await checkAndExpireUserMembership(currentProfile.id);
      if (wasExpired) {
        // Re-fetch profile after resetting to free
        const { data: refreshedProf } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", userId)
          .maybeSingle();
        if (refreshedProf) finalProfile = refreshedProf as Profile;
      }
    }

    // Auto-reset daily chat limit if a new WIB day (past 00:01 WIB) has arrived
    if (finalProfile?.id && isNewDayWIB(finalProfile.last_chat_reset)) {
      const nowIso = new Date().toISOString();
      finalProfile = {
        ...finalProfile,
        daily_chat_count: 0,
        last_chat_reset: nowIso,
        session_started_at: null,
      };

      void supabase
        .from("profiles")
        .update({ daily_chat_count: 0, last_chat_reset: nowIso, session_started_at: null })
        .eq("id", finalProfile.id);
    }

    setProfile(finalProfile);

    // Check if user_roles array contains 'admin'
    const hasAdminRole = Boolean(roles?.some((r) => r.role === "admin"));
    setIsAdmin(hasAdminRole);
    setIsBanned(false);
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
        setIsBanned(false);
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

  // Auto-sync pending Mayar payments whenever user opens/switches back to the application tab
  useEffect(() => {
    if (!session?.user?.id) return;

    const handleAutoSync = async () => {
      try {
        const synced = await syncLatestUserMembership(session.user.id);
        if (synced) {
          await loadProfile(session.user.id);
        }
      } catch (err) {
        console.warn("[Auto-Sync Error]", err);
      }
    };

    // Run initial sync on login/session load
    void handleAutoSync();

    const handleFocus = () => {
      void handleAutoSync();
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void handleAutoSync();
      }
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("teman_pulih_membership_updated", handleFocus);

    // Realtime postgres changes subscription on profiles table for logged-in user
    const profileChannel = supabase
      .channel(`public-profiles-user-${session.user.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "profiles",
          filter: `id=eq.${session.user.id}`,
        },
        () => {
          void loadProfile(session.user.id);
          window.dispatchEvent(new Event("teman_pulih_membership_updated"));
        }
      )
      .subscribe();

    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("teman_pulih_membership_updated", handleFocus);
      supabase.removeChannel(profileChannel);
    };
  }, [session?.user?.id]);

  const refresh = async () => {
    if (session?.user) await loadProfile(session.user.id);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setIsAdmin(false);
    setIsBanned(false);
  };

  const tierPlan = getEffectiveTier(profile);
  const isPremium = tierPlan !== "free";

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        profile,
        isAdmin,
        isPremium,
        tierPlan,
        isBanned,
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
