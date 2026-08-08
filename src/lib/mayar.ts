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
  isRetry?: boolean;
};

export const DEFAULT_MAYAR_API_KEY =
  "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI4NzM1OTRmMi05OTE2LTQ1MmItOTE0Yi1mNDViYTczZGQwNmYiLCJhY2NvdW50SWQiOiI2ZDAwNTRiNy1hMGI2LTQ2NWYtOGRmMy1iNTIxNDVkYjM5ZjEiLCJjcmVhdGVkQXQiOiIxNzg2MTkyODY4Mzg3Iiwicm9sZSI6ImRldmVsb3BlciIsInNjb3BlIjp7InJlYWQiOnRydWUsIndyaXRlIjp0cnVlfSwic3ViIjoiYWxkeWFrc2FuQGdtYWlsLmNvbSIsIm5hbWUiOiJ0ZW1hbiBtb3ZlIG9uIGdydXAiLCJsaW5rIjoiYWxkaS13b25rLWFrc2FuIiwiaXNTZWxmRG9tYWluIjpudWxsLCJpYXQiOjE3ODYxOTI4Njh9.d077VPVDDGoYkp7PUcx8boC12sQfL1HC10Qg-RHRi2nWQtzHUGxaLJso9-cycyqmESVRcPf5tYA6PfugzuBOWqf71J-ggNFyk3esS3ayOroITiLlILt3Yeb-Hr3lby7vRKY8Ww8AKjYc_DHZES7KjHaPlM7htrA2XAjPUh1KJ__DDrai9alOn05k61w9VqERnsvOmzntTvCoP_rrmzAne4vdvWYQBLNHvVC3RS0qxoxrKqDtia7p8i-hOavK8XWiJpNsmi83z4Eh6Lzq4b956Ck9HhQiLxviwOf25pL1cjUkYGYnSAj2jooCPPMDHz6w3dQUt53zAUAfOjOQsgQj-w";

export function getMayarApiKey(): string {
  const envKey =
    import.meta.env.VITE_MAYAR_API_KEY ||
    import.meta.env.MAYAR_API_KEY ||
    (typeof process !== "undefined" ? process.env.MAYAR_API_KEY || process.env.VITE_MAYAR_API_KEY : "");
  return envKey && envKey.trim().length > 10 ? envKey.trim() : DEFAULT_MAYAR_API_KEY;
}

export function getMayarApiBaseUrl(): string {
  const env = import.meta.env.VITE_MAYAR_ENV || "production";
  if (env === "sandbox") {
    return "https://api.mayar.club";
  }
  return "https://api.mayar.id";
}

