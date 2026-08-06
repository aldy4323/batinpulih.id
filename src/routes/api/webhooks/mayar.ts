import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/api/webhooks/mayar")({
  loader: async () => {
    return { status: "Mayar Webhook API Active" };
  },
});

export async function handleMayarWebhookPayload(payload: {
  transaction_id?: string;
  event?: string;
  status?: string;
  reference_id?: string;
  item_type?: string;
}) {
  const { transaction_id, event, status, reference_id, item_type } = payload;
  const isPaid = event === "payment.received" || status === "paid" || status === "SUCCESS";

  if (isPaid) {
    if (transaction_id) {
      await supabase
        .from("transactions")
        .update({ status: "paid", paid_at: new Date().toISOString() })
        .eq("id", transaction_id);
    }

    if (item_type === "consultation_1on1" && reference_id) {
      await supabase
        .from("consultation_bookings")
        .update({ payment_status: "paid" })
        .eq("id", reference_id);
    } else if (item_type === "membership" && reference_id) {
      const { data: plan } = await supabase
        .from("membership_plans")
        .select("duration_days")
        .eq("id", reference_id)
        .maybeSingle();

      const durationDays = plan?.duration_days || 30;
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + durationDays);

      if (transaction_id) {
        const { data: txn } = await supabase
          .from("transactions")
          .select("user_id")
          .eq("id", transaction_id)
          .maybeSingle();

        if (txn?.user_id) {
          await supabase
            .from("profiles")
            .update({
              tier_plan: reference_id,
              tier_expires_at: expiresAt.toISOString(),
            })
            .eq("id", txn.user_id);
        }
      }
    }
  }

  return { success: true };
}
