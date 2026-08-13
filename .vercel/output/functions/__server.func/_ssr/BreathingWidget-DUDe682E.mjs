import { i as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection.mjs";
import { A as RotateCcw, L as Play, V as Pause, c as VolumeX, l as Volume2 } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/BreathingWidget-DUDe682E.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PHASES = [
	{
		name: "Tarik Nafas",
		sub: "Hirup perlahan",
		seconds: 4,
		color: "from-teal-500/80 to-teal-700",
		desc: "Rasakan udara memenuhi dadamu pelan-pelan melalui hidung."
	},
	{
		name: "Tahan",
		sub: "Lembut & tenang",
		seconds: 7,
		color: "from-purple-500/80 to-teal-600",
		desc: "Biarkan tubuhmu diam sejenak dan menyerap ketenangan."
	},
	{
		name: "Hembuskan",
		sub: "Lepaskan beban",
		seconds: 8,
		color: "from-rose-400/80 to-purple-600",
		desc: "Tiup perlahan lewat mulut. Lepaskan semua ketegangan."
	}
];
function BreathingWidget() {
	const [running, setRunning] = (0, import_react.useState)(false);
	const [phaseIdx, setPhaseIdx] = (0, import_react.useState)(0);
	const [remaining, setRemaining] = (0, import_react.useState)(PHASES[0].seconds);
	const [cycles, setCycles] = (0, import_react.useState)(0);
	const [soundEnabled, setSoundEnabled] = (0, import_react.useState)(false);
	const tickRef = (0, import_react.useRef)(null);
	const audioCtxRef = (0, import_react.useRef)(null);
	const playChime = (freq = 440) => {
		if (!soundEnabled) return;
		try {
			if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
			const ctx = audioCtxRef.current;
			if (ctx.state === "suspended") ctx.resume();
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();
			osc.type = "sine";
			osc.frequency.setValueAtTime(freq, ctx.currentTime);
			gain.gain.setValueAtTime(.08, ctx.currentTime);
			gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + 1.2);
			osc.connect(gain);
			gain.connect(ctx.destination);
			osc.start();
			osc.stop(ctx.currentTime + 1.2);
		} catch {}
	};
	(0, import_react.useEffect)(() => {
		if (!running) return;
		tickRef.current = window.setInterval(() => {
			setRemaining((r) => {
				if (r > 1) return r - 1;
				setPhaseIdx((i) => {
					const next = (i + 1) % PHASES.length;
					if (next === 0) setCycles((c) => c + 1);
					playChime([
						392,
						523.25,
						329.63
					][next]);
					return next;
				});
				return 0;
			});
		}, 1e3);
		return () => {
			if (tickRef.current) window.clearInterval(tickRef.current);
		};
	}, [running, soundEnabled]);
	(0, import_react.useEffect)(() => {
		setRemaining(PHASES[phaseIdx].seconds);
	}, [phaseIdx]);
	const phase = PHASES[phaseIdx];
	const scale = phase.name === "Tarik Nafas" ? 1.2 : phase.name === "Hembuskan" ? .8 : 1.15;
	const reset = () => {
		setRunning(false);
		setPhaseIdx(0);
		setRemaining(PHASES[0].seconds);
		setCycles(0);
	};
	const toggleSound = () => {
		setSoundEnabled((s) => !s);
		if (!soundEnabled) playChime(523.25);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative overflow-hidden rounded-3xl border border-border/70 bg-card p-6 shadow-[var(--shadow-soft)] sm:p-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -right-16 -top-16 h-52 w-52 rounded-full bg-lavender/60 blur-3xl" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -bottom-16 -left-10 h-52 w-52 rounded-full bg-primary/10 blur-3xl" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold uppercase tracking-widest text-primary",
							children: "Pertolongan Pertama · SOS 4-7-8"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mt-1 font-display text-lg font-bold sm:text-xl",
							children: "Panduan Nafas Penenangan"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: toggleSound,
								title: soundEnabled ? "Matikan Nada Penenang" : "Aktifkan Nada Penenang",
								className: "grid h-8 w-8 place-items-center rounded-full border border-border bg-background text-muted-foreground transition hover:text-foreground",
								children: soundEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "h-4 w-4 text-primary" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "h-4 w-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary",
								children: ["Siklus: ", cycles]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 flex items-center justify-center gap-2",
						children: PHASES.map((p, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all ${idx === phaseIdx && running ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted text-muted-foreground"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: p.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[10px] opacity-75",
								children: [
									"(",
									p.seconds,
									"s)"
								]
							})]
						}, p.name))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6 grid place-items-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative grid h-56 w-56 place-items-center sm:h-64 sm:w-64",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `absolute inset-0 rounded-full bg-gradient-to-br ${phase.color} opacity-30 blur-2xl transition-transform ease-in-out`,
								style: {
									transform: `scale(${scale})`,
									transitionDuration: `${phase.seconds}s`
								}
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `relative grid h-44 w-44 place-items-center rounded-full bg-gradient-to-br ${phase.color} text-white shadow-[var(--shadow-soft)] transition-transform ease-in-out sm:h-52 sm:w-52`,
								style: {
									transform: `scale(${scale})`,
									transitionDuration: `${phase.seconds}s`
								},
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "px-2 text-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] font-medium uppercase tracking-wider opacity-90",
											children: phase.sub
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-0.5 font-display text-2xl font-bold sm:text-3xl",
											children: phase.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-4xl font-black tabular-nums sm:text-5xl",
											children: running ? remaining : phase.seconds
										})
									]
								})
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-center text-xs text-muted-foreground transition-all",
						children: phase.desc
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex items-center justify-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setRunning((r) => !r),
							className: "inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)] transition hover:scale-[1.02] hover:brightness-110",
							children: [running ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "h-4 w-4" }), running ? "Jeda Sesi" : "Mulai Pemulihan"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: reset,
							className: "inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-3 text-sm font-semibold text-foreground transition hover:bg-muted",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-4 w-4" }), "Ulang"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 text-center text-[11px] text-muted-foreground",
						children: "🌿 Lakukan 3-5 siklus saat cemas. Jantungmu akan melambat secara alami."
					})
				]
			})
		]
	});
}
//#endregion
export { BreathingWidget as t };
