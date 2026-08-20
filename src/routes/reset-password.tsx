import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, Eye, EyeOff, Heart, KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { formatPassword } from "@/lib/password";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Atur Ulang Kata Sandi — batinpulih.id" },
      { name: "description", content: "Buat kata sandi baru untuk akun batinpulih.id kamu." },
      { name: "robots", content: "noindex, nofollow" },
    ],
    links: [{ rel: "canonical", href: "https://batinpulih.id/reset-password" }],
  }),
  component: ResetPasswordPage,
});

const passwordSchema = z
  .object({
    password: z.string().min(4, { message: "Kata sandi minimal 4 karakter." }).max(72),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi kata sandi tidak cocok.",
    path: ["confirmPassword"],
  });

function ResetPasswordPage() {
  const navigate = useNavigate();
  const { loading } = useAuth();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isRecoverySession, setIsRecoverySession] = useState<boolean | null>(null);

  useEffect(() => {
    // Check if auth state listener detects PASSWORD_RECOVERY or session exists
    const checkAuthStatus = async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        setIsRecoverySession(true);
      } else {
        setIsRecoverySession(false);
      }
    };

    checkAuthStatus();

    const { data: authListener } = supabase.auth.onAuthStateChange((event, currentSession) => {
      if (event === "PASSWORD_RECOVERY" || currentSession) {
        setIsRecoverySession(true);
      }
    });

    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, []);

  const handleUpdatePassword = async () => {
    const parsed = passwordSchema.safeParse({ password: newPassword, confirmPassword });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }

    setBusy(true);
    const formattedPass = formatPassword(parsed.data.password);
    const { error } = await supabase.auth.updateUser({ password: formattedPass });
    setBusy(false);

    if (error) {
      console.error("[ResetPassword Update Error]", error);
      toast.error(error.message || "Gagal memperbarui kata sandi. Silakan coba lagi.");
      return;
    }

    setIsSuccess(true);
    toast.success("Kata sandi kamu berhasil diperbarui!");
  };

  return (
    <div className="min-h-screen bg-hero-gradient px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <Link to="/" className="mx-auto flex w-fit items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary text-primary-foreground">
            <Heart className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-bold">batinpulih.id</span>
        </Link>

        <div className="mt-6 rounded-3xl border border-border/70 bg-card p-6 shadow-[var(--shadow-soft)]">
          <div className="flex flex-col items-center text-center">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">
              <KeyRound className="h-6 w-6" />
            </span>
            <h1 className="mt-4 font-display text-2xl font-bold">Buat Kata Sandi Baru</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Masukkan kata sandi baru yang mudah kamu ingat untuk akun batinpulih.id kamu.
            </p>
          </div>

          {isSuccess ? (
            <div className="mt-6 text-center space-y-4">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold">Kata Sandi Diperbarui!</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Kata sandimu telah berhasil diganti. Sekarang kamu bisa melanjutkan masuk ke ruang
                  amanmu.
                </p>
              </div>
              <Button
                onClick={() => navigate({ to: "/app", replace: true })}
                className="w-full rounded-full"
              >
                Masuk ke Aplikasi
              </Button>
            </div>
          ) : isRecoverySession === false && !loading ? (
            <div className="mt-6 text-center space-y-4 rounded-2xl bg-amber-500/10 p-4 border border-amber-500/20">
              <p className="text-sm font-medium text-amber-700 dark:text-amber-300">
                Tautan Tidak Valid atau Sudah Kadaluarsa
              </p>
              <p className="text-xs text-muted-foreground">
                Tautan reset kata sandi ini mungkin sudah digunakan atau kadaluarsa. Silakan minta
                tautan baru dari halaman login.
              </p>
              <Button
                variant="outline"
                onClick={() => navigate({ to: "/auth", replace: true })}
                className="w-full rounded-full"
              >
                Kembali ke Halaman Login
              </Button>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="new-pass">Kata Sandi Baru</Label>
                <div className="relative">
                  <Input
                    id="new-pass"
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    placeholder="Kata sandi baru..."
                    maxLength={72}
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
                <p className="text-xs text-muted-foreground">
                  Gunakan kata sandi sederhana (minimal 4 karakter) yang mudah kamu ingat.
                </p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirm-pass">Konfirmasi Kata Sandi Baru</Label>
                <div className="relative">
                  <Input
                    id="confirm-pass"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    placeholder="Ketik ulang kata sandi baru..."
                    maxLength={72}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="rounded-xl pr-10"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleUpdatePassword();
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none"
                    title={showConfirmPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                onClick={handleUpdatePassword}
                disabled={busy || !newPassword || !confirmPassword}
                className="mt-2 w-full rounded-full"
              >
                {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Simpan Kata Sandi Baru
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
