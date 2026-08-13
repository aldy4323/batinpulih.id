import { i as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection.mjs";
import { t as supabase } from "./client-uDV5QsLc.mjs";
import { _ as useNavigate, g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { r as useAuth } from "./useAuth-DuNrFYed.mjs";
import { t as Button } from "./button-DRsC1qZi.mjs";
import { t as Input } from "./input-DicJzR9-.mjs";
import { $ as LoaderCircle, Ot as CircleCheck, _t as Eye, at as KeyRound, ct as Heart, vt as EyeOff } from "../_libs/lucide-react.mjs";
import { n as formatPassword, t as Label } from "./label-BwGpCuIr.mjs";
import { n as stringType, t as objectType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reset-password-Ca7N1P4h.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var passwordSchema = objectType({
	password: stringType().min(4, { message: "Kata sandi minimal 4 karakter." }).max(72),
	confirmPassword: stringType()
}).refine((data) => data.password === data.confirmPassword, {
	message: "Konfirmasi kata sandi tidak cocok.",
	path: ["confirmPassword"]
});
function ResetPasswordPage() {
	const navigate = useNavigate();
	const { loading } = useAuth();
	const [newPassword, setNewPassword] = (0, import_react.useState)("");
	const [confirmPassword, setConfirmPassword] = (0, import_react.useState)("");
	const [showPassword, setShowPassword] = (0, import_react.useState)(false);
	const [showConfirmPassword, setShowConfirmPassword] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [isSuccess, setIsSuccess] = (0, import_react.useState)(false);
	const [isRecoverySession, setIsRecoverySession] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const checkAuthStatus = async () => {
			const { data } = await supabase.auth.getSession();
			if (data.session) setIsRecoverySession(true);
			else setIsRecoverySession(false);
		};
		checkAuthStatus();
		const { data: authListener } = supabase.auth.onAuthStateChange((event, currentSession) => {
			if (event === "PASSWORD_RECOVERY" || currentSession) setIsRecoverySession(true);
		});
		return () => {
			authListener?.subscription.unsubscribe();
		};
	}, []);
	const handleUpdatePassword = async () => {
		const parsed = passwordSchema.safeParse({
			password: newPassword,
			confirmPassword
		});
		if (!parsed.success) {
			toast.error(parsed.error.issues[0].message);
			return;
		}
		setBusy(true);
		const formattedPass = formatPassword(parsed.data.password);
		const { error } = await supabase.auth.updateUser({ password: formattedPass });
		setBusy(false);
		if (error) {
			console.error("[ResetPassword Update Error]", error);
			toast.error(error.message || "Gagal memperbarui kata sandi. Silakan coba lagi.");
			return;
		}
		setIsSuccess(true);
		toast.success("Kata sandi kamu berhasil diperbarui!");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-hero-gradient px-4 py-12",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto w-full max-w-md",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/",
				className: "mx-auto flex w-fit items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "grid h-10 w-10 place-items-center rounded-2xl bg-primary text-primary-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: "h-5 w-5" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-display text-lg font-bold",
					children: "Teman Pulih"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 rounded-3xl border border-border/70 bg-card p-6 shadow-[var(--shadow-soft)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col items-center text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "h-6 w-6" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-4 font-display text-2xl font-bold",
							children: "Buat Kata Sandi Baru"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted-foreground",
							children: "Masukkan kata sandi baru yang mudah kamu ingat untuk akun Teman Pulih kamu."
						})
					]
				}), isSuccess ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 text-center space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-6 w-6" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-lg font-bold",
							children: "Kata Sandi Diperbarui!"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted-foreground",
							children: "Kata sandimu telah berhasil diganti. Sekarang kamu bisa melanjutkan masuk ke ruang amanmu."
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: () => navigate({
								to: "/app",
								replace: true
							}),
							className: "w-full rounded-full",
							children: "Masuk ke Aplikasi"
						})
					]
				}) : isRecoverySession === false && !loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 text-center space-y-4 rounded-2xl bg-amber-500/10 p-4 border border-amber-500/20",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-amber-700 dark:text-amber-300",
							children: "Tautan Tidak Valid atau Sudah Kadaluarsa"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Tautan reset kata sandi ini mungkin sudah digunakan atau kadaluarsa. Silakan minta tautan baru dari halaman login."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => navigate({
								to: "/auth",
								replace: true
							}),
							className: "w-full rounded-full",
							children: "Kembali ke Halaman Login"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "new-pass",
									children: "Kata Sandi Baru"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "new-pass",
										type: showPassword ? "text" : "password",
										value: newPassword,
										placeholder: "Kata sandi baru...",
										maxLength: 72,
										onChange: (e) => setNewPassword(e.target.value),
										className: "rounded-xl pr-10"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setShowPassword(!showPassword),
										className: "absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none",
										title: showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi",
										children: showPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Gunakan kata sandi sederhana (minimal 4 karakter) yang mudah kamu ingat."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "confirm-pass",
								children: "Konfirmasi Kata Sandi Baru"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "confirm-pass",
									type: showConfirmPassword ? "text" : "password",
									value: confirmPassword,
									placeholder: "Ketik ulang kata sandi baru...",
									maxLength: 72,
									onChange: (e) => setConfirmPassword(e.target.value),
									className: "rounded-xl pr-10",
									onKeyDown: (e) => {
										if (e.key === "Enter") handleUpdatePassword();
									}
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setShowConfirmPassword(!showConfirmPassword),
									className: "absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none",
									title: showConfirmPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi",
									children: showConfirmPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" })
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: handleUpdatePassword,
							disabled: busy || !newPassword || !confirmPassword,
							className: "mt-2 w-full rounded-full",
							children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }), "Simpan Kata Sandi Baru"]
						})
					]
				})]
			})]
		})
	});
}
//#endregion
export { ResetPasswordPage as component };
