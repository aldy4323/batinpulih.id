import { t as supabase } from "./client-uDV5QsLc.mjs";
import { c as createServerFn } from "./createServerFn-CIHAFgYl.mjs";
import { t as activateUserTierAndMembership } from "./mayar-BXi5yIN8.mjs";
import { t as createServerRpc } from "./createServerRpc-B90ckaqP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/mayar-DTrus8ML.js
var processMayarWebhookServerFn_createServerFn_handler = createServerRpc({
	id: "816a6ebc294593eb1170359cdb2940c1cbadb487456f31d25de4e7f0e9dab969",
	name: "processMayarWebhookServerFn",
	filename: "src/routes/api/webhooks/mayar.ts"
}, (opts) => processMayarWebhookServerFn.__executeServer(opts));
var processMayarWebhookServerFn = createServerFn({ method: "POST" }).validator((data) => data).handler(processMayarWebhookServerFn_createServerFn_handler, async ({ data }) => {
	return await handleMayarWebhookPayload(data.payload, {
		headers: data.headers,
		secretToken: data.secretToken
	});
});
async function handleMayarWebhookPayload(payload, options) {
	if (!payload) return {
		success: false,
		message: "Empty payload"
	};
	const expectedSecret = options?.secretToken || (typeof process !== "undefined" ? process.env.MAYAR_WEBHOOK_SECRET || process.env.VITE_MAYAR_API_KEY : "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI4NzM1OTRmMi05OTE2LTQ1MmItOTE0Yi1mNDViYTczZGQwNmYiLCJhY2NvdW50SWQiOiI2ZDAwNTRiNy1hMGI2LTQ2NWYtOGRmMy1iNTIxNDVkYjM5ZjEiLCJjcmVhdGVkQXQiOiIxNzg2MTkyODY4Mzg3Iiwicm9sZSI6ImRldmVsb3BlciIsInNjb3BlIjp7InJlYWQiOnRydWUsIndyaXRlIjp0cnVlfSwic3ViIjoiYWxkeWFrc2FuQGdtYWlsLmNvbSIsIm5hbWUiOiJ0ZW1hbiBtb3ZlIG9uIGdydXAiLCJsaW5rIjoiYWxkaS13b25rLWFrc2FuIiwiaXNTZWxmRG9tYWluIjpudWxsLCJpYXQiOjE3ODYxOTI4Njh9.d077VPVDDGoYkp7PUcx8boC12sQfL1HC10Qg-RHRi2nWQtzHUGxaLJso9-cycyqmESVRcPf5tYA6PfugzuBOWqf71J-ggNFyk3esS3ayOroITiLlILt3Yeb-Hr3lby7vRKY8Ww8AKjYc_DHZES7KjHaPlM7htrA2XAjPUh1KJ__DDrai9alOn05k61w9VqERnsvOmzntTvCoP_rrmzAne4vdvWYQBLNHvVC3RS0qxoxrKqDtia7p8i-hOavK8XWiJpNsmi83z4Eh6Lzq4b956Ck9HhQiLxviwOf25pL1cjUkYGYnSAj2jooCPPMDHz6w3dQUt53zAUAfOjOQsgQj-w");
	if (expectedSecret && expectedSecret.trim().length > 0) {
		const authHeader = options?.headers?.["authorization"] || options?.headers?.["Authorization"] || "";
		const signatureHeader = options?.headers?.["x-mayar-signature"] || options?.headers?.["X-Mayar-Signature"] || "";
		const tokenHeader = options?.headers?.["x-webhook-token"] || options?.headers?.["X-Webhook-Token"] || "";
		const queryOrBodySecret = payload.secret || payload.token || payload.webhook_secret || "";
		if (!(authHeader.includes(expectedSecret) || signatureHeader === expectedSecret || tokenHeader === expectedSecret || queryOrBodySecret === expectedSecret || options?.secretToken === expectedSecret)) {
			console.warn("[Mayar Webhook] Security Alert: Webhook request failed HMAC/Secret verification");
			return {
				success: false,
				error: "Unauthorized: Invalid webhook signature or token"
			};
		}
	}
	const eventStr = (payload.event || payload.type || "").toLowerCase();
	const statusStr = (payload.status || payload.data?.status || payload.data?.paymentStatus || payload.data?.payment_status || payload.data?.linkStatus || "").toString().toLowerCase();
	const isPaidEvent = eventStr.includes("payment.received") || eventStr.includes("payment.success") || eventStr.includes("payment.settled") || eventStr.includes("invoice.paid") || eventStr.includes("transaction.success");
	const isPaidStatus = [
		"paid",
		"success",
		"successful",
		"settlement",
		"completed",
		"lunas",
		"done",
		"closed"
	].includes(statusStr) || Boolean(payload.data?.isPaid || payload.data?.paid);
	const isPaid = isPaidEvent || isPaidStatus;
	const txId = payload.transaction_id || payload.transactionId || payload.data?.extraData?.transactionId || payload.extraData?.transactionId || payload.data?.id || payload.id;
	if (isPaid && txId) {
		let { data: txn } = await supabase.from("transactions").select("*").or(`id.eq.${txId},mayar_payment_id.eq.${txId}`).maybeSingle();
		if (txn) {
			const paidAt = (/* @__PURE__ */ new Date()).toISOString();
			await supabase.from("transactions").update({
				status: "paid",
				paid_at: paidAt
			}).eq("id", txn.id);
			txn.status = "paid";
			txn.paid_at = paidAt;
			await activateUserTierAndMembership(txn, {
				isNewPayment: true,
				forceRecalculate: true
			});
		}
	}
	return { success: true };
}
//#endregion
export { processMayarWebhookServerFn_createServerFn_handler };
