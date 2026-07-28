import { useState } from "react";
import { Moon, MessageCircleOff, Rewind } from "lucide-react";

const PAINS = [
  {
    icon: Moon,
    title: "Serangan cemas mendadak",
    body: "Overthinking di jam 2 pagi. Dada sesak, pikiran berputar, dan kamu tidak tahu harus telepon siapa.",
  },
  {
    icon: MessageCircleOff,
    title: "Takut di-judge saat cerita",
    body: "Isi kepala penuh, tapi setiap kali mau cerita, muncul rasa takut dianggap 'lebay' atau 'terlalu sensitif'.",
  },
  {
    icon: Rewind,
    title: "Terjebak masa lalu",
    body: "Kenangan yang sama datang lagi dan lagi. Kamu ingin move on, tapi rasanya seperti berjalan mundur setiap hari.",
  },
];

export function PainCards() {
  const [active, setActive] = useState<number | null>(null);
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {PAINS.map((p, i) => {
        const Icon = p.icon;
        const isActive = active === i;
        return (
          <button
            key={p.title}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            onClick={() => setActive(isActive ? null : i)}
            className={`group relative overflow-hidden rounded-3xl border p-6 text-left transition-all duration-300 sm:p-7 ${
              isActive
                ? "border-primary bg-gradient-to-br from-primary-soft/60 to-lavender/50 shadow-[var(--shadow-soft)]"
                : "border-border bg-card hover:border-primary/40"
            }`}
          >
            <div
              className={`inline-grid h-12 w-12 place-items-center rounded-2xl transition ${
                isActive ? "bg-primary text-primary-foreground" : "bg-primary-soft text-primary"
              }`}
            >
              <Icon className="h-6 w-6" />
            </div>
            <h3 className="mt-5 font-display text-lg font-bold">{p.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
            <p
              className={`mt-4 text-xs font-semibold text-primary transition ${isActive ? "opacity-100" : "opacity-0"}`}
            >
              Kamu tidak sendiri →
            </p>
          </button>
        );
      })}
    </div>
  );
}