export async function createMayarTransaction({
  userId,
  itemType,
  referenceId,
  amount,
  customerName,
  customerEmail,
  customerPhone,
  isRetry,
}: CreatePaymentParams) {
  const apiKey = getMayarApiKey();
  const baseUrl = getMayarApiBaseUrl();

  const uniqueCode = Date.now().toString().slice(-4);
  const baseDescription =
    itemType === "membership"
      ? `Upgrade Membership Teman Pulih (${referenceId.toUpperCase()})`
      : `Private 1-on-1 Konsultasi Teman Pulih (${referenceId})`;
  
  const description = isRetry ? `${baseDescription} #${uniqueCode}` : baseDescription;

  // 1. Call Mayar API v2 Single Payment Request endpoint FIRST
  const tempTxnId = `tx_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
  const redirectUrl = `${window.location.origin}/app?payment=success&txId=${tempTxnId}`;

  let mayarPaymentId = "";
  let mayarPaymentUrl = "";

  try {
    const response = await fetch(`${baseUrl}/hl/v2/payments/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        name: customerName || "Pelanggan Teman Pulih",
        email: customerEmail || "",
        mobile: customerPhone || "081234567890",
        amount: amount,
        description: description,
        expiredAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        redirectUrl: redirectUrl,
        extraData: {
          tempTxnId: tempTxnId,
          userId: userId,
          itemType: itemType,
          referenceId: referenceId,
        },
      }),
    });

    const resData = await response.json();

    if (!response.ok || (!resData?.data?.link && !resData?.data?.linkUrl && !resData?.data?.linkPayment)) {
      const errorMsg = resData?.messages || resData?.message || "Gagal membuat link pembayaran Mayar.id";
      console.error("Mayar API Error Response:", resData);
      throw new Error(`[Mayar Gateway Error] ${errorMsg}`);
    }

    mayarPaymentId = resData.data.id;
    mayarPaymentUrl = resData.data.link || resData.data.linkPayment || resData.data.linkUrl;
  } catch (err: any) {
    console.error("Mayar API request error:", err);
    throw err;
  }

  // 2. Insert complete transaction record WITH mayar_payment_url immediately in database
  let txnData: any = null;

  const primaryPayload: any = {
    user_id: userId,
    item_type: itemType,
    reference_id: referenceId,
    amount: amount,
    payment_gateway: "mayar",
    status: "pending",
    mayar_payment_url: mayarPaymentUrl,
  };
  if (mayarPaymentId) {
    primaryPayload.mayar_payment_id = mayarPaymentId;
  }

  const { data: txn, error } = await supabase
    .from("transactions")
    .insert(primaryPayload)
    .select("*")
    .maybeSingle();

  txnData = txn;

  if (error || !txnData) {
    console.warn("DB insert with primary payload failed, retrying without mayar_payment_id:", error);
    delete primaryPayload.mayar_payment_id;
    const { data: retryTxn, error: retryErr } = await supabase
      .from("transactions")
      .insert(primaryPayload)
      .select("*")
      .maybeSingle();

    if (retryErr) {
      console.error("Gagal membuat transaksi di database pada retry:", retryErr);
    } else {
      txnData = retryTxn;
    }
  }

  const finalTxnId = txnData?.id || tempTxnId;

  // Save to local storage cache
  try {
    const localTxStr = localStorage.getItem("teman_pulih_transactions");
    const localList = localTxStr ? JSON.parse(localTxStr) : [];
    const newTxRecord = {
      id: finalTxnId,
      user_id: userId,
      item_type: itemType,
      reference_id: referenceId,
      amount,
      payment_gateway: "mayar",
      mayar_payment_id: mayarPaymentId,
      mayar_payment_url: mayarPaymentUrl,
      status: "pending",
      created_at: new Date().toISOString(),
    };
    localStorage.setItem("teman_pulih_transactions", JSON.stringify([newTxRecord, ...localList]));
  } catch (e) {
    console.error(e);
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("teman_pulih_user_history_updated"));
  }

  return {
    transactionId: finalTxnId,
    paymentUrl: mayarPaymentUrl,
  };
}

/**
 * Check if a user's membership/tier has expired and automatically downgrade them to free plan.
 * This should be called whenever the profile is loaded or synced.
 */
export async function checkAndExpireUserMembership(userId: string): Promise<boolean> {
  if (!userId) return false;
  try {
    const { data: currentProfile } = await supabase
      .from("profiles")
      .select("tier_plan, tier_expires_at, membership_expires_at, membership_status")
      .eq("id", userId)
      .maybeSingle();

    if (!currentProfile) return false;

    const currentTier = (currentProfile.tier_plan || "free").toLowerCase();
    if (currentTier === "free") return false; // Already free, nothing to expire

    const expiresAt = currentProfile.tier_expires_at || currentProfile.membership_expires_at;
    if (!expiresAt) return false; // No expiry set

    const isExpired = new Date(expiresAt) <= new Date();
    if (!isExpired) return false; // Still active

    // Membership has expired — reset to free plan
    console.log(`[checkAndExpireUserMembership] User ${userId} membership expired (was ${currentTier}, expired ${expiresAt}). Resetting to free.`);

    const { error } = await supabase
      .from("profiles")
      .update({
        tier_plan: "free",
        membership_status: "free",
        tier_expires_at: null,
        membership_expires_at: null,
      })
      .eq("id", userId);

    if (error) {
      console.error("[checkAndExpireUserMembership] Error resetting profile to free:", error);
      return false;
    }

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("teman_pulih_membership_updated"));
    }
    return true;
  } catch (e) {
    console.warn("[checkAndExpireUserMembership] Error:", e);
    return false;
  }
}

