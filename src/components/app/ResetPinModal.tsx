import { useState, useEffect } from "react";
import {
  KeyRound,
  Mail,
  Loader2,
  CheckCircle2,
  ShieldAlert,
  Eye,
  EyeOff,
  MailCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { PIN_SESSION_KEY, hashPin } from "@/lib/pin";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

interface ResetPinModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialStep?: "request" | "sent" | "set_new_pin";
  onSuccess?: () => void;
}

export function ResetPinModal({
  open,
  onOpenChange,
  initialStep = "request",
  onSuccess,
}: ResetPinModalProps) {
  const { user, refresh } = useAuth();
  const [step, setStep] = useState<"request" | "sent" | "set_new_pin">(initialStep);
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [busy, setBusy] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);

  useEffect(() => {
    if (open) {
      setStep(initialStep);
      setNewPin("");
      setConfirmPin("");
      setBusy(false);
    }
  }, [open, initialStep]);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (resendCountdown > 0) {
      timer = setInterval(() => setResendCountdown((prev) => prev - 1), 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [resendCountdown]);

  const resetState = () => {
    setStep(initialStep);
    setNewPin("");
    setConfirmPin("");
    setBusy(false);
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      resetState();
    }
    onOpenChange(newOpen);
  };

  const handleSendMagicLink = async () => {
    if (!user?.email) {
      toast.error("Email pengguna tidak ditemukan.");
      return;
    }

    setBusy(true);
    try {
      const redirectUrl = `${window.location.origin}/app?reset_pin=true`;
      const { error } = await supabase.auth.signInWithOtp({
        email: user.email,
        options: {
          shouldCreateUser: false,
          emailRedirectTo: redirectUrl,
        },
      });

      if (error) throw error;

      toast.success(`Magic Link reset PIN telah dikirim ke ${user.email}`);
      setStep("sent");
      setResendCountdown(60);
    } catch (err: any) {
      console.error("[Send Magic Link Error]", err);
      toast.error(err.message || "Gagal mengirim Magic Link ke email. Silakan coba lagi.");
    } finally {
      setBusy(false);
    }
  };

  const handleSaveNewPin = async () => {
    if (!user?.id) return;
    if (newPin.length !== 4 || confirmPin.length !== 4) {
      toast.error("PIN harus terdiri dari 4 digit angka.");
      return;
    }
    if (newPin !== confirmPin) {
      toast.error("Konfirmasi PIN tidak cocok. Pastikan kedua input PIN sama.");
      return;
    }

    setBusy(true);
    try {
      const hashedPin = await hashPin(newPin);

      // Save new pin_hash to DB
      const { error: updateErr } = await supabase
        .from("profiles")
        .update({ pin_hash: hashedPin })
        .eq("id", user.id);

      if (updateErr) throw updateErr;

      // Reset unlocked session state
      sessionStorage.removeItem(PIN_SESSION_KEY);
      await refresh();

      toast.success("🔑 PIN Baru berhasil disimpan! Silakan coba masukkan PIN baru kamu.");

      handleOpenChange(false);
      if (onSuccess) {
        onSuccess();
      }
    } catch (err: any) {
      console.error("[Save New PIN Error]", err);
      toast.error(err.message || "Gagal menyimpan PIN baru. Silakan coba lagi.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md rounded-3xl p-6 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
          {step === "sent" ? (
            <MailCheck className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <KeyRound className="h-7 w-7" />
          )}
        </div>

        <DialogTitle className="mt-4 font-display text-lg font-bold text-foreground">
          {step === "request"
            ? "Reset PIN 4-Digit via Magic Link"
            : step === "sent"
              ? "Cek Email Kamu!"
              : "Buat PIN 4-Digit Baru"}
        </DialogTitle>

        <DialogDescription className="mt-1 text-xs sm:text-sm text-muted-foreground leading-relaxed">
          {step === "request" && (
            <>
              Kami akan mengirimkan{" "}
              <strong className="text-foreground">Magic Link Reset PIN</strong> ke email terdaftar
              kamu.
            </>
          )}
          {step === "sent" && (
            <>
              Magic Link telah dikirimkan ke{" "}
              <strong className="text-foreground">{user?.email}</strong>.<br />
              Silakan buka email kamu dan{" "}
              <strong className="text-foreground">klik Magic Link</strong> di dalamnya untuk
              melanjutkan reset PIN.
            </>
          )}
          {step === "set_new_pin" && (
            <>
              Email kamu berhasil terverifikasi via Magic Link.
              <br />
              Sekarang, silakan buat dan konfirmasi{" "}
              <strong className="text-foreground">PIN 4-digit baru</strong> kamu di bawah ini.
            </>
          )}
        </DialogDescription>

        {step === "request" && (
          <div className="mt-5 space-y-4">
            <div className="flex items-center gap-3 rounded-2xl border border-border/80 bg-muted/40 p-3.5 text-left text-xs text-foreground">
              <Mail className="h-4 w-4 shrink-0 text-primary" />
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                  Email Akun Kamu
                </p>
                <p className="font-bold truncate">{user?.email}</p>
              </div>
            </div>

            <Button
              onClick={() => void handleSendMagicLink()}
              disabled={busy}
              className="w-full rounded-full font-bold gap-2"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Mengirim Magic Link…
                </>
              ) : (
                <>
                  <Mail className="h-4 w-4" /> Kirim Magic Link ke Email
                </>
              )}
            </Button>
          </div>
        )}

        {step === "sent" && (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-left text-xs text-foreground leading-relaxed">
              <p className="font-semibold text-emerald-700 dark:text-emerald-300">
                💡 Langkah Selanjutnya:
              </p>
              <ol className="mt-1.5 space-y-1 list-decimal list-inside text-muted-foreground">
                <li>Buka aplikasi email kamu.</li>
                <li>
                  Cari email dari <strong>batinpulih.id</strong>.
                </li>
                <li>
                  Klik tombol / link <strong>Magic Link</strong> di email tersebut.
                </li>
                <li>Form pembuatan PIN 4-digit baru akan otomatis terbuka.</li>
              </ol>
            </div>

            <Button
              variant="outline"
              onClick={() => handleOpenChange(false)}
              className="w-full rounded-full font-bold"
            >
              Saya Mengerti / Tutup
            </Button>

            <div className="pt-1 text-xs text-muted-foreground flex items-center justify-center">
              {resendCountdown > 0 ? (
                <span className="text-muted-foreground">
                  Belum terima email? Kirim ulang dalam <strong>{resendCountdown}s</strong>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleSendMagicLink()}
                  disabled={busy}
                  className="text-xs font-medium text-primary hover:underline underline-offset-4 cursor-pointer"
                >
                  {busy ? "Mengirim ulang…" : "Kirim ulang Magic Link"}
                </button>
              )}
            </div>
          </div>
        )}

        {step === "set_new_pin" && (
          <div className="mt-5 space-y-4 text-left">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-foreground block">
                  PIN 4-Digit Baru:
                </label>
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors focus:outline-none"
                  title={showPin ? "Sembunyikan PIN" : "Tampilkan PIN"}
                >
                  {showPin ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" /> Sembunyikan
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" /> Lihat PIN
                    </>
                  )}
                </button>
              </div>
              <div className="flex justify-center sm:justify-start">
                <InputOTP
                  maxLength={4}
                  value={newPin}
                  onChange={setNewPin}
                  type={showPin ? "text" : "password"}
                >
                  <InputOTPGroup>
                    <InputOTPSlot index={0} mask={!showPin} />
                    <InputOTPSlot index={1} mask={!showPin} />
                    <InputOTPSlot index={2} mask={!showPin} />
                    <InputOTPSlot index={3} mask={!showPin} />
                  </InputOTPGroup>
                </InputOTP>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground mb-1.5 block">
                Konfirmasi PIN 4-Digit Baru:
              </label>
              <div className="flex justify-center sm:justify-start">
                <InputOTP
                  maxLength={4}
                  value={confirmPin}
                  onChange={setConfirmPin}
                  type={showPin ? "text" : "password"}
                >
                  <InputOTPGroup>
                    <InputOTPSlot index={0} mask={!showPin} />
                    <InputOTPSlot index={1} mask={!showPin} />
                    <InputOTPSlot index={2} mask={!showPin} />
                    <InputOTPSlot index={3} mask={!showPin} />
                  </InputOTPGroup>
                </InputOTP>
              </div>
            </div>

            <Button
              onClick={() => void handleSaveNewPin()}
              disabled={newPin.length !== 4 || confirmPin.length !== 4 || busy}
              className="w-full rounded-full font-bold gap-2 mt-2"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Menyimpan PIN Baru…
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" /> Simpan &amp; Terapkan PIN Baru
                </>
              )}
            </Button>
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-border/50 text-[11px] text-muted-foreground space-y-1.5 text-left">
          <div className="flex items-center gap-1.5 text-primary font-medium">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            <span>Alur Reset PIN:</span>
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Magic link dikirim ke email kamu. Setelah link diklik dari email, masukkan PIN baru dan
            klik <strong>Simpan &amp; Terapkan PIN Baru</strong>.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
