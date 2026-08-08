import { supabase } from "@/integrations/supabase/client";

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export type CreatePaymentParams = {
  userId: string;
  itemType: "membership" | "consultation_1on1";
  referenceId: string;
  amount: number;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
};

export async function createMayarTransaction({
  userId,
  itemType,
  referenceId,
  amount,
  customerName,
  customerEmail,
  customerPhone,
}: CreatePaymentParams) {
  // 1. Generate unique transaction record in database
  const { data: txn, error } = await supabase
    .from("transactions")
    .insert({
      user_id: userId,
      item_type: itemType,
      reference_id: referenceId,
      amount: amount,
      payment_gateway: "mayar",
      status: "pending",
    })
    .select("*")
    .single();

  if (error) {
    console.error("Gagal membuat transaksi di database:", error);
    throw error;
  }

  // 2. Formulate Mayar Payment Link (or Mayar direct link redirect)
  // Mayar API endpoint or fallback sandbox redirect link
  const mayarRedirectUrl = `https://mayar.id/checkout/teman-pulih-${itemType}-${txn.id.slice(0, 8)}?amount=${amount}&ref=${referenceId}&email=${encodeURIComponent(customerEmail || "")}`;

  // Update payment URL in transaction
  await supabase
    .from("transactions")
    .update({ mayar_payment_url: mayarRedirectUrl })
    .eq("id", txn.id);

  // Save to local storage cache partitioned by user_id
  try {
    const localTxStr = localStorage.getItem("teman_pulih_transactions");
    const localList = localTxStr ? JSON.parse(localTxStr) : [];
    const newTxRecord = {
      id: txn.id,
      user_id: userId,
      item_type: itemType,
      reference_id: referenceId,
      amount,
      payment_gateway: "mayar",
      mayar_payment_url: mayarRedirectUrl,
      status: "pending",
      created_at: new Date().toISOString(),
    };
    localStorage.setItem("teman_pulih_transactions", JSON.stringify([newTxRecord, ...localList]));
  } catch (e) {
    console.error(e);
  }

  // Trigger realtime update event
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("teman_pulih_user_history_updated"));
  }

  return {
    transactionId: txn.id,
    paymentUrl: mayarRedirectUrl,
  };
}
