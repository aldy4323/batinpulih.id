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
        content:
          "Ruang aman pemulihan emosional untuk perempuan. Jurnal, SOS panik, dan Healing Path.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://batinpulih.id/auth" },
      { property: "og:site_name", content: "batinpulih.id" },
      { property: "og:locale", content: "id_ID" },
      { property: "og:image", content: "https://batinpulih.id/og-image.png" },
      { property: "og:image:secure_url", content: "https://batinpulih.id/og-image.png" },
      { property: "og:image:type", content: "image/png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Masuk atau Daftar — batinpulih.id" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Masuk atau Daftar — batinpulih.id" },
      {
        name: "twitter:description",
        content:
          "Masuk ke ruang aman batinpulih.id untuk jurnal emosi, SOS panik, dan Healing Path.",
      },
      { name: "twitter:image", content: "https://batinpulih.id/og-image.png" },
      { name: "twitter:image:alt", content: "Masuk atau Daftar — batinpulih.id" },
    ],
    links: [{ rel: "canonical", href: "https://batinpulih.id/auth" }],
  }),
  component: AuthPage,
});

const schema = z.object({
  email: z.string().trim().email({ message: "Format email belum tepat" }).max(255),
  password: z.string().min(4, { message: "Kata sandi minimal 4 karakter." }).max(72),
  fullName: z.string().trim().max(80).optional(),
});

function AuthPage() {
  const navigate = useNavigate();
  const { session, loading, isAdmin } = useAuth();
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [activeTab, setActiveTab] = useState<"masuk" | "daftar">(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("tab") === "daftar" || params.get("mode") === "signup") {
        return "daftar";
      }
    }
    return "masuk";
  });
  const [form, setForm] = useState({ email: "", password: "", fullName: "" });

  // Forgot password state
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetBusy, setResetBusy] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleResetPassword = async () => {
    const parsed = z
      .string()
      .trim()
      .email({ message: "Format email belum tepat" })
      .safeParse(resetEmail);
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
    if (!loading && session) {
      if (isAdmin) {
        navigate({ to: "/admin", replace: true });
      } else {
        navigate({ to: "/app", replace: true });
      }
    }
  }, [loading, session, isAdmin, navigate]);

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
    if (
      msg.includes("already registered") ||
      msg.includes("already exists") ||
      msg.includes("already_exists")
    ) {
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

  const signInWithGoogle = async () => {
    setGoogleBusy(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth`,
        },
      });
      if (error) {
        console.error("[Google OAuth Error]", error);
        toast.error(error.message || "Gagal masuk dengan Google.");
        setGoogleBusy(false);
      }
    } catch (err: any) {
      console.error("[Google OAuth Unexpected Error]", err);
      toast.error("Terjadi kesalahan saat masuk dengan Google.");
      setGoogleBusy(false);
    }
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
          toast.error(
            "Akun Anda telah dihapus atau diblokir oleh Admin dan tidak dapat digunakan lagi.",
          );
          return;
        }

        // Check if user is admin
        const { data: roles } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", userRes.user.id);
        const isAdminUser = Boolean(roles?.some((r) => r.role === "admin"));

        toast.success("Selamat datang kembali.");
        if (isAdminUser) {
          navigate({ to: "/admin", replace: true });
        } else {
          navigate({ to: "/app", replace: true });
        }
        return;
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
        const { data: roles } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", resData.session.user.id);
        const isAdminUser = Boolean(roles?.some((r) => r.role === "admin"));

        toast.success("Akun berhasil dibuat! Selamat datang di batinpulih.id.");
        navigate({ to: isAdminUser ? "/admin" : "/app", replace: true });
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

          {/* Google Sign In Button */}
          <div className="mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={signInWithGoogle}
              disabled={busy || googleBusy}
              className="w-full rounded-full border-border/80 bg-background py-5 hover:bg-accent/40 font-medium transition-all shadow-sm flex items-center justify-center gap-3"
            >
              {googleBusy ? (
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              ) : (
                <GoogleIcon className="h-4 w-4 shrink-0" />
              )}
              <span>Lanjutkan dengan Google</span>
            </Button>
          </div>

          <div className="relative my-5 flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border/60" />
            </div>
            <div className="relative bg-card px-3 text-xs text-muted-foreground">
              atau dengan email
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val as "masuk" | "daftar")}>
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
              <Button
                onClick={signIn}
                disabled={busy || googleBusy}
                className="w-full rounded-full"
              >
                {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Masuk ke Ruang Aman
              </Button>
              <p className="text-center text-xs text-muted-foreground pt-1">
                Belum punya akun?{" "}
                <button
                  type="button"
                  onClick={() => setActiveTab("daftar")}
                  className="font-semibold text-primary hover:underline focus:outline-none"
                >
                  Daftar Sekarang
                </button>
              </p>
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
                hint="Gunakan kata sandi yang mudah diingat (minimal 4 karakter)"
              />
              <Button
                onClick={signUp}
                disabled={busy || googleBusy}
                className="w-full rounded-full"
              >
                {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Buat Akun Gratis
              </Button>
              <p className="text-center text-xs text-muted-foreground pt-1">
                Sudah punya akun?{" "}
                <button
                  type="button"
                  onClick={() => setActiveTab("masuk")}
                  className="font-semibold text-primary hover:underline focus:outline-none"
                >
                  Masuk di sini
                </button>
              </p>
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
              Masukkan alamat email yang terdaftar pada akun batinpulih.id kamu. Kami akan
              mengirimkan tautan untuk mengatur ulang kata sandimu.
            </DialogDescription>
          </DialogHeader>

          {resetSent ? (
            <div className="my-2 rounded-2xl bg-primary/10 p-4 text-center space-y-2">
              <p className="text-sm font-semibold text-primary">Tautan Terkirim!</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Silakan periksa kotak masuk (inbox) atau folder spam pada email{" "}
                <strong className="text-foreground">{resetEmail}</strong>. Klik tautan tersebut
                untuk membuat kata sandi baru.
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

function GoogleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" {...props}>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}
