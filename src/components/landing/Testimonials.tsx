import { useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";

const STORIES = [
  {
    quote:
      "Selama ini aku merasa harus 'kuat' sendirian. Setelah 3 minggu pakai jurnal R.A.S.A, skor cemas aku turun dari 8 ke 3. Aku akhirnya bisa tidur tenang lagi.",
    name: "R., 27",
    tag: "Setelah putus panjang",
  },
  {
    quote:
      "SOS Breathing menyelamatkan aku di malam-malam panic attack. Aku nggak harus bangunkan siapa-siapa. Ada 'teman' yang selalu siap 24/7.",
    name: "A., 31",
    tag: "Mengelola anxiety",
  },
  {
    quote:
      "Modul 7-Day Healing Path benar-benar terstruktur. Rasanya seperti dibimbing pelan-pelan, bukan disuruh 'move on cepat'.",
    name: "D., 24",
    tag: "Pemulihan luka batin",
  },
  {
    quote:
      "Komunitas 'Saling Peluk' bikin aku sadar aku nggak sendiri. Anonim tapi hangat. Ini ruang aman yang aku cari bertahun-tahun.",
    name: "N., 29",
    tag: "Member Premium",
  },
];

export function Testimonials() {
  const [i, setI] = useState(0);
  const s = STORIES[i];
  const next = () => setI((v) => (v + 1) % STORIES.length);
  const prev = () => setI((v) => (v - 1 + STORIES.length) % STORIES.length);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="relative rounded-3xl border border-border bg-card p-8 shadow-[var(--shadow-lav)] sm:p-12">
        <Quote className="absolute -top-5 left-8 h-10 w-10 rounded-full bg-primary p-2 text-primary-foreground shadow-lg" />
        <p className="font-display text-xl leading-relaxed text-foreground sm:text-2xl">
          "{s.quote}"
        </p>
        <div className="mt-6 flex items-center justify-between">
          <div>
            <p className="font-semibold">{s.name}</p>
            <p className="text-sm text-muted-foreground">{s.tag}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={prev}
              aria-label="Sebelumnya"
              className="grid h-10 w-10 place-items-center rounded-full border border-border bg-background transition hover:bg-muted"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={next}
              aria-label="Selanjutnya"
              className="grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground transition hover:brightness-110"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
      <div className="mt-6 flex justify-center gap-2">
        {STORIES.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setI(idx)}
            aria-label={`Kisah ${idx + 1}`}
            className={`h-2 rounded-full transition-all ${idx === i ? "w-8 bg-primary" : "w-2 bg-border"}`}
          />
        ))}
      </div>
    </div>
  );
}
