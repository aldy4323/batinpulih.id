import { useState } from "react";
import { Check, Sparkles } from "lucide-react";

export function Pricing() {
  const [annual, setAnnual] = useState(true);

  const price = annual ? "Rp 49rb" : "Rp 69rb";
  const per = annual ? "/bulan (ditagih tahunan)" : "/bulan";
  const save = annual ? "Hemat 30%" : null;

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex justify-center">
        <div className="inline-flex items-center gap-1 rounded-full border border-border bg-card p-1 shadow-sm">
          <button
            onClick={() => setAnnual(false)}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition ${!annual ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
          >
            Bulanan
          </button>
          <button
            onClick={() => setAnnual(true)}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition ${annual ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
          >
            Tahunan
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${annual ? "bg-primary-foreground/20" : "bg-primary/10 text-primary"}`}>
              -30%
            </span>
          </button>
        </div>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {/* Free */}
        <div className="rounded-3xl border border-border bg-card p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Free Starter
          </p>
          <h3 className="mt-2 font-display text-3xl font-bold">Rp 0</h3>
          <p className="mt-1 text-sm text-muted-foreground">Selamanya gratis</p>
          <ul className="mt-6 space-y-3 text-sm">
            {[
              "SOS Breathing 4-7-8 tanpa batas",
              "Jurnal mood dasar (mood tracker 1-10)",
              "Akses 1 modul Healing Path",
              "PIN Lock 4 digit",
            ].map((f) => (
              <li key={f} className="flex gap-3">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <button className="mt-8 w-full rounded-full border border-border bg-background px-5 py-3 text-sm font-semibold transition hover:bg-muted">
            Mulai Gratis
          </button>
        </div>

        {/* Premium */}
        <div className="relative overflow-hidden rounded-3xl border-2 border-primary bg-gradient-to-br from-primary-soft/60 via-card to-lavender/40 p-8 shadow-[var(--shadow-soft)]">
          <div className="absolute right-6 top-6 inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
            <Sparkles className="h-3.5 w-3.5" /> Best Value
          </div>
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            Premium Membership
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <h3 className="font-display text-4xl font-black">{price}</h3>
            <span className="text-sm text-muted-foreground">{per}</span>
          </div>
          {save && (
            <p className="mt-1 text-xs font-semibold text-primary">🎉 {save} dari harga bulanan</p>
          )}
          <ul className="mt-6 space-y-3 text-sm">
            {[
              "Semua fitur Free Starter",
              "Full 7-Day Healing Path (video & audio)",
              "R.A.S.A Framework coaching lengkap",
              "Akses komunitas anonim 'Saling Peluk'",
              "Priority support & sesi live bulanan",
              "Enkripsi end-to-end + Biometric Lock",
            ].map((f) => (
              <li key={f} className="flex gap-3">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <button className="mt-8 w-full rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)] transition hover:brightness-110">
            Mulai Premium — 7 Hari Uji Coba
          </button>
        </div>
      </div>
    </div>
  );
}
