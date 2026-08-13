import { c as createServerFn } from "./createServerFn-CIHAFgYl.mjs";
import { t as createServerRpc } from "./createServerRpc-B90ckaqP.mjs";
import { createRequire } from "node:module";
//#region node_modules/.nitro/vite/services/ssr/assets/mayar-v2Eowyll.js
var __require = /* #__PURE__ */ (() => createRequire(import.meta.url))();
/**
* Notifies the user of a successful payment EXACTLY ONCE per transaction ID.
* Prevents repetitive toast notifications on page navigation, tab focus, or background auto-syncs.
*/
function getMayarApiKey() {
	let envKey = (typeof process !== "undefined" ? process.env.MAYAR_API_KEY || process.env.VITE_MAYAR_API_KEY : "") || "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI4NzM1OTRmMi05OTE2LTQ1MmItOTE0Yi1mNDViYTczZGQwNmYiLCJhY2NvdW50SWQiOiI2ZDAwNTRiNy1hMGI2LTQ2NWYtOGRmMy1iNTIxNDVkYjM5ZjEiLCJjcmVhdGVkQXQiOiIxNzg2MTkyODY4Mzg3Iiwicm9sZSI6ImRldmVsb3BlciIsInNjb3BlIjp7InJlYWQiOnRydWUsIndyaXRlIjp0cnVlfSwic3ViIjoiYWxkeWFrc2FuQGdtYWlsLmNvbSIsIm5hbWUiOiJ0ZW1hbiBtb3ZlIG9uIGdydXAiLCJsaW5rIjoiYWxkaS13b25rLWFrc2FuIiwiaXNTZWxmRG9tYWluIjpudWxsLCJpYXQiOjE3ODYxOTI4Njh9.d077VPVDDGoYkp7PUcx8boC12sQfL1HC10Qg-RHRi2nWQtzHUGxaLJso9-cycyqmESVRcPf5tYA6PfugzuBOWqf71J-ggNFyk3esS3ayOroITiLlILt3Yeb-Hr3lby7vRKY8Ww8AKjYc_DHZES7KjHaPlM7htrA2XAjPUh1KJ__DDrai9alOn05k61w9VqERnsvOmzntTvCoP_rrmzAne4vdvWYQBLNHvVC3RS0qxoxrKqDtia7p8i-hOavK8XWiJpNsmi83z4Eh6Lzq4b956Ck9HhQiLxviwOf25pL1cjUkYGYnSAj2jooCPPMDHz6w3dQUt53zAUAfOjOQsgQj-w";
	if ((!envKey || envKey.trim().length < 10) && typeof process !== "undefined" && process.cwd) try {
		const fs = __require("fs");
		const envPath = __require("path").join(process.cwd(), ".env");
		if (fs.existsSync(envPath)) {
			const match = fs.readFileSync(envPath, "utf8").match(/^(?:VITE_)?MAYAR_API_KEY=(.*)$/m);
			if (match && match[1]) envKey = match[1].trim().replace(/^["'\r\n]|["'\r\n]$/g, "");
		}
	} catch (e) {}
	return envKey && envKey.trim().length > 10 ? envKey.trim() : "";
}
function getMayarApiBaseUrl() {
	let env = (typeof process !== "undefined" ? process.env.MAYAR_ENV || process.env.VITE_MAYAR_ENV : "") || "production";
	if (typeof process !== "undefined" && process.cwd) try {
		const fs = __require("fs");
		const envPath = __require("path").join(process.cwd(), ".env");
		if (fs.existsSync(envPath)) {
			const match = fs.readFileSync(envPath, "utf8").match(/^(?:VITE_)?MAYAR_ENV=(.*)$/m);
			if (match && match[1]) env = match[1].trim().replace(/^["'\r\n]|["'\r\n]$/g, "");
		}
	} catch (e) {}
	if (String(env).toLowerCase() === "sandbox") return "https://api.mayar.club";
	return "https://api.mayar.id";
}
var createMayarPaymentLinkServerFn_createServerFn_handler = createServerRpc({
	id: "d8d90655d3137d76a4723ffa3ae4d2c2a92f1b550373c2929a2070a58fa3f06f",
	name: "createMayarPaymentLinkServerFn",
	filename: "src/lib/mayar.ts"
}, (opts) => createMayarPaymentLinkServerFn.__executeServer(opts));
var createMayarPaymentLinkServerFn = createServerFn({ method: "POST" }).validator((params) => params).handler(createMayarPaymentLinkServerFn_createServerFn_handler, async ({ data }) => {
	const cleanApiKey = getMayarApiKey();
	if (!cleanApiKey || cleanApiKey.length < 10) return {
		success: false,
		error: "[Mayar Gateway Error] API Key Mayar belum dikonfigurasi di server. Mohon periksa MAYAR_API_KEY di file .env"
	};
	const primaryBaseUrl = getMayarApiBaseUrl();
	const fallbackBaseUrl = primaryBaseUrl.includes("mayar.id") ? "https://api.mayar.club" : "https://api.mayar.id";
	const uniqueCode = Date.now().toString().slice(-4);
	const baseDescription = data.itemType === "membership" ? `Upgrade Membership Teman Pulih (${data.referenceId.toUpperCase()})` : `Private 1-on-1 Konsultasi Teman Pulih (${data.referenceId})`;
	const description = data.isRetry ? `${baseDescription} #${uniqueCode}` : baseDescription;
	const tempTxnId = `tx_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
	const redirectUrl = `${data.redirectOrigin || "http://localhost:8080"}/app?payment=success&txId=${tempTxnId}`;
	const requestPayload = {
		name: data.customerName || "Pelanggan Teman Pulih",
		email: data.customerEmail || "",
		mobile: data.customerPhone || "081234567890",
		amount: data.amount,
		description,
		expiredAt: new Date(Date.now() + 864e5).toISOString(),
		redirectUrl,
		extraData: {
			tempTxnId,
			userId: data.userId,
			itemType: data.itemType,
			referenceId: data.referenceId
		}
	};
	try {
		let response = await fetch(`${primaryBaseUrl}/hl/v2/payments/create`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${cleanApiKey}`
			},
			body: JSON.stringify(requestPayload)
		});
		if (response.status === 401) {
			console.warn(`[Mayar Gateway] 401 on ${primaryBaseUrl}. Retrying on fallback ${fallbackBaseUrl}...`);
			const fallbackRes = await fetch(`${fallbackBaseUrl}/hl/v2/payments/create`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${cleanApiKey}`
				},
				body: JSON.stringify(requestPayload)
			});
			if (fallbackRes.ok) response = fallbackRes;
		}
		const resData = await response.json().catch(() => ({}));
		if (!response.ok || !resData?.data?.link && !resData?.data?.linkUrl && !resData?.data?.linkPayment) {
			const rawMsg = resData?.messages || resData?.message;
			let errorMsg = rawMsg ? Array.isArray(rawMsg) ? rawMsg.join(", ") : String(rawMsg) : "";
			if (response.status === 401) errorMsg = "Unauthorized: API Key Mayar tidak valid atau tidak memiliki izin akses. Mohon periksa MAYAR_API_KEY di file .env server.";
			else if (!errorMsg) errorMsg = `Gagal membuat link pembayaran Mayar.id (HTTP ${response.status})`;
			return {
				success: false,
				error: `[Mayar Gateway Error] ${errorMsg}`
			};
		}
		return {
			success: true,
			tempTxnId,
			mayarPaymentId: resData.data.id || "",
			mayarPaymentUrl: resData.data.link || resData.data.linkPayment || resData.data.linkUrl || ""
		};
	} catch (err) {
		console.error("[Mayar Server Payment Error]", err);
		return {
			success: false,
			error: `[Mayar Gateway Error] Gagal terhubung ke layanan Mayar: ${err?.message || "Network Error"}`
		};
	}
});
var verifyMayarTransactionServerFn_createServerFn_handler = createServerRpc({
	id: "4bcb8e7971d2c8dbcb83e8df8ac38fe75d23a9dd5f9d773baee697cd0bcb9565",
	name: "verifyMayarTransactionServerFn",
	filename: "src/lib/mayar.ts"
}, (opts) => verifyMayarTransactionServerFn.__executeServer(opts));
var verifyMayarTransactionServerFn = createServerFn({ method: "POST" }).validator((data) => data).handler(verifyMayarTransactionServerFn_createServerFn_handler, async ({ data }) => {
	if (!data.mayarPaymentId) return {
		isPaid: false,
		error: "No payment ID"
	};
	const cleanApiKey = getMayarApiKey();
	if (!cleanApiKey) return {
		isPaid: false,
		error: "Missing API Key"
	};
	const primaryBaseUrl = getMayarApiBaseUrl();
	const fallbackBaseUrl = primaryBaseUrl.includes("mayar.id") ? "https://api.mayar.club" : "https://api.mayar.id";
	try {
		let checkRes = await fetch(`${primaryBaseUrl}/hl/v2/payments/${data.mayarPaymentId}`, { headers: { Authorization: `Bearer ${cleanApiKey}` } });
		if (checkRes.status === 401) {
			const fallbackRes = await fetch(`${fallbackBaseUrl}/hl/v2/payments/${data.mayarPaymentId}`, { headers: { Authorization: `Bearer ${cleanApiKey}` } });
			if (fallbackRes.ok) checkRes = fallbackRes;
		}
		if (!checkRes.ok) return {
			isPaid: false,
			status: checkRes.statusText
		};
		const checkData = await checkRes.json();
		const statusCandidate = (checkData?.data?.status || checkData?.data?.paymentStatus || checkData?.data?.payment_status || checkData?.data?.linkStatus || checkData?.data?.transactionStatus || checkData?.status || "").toString().toLowerCase();
		const isPaidFlag = Boolean(checkData?.data?.isPaid || checkData?.data?.paid);
		const hasPaidTxn = Array.isArray(checkData?.data?.transactions) && checkData.data.transactions.some((t) => [
			"paid",
			"success",
			"successful",
			"settlement",
			"completed",
			"lunas",
			"done"
		].includes((t.status || "").toLowerCase()));
		return {
			isPaid: isPaidFlag || hasPaidTxn || [
				"paid",
				"success",
				"successful",
				"completed",
				"settlement",
				"lunas",
				"done",
				"closed"
			].includes(statusCandidate),
			status: statusCandidate,
			data: checkData
		};
	} catch (e) {
		return {
			isPaid: false,
			error: e?.message
		};
	}
});
//#endregion
export { createMayarPaymentLinkServerFn_createServerFn_handler, verifyMayarTransactionServerFn_createServerFn_handler };
