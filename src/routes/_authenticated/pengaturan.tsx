import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { hashPin, PIN_SESSION_KEY } from "@/lib/pin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authenticated/pengaturan")({
  head: () => ({
    meta: [
      { title: "Pengaturan Akun & PIN — Teman Pulih" },
      { name: "description", content: "Atur nama panggilan dan PIN 4-digit yang mengunci jurnal emosimu." },
      { property: "og:title", content: "Pengaturan Akun & PIN — Teman Pulih" },
      { property: "og:description", content: "Kelola akun dan kunci privasi jurnalmu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PengaturanPage,
});

function PengaturanPage() {
  const { profile, user, refresh, isPremium } = useAuth();
  const [name, setName] = useState(profile?.full_name ?? "");
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);

  const saveName = async () => {
    setBusy(true);
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: name.trim().slice(0, 80) || null })
      .eq("id", user!.id);
    setBusy(false);
    if (error) return toast.error("Gagal menyimpan.");
    await refresh();
    toast.success("Nama panggilan diperbarui.");
  };

  const savePin = async () => {
    if (!/^\d{4}$/.test(pin)) return toast.error("PIN harus 4 angka.");
    setBusy(true);
    const { error } = await supabase
      .from("profiles")
      .update({ pin_hash: await hashPin(pin) })
      .eq("id", user!.id);
    setBusy(false);
    if (error) return toast.error("Gagal menyimpan PIN.");
    await refresh();
    sessionStorage.setItem(PIN_SESSION_KEY, "1");
    setPin("");
    toast.success("PIN diperbarui.");
  };

  const removePin = async () => {
    setBusy(true);
    const { error } = await supabase.from("profiles").update({ pin_hash: null }).eq("id", user!.id);
    setBusy(false);
    if (error) return toast.error("Gagal menghapus PIN.");
    await refresh();
    toast.success("PIN dinonaktifkan.");
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold">Pengaturan</h1>
        <p className="mt-2 text-sm text-muted-foreground">{profile?.email}</p>
      </header>

      <section className="space-y-3 rounded-3xl border border-border/70 bg-card p-5">
        <Label htmlFor="nama">Nama Panggilan</Label>
        <Input
          id="nama"
          value={name}
          maxLength={80}
          onChange={(e) => setName(e.target.value)}
          className="rounded-xl"
        />
        <Button onClick={saveName} disabled={busy} className="rounded-full">
          Simpan
        </Button>
      </section>

      <section className="space-y-3 rounded-3xl border border-border/70 bg-card p-5">
        <Label htmlFor="pin">PIN 4-Digit</Label>
        <p className="text-xs text-muted-foreground">
          Status saat ini: {profile?.pin_hash ? "aktif" : "belum diatur"}.
        </p>
        <Input
          id="pin"
          inputMode="numeric"
          maxLength={4}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
          className="rounded-xl"
        />
        <div className="flex gap-2">
          <Button onClick={savePin} disabled={busy} className="rounded-full">
            Simpan PIN
          </Button>
          {profile?.pin_hash && (
            <Button onClick={removePin} disabled={busy} variant="outline" className="rounded-full">
              Nonaktifkan
            </Button>
          )}
        </div>
      </section>

      <section className="rounded-3xl border border-border/70 bg-card p-5">
        <p className="font-display text-sm font-bold">Keanggotaan</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {isPremium ? "Premium aktif. Semua modul terbuka." : "Paket Gratis. Upgrade untuk membuka semua modul."}
        </p>
      </section>
    </div>
  );
}
