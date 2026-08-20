import { useState, useEffect, type ReactNode } from "react";
import { Lock, ShieldCheck, KeyRound, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { hashPin, PIN_SESSION_KEY } from "@/lib/pin";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { ResetPinModal } from "@/components/app/ResetPinModal";

export function PinGate({ children }: { children: ReactNode }) {
  const { profile, user, refresh, loading } = useAuth();
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [busy, setBusy] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetModalStep, setResetModalStep] = useState<"request" | "sent" | "set_new_pin">(
    "request",
  );
  const [unlocked, setUnlocked] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return sessionStorage.getItem(PIN_SESSION_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [skipped, setSkipped] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const searchParams = new URLSearchParams(window.location.search);
      const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));

      const errorCode = searchParams.get("error_code") || hashParams.get("error_code");
      const errorDesc =
        searchParams.get("error_description") || hashParams.get("error_description");

      if (errorCode || errorDesc) {
        if (
          errorCode === "otp_expired" ||
          errorDesc?.toLowerCase().includes("expired") ||
          errorDesc?.toLowerCase().includes("invalid")
        ) {
          toast.error(
            "Tautan Magic Link telah kadaluarsa atau sudah digunakan. Silakan minta tautan baru.",
            {
              duration: 6000,
            },
          );
          setResetModalStep("request");
          setResetModalOpen(true);
        }
        const newUrl = window.location.pathname;
        window.history.replaceState({}, "", newUrl);
        return;
      }

      if (searchParams.get("reset_pin") === "true" || hashParams.get("reset_pin") === "true") {
        setResetModalStep("set_new_pin");
        setResetModalOpen(true);
        // Clean query param from URL without page reload
        const newUrl = window.location.pathname;
        window.history.replaceState({}, "", newUrl);
      }
    }
  }, []);

  if (loading || !profile) {
    return (
      <div className="grid min-h-[60vh] place-items-center text-sm text-muted-foreground">
        Menyiapkan ruang amanmu…
      </div>
    );
  }

  if (unlocked || (!profile.pin_hash && skipped)) return <>{children}</>;

  const unlock = () => {
    try {
      sessionStorage.setItem(PIN_SESSION_KEY, "1");
    } catch {
      // Ignore storage restrictions on iOS private browsing
    }
    setUnlocked(true);
  };

  const submit = async () => {
    if (pin.length !== 4) return;
    setBusy(true);
    try {
      const hashed = await hashPin(pin);
      if (profile.pin_hash) {
        if (hashed === profile.pin_hash) {
          unlock();
        } else {
          toast.error("PIN belum tepat. Coba lagi pelan-pelan, ya.");
          setPin("");
        }
      } else {
        const { error } = await supabase
          .from("profiles")
          .update({ pin_hash: hashed })
          .eq("id", user!.id);
        if (error) throw error;
        await refresh();
        toast.success("PIN berhasil dibuat. Jurnalmu kini terkunci rapat.");
        unlock();
      }
    } catch {
      toast.error("Ada kendala. Coba sebentar lagi, ya.");
    } finally {
      setBusy(false);
    }
  };

  const creating = !profile.pin_hash;

  return (
    <div className="grid min-h-[70vh] place-items-center px-4">
      <div className="w-full max-w-sm rounded-3xl border border-border/70 bg-card p-6 text-center shadow-[var(--shadow-soft)]">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft text-primary">
          {creating ? <ShieldCheck className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
        </span>
        <h1 className="mt-4 font-display text-xl font-bold">
          {creating ? "Buat PIN 4-Digit" : "Masukkan PIN Kamu"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {creating
            ? "PIN ini menjaga jurnal emosimu tetap privat, bahkan jika ponselmu dipinjam orang lain."
            : "Ruangmu terkunci. Masukkan PIN untuk melanjutkan."}
        </p>

        <div className="mt-6 flex items-center justify-center gap-2">
          <InputOTP
            maxLength={4}
            value={pin}
            onChange={setPin}
            type={showPin ? "text" : "password"}
          >
            <InputOTPGroup>
              <InputOTPSlot index={0} mask={!showPin} />
              <InputOTPSlot index={1} mask={!showPin} />
              <InputOTPSlot index={2} mask={!showPin} />
              <InputOTPSlot index={3} mask={!showPin} />
            </InputOTPGroup>
          </InputOTP>
          <button
            type="button"
            onClick={() => setShowPin(!showPin)}
            className="rounded-full p-2 text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors focus:outline-none"
            title={showPin ? "Sembunyikan PIN" : "Tampilkan PIN"}
            aria-label={showPin ? "Sembunyikan PIN" : "Tampilkan PIN"}
          >
            {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        <Button
          onClick={submit}
          disabled={pin.length !== 4 || busy}
          className="mt-6 w-full rounded-full"
        >
          {creating ? "Simpan PIN" : "Buka Ruang Aman"}
        </Button>

        {creating ? (
          <button
            onClick={() => setSkipped(true)}
            className="mt-3 text-xs font-medium text-muted-foreground underline underline-offset-4"
          >
            Nanti saja
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setResetModalStep("request");
              setResetModalOpen(true);
            }}
            className="mt-4 flex items-center justify-center gap-1.5 text-xs font-semibold text-primary hover:underline mx-auto cursor-pointer"
          >
            <KeyRound className="h-3.5 w-3.5" /> Lupa PIN 4-Digit? Reset via Magic Link
          </button>
        )}
      </div>

      <ResetPinModal
        open={resetModalOpen}
        onOpenChange={(open) => {
          setResetModalOpen(open);
          if (!open) setResetModalStep("request");
        }}
        initialStep={resetModalStep}
        onSuccess={() => {
          setPin("");
          sessionStorage.removeItem(PIN_SESSION_KEY);
          setUnlocked(false);
        }}
      />
    </div>
  );
}