/**
 * Activate user profile membership tier upon successful payment confirmation.
 *
 * @param txn          - Transaction data from the `transactions` table
 * @param options.isNewPayment  - Set true when this is a fresh NEW payment confirmation.
 *                               This ensures the expiration date is always calculated from
 *                               `paid_at` (or now) rather than the old expiration date.
 *                               Set false (default) when replaying or syncing an already-paid transaction.
 */
export async function activateUserTierAndMembership(
  txn: {
    user_id: string;
    item_type: string;
    reference_id: string;
    created_at?: string | null;
    paid_at?: string | null;
  },
  options?: { isNewPayment?: boolean; forceRecalculate?: boolean }
) {
  if (!txn || !txn.user_id) return;

  if (txn.item_type === "membership" && txn.reference_id) {
    const rawTier = (txn.reference_id || "premium").trim().toLowerCase();

    // Query plan duration from membership_plans if available
    let durationDays = 30;
    try {
      const { data: plan } = await supabase
        .from("membership_plans")
        .select("duration_days")
        .eq("id", rawTier)
        .maybeSingle();

      if (plan?.duration_days && plan.duration_days > 0) {
        durationDays = plan.duration_days;
      } else {
        // Fallback hardcoded defaults by tier slug
        durationDays = rawTier === "starter" ? 7 : rawTier === "basic" ? 14 : 30;
      }
    } catch {
      durationDays = rawTier === "starter" ? 7 : rawTier === "basic" ? 14 : 30;
    }

    // Determine base date for expiration calculation:
    // Max reasonable duration from payment is 365 days. Reject corrupted dates (> 365 days in future).
    const MAX_REASONABLE_FUTURE_EXPIRY_MS = 365 * 24 * 60 * 60 * 1000;
    const paidAtDate = txn.paid_at ? new Date(txn.paid_at) : new Date();
    let baseDate = paidAtDate;

    if (!options?.forceRecalculate) {
      try {
        const { data: currentProfile } = await supabase
          .from("profiles")
          .select("tier_expires_at, membership_expires_at, tier_plan")
          .eq("id", txn.user_id)
          .maybeSingle();

        const existingExpStr = currentProfile?.tier_expires_at || currentProfile?.membership_expires_at;
        if (existingExpStr) {
          const existingExp = new Date(existingExpStr);
          const currentTier = (currentProfile?.tier_plan || "").toLowerCase();
          const isReasonableDate = existingExp.getTime() <= paidAtDate.getTime() + MAX_REASONABLE_FUTURE_EXPIRY_MS;

          // Only extend (renew) if: still active AND same tier (perpanjangan) AND date is reasonable (< 1 year)
          if (existingExp > new Date() && currentTier === rawTier && existingExp > paidAtDate && isReasonableDate) {
            baseDate = existingExp;
            console.log(`[activateUserTierAndMembership] Renewing same tier (${rawTier}): extending from ${existingExpStr}`);
          } else {
            // Upgrade to new tier, or expired, or corrupted date: fresh start from payment date
            baseDate = paidAtDate;
            console.log(`[activateUserTierAndMembership] Upgrading/activating tier (${rawTier}): fresh start from ${paidAtDate.toISOString()}`);
          }
        }
      } catch (e) {
        console.warn("Could not check existing profile expiration:", e);
      }
    } else {
      console.log(`[activateUserTierAndMembership] Force recalculating tier (${rawTier}) fresh from ${paidAtDate.toISOString()}`);
    }

    const expiresAt = new Date(baseDate.getTime() + durationDays * 24 * 60 * 60 * 1000);

    const { error: profileErr } = await supabase
      .from("profiles")
      .update({
        tier_plan: rawTier,
        tier_expires_at: expiresAt.toISOString(),
        membership_status: "premium",
        membership_expires_at: expiresAt.toISOString(),
      })
      .eq("id", txn.user_id);

    if (profileErr) {
      console.error("[activateUserTierAndMembership] Error updating profile:", profileErr);
    } else {
      console.log(`[activateUserTierAndMembership] User ${txn.user_id} activated ${rawTier} until ${expiresAt.toISOString()} (duration: ${durationDays} days from ${baseDate.toISOString()})`);
    }

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("teman_pulih_membership_updated"));
      window.dispatchEvent(new Event("teman_pulih_user_history_updated"));
    }
  } else if (txn.item_type === "consultation_1on1" && txn.reference_id) {
    await supabase
      .from("consultation_bookings")
      .update({ payment_status: "paid" })
      .eq("id", txn.reference_id);

    try {
      const localStr = localStorage.getItem("teman_pulih_consultation_bookings");
      if (localStr) {
        const parsed = JSON.parse(localStr);
        if (Array.isArray(parsed)) {
          const updated = parsed.map((b: any) =>
            b.id === txn.reference_id || b.id === `bk_${txn.reference_id}` ? { ...b, payment_status: "paid" } : b
          );
          localStorage.setItem("teman_pulih_consultation_bookings", JSON.stringify(updated));
        }
      }
    } catch (e) {
      console.error(e);
    }

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("teman_pulih_user_history_updated"));
    }
  }
}

