import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { type AdminTab } from "@/components/admin/AdminSidebar";
import { DashboardOverview } from "@/components/admin/DashboardOverview";
import { UserDirectory } from "@/components/admin/UserDirectory";
import { CMSManager } from "@/components/admin/CMSManager";
import { CommunityModeration } from "@/components/admin/CommunityModeration";
import { ConsultationBookingManager } from "@/components/admin/ConsultationBookingManager";
import { MembershipTransactionManager } from "@/components/admin/MembershipTransactionManager";
import { AIChatMonitoring } from "@/components/admin/AIChatMonitoring";
import { AIKnowledgeBaseManager } from "@/components/admin/AIKnowledgeBaseManager";
import { DiscoveryCMSManager } from "@/components/admin/DiscoveryCMSManager";
import { getActivePresences } from "@/lib/ai-session-store";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Panel Admin (Back-Office) — batinpulih.id" },
      {
        name: "description",
        content:
          "Panel kelola konten, direktori pengguna, leads konseling privat, dan moderasi komunitas batinpulih.id.",
      },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Panel Admin (Back-Office) — batinpulih.id" },
      { property: "og:description", content: "Back-office pengelola & coach batinpulih.id." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [liveChats, setLiveChats] = useState(0);

  // Poll live presence count every 5 seconds
  useEffect(() => {
    const update = () => setLiveChats(getActivePresences().length);
    update();
    const id = setInterval(update, 5_000);
    const handler = () => update();
    window.addEventListener("batin_pulih_presence_updated", handler);
    return () => {
      clearInterval(id);
      window.removeEventListener("batin_pulih_presence_updated", handler);
    };
  }, []);

  // Strict RBAC Enforcement: Redirect non-admin users automatically
  useEffect(() => {
    if (!loading && !isAdmin) {
      toast.error("Akses Ditolak. Halaman ini hanya khusus untuk Admin / Pengelola.");
      navigate({ to: "/app", replace: true });
    }
  }, [loading, isAdmin, navigate]);

  // Fetch quick counts for sidebar badges
  const usersCountQuery = useQuery({
    queryKey: ["admin-badge-users"],
    enabled: isAdmin,
    queryFn: async () => {
      const { count, error } = await supabase
        .from("profiles")
        .select("id", { count: "exact", head: true });
      if (error) throw error;
      return count ?? 0;
    },
  });

  const leadsCountQuery = useQuery({
    queryKey: ["admin-badge-leads"],
    enabled: isAdmin,
    queryFn: async () => {
      try {
        const { count, error } = await supabase
          .from("consultation_bookings")
          .select("id", { count: "exact", head: true })
          .eq("follow_up_status", "new");
        if (error) return 0;
        return count ?? 0;
      } catch (e) {
        return 0;
      }
    },
  });

  const postsCountQuery = useQuery({
    queryKey: ["admin-badge-posts"],
    enabled: isAdmin,
    queryFn: async () => {
      const { count, error } = await supabase
        .from("community_posts")
        .select("id", { count: "exact", head: true });
      if (error) throw error;
      return count ?? 0;
    },
  });

  if (loading || !isAdmin) {
    return (
      <div className="grid min-h-[70vh] place-items-center text-sm font-semibold text-muted-foreground">
        Memverifikasi otorisasi akses Admin…
      </div>
    );
  }

  const counts = {
    users: usersCountQuery.data ?? 0,
    leads: leadsCountQuery.data ?? 0,
    posts: postsCountQuery.data ?? 0,
    liveChats,
  };

  return (
    <AdminLayout activeTab={activeTab} setActiveTab={setActiveTab} counts={counts}>
      {activeTab === "overview" && <DashboardOverview />}
      {activeTab === "users" && <UserDirectory />}
      {activeTab === "discovery" && <DiscoveryCMSManager />}
      {activeTab === "leads" && <ConsultationBookingManager />}
      {activeTab === "transactions" && <MembershipTransactionManager />}
      {activeTab === "ai-monitoring" && <AIChatMonitoring />}
      {activeTab === "ai-knowledge" && <AIKnowledgeBaseManager />}
      {activeTab === "cms" && <CMSManager />}
      {activeTab === "community" && <CommunityModeration />}
    </AdminLayout>
  );
}
