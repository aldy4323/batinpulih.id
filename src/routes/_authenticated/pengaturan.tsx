import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Eye, EyeOff, Loader2, KeyRound } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { hashPin, PIN_SESSION_KEY } from "@/lib/pin";
import { formatPassword } from "@/lib/password";
import { validateAndCompleteMayarTransaction, notifyPaymentSuccessOnce } from "@/lib/mayar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserTransactionHistory } from "@/components/app/UserTransactionHistory";
import { ResetPinModal } from "@/components/app/ResetPinModal";

export const Route = createFileRoute("/_authenticated/pengaturan")({
  head: () => ({
    meta: [
      { title: "Pengaturan Akun & PIN — batinpulih.id" },
      {
        name: "description",
        content: "Atur nama panggilan, kata sandi, dan PIN 4-digit yang mengunci jurnal emosimu.",
      },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Pengaturan Akun & PIN — batinpulih.id" },
      { property: "og:description", content: "Kelola akun dan kunci privasi jurnalmu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PengaturanPage,
});

function PengaturanPage() {
  const { profile, user, refresh, isPremium, tierPlan } = useAuth();
  const [name, setName] = useState(profile?.full_name ?? "");
  const [pin, setPin] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPinInput, setShowPinInput] = useState(false);
  const [busy, setBusy] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetModalStep, setResetModalStep] = useState<"request" | "sent" | "set_new_pin">(
    "request",
  );

  // Auto-validate payment redirect from Mayar gateway
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const paymentStatus = urlParams.get("payment");
    const txId = urlParams.get("txId");

    if (txId && (paymentStatus === "success" || paymentStatus === "paid")) {
      void (async () => {
        const updatedTx = await validateAndCompleteMayarTransaction(txId);
        if (updatedTx) {
          if ((updatedTx as any).item_type === "consultation_1on1") {
            notifyPaymentSuccessOnce(
              (updatedTx as any).id || txId,
              "✅ Pembayaran Konsultasi Privat berhasil! Tim Batin Pulih akan menghubungi kamu via WhatsApp.",
            );
          } else {
            notifyPaymentSuccessOnce(
              (updatedTx as any).id || txId,
              "🎉 Pembayaran Berhasil Terkonfirmasi! Status membership kamu telah aktif.",
            );
          }
          await refresh();
        }
        // Scroll to transaction history section smoothly
        const historyEl = document.getElementById("riwayat-transaksi-section");
        if (historyEl) {
          historyEl.scrollIntoView({ behavior: "smooth" });
        }
        // Clean URL query parameters
        window.history.replaceState({}, document.title, window.location.pathname);
      })();
    }
  }, [refresh]);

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

  const updatePassword = async () => {
    if (!newPassword || newPassword.length < 4) {
      return toast.error("Kata sandi minimal 4 karakter.");
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: formatPassword(newPassword) });
    setBusy(false);
    if (error) {
      console.error("[UpdatePassword Error]", error);
      return toast.error(error.message || "Gagal memperbarui kata sandi.");
    }
    setNewPassword("");
    toast.success("Kata sandi berhasil diperbarui!");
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
          Simpan Nama
        </Button>
      </section>

      <section className="space-y-3 rounded-3xl border border-border/70 bg-card p-5">
        <Label htmlFor="new-password">Ubah Kata Sandi</Label>
        <p className="text-xs text-muted-foreground">
          Gunakan kata sandi sederhana (minimal 6 karakter) yang mudah kamu ingat.
        </p>
        <div className="relative">
          <Input
            id="new-password"
            type={showPassword ? "text" : "password"}
            value={newPassword}
            placeholder="Ketik kata sandi baru..."
            onChange={(e) => setNewPassword(e.target.value)}
            className="rounded-xl pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none"
            title={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <Button onClick={updatePassword} disabled={busy || !newPassword} className="rounded-full">
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Simpan Kata Sandi Baru
        </Button>
      </section>

      <section className="space-y-3 rounded-3xl border border-border/70 bg-card p-5">
        <Label htmlFor="pin">PIN 4-Digit Kunci Jurnal</Label>
        <p className="text-xs text-muted-foreground">
          Status saat ini: {profile?.pin_hash ? "aktif" : "belum diatur"}.
        </p>
        <div className="relative max-w-xs">
          <Input
            id="pin"
            type={showPinInput ? "text" : "password"}
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={4}
            placeholder="••••"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
            className="rounded-xl pr-10 font-mono tracking-widest text-lg"
          />
          <button
            type="button"
            onClick={() => setShowPinInput(!showPinInput)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none"
            title={showPinInput ? "Sembunyikan PIN" : "Tampilkan PIN"}
          >
            {showPinInput ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={savePin} disabled={busy} className="rounded-full">
            Simpan PIN
          </Button>
          {profile?.pin_hash && (
            <Button onClick={removePin} disabled={busy} variant="outline" className="rounded-full">
              Nonaktifkan
            </Button>
          )}
          <Button
            type="button"
            onClick={() => {
              setResetModalStep("request");
              setResetModalOpen(true);
            }}
            variant="ghost"
            className="rounded-full text-xs gap-1.5 text-primary hover:bg-primary-soft/40"
          >
            <KeyRound className="h-3.5 w-3.5" /> Reset PIN via Email Magic Link
          </Button>
        </div>
      </section>

      <section className="rounded-3xl border border-border/70 bg-card p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="font-display text-sm font-bold">Keanggotaan & Tier</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {isPremium
              ? `Paket ${tierPlan?.toUpperCase()} Aktif. Fitur keanggotaan terbuka.`
              : "Paket Gratis. Upgrade untuk membuka semua modul."}
          </p>
        </div>
        {!isPremium && (
          <Link
            to="/upgrade"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition hover:brightness-110 shrink-0"
          >
            Upgrade Keanggotaan Membership
          </Link>
        )}
      </section>

      {/* Realtime User History Section */}
      <UserTransactionHistory />

      <ResetPinModal
        open={resetModalOpen}
        onOpenChange={(open) => {
          setResetModalOpen(open);
          if (!open) setResetModalStep("request");
        }}
        initialStep={resetModalStep}
        onSuccess={() => {
          setPin("");
        }}
      />
    </div>
  );
}