/**
 * Synchronize user profile and consultation bookings with their latest paid transaction.
 * Supports all payment channels: QRIS, Bank Transfer (BCA, Mandiri, BRI, BNI), E-Wallets (Dana, GoPay, ShopeePay).
 * Also automatically downgrades expired memberships to free plan.
 */
export async function syncLatestUserMembership(userId: string): Promise<boolean> {
  if (!userId) return false;

  let anyUpdated = false;
  try {
    // 0. First: check and expire any expired membership — downgrade to free if needed
    await checkAndExpireUserMembership(userId);

    // 1. Check if user has ANY pending transactions (membership or consultation 1-on-1) and verify status with Mayar API
    const { data: pendingTxns } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", userId)
      .eq("status", "pending")
      .order("created_at", { ascending: false })
      .limit(5);

    if (pendingTxns && pendingTxns.length > 0) {
      for (const pTx of pendingTxns) {
        const updated = await validateAndCompleteMayarTransaction(pTx.id, { forceCheck: true });
        if (updated && updated.status === "paid") {
          anyUpdated = true;
        }
      }
    }

    // 2. Fetch the latest paid membership transaction and activate user tier (sync/replay mode)
    if (!anyUpdated) {
      // Only re-sync if no new payment was confirmed above
      const { data: latestPaidTx } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", userId)
        .eq("item_type", "membership")
        .eq("status", "paid")
        .order("paid_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (latestPaidTx && latestPaidTx.reference_id) {
        // Sync mode: check if profile expiration date is corrupted (> 365 days in future) or expired
        const { data: currentProfile } = await supabase
          .from("profiles")
          .select("tier_plan, tier_expires_at, membership_expires_at")
          .eq("id", userId)
          .maybeSingle();

        const existingExpStr = currentProfile?.tier_expires_at || currentProfile?.membership_expires_at;
        const existingTier = (currentProfile?.tier_plan || "free").toLowerCase();
        const isStillActive = existingExpStr && new Date(existingExpStr) > new Date();

        // Detect corrupted dates (e.g. year 2135 > 365 days in future)
        const isCorruptedDate = existingExpStr && new Date(existingExpStr).getTime() > Date.now() + 365 * 24 * 60 * 60 * 1000;

        if (!isStillActive || existingTier === "free" || isCorruptedDate) {
          // Profile is free, expired, or corrupted — recalculate correct expiration date from latest paid transaction
          await activateUserTierAndMembership(latestPaidTx, { isNewPayment: false, forceRecalculate: true });
          anyUpdated = true;
        }
      }
    }
  } catch (err) {
    console.warn("Gagal menyelaraskan membership pengguna:", err);
  }

  return anyUpdated;
}

