import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldAlert, Trash2, Search, Filter, Eye, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type CommunityPostItem = {
  id: string;
  user_id: string;
  content: string;
  is_anonymous: boolean;
  created_at: string;
  profiles?: {
    full_name: string | null;
    email: string | null;
  } | null;
};

export function CommunityModeration() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [deleteConfirmPost, setDeleteConfirmPost] = useState<CommunityPostItem | null>(null);

  const postsQuery = useQuery({
    queryKey: ["admin-community-moderation"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("community_posts")
        .select("*, profiles:user_id(full_name, email)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as CommunityPostItem[];
    },
  });

  const deletePost = async (id: string) => {
    const { error } = await supabase.from("community_posts").delete().eq("id", id);
    if (error) {
      toast.error("Gagal menghapus postingan.");
      return;
    }
    toast.success("Postingan berhasil dihapus dari Dinding Komunitas.");
    setDeleteConfirmPost(null);
    qc.invalidateQueries({ queryKey: ["admin-community-moderation"] });
  };

  const filteredPosts = (postsQuery.data ?? []).filter((p) => {
    const matchesSearch =
      p.content.toLowerCase().includes(search.toLowerCase()) ||
      (p.profiles?.email?.toLowerCase() ?? "").includes(search.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-base font-bold text-foreground">
            Moderasi Dinding Dukungan Komunitas
          </h2>
          <p className="text-xs text-muted-foreground">
            Pantau dan bersihkan konten yang melanggar norma / berbahaya bagi anggota lain.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari isi postingan atau email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-2xl pl-10"
          />
        </div>
      </div>

      {/* Posts Moderation Table */}
      <div className="overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[var(--shadow-soft)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border/70 bg-muted/50 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-semibold">Pengirim (Internal)</th>
                <th className="px-4 py-3 font-semibold">Tampilan Publik</th>
                <th className="px-4 py-3 font-semibold">Isi Postingan</th>
                <th className="px-4 py-3 font-semibold">Tgl Posting</th>
                <th className="px-4 py-3 font-semibold text-right">Moderasi Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {postsQuery.isLoading && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground">
                    Memuat postingan komunitas…
                  </td>
                </tr>
              )}

              {!postsQuery.isLoading && filteredPosts.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground">
                    Belum ada postingan komunitas.
                  </td>
                </tr>
              )}

              {filteredPosts.map((p) => (
                <tr key={p.id} className="transition hover:bg-muted/40">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-foreground">{p.profiles?.full_name || "User"}</p>
                    <p className="text-[11px] text-muted-foreground">{p.profiles?.email || "—"}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[10px] font-bold text-primary">
                      {p.is_anonymous ? "🌸 ANONIM" : "PUBLIK"}
                    </span>
                  </td>
                  <td className="max-w-[300px] truncate px-4 py-3 leading-relaxed text-foreground">
                    {p.content}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(p.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setDeleteConfirmPost(p)}
                      className="rounded-full text-[11px]"
                    >
                      <Trash2 className="mr-1 h-3.5 w-3.5" /> Hapus Postingan
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Post Confirmation Dialog */}
      {deleteConfirmPost && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-center gap-2 text-destructive font-display font-bold text-base">
              <ShieldAlert className="h-5 w-5" /> Moderasi: Hapus Postingan Ini?
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Postingan berikut akan dihapus secara permanen dari Dinding Dukungan Komunitas:
            </p>

            <div className="my-4 rounded-2xl border border-border/70 bg-muted/40 p-4 text-xs italic text-foreground whitespace-pre-wrap">
              "{deleteConfirmPost.content}"
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDeleteConfirmPost(null)} className="rounded-full">
                Batal
              </Button>
              <Button variant="destructive" onClick={() => deletePost(deleteConfirmPost.id)} className="rounded-full">
                Ya, Hapus Postingan
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
