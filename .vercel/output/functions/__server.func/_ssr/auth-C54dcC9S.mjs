import { i as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection.mjs";
import { t as supabase } from "./client-CyttWz9f.mjs";
import { _ as useNavigate, g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { r as useAuth } from "./useAuth-Bx-5AsVL.mjs";
import { t as Button } from "./button-DRsC1qZi.mjs";
import { t as Input } from "./input-DicJzR9-.mjs";
import { $ as LoaderCircle, _t as Eye, ct as Heart, vt as EyeOff } from "../_libs/lucide-react.mjs";
import { a as DialogTitle, i as DialogHeader, n as DialogContent, r as DialogDescription, t as Dialog } from "./dialog-QvoLaku2.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-BYfOmXtJ.mjs";
import { n as formatPassword, t as Label } from "./label-BwGpCuIr.mjs";
import { n as stringType, t as objectType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-C54dcC9S.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var schema = objectType({
	email: stringType().trim().email({ message: "Format email belum tepat" }).max(255),
	password: stringType().min(4, { message: "Kata sandi minimal 4 karakter." }).max(72),
	fullName: stringType().trim().max(80).optional()
});
function AuthPage() {
	const navigate = useNavigate();
	const { session, loading } = useAuth();
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [form, setForm] = (0, import_react.useState)({
		email: "",
		password: "",
		fullName: ""
	});
	const [isForgotPasswordOpen, setIsForgotPasswordOpen] = (0, import_react.useState)(false);
	const [resetEmail, setResetEmail] = (0, import_react.useState)("");
	const [resetBusy, setResetBusy] = (0, import_react.useState)(false);
	const [resetSent, setResetSent] = (0, import_react.useState)(false);
	const handleResetPassword = async () => {
		const parsed = stringType().trim().email({ message: "Format email belum tepat" }).safeParse(resetEmail);
		if (!parsed.success) {
			toast.error(parsed.error.issues[0].message);
			return;
		}
		setResetBusy(true);
		const redirectTo = `${window.location.origin}/reset-password`;
		const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, { redirectTo });
		setResetBusy(false);
		if (error) {
			console.error("[ResetPassword Error]", error);
			if (error.message.toLowerCase().includes("rate limit")) toast.error("Terlalu banyak permintaan. Silakan tunggu beberapa saat lagi.");
			else toast.error(error.message || "Gagal mengirim link reset kata sandi.");
			return;
		}
		setResetSent(true);
		toast.success("Tautan reset kata sandi telah dikirim ke email kamu.");
	};
	(0, import_react.useEffect)(() => {
		if (!loading && session) navigate({
			to: "/app",
			replace: true
		});
	}, [
		loading,
		session,
		navigate
	]);
	const validate = (withName) => {
		const parsed = schema.safeParse({
			email: form.email,
			password: form.password,
			fullName: withName ? form.fullName : void 0
		});
		if (!parsed.success) {
			toast.error(parsed.error.issues[0].message);
			return null;
		}
		return parsed.data;
	};
	const formatAuthError = (errMessage) => {
		const msg = errMessage.toLowerCase();
		if (msg.includes("already registered") || msg.includes("already exists") || msg.includes("already_exists")) return "Email ini sudah terdaftar. Silakan pindah ke tab 'Masuk'.";
		if (msg.includes("weak") || msg.includes("easy to guess") || msg.includes("pwned")) return "Kata sandi bisa menggunakan kata atau angka yang sederhana dan mudah diingat.";
		if (msg.includes("invalid login credentials") || msg.includes("invalid credentials")) return "Email atau kata sandi belum cocok. Periksa kembali penulisanmu.";
		if (msg.includes("rate limit") || msg.includes("too many requests")) return "Terlalu banyak percobaan pendaftaran. Tunggu beberapa saat lalu coba lagi.";
		return errMessage || "Pendaftaran belum berhasil. Silakan coba lagi.";
	};
	const signIn = async () => {
		const data = validate(false);
		if (!data) return;
		setBusy(true);
		try {
			const formattedPass = formatPassword(data.password);
			let { error } = await supabase.auth.signInWithPassword({
				email: data.email,
				password: formattedPass
			});
			if (error && data.password !== formattedPass) {
				if (!(await supabase.auth.signInWithPassword({
					email: data.email,
					password: data.password
				})).error) error = null;
			}
			if (error) {
				console.error("[SignIn Error]", error);
				toast.error(formatAuthError(error.message));
				return;
			}
			const { data: userRes } = await supabase.auth.getUser();
			if (userRes?.user) {
				const { data: prof } = await supabase.from("profiles").select("id, is_banned").eq("id", userRes.user.id).maybeSingle();
				if (!prof || prof.is_banned) {
					await supabase.auth.signOut();
					toast.error("Akun Anda telah dihapus atau diblokir oleh Admin dan tidak dapat digunakan lagi.");
					return;
				}
			}
			toast.success("Selamat datang kembali. Kamu aman di sini.");
			navigate({
				to: "/app",
				replace: true
			});
		} catch (err) {
			console.error("[SignIn Unexpected Error]", err);
			toast.error("Terjadi kesalahan saat masuk. Silakan coba lagi.");
		} finally {
			setBusy(false);
		}
	};
	const signUp = async () => {
		const data = validate(true);
		if (!data) return;
		setBusy(true);
		try {
			const formattedPass = formatPassword(data.password);
			const { data: resData, error } = await supabase.auth.signUp({
				email: data.email,
				password: formattedPass,
				options: {
					emailRedirectTo: window.location.origin + "/app",
					data: { full_name: data.fullName || null }
				}
			});
			if (error) {
				console.error("[SignUp Error]", error);
				toast.error(formatAuthError(error.message));
				return;
			}
			if (resData.session) {
				toast.success("Akun berhasil dibuat! Selamat datang di Teman Pulih.");
				navigate({
					to: "/app",
					replace: true
				});
			} else {
				const { error: signInErr } = await supabase.auth.signInWithPassword({
					email: data.email,
					password: formattedPass
				});
				if (signInErr) {
					console.error("[Auto SignIn Error]", signInErr);
					toast.error("Akun berhasil dibuat. Silakan klik 'Masuk' dengan kata sandimu.");
					return;
				}
				toast.success("Akun berhasil dibuat! Selamat datang di Teman Pulih.");
				navigate({
					to: "/app",
					replace: true
				});
			}
		} catch (err) {
			console.error("[SignUp Unexpected Error]", err);
			toast.error("Terjadi kesalahan saat mendaftar. Silakan coba lagi.");
		} finally {
			setBusy(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-hero-gradient px-4 py-12",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-center font-display text-2xl font-bold",
						children: "Ruang Amanmu Menunggu"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-center text-sm text-muted-foreground",
						children: "Semua yang kamu tulis di sini bersifat privat dan terlindungi."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
						defaultValue: "masuk",
						className: "mt-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
								className: "grid w-full grid-cols-2 rounded-full",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
									value: "masuk",
									className: "rounded-full",
									children: "Masuk"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
									value: "daftar",
									className: "rounded-full",
									children: "Daftar"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
								value: "masuk",
								className: "mt-5 space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										id: "email-masuk",
										label: "Email",
										type: "email",
										value: form.email,
										onChange: (v) => setForm({
											...form,
											email: v
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
											id: "pass-masuk",
											label: "Kata Sandi",
											type: "password",
											value: form.password,
											onChange: (v) => setForm({
												...form,
												password: v
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex justify-end pt-1",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													setResetEmail(form.email);
													setResetSent(false);
													setIsForgotPasswordOpen(true);
												},
												className: "text-xs font-medium text-primary hover:underline focus:outline-none",
												children: "Lupa kata sandi?"
											})
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										onClick: signIn,
										disabled: busy,
										className: "w-full rounded-full",
										children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }), "Masuk ke Ruang Aman"]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
								value: "daftar",
								className: "mt-5 space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										id: "nama",
										label: "Nama Panggilan",
										value: form.fullName,
										onChange: (v) => setForm({
											...form,
											fullName: v
										}),
										hint: "Nama atau sebutan yang nyaman untuk kamu."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										id: "email-daftar",
										label: "Email",
										type: "email",
										value: form.email,
										onChange: (v) => setForm({
											...form,
											email: v
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										id: "pass-daftar",
										label: "Kata Sandi",
										type: "password",
										value: form.password,
										onChange: (v) => setForm({
											...form,
											password: v
										}),
										hint: "Gunakan kata sandi yang mudah diingat (minimal 6 karakter)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										onClick: signUp,
										disabled: busy,
										className: "w-full rounded-full",
										children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }), "Buat Akun Gratis"]
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-5 text-center text-xs text-muted-foreground",
						children: "Admin menggunakan halaman masuk yang sama — panel admin muncul otomatis sesuai perannya."
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: isForgotPasswordOpen,
			onOpenChange: setIsForgotPasswordOpen,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				className: "sm:max-w-md rounded-3xl p-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
					className: "font-display text-xl",
					children: "Lupa Kata Sandi"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
					className: "text-sm text-muted-foreground",
					children: "Masukkan alamat email yang terdaftar pada akun Teman Pulih kamu. Kami akan mengirimkan tautan untuk mengatur ulang kata sandimu."
				})] }), resetSent ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "my-2 rounded-2xl bg-primary/10 p-4 text-center space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-semibold text-primary",
							children: "Tautan Terkirim!"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground leading-relaxed",
							children: [
								"Silakan periksa kotak masuk (inbox) atau folder spam pada email ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-foreground",
									children: resetEmail
								}),
								". Klik tautan tersebut untuk membuat kata sandi baru."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => setIsForgotPasswordOpen(false),
							className: "mt-3 w-full rounded-full",
							children: "Tutup"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4 my-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "reset-email",
							children: "Alamat Email"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "reset-email",
							type: "email",
							placeholder: "nama@email.com",
							value: resetEmail,
							onChange: (e) => setResetEmail(e.target.value),
							className: "rounded-xl",
							onKeyDown: (e) => {
								if (e.key === "Enter") handleResetPassword();
							}
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2 justify-end pt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "ghost",
							onClick: () => setIsForgotPasswordOpen(false),
							className: "rounded-full",
							children: "Batal"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							onClick: handleResetPassword,
							disabled: resetBusy || !resetEmail.trim(),
							className: "rounded-full",
							children: [resetBusy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }), "Kirim Tautan Reset"]
						})]
					})]
				})]
			})
		})]
	});
}
function Field({ id, label, value, onChange, type = "text", hint }) {
	const [showPassword, setShowPassword] = (0, import_react.useState)(false);
	const isPassword = type === "password";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-1.5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				htmlFor: id,
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id,
					type: isPassword ? showPassword ? "text" : "password" : type,
					value,
					maxLength: 255,
					onChange: (e) => onChange(e.target.value),
					className: `rounded-xl ${isPassword ? "pr-10" : ""}`
				}), isPassword && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setShowPassword(!showPassword),
					className: "absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none",
					title: showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi",
					children: showPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" })
				})]
			}),
			hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground leading-relaxed",
				children: hint
			})
		]
	});
}
//#endregion
export { AuthPage as component };