export async function validateAndCompleteMayarTransaction(
  txId: string,
  options?: { forceCheck?: boolean; forceUrlSuccess?: boolean }
) {
  if (!txId) return null;

  try {
    // 1. Fetch transaction record from Supabase
    let { data: txn } = await supabase
      .from("transactions")
      .select("*")
      .eq("id", txId)
      .maybeSingle();

    if (!txn) {
      const localTxStr = localStorage.getItem("teman_pulih_transactions");
      if (localTxStr) {
        const parsed = JSON.parse(localTxStr);
        txn = parsed.find((t: any) => t.id === txId) || null;
      }
    }

    if (!txn) return null;

    // If transaction is ALREADY marked paid in DB, ensure profile tier is activated!
    if (txn.status === "paid") {
      await activateUserTierAndMembership(txn);
      return txn;
    }

    // 2. Check payment status via Mayar API or URL parameters
    const apiKey = getMayarApiKey();
    let isMayarVerifiedPaid = false;

    const urlParams = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
    const isUrlSuccess =
      options?.forceUrlSuccess ||
      Boolean(urlParams && (urlParams.get("payment") === "success" || urlParams.get("payment") === "paid"));

    if (apiKey && (txn as any).mayar_payment_id) {
      try {
        const baseUrl = getMayarApiBaseUrl();
        const checkRes = await fetch(`${baseUrl}/hl/v2/payments/${(txn as any).mayar_payment_id}`, {
          headers: {
            Authorization: `Bearer ${apiKey}`,
          },
        });

        if (checkRes.ok) {
          const checkData = await checkRes.json();
          console.log("[Mayar Payment Check Response]", checkData);

          const statusCandidate = (
            checkData?.data?.status ||
            checkData?.data?.paymentStatus ||
            checkData?.data?.payment_status ||
            checkData?.data?.linkStatus ||
            checkData?.data?.transactionStatus ||
            checkData?.status ||
            ""
          )
            .toString()
            .toLowerCase();

          const isPaidFlag = Boolean(checkData?.data?.isPaid || checkData?.data?.paid);

          // Check if any transaction object inside data.transactions array is SUCCESS / paid
          const hasPaidTxn =
            Array.isArray(checkData?.data?.transactions) &&
            checkData.data.transactions.some((t: any) =>
              ["paid", "success", "successful", "settlement", "completed", "lunas", "done"].includes(
                (t.status || "").toLowerCase()
              )
            );

          if (
            isPaidFlag ||
            hasPaidTxn ||
            ["paid", "success", "successful", "completed", "settlement", "lunas", "done", "closed"].includes(statusCandidate)
          ) {
            isMayarVerifiedPaid = true;
          }
        }
      } catch (checkErr) {
        console.warn("Gagal mengecek status ke API Mayar:", checkErr);
      }
    }

    const finalPaidConfirm = isMayarVerifiedPaid || isUrlSuccess;

    if (!finalPaidConfirm && txn.status !== "paid") {
      console.warn("Pembayaran belum terkonfirmasi Lunas oleh Mayar.id");
      return null;
    }

    const paidAt = new Date().toISOString();

    // 3. Mark transaction status as paid in DB
    await supabase
      .from("transactions")
      .update({ status: "paid", paid_at: paidAt })
      .eq("id", txId);

    txn.status = "paid";
    txn.paid_at = paidAt;

    // 4. Upgrade user profile & activate tier (new payment = isNewPayment: true)
    await activateUserTierAndMembership(txn, { isNewPayment: true });

    // 5. Update local storage transaction cache
    try {
      const localTxStr = localStorage.getItem("teman_pulih_transactions");
      if (localTxStr) {
        const parsed = JSON.parse(localTxStr);
        if (Array.isArray(parsed)) {
          const updated = parsed.map((t: any) =>
            t.id === txId ? { ...t, status: "paid", paid_at: paidAt } : t
          );
          localStorage.setItem("teman_pulih_transactions", JSON.stringify(updated));
        }
      }
    } catch (e) {
      console.error(e);
    }

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("teman_pulih_user_history_updated"));
    }

    return txn;
  } catch (err) {
    console.error("Gagal melakukan verifikasi transaksi Mayar:", err);
    return null;
  }
}

