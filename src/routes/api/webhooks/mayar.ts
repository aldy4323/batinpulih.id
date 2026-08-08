import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { activateUserTierAndMembership } from "@/lib/mayar";

export const Route = createFileRoute("/api/webhooks/mayar")({
  loader: async () => {
    return { status: "Mayar Webhook API Active" };
  },
});

export async function handleMayarWebhookPayload(payload: any) {
  if (!payload) return { success: false, message: "Empty payload" };

  const eventStr = (payload.event || payload.type || "").toLowerCase();
  const statusStr = (
    payload.status ||
    payload.data?.status ||
    payload.data?.paymentStatus ||
    payload.data?.payment_status ||
    payload.data?.linkStatus ||
    ""
  )
    .toString()
    .toLowerCase();

  const isPaidEvent =
    eventStr.includes("payment.received") ||
    eventStr.includes("payment.success") ||
    eventStr.includes("payment.settled") ||
    eventStr.includes("invoice.paid") ||
    eventStr.includes("transaction.success");

  const isPaidStatus =
    ["paid", "success", "successful", "settlement", "completed", "lunas", "done", "closed"].includes(
      statusStr
    ) || Boolean(payload.data?.isPaid || payload.data?.paid);

  const isPaid = isPaidEvent || isPaidStatus;

  // Extract transaction ID from any location in Mayar webhook payload
  const txId =
    payload.transaction_id ||
    payload.transactionId ||
    payload.data?.extraData?.transactionId ||
    payload.extraData?.transactionId ||
    payload.data?.id ||
    payload.id;

  if (isPaid && txId) {
    // Look up transaction by UUID or Mayar payment ID
    let { data: txn } = await supabase
      .from("transactions")
      .select("*")
      .or(`id.eq.${txId},mayar_payment_id.eq.${txId}`)
      .maybeSingle();

    if (txn) {
      const paidAt = new Date().toISOString();

      await supabase
        .from("transactions")
        .update({ status: "paid", paid_at: paidAt })
        .eq("id", txn.id);

      txn.status = "paid";
      txn.paid_at = paidAt;

      await activateUserTierAndMembership(txn);
    }
  }

  return { success: true };
}
