import { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw, Volume2, VolumeX } from "lucide-react";

// 4-7-8 breathing: inhale 4s, hold 7s, exhale 8s = 19s cycle
type Phase = {
  name: string;
  sub: string;
  seconds: number;
  bgGradient: string;
  glowColor: string;
  desc: string;
};

const PHASES: Phase[] = [
  {
    name: "Tarik Nafas",
    sub: "Hirup perlahan",
    seconds: 4,
    bgGradient: "linear-gradient(135deg, #0D9488 0%, #059669 100%)",
    glowColor: "rgba(13, 148, 136, 0.45)",
    desc: "Rasakan udara memenuhi dadamu pelan-pelan melalui hidung.",
  },
  {
    name: "Tahan",
    sub: "Lembut & tenang",
    seconds: 7,
    bgGradient: "linear-gradient(135deg, #6366F1 0%, #0D9488 100%)",
    glowColor: "rgba(99, 102, 241, 0.45)",
    desc: "Biarkan tubuhmu diam sejenak dan menyerap ketenangan.",
  },
  {
    name: "Hembuskan",
    sub: "Lepaskan beban",
    seconds: 8,
    bgGradient: "linear-gradient(135deg, #E11D48 0%, #7C3AED 100%)",
    glowColor: "rgba(225, 29, 72, 0.45)",
    desc: "Tiup perlahan lewat mulut. Lepaskan semua ketegangan.",
  },
];

export function BreathingWidget() {
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [remaining, setRemaining] = useState(PHASES[0].seconds);
  const [cycles, setCycles] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const tickRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playChime = (freq = 440) => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        )();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        void ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.2);
    } catch {
      // Audio context might be restricted before user interaction
    }
  };

  useEffect(() => {
    if (!running) return;
    tickRef.current = window.setInterval(() => {
      setRemaining((r) => {
        if (r > 1) return r - 1;
        setPhaseIdx((i) => {
          const next = (i + 1) % PHASES.length;
          if (next === 0) setCycles((c) => c + 1);
          // Play a subtle calming chime on phase change
          const freqs = [392, 523.25, 329.63]; // G4, C5, E4
          playChime(freqs[next]);
          return next;
        });
        return 0;
      });
    }, 1000);
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
    };
  }, [running, soundEnabled]);

  useEffect(() => {
    setRemaining(PHASES[phaseIdx].seconds);
  }, [phaseIdx]);

  const phase = PHASES[phaseIdx];
  const scale = phase.name === "Tarik Nafas" ? 1.2 : phase.name === "Hembuskan" ? 0.8 : 1.15;

  const reset = () => {
    setRunning(false);
    setPhaseIdx(0);
    setRemaining(PHASES[0].seconds);
    setCycles(0);
  };

  const toggleSound = () => {
    setSoundEnabled((s) => !s);
    if (!soundEnabled) {
      playChime(523.25);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-card p-6 shadow-[var(--shadow-soft)] sm:p-8">
      <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-lavender/60 blur-3xl" />
      <div className="absolute -bottom-16 -left-10 h-52 w-52 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              Pertolongan Pertama · SOS 4-7-8
            </p>
            <h3 className="mt-1 font-display text-lg font-bold sm:text-xl">
              Panduan Nafas Penenangan
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleSound}
              title={soundEnabled ? "Matikan Nada Penenang" : "Aktifkan Nada Penenang"}
              className="grid h-8 w-8 place-items-center rounded-full border border-border bg-background text-muted-foreground transition hover:text-foreground"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-primary" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>
            <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
              Siklus: {cycles}
            </span>
          </div>
        </div>

        {/* Phase Indicator Pills */}
        <div className="mt-4 flex items-center justify-center gap-2">
          {PHASES.map((p, idx) => (
            <div
              key={p.name}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all ${
                idx === phaseIdx && running
                  ? "bg-primary text-primary-foreground shadow-sm scale-105"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              <span>{p.name}</span>
              <span className="text-[10px] opacity-75">({p.seconds}s)</span>
            </div>
          ))}
        </div>

        <div className="mt-8 mb-6 grid place-items-center">
          <div className="relative grid h-56 w-56 place-items-center sm:h-64 sm:w-64">
            {/* Soft Glowing Aura */}
            <div
              className="absolute inset-0 rounded-full opacity-60 transition-transform ease-in-out will-change-transform pointer-events-none"
              style={{
                background: `radial-gradient(circle, ${phase.glowColor} 0%, transparent 70%)`,
                transform: `scale(${scale * 1.25})`,
                transitionDuration: `${phase.seconds}s`,
              }}
            />
            {/* Main Interactive Circle */}
            <div
              className="relative grid h-48 w-48 place-items-center rounded-full text-white shadow-xl transition-transform ease-in-out will-change-transform sm:h-56 sm:w-56"
              style={{
                background: phase.bgGradient,
                transform: `scale(${scale})`,
                transitionDuration: `${phase.seconds}s`,
                boxShadow: `0 20px 40px -10px ${phase.glowColor}`,
              }}
            >
              {/* Inner ring overlay */}
              <div className="absolute inset-1 rounded-full border border-white/25 pointer-events-none" />

              <div className="px-2 text-center text-white drop-shadow">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-white/90">
                  {phase.sub}
                </p>
                <p className="mt-0.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {phase.name}
                </p>
                <p className="mt-1 font-mono text-4xl font-black text-white sm:text-5xl">
                  {running ? remaining : phase.seconds}
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-3 text-center text-xs font-medium text-muted-foreground">{phase.desc}</p>

        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)] transition hover:scale-[1.02] hover:brightness-110 active:scale-95"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? "Jeda Sesi" : "Mulai Pemulihan"}
          </button>
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-3 text-sm font-semibold text-foreground transition hover:bg-muted active:scale-95"
          >
            <RotateCcw className="h-4 w-4" />
            Ulang
          </button>
        </div>

        <p className="mt-4 text-center text-[11px] text-muted-foreground">
          🌿 Lakukan 3-5 siklus saat cemas. Jantungmu akan melambat secara alami.
        </p>
      </div>
    </div>
  );
}
