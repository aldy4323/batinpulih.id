import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Heart, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/auth")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Masuk atau Daftar — Teman Pulih" },
      {
        name: "description",
        content:
          "Masuk ke ruang aman Teman Pulih untuk jurnal emosi, SOS panik, dan Healing Path. Aman, privat, terenkripsi.",
      },
      { property: "og:title", content: "Masuk atau Daftar — Teman Pulih" },
      {
        property: "og:description",
        content: "Ruang aman pemulihan emosional untuk perempuan. Jurnal, SOS panik, dan Healing Path.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

const schema = z.object({
  email: z.string().trim().email({ message: "Format email belum tepat" }).max(255),
  password: z.string().min(6, { message: "Kata sandi minimal 6 karakter" }).max(72),
  fullName: z.string().trim().max(80).optional(),
});

function AuthPage() {
  const navigate = useNavigate();
  const { session, loading } = useAuth();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", fullName: "" });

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
      return "Kata sandi terlalu mudah ditebak. Gunakan minimal 6 karakter dengan variasi huruf/angka.";
    }
    if (msg.includes("invalid login credentials") || msg.includes("invalid credentials")) {
      return "Email atau kata sandi belum cocok. Periksa kembali penulisanmu.";
    }
    if (msg.includes("rate limit") || msg.includes("too many requests")) {
      return "Terlalu banyak percobaan pendaftaran. Tunggu beberapa saat lalu coba lagi.";
    }
    return errMessage || "Pendaftaran belum berhasil. Coba lagi dengan kata sandi yang lebih kuat.";
  };

  const signIn = async () => {
    const data = validate(false);
    if (!data) return;
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });
    setBusy(false);
    if (error) {
      console.error("[SignIn Error]", error);
      toast.error(formatAuthError(error.message));
      return;
    }
    toast.success("Selamat datang kembali. Kamu aman di sini.");
    navigate({ to: "/app", replace: true });
  };

  const signUp = async () => {
    const data = validate(true);
    if (!data) return;
    setBusy(true);
    const { data: resData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        emailRedirectTo: window.location.origin + "/app",
        data: { full_name: data.fullName || null },
      },
    });
    setBusy(false);

    if (error) {
      console.error("[SignUp Error]", error);
      toast.error(formatAuthError(error.message));
      return;
    }

    if (resData.session) {
      toast.success("Akun berhasil dibuat! Selamat datang di Teman Pulih.");
      navigate({ to: "/app", replace: true });
    } else {
      toast.success("Akun dibuat. Kamu bisa langsung masuk atau cek emailmu bila diminta konfirmasi.");
    }
  };

  return (
    <div className="min-h-screen bg-hero-gradient px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <Link to="/" className="mx-auto flex w-fit items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary text-primary-foreground">
            <Heart className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-bold">Teman Pulih</span>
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
              <Field
                id="pass-masuk"
                label="Kata Sandi"
                type="password"
                value={form.password}
                onChange={(v) => setForm({ ...form, password: v })}
              />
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
    </div>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        value={value}
        maxLength={255}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-xl"
      />
    </div>
  );
}
