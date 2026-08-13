import { i as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection.mjs";
import { t as supabase } from "./client-uDV5QsLc.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as useQueryClient, t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { d as syncLatestUserMembership, l as notifyPaymentSuccessOnce, p as validateAndCompleteMayarTransaction, r as createMayarTransaction, s as formatRupiah } from "./mayar-CWEtt65x.mjs";
import { r as useAuth } from "./useAuth-Dg_3jaKw.mjs";
import { t as Button } from "./button-DRsC1qZi.mjs";
import { t as Input } from "./input-DicJzR9-.mjs";
import { $ as LoaderCircle, C as Sparkles, H as PartyPopper, M as RefreshCw, Ot as CircleCheck, Pt as Calendar, R as Phone, Rt as Bell, Tt as CircleX, Y as MessageCircleHeart, _t as Eye, at as KeyRound, kt as CircleAlert, vt as EyeOff, wt as Clock, xt as CreditCard, y as Tag, yt as ExternalLink } from "../_libs/lucide-react.mjs";
import { n as hashPin, t as PIN_SESSION_KEY } from "./pin-DO8ddc0A.mjs";
import { n as formatPassword, t as Label } from "./label-BwGpCuIr.mjs";
import { i as ResetPinModal } from "./ResetPinModal-Cnrh06ao.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/pengaturan-DVM9xL1S.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var HARD_CANCEL_LIMIT_MS = 864e5;
function UserTransactionHistory() {
	const { user, profile, refresh } = useAuth();
	const qc = useQueryClient();
	const [filterType, setFilterType] = (0, import_react.useState)("all");
	const [now, setNow] = (0, import_react.useState)(Date.now());
	const [checkingTxId, setCheckingTxId] = (0, import_react.useState)(null);
	const [continuingTxId, setContinuingTxId] = (0, import_react.useState)(null);
	const [cancellingId, setCancellingId] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const timer = setInterval(() => {
			setNow(Date.now());
		}, 1e3);
		return () => clearInterval(timer);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		const handleRefresh = () => {
			qc.invalidateQueries({ queryKey: ["user-combined-history", user.id] });
		};
		window.addEventListener("teman_pulih_user_history_updated", handleRefresh);
		window.addEventListener("storage", handleRefresh);
		const txChannel = supabase.channel(`user-transactions-${user.id}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "transactions",
			filter: `user_id=eq.${user.id}`
		}, () => handleRefresh()).subscribe();
		const bkChannel = supabase.channel(`user-bookings-${user.id}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "consultation_bookings",
			filter: `user_id=eq.${user.id}`
		}, () => handleRefresh()).subscribe();
		return () => {
			window.removeEventListener("teman_pulih_user_history_updated", handleRefresh);
			window.removeEventListener("storage", handleRefresh);
			supabase.removeChannel(txChannel);
			supabase.removeChannel(bkChannel);
		};
	}, [user?.id, qc]);
	const { data: rawHistoryList, isLoading } = useQuery({
		queryKey: ["user-combined-history", user?.id],
		enabled: !!user?.id,
		queryFn: async () => {
			if (!user?.id) return [];
			await syncLatestUserMembership(user.id);
			const itemsMap = /* @__PURE__ */ new Map();
			try {
				const { data: txns, error: txErr } = await supabase.from("transactions").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
				if (!txErr && txns) txns.forEach((tx) => {
					const isMembership = tx.item_type === "membership";
					let title = isMembership ? `Upgrade Membership (${tx.reference_id?.toUpperCase() || "VIP"})` : "Konsultasi Privat 1-on-1";
					let rawStatus = tx.status || "pending";
					const createdMs = new Date(tx.created_at).getTime();
					const nowMs = Date.now();
					if (rawStatus !== "paid" && rawStatus !== "cancelled") if (nowMs - createdMs < HARD_CANCEL_LIMIT_MS) {
						rawStatus = "pending";
						if (tx.status !== "pending") supabase.from("transactions").update({ status: "pending" }).eq("id", tx.id);
					} else {
						rawStatus = "expired";
						if (tx.status !== "expired") supabase.from("transactions").update({ status: "expired" }).eq("id", tx.id);
					}
					itemsMap.set(tx.id, {
						id: tx.id,
						source: "transaction",
						userId: tx.user_id,
						itemType: isMembership ? "membership" : "consultation_1on1",
						title,
						subtitle: isMembership ? `ID Paket: ${tx.reference_id}` : `Ref Booking: ${tx.reference_id}`,
						amount: tx.amount || 0,
						status: rawStatus,
						paymentUrl: tx.mayar_payment_url,
						createdAt: tx.created_at
					});
				});
			} catch (e) {
				console.warn("Supabase user transactions fetch error:", e);
			}
			try {
				const { data: bookings, error: bErr } = await supabase.from("consultation_bookings").select("*, consultation_programs(title, price), follow_up_status").eq("user_id", user.id).order("created_at", { ascending: false });
				if (!bErr && bookings) bookings.forEach((b) => {
					let rawStatus = b.payment_status || "pending";
					const createdMs = new Date(b.created_at).getTime();
					const nowMs = Date.now();
					if (rawStatus !== "paid" && rawStatus !== "cancelled") if (nowMs - createdMs < HARD_CANCEL_LIMIT_MS) {
						rawStatus = "pending";
						if (b.payment_status !== "pending") supabase.from("consultation_bookings").update({ payment_status: "pending" }).eq("id", b.id);
					} else {
						rawStatus = "expired";
						if (b.payment_status !== "expired") supabase.from("consultation_bookings").update({ payment_status: "expired" }).eq("id", b.id);
					}
					const existingTx = Array.from(itemsMap.values()).find((it) => it.source === "transaction" && it.subtitle?.includes(b.id));
					if (existingTx) {
						existingTx.title = b.consultation_programs?.title || existingTx.title;
						existingTx.dateStr = b.preferred_date;
						existingTx.timeSlot = b.preferred_time_slot;
						existingTx.phone = b.phone_number;
						existingTx.followUpStatus = b.follow_up_status || "new";
						if (rawStatus === "paid") existingTx.status = "paid";
						else if (rawStatus === "expired") existingTx.status = "expired";
					} else itemsMap.set(`bk_${b.id}`, {
						id: b.id,
						source: "booking",
						userId: b.user_id,
						itemType: "consultation_1on1",
						title: b.consultation_programs?.title || "Konsultasi Privat 1-on-1",
						dateStr: b.preferred_date,
						timeSlot: b.preferred_time_slot,
						phone: b.phone_number,
						amount: b.consultation_programs?.price || 0,
						status: rawStatus,
						paymentUrl: b.mayar_payment_url || null,
						createdAt: b.created_at,
						followUpStatus: b.follow_up_status || "new"
					});
				});
			} catch (e) {
				console.warn("Supabase consultation bookings fetch error:", e);
			}
			try {
				const localTxStr = localStorage.getItem("teman_pulih_transactions");
				if (localTxStr) {
					const parsed = JSON.parse(localTxStr);
					if (Array.isArray(parsed)) parsed.forEach((tx) => {
						if (tx.user_id === user.id && !itemsMap.has(tx.id)) {
							let rawStatus = tx.status || "pending";
							const createdMs = new Date(tx.created_at || Date.now()).getTime();
							if (rawStatus !== "paid" && rawStatus !== "cancelled") if (Date.now() - createdMs < HARD_CANCEL_LIMIT_MS) rawStatus = "pending";
							else rawStatus = "expired";
							itemsMap.set(tx.id, {
								id: tx.id,
								source: "transaction",
								userId: tx.user_id,
								itemType: tx.item_type || "membership",
								title: tx.title || "Transaksi Membership",
								amount: tx.amount || 0,
								status: rawStatus,
								paymentUrl: tx.mayar_payment_url,
								createdAt: tx.created_at || (/* @__PURE__ */ new Date()).toISOString()
							});
						}
					});
				}
			} catch (e) {
				console.error(e);
			}
			return Array.from(itemsMap.values()).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
		}
	});
	const handleCheckStatus = async (txId, itemType) => {
		setCheckingTxId(txId);
		try {
			const updated = await validateAndCompleteMayarTransaction(txId, { forceCheck: true });
			if (updated && updated.status === "paid") {
				if (itemType === "consultation_1on1") notifyPaymentSuccessOnce(updated.id || txId, "✅ Pembayaran Konsultasi LUNAS! Tim Teman Pulih akan segera menghubungi kamu via WhatsApp.");
				else notifyPaymentSuccessOnce(updated.id || txId, "🎉 Pembayaran Berhasil Terkonfirmasi! Status membership kamu telah aktif.");
				await refresh();
				qc.invalidateQueries({ queryKey: ["user-combined-history", user?.id] });
			} else toast.info("Pembayaran belum terkonfirmasi Lunas dari Mayar.id. Jika sudah membayar via QRIS/Transfer Bank/E-Wallet, mohon tunggu beberapa saat lalu cek kembali.");
		} catch (e) {
			console.error(e);
			toast.error("Gagal mengecek status pembayaran.");
		} finally {
			setCheckingTxId(null);
		}
	};
	const handleContinuePayment = async (item) => {
		if (item.paymentUrl) {
			window.location.href = item.paymentUrl;
			return;
		}
		if (!user) return;
		setContinuingTxId(item.id);
		try {
			if (item.source === "transaction") {
				const { data: dbTx } = await supabase.from("transactions").select("mayar_payment_url").eq("id", item.id).maybeSingle();
				if (dbTx?.mayar_payment_url) {
					window.location.href = dbTx.mayar_payment_url;
					return;
				}
			}
			toast.info("Menyiapkan link pembayaran Mayar.id...");
			let refId = "premium";
			if (item.subtitle) refId = item.subtitle.replace(/^ID Paket:\s*/i, "").replace(/^Ref Booking:\s*/i, "").trim() || "premium";
			const res = await createMayarTransaction({
				userId: user.id,
				itemType: item.itemType,
				referenceId: refId,
				amount: item.amount,
				customerName: profile?.full_name || user.email || "Pelanggan Teman Pulih",
				customerEmail: user.email || "",
				customerPhone: item.phone || "081234567890",
				isRetry: true
			});
			if (res.paymentUrl) {
				toast.success("Link pembayaran berhasil disiapkan! Mengarahkan...");
				qc.invalidateQueries({ queryKey: ["user-combined-history", user.id] });
				window.location.href = res.paymentUrl;
			} else toast.error("Gagal mendapatkan link pembayaran Mayar.id.");
		} catch (err) {
			console.error("Gagal melanjutkan pembayaran:", err);
			toast.error(err?.message || "Gagal melanjutkan pembayaran. Silakan coba lagi.");
		} finally {
			setContinuingTxId(null);
		}
	};
	const handleCancelTransaction = async (item) => {
		if (!confirm(`Apakah Anda yakin ingin membatalkan pesanan '${item.title}' ini?`)) return;
		setCancellingId(item.id);
		try {
			if (item.source === "transaction") {
				const { error } = await supabase.from("transactions").update({ status: "cancelled" }).eq("id", item.id);
				if (error) console.warn("Supabase update transaction error:", error);
				try {
					const localTxStr = localStorage.getItem("teman_pulih_transactions");
					if (localTxStr) {
						const parsed = JSON.parse(localTxStr);
						if (Array.isArray(parsed)) {
							const updated = parsed.map((t) => t.id === item.id ? {
								...t,
								status: "cancelled"
							} : t);
							localStorage.setItem("teman_pulih_transactions", JSON.stringify(updated));
						}
					}
				} catch (e) {
					console.error(e);
				}
			} else if (item.source === "booking") {
				const rawBookingId = item.id.replace(/^bk_/, "");
				const { error } = await supabase.from("consultation_bookings").update({ payment_status: "cancelled" }).eq("id", rawBookingId);
				if (error) console.warn("Supabase update booking error:", error);
			}
			toast.success("Pesanan berhasil dibatalkan.");
			window.dispatchEvent(new Event("teman_pulih_user_history_updated"));
			qc.invalidateQueries({ queryKey: ["user-combined-history", user?.id] });
			qc.invalidateQueries({ queryKey: ["admin-transactions"] });
		} catch (err) {
			console.error("Gagal membatalkan pesanan:", err);
			toast.error("Gagal membatalkan pesanan.");
		} finally {
			setCancellingId(null);
		}
	};
	const historyList = (rawHistoryList || []).map((item) => {
		const isPending = item.status === "pending";
		const ageMs = now - new Date(item.createdAt).getTime();
		if (isPending && ageMs >= HARD_CANCEL_LIMIT_MS) return {
			...item,
			status: "expired"
		};
		return item;
	}).filter((item) => {
		if (filterType === "membership") return item.itemType === "membership";
		if (filterType === "booking") return item.itemType === "consultation_1on1";
		if (filterType === "pending") return item.status === "pending";
		if (filterType === "paid") return item.status === "paid";
		if (filterType === "expired") return item.status === "expired" || item.status === "failed";
		return true;
	});
	if (!user) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "riwayat-transaksi-section",
		className: "space-y-4 rounded-3xl border border-border/70 bg-card p-5 sm:p-6 shadow-xs",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border/60 pb-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "font-display text-lg font-bold text-foreground flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "h-5 w-5 text-primary" }), "Riwayat Transaksi & Booking Kamu"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground mt-0.5",
				children: "Daftar transaksi membership & reservasi konsultasi privat 1-on-1 (Realtime Mayar.id)."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-1.5 bg-muted/60 p-1 rounded-2xl text-xs",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setFilterType("all"),
						className: `rounded-xl px-3 py-1 font-semibold transition cursor-pointer ${filterType === "all" ? "bg-card text-foreground shadow-xs font-bold" : "text-muted-foreground hover:text-foreground"}`,
						children: [
							"Semua (",
							historyList.length,
							")"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setFilterType("booking"),
						className: `rounded-xl px-3 py-1 font-semibold transition cursor-pointer ${filterType === "booking" ? "bg-card text-foreground shadow-xs font-bold" : "text-muted-foreground hover:text-foreground"}`,
						children: "Booking 1-on-1"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setFilterType("membership"),
						className: `rounded-xl px-3 py-1 font-semibold transition cursor-pointer ${filterType === "membership" ? "bg-card text-foreground shadow-xs font-bold" : "text-muted-foreground hover:text-foreground"}`,
						children: "Membership"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setFilterType("pending"),
						className: `rounded-xl px-3 py-1 font-semibold transition cursor-pointer ${filterType === "pending" ? "bg-amber-500/20 text-amber-600 font-bold" : "text-muted-foreground hover:text-foreground"}`,
						children: "Menunggu Bayar"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setFilterType("expired"),
						className: `rounded-xl px-3 py-1 font-semibold transition cursor-pointer ${filterType === "expired" ? "bg-rose-500/20 text-rose-600 font-bold" : "text-muted-foreground hover:text-foreground"}`,
						children: "Dibatalkan"
					})
				]
			})]
		}), isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-3xl border border-border/60 bg-card p-6 text-center text-xs text-muted-foreground font-semibold flex items-center justify-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4 animate-spin text-primary" }), "Memuat riwayat transaksi kamu..."]
		}) : !historyList.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-3xl border border-dashed border-border/70 bg-card/60 p-8 text-center space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-bold text-foreground",
				children: "Belum Ada Riwayat Transaksi"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground max-w-sm mx-auto",
				children: filterType === "all" ? "Semua transaksi membership atau booking konsultasi yang kamu buat akan tampil di sini secara real-time." : "Tidak ada transaksi yang cocok dengan filter yang kamu pilih."
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-3",
			children: historyList.map((item) => {
				const isMembership = item.itemType === "membership";
				const isPaid = item.status === "paid";
				const ageMs = Math.max(0, now - new Date(item.createdAt).getTime());
				const isCancelledByTime = ageMs >= HARD_CANCEL_LIMIT_MS;
				const isPending = item.status === "pending" && !isCancelledByTime;
				const isExpired = item.status === "expired" || item.status === "failed" || isCancelledByTime;
				const remaining24hMs = Math.max(0, HARD_CANCEL_LIMIT_MS - ageMs);
				const remainingSecs = Math.floor(remaining24hMs / 1e3);
				const timer24Str = `${Math.floor(remainingSecs / 3600)}j ${Math.floor(remainingSecs % 3600 / 60)}m ${remainingSecs % 60}s`;
				const isChecking = checkingTxId === item.id;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `relative flex flex-col sm:flex-row sm:items-center justify-between rounded-3xl border p-4 sm:p-5 gap-4 transition shadow-2xs hover:shadow-xs ${isPaid ? "border-emerald-500/30 bg-emerald-500/5" : isPending ? "border-amber-500/40 bg-amber-500/5" : "border-rose-500/30 bg-rose-500/5 opacity-80"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 flex-1 min-w-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${isMembership ? "bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30" : "bg-primary-soft text-primary border border-primary/20"}`,
									children: isMembership ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-3 w-3 text-amber-500" }), " Transaksi Membership"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, { className: "h-3 w-3 text-primary" }), " Booking Konsultasi"] })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: `rounded-full px-2.5 py-0.5 text-[10px] font-bold inline-flex items-center gap-1 ${isPaid ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400" : isPending ? "bg-amber-500/20 text-amber-600 dark:text-amber-400 animate-pulse" : "bg-rose-500/20 text-rose-600 dark:text-rose-400"}`,
									children: [
										isPaid && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3 w-3" }),
										isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "h-3 w-3" }),
										isExpired && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-3 w-3" }),
										isPaid ? "PAID / Lunas" : isPending ? "PENDING / Belum Dibayar" : "DIBATALKAN / Kedaluwarsa"
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-display font-bold text-foreground text-sm sm:text-base leading-snug",
								children: item.title
							}), item.subtitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-muted-foreground font-mono mt-0.5",
								children: item.subtitle
							})] }),
							item.itemType === "consultation_1on1" && (item.dateStr || item.phone) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-3 text-xs text-muted-foreground pt-1",
								children: [
									item.dateStr && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-3.5 w-3.5 text-primary" }),
											" ",
											item.dateStr
										]
									}),
									item.timeSlot && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3.5 w-3.5 text-primary" }),
											" ",
											item.timeSlot
										]
									}),
									item.phone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-3.5 w-3.5 text-primary" }),
											" WA: ",
											item.phone
										]
									})
								]
							}),
							isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl bg-amber-500/10 p-2.5 sm:p-3 text-[11px] font-semibold text-amber-800 dark:text-amber-300 space-y-1.5 border border-amber-500/20",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex items-center justify-between",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3.5 w-3.5 text-amber-600 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Batas Waktu Pembayaran (24 Jam): ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
												className: "font-mono text-amber-700 dark:text-amber-200 text-xs font-bold",
												children: timer24Str
											})] })]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-muted-foreground",
										children: "*Jika melebihi 24 jam, pembayaran otomatis dibatalkan dan tidak dapat dilanjutkan."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-muted-foreground",
										children: "Metode pembayaran: QRIS, Transfer Bank (BCA/Mandiri/BRI), E-Wallet (Dana/GoPay/ShopeePay)."
									}),
									item.paymentUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "pt-1.5 border-t border-amber-500/20 flex flex-wrap items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-amber-700 dark:text-amber-300 font-medium",
											children: "Link Pembayaran Mayar:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
											href: item.paymentUrl,
											target: "_blank",
											rel: "noreferrer",
											className: "text-[11px] font-bold text-amber-900 dark:text-amber-100 hover:underline inline-flex items-center gap-1 bg-amber-500/20 px-2.5 py-1 rounded-lg border border-amber-500/30 transition hover:bg-amber-500/30",
											children: ["Buka Halaman Pembayaran ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3 w-3" })]
										})]
									})
								]
							}),
							isPaid && item.itemType === "consultation_1on1" && item.followUpStatus !== "completed" && (() => {
								const isContactedWa = item.followUpStatus === "contacted_wa";
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `rounded-2xl p-3 sm:p-4 space-y-2.5 border ${isContactedWa ? "bg-teal-500/10 border-teal-500/30" : "bg-emerald-500/10 border-emerald-500/30"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start gap-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `grid h-8 w-8 shrink-0 place-items-center rounded-xl ${isContactedWa ? "bg-teal-500/20" : "bg-emerald-500/20"}`,
											children: isContactedWa ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "h-4 w-4 text-teal-600 dark:text-teal-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PartyPopper, { className: "h-4 w-4 text-emerald-600 dark:text-emerald-400" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-0.5 flex-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: `text-[11px] font-extrabold ${isContactedWa ? "text-teal-800 dark:text-teal-300" : "text-emerald-800 dark:text-emerald-300"}`,
												children: isContactedWa ? `🗓️ Tim Teman Pulih Sudah Menghubungi Kamu!` : `✅ Pembayaran "${item.title}" Sudah Diterima!`
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: `text-[10px] leading-relaxed ${isContactedWa ? "text-teal-700 dark:text-teal-400" : "text-emerald-700 dark:text-emerald-400"}`,
												children: isContactedWa ? "Pastikan kamu sudah mendapatkan konfirmasi jadwal sesi konsultasinya. Bersiaplah untuk sesi pemulihan yang bermakna! 💚" : "Kami pihak dari Teman Pulih akan menghubungi kamu lewat WhatsApp. Pastikan nomor WhatsApp kamu aktif dan dapat dihubungi."
											})]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2.5 border ${isContactedWa ? "bg-teal-500/10 border-teal-500/20" : "bg-emerald-500/10 border-emerald-500/20"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: `text-[10px] font-semibold flex items-center gap-1.5 ${isContactedWa ? "text-teal-700 dark:text-teal-300" : "text-emerald-700 dark:text-emerald-300"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircleHeart, { className: "h-3.5 w-3.5" }), isContactedWa ? "Jika ada kendala, hubungi langsung:" : "Jika ada kendala, bisa hubungi kami:"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
											href: "https://wa.me/6208785808706",
											target: "_blank",
											rel: "noreferrer",
											className: `text-[11px] font-bold hover:underline inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition ${isContactedWa ? "bg-teal-500/20 border-teal-500/30 text-teal-900 dark:text-teal-100 hover:bg-teal-500/30" : "bg-emerald-500/20 border-emerald-500/30 text-emerald-900 dark:text-emerald-100 hover:bg-emerald-500/30"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-3 w-3" }), "WA: 0878-5808-7062"]
										})]
									})]
								});
							})(),
							isExpired && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl bg-rose-500/10 p-2.5 text-[11px] font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-1.5 border border-rose-500/20",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4 shrink-0 text-rose-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pembayaran dibatalkan otomatis karena melebihi batas waktu 24 jam. Silakan buat pesanan checkout baru jika ingin melanjutkan." })]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex sm:flex-col items-baseline sm:items-end justify-between border-t sm:border-t-0 border-border/40 pt-3 sm:pt-0 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-left sm:text-right",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-muted-foreground font-medium block",
									children: "Total Nominal"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-display font-extrabold text-base sm:text-lg text-foreground",
									children: formatRupiah(item.amount)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-muted-foreground block font-mono",
									children: new Date(item.createdAt).toLocaleDateString("id-ID", {
										day: "numeric",
										month: "short",
										year: "numeric",
										hour: "2-digit",
										minute: "2-digit"
									})
								})
							]
						}), isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-start sm:justify-end gap-2 mt-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									disabled: isChecking || continuingTxId === item.id || cancellingId === item.id,
									onClick: () => void handleCheckStatus(item.id, item.itemType),
									className: "rounded-xl text-xs font-bold border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 shadow-2xs cursor-pointer",
									children: isChecking ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin mr-1" }), " Mengecek..."] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-3.5 w-3.5 mr-1" }), " Cek Status"] })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									disabled: continuingTxId === item.id || cancellingId === item.id,
									onClick: () => void handleContinuePayment(item),
									className: "rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-md cursor-pointer transition transform hover:scale-[1.02]",
									children: continuingTxId === item.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin mr-1" }), " Memproses..."] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: ["Lanjutkan Pembayaran ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3.5 w-3.5 ml-1" })] })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									disabled: cancellingId === item.id || continuingTxId === item.id,
									onClick: () => void handleCancelTransaction(item),
									className: "rounded-xl text-xs font-bold border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/15 hover:border-rose-500/50 shadow-2xs cursor-pointer",
									children: cancellingId === item.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin mr-1" }), " Membatalkan..."] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-3.5 w-3.5 mr-1" }), " Batalkan"] })
								})
							]
						}) : isExpired ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							disabled: true,
							className: "mt-2 rounded-xl text-xs font-bold bg-muted text-muted-foreground cursor-not-allowed opacity-60",
							children: "Dibatalkan (Waktu Habis)"
						}) : null]
					})]
				}, item.id);
			})
		})]
	});
}
function PengaturanPage() {
	const { profile, user, refresh, isPremium, tierPlan } = useAuth();
	const [name, setName] = (0, import_react.useState)(profile?.full_name ?? "");
	const [pin, setPin] = (0, import_react.useState)("");
	const [newPassword, setNewPassword] = (0, import_react.useState)("");
	const [showPassword, setShowPassword] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [resetModalOpen, setResetModalOpen] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const urlParams = new URLSearchParams(window.location.search);
		const paymentStatus = urlParams.get("payment");
		const txId = urlParams.get("txId");
		if (txId && (paymentStatus === "success" || paymentStatus === "paid")) (async () => {
			const updatedTx = await validateAndCompleteMayarTransaction(txId);
			if (updatedTx) {
				if (updatedTx.item_type === "consultation_1on1") notifyPaymentSuccessOnce(updatedTx.id || txId, "✅ Pembayaran Konsultasi Privat berhasil! Tim Teman Pulih akan menghubungi kamu via WhatsApp.");
				else notifyPaymentSuccessOnce(updatedTx.id || txId, "🎉 Pembayaran Berhasil Terkonfirmasi! Status membership kamu telah aktif.");
				await refresh();
			}
			const historyEl = document.getElementById("riwayat-transaksi-section");
			if (historyEl) historyEl.scrollIntoView({ behavior: "smooth" });
			window.history.replaceState({}, document.title, window.location.pathname);
		})();
	}, [refresh]);
	const saveName = async () => {
		setBusy(true);
		const { error } = await supabase.from("profiles").update({ full_name: name.trim().slice(0, 80) || null }).eq("id", user.id);
		setBusy(false);
		if (error) return toast.error("Gagal menyimpan.");
		await refresh();
		toast.success("Nama panggilan diperbarui.");
	};
	const savePin = async () => {
		if (!/^\d{4}$/.test(pin)) return toast.error("PIN harus 4 angka.");
		setBusy(true);
		const { error } = await supabase.from("profiles").update({ pin_hash: await hashPin(pin) }).eq("id", user.id);
		setBusy(false);
		if (error) return toast.error("Gagal menyimpan PIN.");
		await refresh();
		sessionStorage.setItem(PIN_SESSION_KEY, "1");
		setPin("");
		toast.success("PIN diperbarui.");
	};
	const removePin = async () => {
		setBusy(true);
		const { error } = await supabase.from("profiles").update({ pin_hash: null }).eq("id", user.id);
		setBusy(false);
		if (error) return toast.error("Gagal menghapus PIN.");
		await refresh();
		toast.success("PIN dinonaktifkan.");
	};
	const updatePassword = async () => {
		if (!newPassword || newPassword.length < 4) return toast.error("Kata sandi minimal 4 karakter.");
		setBusy(true);
		const { error } = await supabase.auth.updateUser({ password: formatPassword(newPassword) });
		setBusy(false);
		if (error) {
			console.error("[UpdatePassword Error]", error);
			return toast.error(error.message || "Gagal memperbarui kata sandi.");
		}
		setNewPassword("");
		toast.success("Kata sandi berhasil diperbarui!");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-2xl font-bold",
				children: "Pengaturan"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted-foreground",
				children: profile?.email
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3 rounded-3xl border border-border/70 bg-card p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "nama",
						children: "Nama Panggilan"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "nama",
						value: name,
						maxLength: 80,
						onChange: (e) => setName(e.target.value),
						className: "rounded-xl"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: saveName,
						disabled: busy,
						className: "rounded-full",
						children: "Simpan Nama"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3 rounded-3xl border border-border/70 bg-card p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "new-password",
						children: "Ubah Kata Sandi"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Gunakan kata sandi sederhana (minimal 6 karakter) yang mudah kamu ingat."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "new-password",
							type: showPassword ? "text" : "password",
							value: newPassword,
							placeholder: "Ketik kata sandi baru...",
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: updatePassword,
						disabled: busy || !newPassword,
						className: "rounded-full",
						children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }), "Simpan Kata Sandi Baru"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3 rounded-3xl border border-border/70 bg-card p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "pin",
						children: "PIN 4-Digit Kunci Jurnal"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							"Status saat ini: ",
							profile?.pin_hash ? "aktif" : "belum diatur",
							"."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "pin",
						inputMode: "numeric",
						maxLength: 4,
						value: pin,
						onChange: (e) => setPin(e.target.value.replace(/\D/g, "")),
						className: "rounded-xl"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: savePin,
								disabled: busy,
								className: "rounded-full",
								children: "Simpan PIN"
							}),
							profile?.pin_hash && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: removePin,
								disabled: busy,
								variant: "outline",
								className: "rounded-full",
								children: "Nonaktifkan"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								onClick: () => setResetModalOpen(true),
								variant: "ghost",
								className: "rounded-full text-xs gap-1.5 text-primary hover:bg-primary-soft/40",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "h-3.5 w-3.5" }), " Reset PIN via Email OTP"]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-3xl border border-border/70 bg-card p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-sm font-bold",
					children: "Keanggotaan & Tier"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: isPremium ? `Paket ${tierPlan?.toUpperCase()} Aktif. Fitur keanggotaan terbuka.` : "Paket Gratis. Upgrade untuk membuka semua modul."
				})] }), !isPremium && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/upgrade",
					className: "inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition hover:brightness-110 shrink-0",
					children: "Upgrade Keanggotaan Membership"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserTransactionHistory, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResetPinModal, {
				open: resetModalOpen,
				onOpenChange: setResetModalOpen,
				onSuccess: () => {
					setPin("");
				}
			})
		]
	});
}
//#endregion
export { PengaturanPage as component };
