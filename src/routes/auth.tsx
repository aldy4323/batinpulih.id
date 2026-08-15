import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Eye, EyeOff, Heart, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { formatPassword } from "@/lib/password";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/auth")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Masuk atau Daftar — batinpulih.id" },
      {
        name: "description",
        content:
          "Masuk ke ruang aman batinpulih.id untuk jurnal emosi, SOS panik, dan Healing Path. Aman, privat, terenkripsi.",
      },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: "Masuk atau Daftar — batinpulih.id" },
      {
        property: "og:description",
        content: "Ruang aman pemulihan emosional untuk perempuan. Jurnal, SOS panik, dan Healing Path.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://batinpulih.id/auth" },
      { property: "og:site_name", content: "batinpulih.id" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "canonical", href: "https://batinpulih.id/auth" },
    ],
  }),
  component: AuthPage,
});

const schema = z.object({
  email: z.string().trim().email({ message: "Format email belum tepat" }).max(255),
  password: z
    .string()
    .min(4, { message: "Kata sandi minimal 4 karakter." })
    .max(72),
  fullName: z.string().trim().max(80).optional(),
});

function AuthPage() {
  const navigate = useNavigate();
  const { session, loading } = useAuth();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", fullName: "" });

  // Forgot password state
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetBusy, setResetBusy] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleResetPassword = async () => {
    const parsed = z.string().trim().email({ message: "Format email belum tepat" }).safeParse(resetEmail);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }

    setResetBusy(true);
    const redirectTo = `${window.location.origin}/reset-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
      redirectTo,
    });
    setResetBusy(false);

    if (error) {
      console.error("[ResetPassword Error]", error);
      if (error.message.toLowerCase().includes("rate limit")) {
        toast.error("Terlalu banyak permintaan. Silakan tunggu beberapa saat lagi.");
      } else {
        toast.error(error.message || "Gagal mengirim link reset kata sandi.");
      }
      return;
    }

    setResetSent(true);
    toast.success("Tautan reset kata sandi telah dikirim ke email kamu.");
  };

  useEffect(() => {
    if (!loading && session) navigate({ to: "/app", replace: true });
  }, [loading, session, navigate]);

  const validate = (withName: boolean) => {
    const parsed = schema.safeParse({
      email: form.email,
      password: form.password,
      fullName: withName ? form.fullName : undefined,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return null;
    }
    return parsed.data;
  };

  const formatAuthError = (errMessage: string): string => {
    const msg = errMessage.toLowerCase();
    if (msg.includes("already registered") || msg.includes("already exists") || msg.includes("already_exists")) {
      return "Email ini sudah terdaftar. Silakan pindah ke tab 'Masuk'.";
    }
    if (msg.includes("weak") || msg.includes("easy to guess") || msg.includes("pwned")) {
      return "Kata sandi bisa menggunakan kata atau angka yang sederhana dan mudah diingat.";
    }
    if (msg.includes("invalid login credentials") || msg.includes("invalid credentials")) {
      return "Email atau kata sandi belum cocok. Periksa kembali penulisanmu.";
    }
    if (msg.includes("rate limit") || msg.includes("too many requests")) {
      return "Terlalu banyak percobaan pendaftaran. Tunggu beberapa saat lalu coba lagi.";
    }
    return errMessage || "Pendaftaran belum berhasil. Silakan coba lagi.";
  };

  const signIn = async () => {
    const data = validate(false);
    if (!data) return;
    setBusy(true);

    try {
      const formattedPass = formatPassword(data.password);
      let { error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: formattedPass,
      });

      // Fallback for older accounts created without formatPassword
      if (error && data.password !== formattedPass) {
        const fallbackRes = await supabase.auth.signInWithPassword({
          email: data.email,
          password: data.password,
        });
        if (!fallbackRes.error) {
          error = null;
        }
      }

      if (error) {
        console.error("[SignIn Error]", error);
        toast.error(formatAuthError(error.message));
        return;
      }

      // Guard: Verify user profile exists and is active (not deleted or banned)
      const { data: userRes } = await supabase.auth.getUser();
      if (userRes?.user) {
        const { data: prof } = await supabase
          .from("profiles")
          .select("id, is_banned")
          .eq("id", userRes.user.id)
          .maybeSingle();

        if (!prof || prof.is_banned) {
          await supabase.auth.signOut();
          toast.error("Akun Anda telah dihapus atau diblokir oleh Admin dan tidak dapat digunakan lagi.");
          return;
        }
      }

      toast.success("Selamat datang kembali. Kamu aman di sini.");
      navigate({ to: "/app", replace: true });
    } catch (err: any) {
      console.error("[SignIn Unexpected Error]", err);
      toast.error("Terjadi kesalahan saat masuk. Silakan coba lagi.");
    } finally {
      setBusy(false);
    }
  };

  const signUp = async () => {
    const data = validate(true);
    if (!data) return;
    setBusy(true);

    try {
      const formattedPass = formatPassword(data.password);
      const { data: resData, error } = await supabase.auth.signUp({
        email: data.email,
        password: formattedPass,
        options: {
          emailRedirectTo: window.location.origin + "/app",
          data: { full_name: data.fullName || null },
        },
      });

      if (error) {
        console.error("[SignUp Error]", error);
        toast.error(formatAuthError(error.message));
        return;
      }

      if (resData.session) {
        toast.success("Akun berhasil dibuat! Selamat datang di batinpulih.id.");
        navigate({ to: "/app", replace: true });
      } else {
        // Auto sign in immediately so user never has to verify email
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: data.email,
          password: formattedPass,
        });
        if (signInErr) {
          console.error("[Auto SignIn Error]", signInErr);
          toast.error("Akun berhasil dibuat. Silakan klik 'Masuk' dengan kata sandimu.");
          return;
        }
        toast.success("Akun berhasil dibuat! Selamat datang di batinpulih.id.");
        navigate({ to: "/app", replace: true });
      }
    } catch (err: any) {
      console.error("[SignUp Unexpected Error]", err);
      toast.error("Terjadi kesalahan saat mendaftar. Silakan coba lagi.");
    } finally {
      setBusy(false);
    }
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
          <h1 className="text-center font-display text-2xl font-bold">Ruang Amanmu Menunggu</h1>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            Semua yang kamu tulis di sini bersifat privat dan terlindungi.
          </p>

          <Tabs defaultValue="masuk" className="mt-6">
            <TabsList className="grid w-full grid-cols-2 rounded-full">
              <TabsTrigger value="masuk" className="rounded-full">
                Masuk
              </TabsTrigger>
              <TabsTrigger value="daftar" className="rounded-full">
                Daftar
              </TabsTrigger>
            </TabsList>

            <TabsContent value="masuk" className="mt-5 space-y-4">
              <Field
                id="email-masuk"
                label="Email"
                type="email"
                value={form.email}
                onChange={(v) => setForm({ ...form, email: v })}
              />
              <div className="space-y-1">
                <Field
                  id="pass-masuk"
                  label="Kata Sandi"
                  type="password"
                  value={form.password}
                  onChange={(v) => setForm({ ...form, password: v })}
                />
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(form.email);
                      setResetSent(false);
                      setIsForgotPasswordOpen(true);
                    }}
                    className="text-xs font-medium text-primary hover:underline focus:outline-none"
                  >
                    Lupa kata sandi?
                  </button>
                </div>
              </div>
              <Button onClick={signIn} disabled={busy} className="w-full rounded-full">
                {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Masuk ke Ruang Aman
              </Button>
            </TabsContent>

            <TabsContent value="daftar" className="mt-5 space-y-4">
              <Field
                id="nama"
                label="Nama Panggilan"
                value={form.fullName}
                onChange={(v) => setForm({ ...form, fullName: v })}
                hint="Nama atau sebutan yang nyaman untuk kamu."
              />
              <Field
                id="email-daftar"
                label="Email"
                type="email"
                value={form.email}
                onChange={(v) => setForm({ ...form, email: v })}
              />
              <Field
                id="pass-daftar"
                label="Kata Sandi"
                type="password"
                value={form.password}
                onChange={(v) => setForm({ ...form, password: v })}
                hint="Gunakan kata sandi yang mudah diingat (minimal 6 karakter)"
              />
              <Button onClick={signUp} disabled={busy} className="w-full rounded-full">
                {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Buat Akun Gratis
              </Button>
            </TabsContent>
          </Tabs>

          <p className="mt-5 text-center text-xs text-muted-foreground">
            Admin menggunakan halaman masuk yang sama — panel admin muncul otomatis sesuai perannya.
          </p>
        </div>
      </div>

      <Dialog open={isForgotPasswordOpen} onOpenChange={setIsForgotPasswordOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl p-6">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Lupa Kata Sandi</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Masukkan alamat email yang terdaftar pada akun batinpulih.id kamu. Kami akan mengirimkan tautan untuk mengatur ulang kata sandimu.
            </DialogDescription>
          </DialogHeader>

          {resetSent ? (
            <div className="my-2 rounded-2xl bg-primary/10 p-4 text-center space-y-2">
              <p className="text-sm font-semibold text-primary">Tautan Terkirim!</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Silakan periksa kotak masuk (inbox) atau folder spam pada email <strong className="text-foreground">{resetEmail}</strong>. Klik tautan tersebut untuk membuat kata sandi baru.
              </p>
              <Button
                variant="outline"
                onClick={() => setIsForgotPasswordOpen(false)}
                className="mt-3 w-full rounded-full"
              >
                Tutup
              </Button>
            </div>
          ) : (
            <div className="space-y-4 my-2">
              <div className="space-y-1.5">
                <Label htmlFor="reset-email">Alamat Email</Label>
                <Input
                  id="reset-email"
                  type="email"
                  placeholder="nama@email.com"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="rounded-xl"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleResetPassword();
                  }}
                />
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setIsForgotPasswordOpen(false)}
                  className="rounded-full"
                >
                  Batal
                </Button>
                <Button
                  type="button"
                  onClick={handleResetPassword}
                  disabled={resetBusy || !resetEmail.trim()}
                  className="rounded-full"
                >
                  {resetBusy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Kirim Tautan Reset
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  hint?: string;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={isPassword ? (showPassword ? "text" : "password") : type}
          value={value}
          maxLength={255}
          onChange={(e) => onChange(e.target.value)}
          className={`rounded-xl ${isPassword ? "pr-10" : ""}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none"
            title={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      {hint && <p className="text-xs text-muted-foreground leading-relaxed">{hint}</p>}
    </div>
  );
}
