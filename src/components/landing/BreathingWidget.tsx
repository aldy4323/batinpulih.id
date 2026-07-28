import { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";

// 4-7-8 breathing: inhale 4s, hold 7s, exhale 8s = 19s cycle
type Phase = { name: string; sub: string; seconds: number; color: string };
const PHASES: Phase[] = [
  { name: "Tarik Nafas", sub: "Melalui hidung", seconds: 4, color: "from-primary/80 to-primary" },
  { name: "Tahan", sub: "Lembut dan tenang", seconds: 7, color: "from-lavender to-primary/40" },
  { name: "Hembuskan", sub: "Melalui mulut", seconds: 8, color: "from-primary/40 to-lavender" },
];

export function BreathingWidget() {
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [remaining, setRemaining] = useState(PHASES[0].seconds);
  const [cycles, setCycles] = useState(0);
  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    tickRef.current = window.setInterval(() => {
      setRemaining((r) => {
        if (r > 1) return r - 1;
        setPhaseIdx((i) => {
          const next = (i + 1) % PHASES.length;
          if (next === 0) setCycles((c) => c + 1);
          return next;
        });
        return 0;
      });
    }, 1000);
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
    };
  }, [running]);

  useEffect(() => {
    setRemaining(PHASES[phaseIdx].seconds);
  }, [phaseIdx]);

  const phase = PHASES[phaseIdx];
  const scale = phase.name === "Tarik Nafas" ? 1.15 : phase.name === "Hembuskan" ? 0.75 : 1.15;

  const reset = () => {
    setRunning(false);
    setPhaseIdx(0);
    setRemaining(PHASES[0].seconds);
    setCycles(0);
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-card p-6 shadow-[var(--shadow-soft)] sm:p-8">
      <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-lavender/60 blur-3xl" />
      <div className="absolute -bottom-16 -left-10 h-52 w-52 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              Live Demo · SOS
            </p>
            <h3 className="mt-1 font-display text-lg font-bold sm:text-xl">
              Panduan Nafas 4-7-8
            </h3>
          </div>
          <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
            Siklus: {cycles}
          </span>
        </div>

        <div className="mt-6 grid place-items-center">
          <div className="relative grid h-56 w-56 place-items-center sm:h-64 sm:w-64">
            <div
              className={`absolute inset-0 rounded-full bg-gradient-to-br ${phase.color} opacity-30 blur-2xl transition-transform ease-in-out`}
              style={{
                transform: `scale(${scale})`,
                transitionDuration: `${phase.seconds}s`,
              }}
            />
            <div
              className={`relative grid h-40 w-40 place-items-center rounded-full bg-gradient-to-br ${phase.color} text-primary-foreground shadow-[var(--shadow-soft)] transition-transform ease-in-out sm:h-48 sm:w-48`}
              style={{
                transform: `scale(${scale})`,
                transitionDuration: `${phase.seconds}s`,
              }}
            >
              <div className="text-center">
                <p className="text-xs font-medium uppercase tracking-widest opacity-90">
                  {phase.sub}
                </p>
                <p className="mt-1 font-display text-2xl font-bold sm:text-3xl">{phase.name}</p>
                <p className="mt-2 text-4xl font-black tabular-nums sm:text-5xl">
                  {running ? remaining : phase.seconds}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)] transition hover:scale-[1.02] hover:brightness-110"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? "Jeda" : "Mulai Sekarang"}
          </button>
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-3 text-sm font-semibold text-foreground transition hover:bg-muted"
          >
            <RotateCcw className="h-4 w-4" />
            Ulang
          </button>
        </div>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          Coba 3 siklus untuk menenangkan sistem saraf. Aman digunakan kapan saja.
        </p>
      </div>
    </div>
  );
}
