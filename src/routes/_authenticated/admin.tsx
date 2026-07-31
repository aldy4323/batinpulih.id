import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Panel Admin — Teman Pulih" },
      { name: "description", content: "Kelola pengguna, keanggotaan, leads konsultasi, dan moderasi komunitas." },
      { property: "og:title", content: "Panel Admin — Teman Pulih" },
      { property: "og:description", content: "Back-office pengelolaan Teman Pulih." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  useEffect(() => {
    if (!loading && !isAdmin) navigate({ to: "/app", replace: true });
  }, [loading, isAdmin, navigate]);

  const users = useQuery({
    queryKey: ["admin-users"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, email, full_name, membership_status, membership_expires_at, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const leads = useQuery({
    queryKey: ["admin-leads"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("mentoring_leads")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const posts = useQuery({
    queryKey: ["admin-posts"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("community_posts")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const setMembership = async (id: string, status: "free" | "premium") => {
    const { error } = await supabase
      .from("profiles")
      .update({
        membership_status: status,
        membership_expires_at:
          status === "premium" ? new Date(Date.now() + 30 * 864e5).toISOString() : null,
      })
      .eq("id", id);
    if (error) return toast.error("Gagal memperbarui keanggotaan.");
    toast.success("Keanggotaan diperbarui.");
    qc.invalidateQueries({ queryKey: ["admin-users"] });
  };

  const setLeadStatus = async (id: string, status: "new" | "contacted" | "completed") => {
    const { error } = await supabase.from("mentoring_leads").update({ status }).eq("id", id);
    if (error) return toast.error("Gagal memperbarui status.");
    qc.invalidateQueries({ queryKey: ["admin-leads"] });
  };

  const deletePost = async (id: string) => {
    const { error } = await supabase.from("community_posts").delete().eq("id", id);
    if (error) return toast.error("Gagal menghapus.");
    toast.success("Postingan dihapus.");
    qc.invalidateQueries({ queryKey: ["admin-posts"] });
  };

  if (!isAdmin) return null;

  const premiumCount = users.data?.filter((u) => u.membership_status === "premium").length ?? 0;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold">Panel Admin</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {users.data?.length ?? 0} pengguna · {premiumCount} premium · {leads.data?.length ?? 0} leads
        </p>
      </header>

      <Tabs defaultValue="pengguna">
        <TabsList className="grid w-full grid-cols-3 rounded-full">
          <TabsTrigger value="pengguna" className="rounded-full">
            Pengguna
          </TabsTrigger>
          <TabsTrigger value="leads" className="rounded-full">
            Leads
          </TabsTrigger>
          <TabsTrigger value="komunitas" className="rounded-full">
            Komunitas
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pengguna" className="mt-4 space-y-3">
          {users.data?.map((u) => (
            <div key={u.id} className="rounded-2xl border border-border/70 bg-card p-4 text-sm">
              <p className="font-semibold">{u.full_name || "Tanpa nama"}</p>
              <p className="text-xs text-muted-foreground">{u.email}</p>
              <div className="mt-3 flex items-center gap-2">
                <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold">
                  {u.membership_status}
                </span>
                <Button
                  size="sm"
                  variant={u.membership_status === "premium" ? "outline" : "default"}
                  className="rounded-full"
                  onClick={() =>
                    setMembership(u.id, u.membership_status === "premium" ? "free" : "premium")
                  }
                >
                  {u.membership_status === "premium" ? "Turunkan ke Gratis" : "Jadikan Premium"}
                </Button>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="leads" className="mt-4 space-y-3">
          {leads.data?.map((l) => (
            <div key={l.id} className="rounded-2xl border border-border/70 bg-card p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold">{l.status}</span>
                <span className="text-xs text-muted-foreground">
                  {new Date(l.created_at).toLocaleDateString("id-ID")}
                </span>
              </div>
              <p className="mt-2 text-muted-foreground">{l.note}</p>
              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="outline" className="rounded-full" onClick={() => setLeadStatus(l.id, "contacted")}>
                  Sudah dihubungi
                </Button>
                <Button size="sm" variant="outline" className="rounded-full" onClick={() => setLeadStatus(l.id, "completed")}>
                  Selesai
                </Button>
              </div>
            </div>
          ))}
          {!leads.data?.length && <p className="text-sm text-muted-foreground">Belum ada pengajuan.</p>}
        </TabsContent>

        <TabsContent value="komunitas" className="mt-4 space-y-3">
          {posts.data?.map((p) => (
            <div key={p.id} className="rounded-2xl border border-border/70 bg-card p-4 text-sm">
              <p>{p.content}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  {new Date(p.created_at).toLocaleDateString("id-ID")}
                </span>
                <Button size="sm" variant="outline" className="rounded-full" onClick={() => deletePost(p.id)}>
                  Hapus
                </Button>
              </div>
            </div>
          ))}
          {!posts.data?.length && <p className="text-sm text-muted-foreground">Belum ada postingan.</p>}
        </TabsContent>
      </Tabs>
    </div>
  );
}
