import { supabase } from "@/integrations/supabase/client";
import { createServerFn } from "@tanstack/react-start";
import { DEFAULT_PLANS } from "@/lib/membershipPlans";
import { toast } from "sonner";

/**
 * Notifies the user of a successful payment EXACTLY ONCE per transaction ID.
 * Prevents repetitive toast notifications on page navigation, tab focus, or background auto-syncs.
 */
export function notifyPaymentSuccessOnce(txId: string, customMessage?: string): boolean {
  if (!txId) return false;
  try {
    const STORAGE_KEY = "batin_pulih_notified_tx_ids";
    const raw = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    const notifiedIds: string[] = raw ? JSON.parse(raw) : [];

    if (notifiedIds.includes(txId)) {
      return false; // Already notified once!
    }

    notifiedIds.push(txId);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notifiedIds));
    }

    const message =
      customMessage || "🎉 Pembayaran Berhasil Terkonfirmasi! Status membership kamu telah aktif.";
    toast.success(message, { duration: 6000 });
    return true;
  } catch (err) {
    console.warn("Gagal menyimpan status notifikasi transaksi:", err);
    return false;
  }
}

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

export function getMayarApiKey(): string {
  let envKey =
    (typeof process !== "undefined"
      ? process.env.MAYAR_API_KEY || process.env.VITE_MAYAR_API_KEY
      : "") ||
    import.meta.env.VITE_MAYAR_API_KEY ||
    import.meta.env.MAYAR_API_KEY ||
    "";

  if (
    (!envKey || envKey.trim().length < 10) &&
    typeof process !== "undefined" &&
    (process as any).cwd
  ) {
    try {
      const fs = require("fs");
      const path = require("path");
      const envPath = path.join(process.cwd(), ".env");
      if (fs.existsSync(envPath)) {
        const content = fs.readFileSync(envPath, "utf8");
        const match = content.match(/^(?:VITE_)?MAYAR_API_KEY=(.*)$/m);
        if (match && match[1]) {
          envKey = match[1].trim().replace(/^["'\r\n]|["'\r\n]$/g, "");
        }
      }
    } catch (e) {
      // browser environment fallback ignore
    }
  }

  return envKey && envKey.trim().length > 10 ? envKey.trim() : "";
}

export function getMayarApiBaseUrl(): string {
  let env =
    (typeof process !== "undefined" ? process.env.MAYAR_ENV || process.env.VITE_MAYAR_ENV : "") ||
    import.meta.env.VITE_MAYAR_ENV ||
    import.meta.env.MAYAR_ENV ||
    "production";

  if (typeof process !== "undefined" && (process as any).cwd) {
    try {
      const fs = require("fs");
      const path = require("path");
      const envPath = path.join(process.cwd(), ".env");
      if (fs.existsSync(envPath)) {
        const content = fs.readFileSync(envPath, "utf8");
        const match = content.match(/^(?:VITE_)?MAYAR_ENV=(.*)$/m);
        if (match && match[1]) {
          env = match[1].trim().replace(/^["'\r\n]|["'\r\n]$/g, "");
        }
      }
    } catch (e) {
      // ignore
    }
  }

  if (String(env).toLowerCase() === "sandbox") {
    return "https://api.mayar.club";
  }
  return "https://api.mayar.id";
}

/**
 * Server Function: Generate Mayar Single Payment Link securely on the server
 */
export const createMayarPaymentLinkServerFn = createServerFn({ method: "POST" })
  .validator((params: CreatePaymentParams & { redirectOrigin?: string }) => params)
  .handler(async ({ data }) => {
    const cleanApiKey = getMayarApiKey();

    if (!cleanApiKey || cleanApiKey.length < 10) {
      return {
        success: false,
        error:
          "[Mayar Gateway Error] API Key Mayar belum dikonfigurasi di server. Mohon periksa MAYAR_API_KEY di file .env",
      };
    }

    const primaryBaseUrl = getMayarApiBaseUrl();
    const fallbackBaseUrl = primaryBaseUrl.includes("mayar.id")
      ? "https://api.mayar.club"
      : "https://api.mayar.id";

    const uniqueCode = Date.now().toString().slice(-4);
    const baseDescription =
      data.itemType === "membership"
        ? `Upgrade Membership Batin Pulih (${data.referenceId.toUpperCase()})`
        : `Private 1-on-1 Konsultasi Batin Pulih (${data.referenceId})`;

    const description = data.isRetry ? `${baseDescription} #${uniqueCode}` : baseDescription;
    const tempTxnId = `tx_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const origin = data.redirectOrigin || "http://localhost:8080";
    const redirectUrl = `${origin}/app?payment=success&txId=${tempTxnId}`;

    const requestPayload = {
      name: data.customerName || "Pelanggan Batin Pulih",
      email: data.customerEmail || "",
      mobile: data.customerPhone || "081234567890",
      amount: data.amount,
      description: description,
      expiredAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      redirectUrl: redirectUrl,
      extraData: {
        tempTxnId: tempTxnId,
        userId: data.userId,
        itemType: data.itemType,
        referenceId: data.referenceId,
      },
    };

    try {
      let response = await fetch(`${primaryBaseUrl}/hl/v2/payments/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${cleanApiKey}`,
        },
        body: JSON.stringify(requestPayload),
      });

      // If 401 unauthorized on primary endpoint, retry on fallback endpoint (e.g. production vs sandbox key)
      if (response.status === 401) {
        console.warn(
          `[Mayar Gateway] 401 on ${primaryBaseUrl}. Retrying on fallback ${fallbackBaseUrl}...`,
        );
        const fallbackRes = await fetch(`${fallbackBaseUrl}/hl/v2/payments/create`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${cleanApiKey}`,
          },
          body: JSON.stringify(requestPayload),
        });
        if (fallbackRes.ok) {
          response = fallbackRes;
        }
      }

      const resData = await response.json().catch(() => ({}));

      if (
        !response.ok ||
        (!resData?.data?.link && !resData?.data?.linkUrl && !resData?.data?.linkPayment)
      ) {
        const rawMsg = resData?.messages || resData?.message;
        let errorMsg = rawMsg ? (Array.isArray(rawMsg) ? rawMsg.join(", ") : String(rawMsg)) : "";
        if (response.status === 401) {
          errorMsg =
            "Unauthorized: API Key Mayar tidak valid atau tidak memiliki izin akses. Mohon periksa MAYAR_API_KEY di file .env server.";
        } else if (!errorMsg) {
          errorMsg = `Gagal membuat link pembayaran Mayar.id (HTTP ${response.status})`;
        }
        return { success: false, error: `[Mayar Gateway Error] ${errorMsg}` };
      }

      const mayarPaymentId = resData.data.id || "";
      const mayarPaymentUrl =
        resData.data.link || resData.data.linkPayment || resData.data.linkUrl || "";

      return {
        success: true,
        tempTxnId,
        mayarPaymentId,
        mayarPaymentUrl,
      };
    } catch (err: any) {
      console.error("[Mayar Server Payment Error]", err);
      return {
        success: false,
        error: `[Mayar Gateway Error] Gagal terhubung ke layanan Mayar: ${err?.message || "Network Error"}`,
      };
    }
  });

/**
 * Server Function: Verify Mayar Payment Status directly from Mayar API on server
 */
export const verifyMayarTransactionServerFn = createServerFn({ method: "POST" })
  .validator((data: { mayarPaymentId: string }) => data)
  .handler(async ({ data }) => {
    if (!data.mayarPaymentId) return { isPaid: false, error: "No payment ID" };

    const cleanApiKey = getMayarApiKey();
    if (!cleanApiKey) return { isPaid: false, error: "Missing API Key" };

    const primaryBaseUrl = getMayarApiBaseUrl();
    const fallbackBaseUrl = primaryBaseUrl.includes("mayar.id")
      ? "https://api.mayar.club"
      : "https://api.mayar.id";

    try {
      let checkRes = await fetch(`${primaryBaseUrl}/hl/v2/payments/${data.mayarPaymentId}`, {
        headers: { Authorization: `Bearer ${cleanApiKey}` },
      });

      if (checkRes.status === 401) {
        const fallbackRes = await fetch(
          `${fallbackBaseUrl}/hl/v2/payments/${data.mayarPaymentId}`,
          {
            headers: { Authorization: `Bearer ${cleanApiKey}` },
          },
        );
        if (fallbackRes.ok) {
          checkRes = fallbackRes;
        }
      }

      if (!checkRes.ok) {
        return { isPaid: false, status: checkRes.statusText };
      }

      const checkData = await checkRes.json();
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
      const hasPaidTxn =
        Array.isArray(checkData?.data?.transactions) &&
        checkData.data.transactions.some((t: any) =>
          ["paid", "success", "successful", "settlement", "completed", "lunas", "done"].includes(
            (t.status || "").toLowerCase(),
          ),
        );

      const isPaid =
        isPaidFlag ||
        hasPaidTxn ||
        [
          "paid",
          "success",
          "successful",
          "completed",
          "settlement",
          "lunas",
          "done",
          "closed",
        ].includes(statusCandidate);

      return { isPaid, status: statusCandidate, data: checkData };
    } catch (e: any) {
      return { isPaid: false, error: e?.message };
    }
  });

export async function createMayarTransaction(params: CreatePaymentParams) {
  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:8080";
  const serverRes = await createMayarPaymentLinkServerFn({
    data: {
      ...params,
      redirectOrigin: origin,
    },
  });

  if (!serverRes.success || !serverRes.mayarPaymentUrl) {
    throw new Error(serverRes.error || "[Mayar Gateway Error] Gagal memproses transaksi Mayar.");
  }

  const { tempTxnId, mayarPaymentId, mayarPaymentUrl } = serverRes;

  // Insert complete transaction record WITH mayar_payment_url immediately in database
  let txnData: any = null;

  const primaryPayload: any = {
    user_id: params.userId,
    item_type: params.itemType,
    reference_id: params.referenceId,
    amount: params.amount,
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
    console.warn(
      "DB insert with primary payload failed, retrying without mayar_payment_id:",
      error,
    );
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
    let localList: any[] = [];
    const localTxStr = localStorage.getItem("batin_pulih_transactions");
    if (localTxStr) {
      try {
        localList = JSON.parse(localTxStr);
      } catch (e) {
        console.warn("Failed to parse local transactions:", e);
      }
    }
    const newTxRecord = {
      id: finalTxnId,
      user_id: params.userId,
      item_type: params.itemType,
      reference_id: params.referenceId,
      amount: params.amount,
      payment_gateway: "mayar",
      mayar_payment_id: mayarPaymentId,
      mayar_payment_url: mayarPaymentUrl,
      status: "pending",
      created_at: new Date().toISOString(),
    };
    localStorage.setItem("batin_pulih_transactions", JSON.stringify([newTxRecord, ...localList]));
  } catch (e) {
    console.error(e);
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("batin_pulih_user_history_updated"));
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
    const isLegacyPremium = currentProfile.membership_status === "premium";

    // If already free tier AND membership_status is not premium, clean up any lingering expiry dates
    if (currentTier === "free" && !isLegacyPremium) {
      if (currentProfile.tier_expires_at || currentProfile.membership_expires_at) {
        await supabase
          .from("profiles")
          .update({
            tier_expires_at: null,
            membership_expires_at: null,
          })
          .eq("id", userId);
      }
      return false;
    }

    const expiresAt = currentProfile.tier_expires_at || currentProfile.membership_expires_at;

    // If user is on a paid tier but has no expiry date set, demote to free
    if (!expiresAt) {
      console.log(
        `[checkAndExpireUserMembership] User ${userId} paid tier (${currentTier}) missing expiry date. Resetting to free.`,
      );
      const { error } = await supabase
        .from("profiles")
        .update({
          tier_plan: "free",
          membership_status: "free",
          tier_expires_at: null,
          membership_expires_at: null,
        })
        .eq("id", userId);

      if (!error && typeof window !== "undefined") {
        window.dispatchEvent(new Event("batin_pulih_membership_updated"));
      }
      return !error;
    }

    const isExpired = new Date(expiresAt) <= new Date();
    if (!isExpired) return false; // Still active

    // Membership has expired — reset to free plan
    console.log(
      `[checkAndExpireUserMembership] User ${userId} membership expired (was ${currentTier}, expired ${expiresAt}). Resetting to free.`,
    );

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
      window.dispatchEvent(new Event("batin_pulih_membership_updated"));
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
  options?: { isNewPayment?: boolean; forceRecalculate?: boolean },
) {
  if (!txn || !txn.user_id) return;

  if (txn.item_type === "membership" && txn.reference_id) {
    const rawTier = (txn.reference_id || "premium").trim().toLowerCase();

    // 1. Query plan duration strictly from tier mapping, DEFAULT_PLANS, or membership_plans table
    let durationDays = 30;
    if (rawTier === "starter") {
      durationDays = 7;
    } else if (rawTier === "basic") {
      durationDays = 14;
    } else if (rawTier === "premium") {
      durationDays = 30;
    } else {
      const foundDefault = DEFAULT_PLANS.find((p) => p.id.toLowerCase() === rawTier);
      if (foundDefault?.duration_days && foundDefault.duration_days > 0) {
        durationDays = foundDefault.duration_days;
      }
    }

    try {
      const { data: plan } = await supabase
        .from("membership_plans")
        .select("duration_days")
        .eq("id", rawTier)
        .maybeSingle();

      if (plan?.duration_days && plan.duration_days > 0) {
        durationDays = plan.duration_days;
      }
    } catch (e) {
      console.warn("Error querying membership_plans duration:", e);
    }

    // 2. Determine base date for expiration calculation:
    // Anchor fresh from paid_at / created_at / NOW when upgrading or when forceRecalculate is true.
    const paidAtDate = txn.paid_at
      ? new Date(txn.paid_at)
      : txn.created_at
        ? new Date(txn.created_at)
        : new Date();
    let baseDate = paidAtDate;

    if (!options?.forceRecalculate) {
      try {
        const { data: currentProfile } = await supabase
          .from("profiles")
          .select("tier_expires_at, membership_expires_at, tier_plan")
          .eq("id", txn.user_id)
          .maybeSingle();

        const existingExpStr =
          currentProfile?.tier_expires_at || currentProfile?.membership_expires_at;
        const currentTier = (currentProfile?.tier_plan || "").toLowerCase();

        if (existingExpStr) {
          const existingExp = new Date(existingExpStr);
          // Existing expiry reasonableness test: must not exceed (paidAtDate + 1.5 * durationDays)
          const maxAllowedExistingExpMs =
            paidAtDate.getTime() + Math.ceil(durationDays * 1.5) * 24 * 60 * 60 * 1000;
          const isReasonableDate = existingExp.getTime() <= maxAllowedExistingExpMs;

          // Extend (renew) ONLY if:
          // 1) NOT a fresh upgrade payment (isNewPayment is false)
          // 2) User is active on SAME tier (rawTier === currentTier)
          // 3) existingExp > NOW
          // 4) existingExp is within reasonable range
          if (
            !options?.isNewPayment &&
            existingExp > new Date() &&
            currentTier === rawTier &&
            existingExp > paidAtDate &&
            isReasonableDate
          ) {
            baseDate = existingExp;
            console.log(
              `[activateUserTierAndMembership] Renewing same tier (${rawTier}): extending from ${existingExpStr}`,
            );
          } else {
            baseDate = paidAtDate;
            console.log(
              `[activateUserTierAndMembership] Upgrading/activating tier (${rawTier}): fresh start from ${paidAtDate.toISOString()}`,
            );
          }
        }
      } catch (e) {
        console.warn("Could not check existing profile expiration:", e);
      }
    } else {
      console.log(
        `[activateUserTierAndMembership] Force recalculating tier (${rawTier}) fresh from ${paidAtDate.toISOString()}`,
      );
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
      console.log(
        `[activateUserTierAndMembership] User ${txn.user_id} activated ${rawTier} until ${expiresAt.toISOString()} (duration: ${durationDays} days from ${baseDate.toISOString()})`,
      );
    }

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("batin_pulih_membership_updated"));
      window.dispatchEvent(new Event("batin_pulih_user_history_updated"));
    }
  } else if (txn.item_type === "consultation_1on1" && txn.reference_id) {
    await supabase
      .from("consultation_bookings")
      .update({ payment_status: "paid" })
      .eq("id", txn.reference_id);

    try {
      const localStr = localStorage.getItem("batin_pulih_consultation_bookings");
      if (localStr) {
        const parsed = JSON.parse(localStr);
        if (Array.isArray(parsed)) {
          const updated = parsed.map((b: any) =>
            b.id === txn.reference_id || b.id === `bk_${txn.reference_id}`
              ? { ...b, payment_status: "paid" }
              : b,
          );
          localStorage.setItem("batin_pulih_consultation_bookings", JSON.stringify(updated));
        }
      }
    } catch (e) {
      console.error(e);
    }

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("batin_pulih_user_history_updated"));
    }
  }
}

/**
 * Synchronize user profile and consultation bookings with their latest paid transaction.
 * Supports all payment channels: QRIS, Bank Transfer (BCA, Mandiri, BRI, BNI), E-Wallets (Dana, GoPay, ShopeePay).
 * Also automatically downgrades expired memberships to free plan and auto-corrects out-of-sync dates.
 */
export async function syncLatestUserMembership(userId: string): Promise<boolean> {
  if (!userId) return false;

  let anyUpdated = false;
  try {
    // 0. First: check and expire any expired membership — downgrade to free if needed
    await checkAndExpireUserMembership(userId);

    // 1. Collect pending transactions for this user from BOTH Supabase and localStorage
    const pendingIds = new Set<string>();

    const { data: dbPendingTxns } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", userId)
      .eq("status", "pending")
      .order("created_at", { ascending: false })
      .limit(10);

    if (dbPendingTxns) {
      for (const pTx of dbPendingTxns) {
        if (pTx.id) pendingIds.add(pTx.id);
        if ((pTx as any).mayar_payment_id) pendingIds.add((pTx as any).mayar_payment_id);
      }
    }

    try {
      const localTxStr =
        typeof window !== "undefined" ? localStorage.getItem("batin_pulih_transactions") : null;
      if (localTxStr) {
        const parsed = JSON.parse(localTxStr);
        if (Array.isArray(parsed)) {
          for (const lTx of parsed) {
            if (lTx.user_id === userId && lTx.status === "pending") {
              if (lTx.id) pendingIds.add(lTx.id);
              if (lTx.mayar_payment_id) pendingIds.add(lTx.mayar_payment_id);
              if (lTx.tempTxnId) pendingIds.add(lTx.tempTxnId);
            }
          }
        }
      }
    } catch (e) {
      console.warn("Local storage parse error in sync:", e);
    }

    // Verify all pending transactions with Mayar API
    for (const targetId of pendingIds) {
      const updated = await validateAndCompleteMayarTransaction(targetId, { forceCheck: true });
      if (updated && updated.status === "paid") {
        anyUpdated = true;
      }
    }

    // 2. Fetch current profile state
    const { data: currentProfile } = await supabase
      .from("profiles")
      .select("tier_plan, tier_expires_at, membership_expires_at, membership_status")
      .eq("id", userId)
      .maybeSingle();

    const existingExpStr = currentProfile?.tier_expires_at || currentProfile?.membership_expires_at;
    const existingTier = (currentProfile?.tier_plan || "free").toLowerCase();

    // If profile tier is active ('starter', 'basic', 'premium') but there is a pending transaction for that tier,
    // mark that pending transaction as paid so user & admin history show PAID/Lunas.
    if (existingTier !== "free" && dbPendingTxns && dbPendingTxns.length > 0) {
      const matchingPending = dbPendingTxns.find(
        (t) => (t.reference_id || "").toLowerCase() === existingTier,
      );
      if (matchingPending) {
        const paidAt = matchingPending.created_at || new Date().toISOString();
        await supabase
          .from("transactions")
          .update({ status: "paid", paid_at: paidAt })
          .eq("id", matchingPending.id);

        try {
          const localTxStr =
            typeof window !== "undefined" ? localStorage.getItem("batin_pulih_transactions") : null;
          if (localTxStr) {
            const parsed = JSON.parse(localTxStr);
            if (Array.isArray(parsed)) {
              const updated = parsed.map((t: any) =>
                t.id === matchingPending.id ? { ...t, status: "paid", paid_at: paidAt } : t,
              );
              localStorage.setItem("batin_pulih_transactions", JSON.stringify(updated));
            }
          }
        } catch {}

        anyUpdated = true;
      }
    }

    // Fetch latest paid membership transaction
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
      const txTier = (latestPaidTx.reference_id || "").toLowerCase();

      let planDurationDays = 30;
      if (txTier === "starter") {
        planDurationDays = 7;
      } else if (txTier === "basic") {
        planDurationDays = 14;
      } else if (txTier === "premium") {
        planDurationDays = 30;
      } else {
        const foundDefault = DEFAULT_PLANS.find((p) => p.id.toLowerCase() === txTier);
        if (foundDefault?.duration_days) {
          planDurationDays = foundDefault.duration_days;
        }
      }

      try {
        const { data: planRow } = await supabase
          .from("membership_plans")
          .select("duration_days")
          .eq("id", txTier)
          .maybeSingle();
        if (planRow?.duration_days && planRow.duration_days > 0) {
          planDurationDays = planRow.duration_days;
        }
      } catch {}

      const paidAtTime = latestPaidTx.paid_at
        ? new Date(latestPaidTx.paid_at).getTime()
        : latestPaidTx.created_at
          ? new Date(latestPaidTx.created_at).getTime()
          : Date.now();

      // Calculated expiration timestamp for this paid transaction
      const txExpiryTime = paidAtTime + planDurationDays * 24 * 60 * 60 * 1000;
      const isTxExpired = txExpiryTime <= Date.now();

      if (!isTxExpired) {
        // Transaction is STILL VALID and active! Check if profile expiration date matches exact expected expiry.
        const expectedExpIso = new Date(txExpiryTime).toISOString();
        const existingExpTime = existingExpStr ? new Date(existingExpStr).getTime() : 0;

        // If profile exp date is wrong (differs by > 1 day from expected txExpiryTime) or tier mismatch:
        const isExpMismatch = Math.abs(existingExpTime - txExpiryTime) > 24 * 60 * 60 * 1000;
        const isTierMismatch = existingTier !== txTier;
        const isFreeStatus = currentProfile?.membership_status === "free";

        if (isTierMismatch || isFreeStatus || isExpMismatch || !existingExpStr) {
          console.log(
            `[syncLatestUserMembership] Syncing user profile with active paid transaction (${txTier}, duration: ${planDurationDays}d, expected exp: ${expectedExpIso}).`,
          );
          await activateUserTierAndMembership(latestPaidTx, {
            isNewPayment: true,
            forceRecalculate: true,
          });
          anyUpdated = true;
        }
      } else {
        // Latest paid transaction has EXPIRED! Ensure user profile is demoted to free plan
        console.log(
          `[syncLatestUserMembership] Latest paid transaction (${txTier}) for user ${userId} expired on ${new Date(txExpiryTime).toISOString()}. Ensuring demotion to free plan.`,
        );
        const expired = await checkAndExpireUserMembership(userId);
        if (expired) anyUpdated = true;
      }
    } else if (existingTier !== "free") {
      // If user profile is active on paid tier (starter/basic/premium) but has no paid transaction,
      // verify that tier_expires_at corresponds to exact duration from created/updated date.
      let planDurationDays = existingTier === "starter" ? 7 : existingTier === "basic" ? 14 : 30;
      const existingExpTime = existingExpStr ? new Date(existingExpStr).getTime() : 0;
      const nowTime = Date.now();

      // If expiry is > (nowTime + planDurationDays + 1 day), fix it!
      const maxAllowedExpTime = nowTime + (planDurationDays + 1) * 24 * 60 * 60 * 1000;
      if (existingExpTime > maxAllowedExpTime || !existingExpStr) {
        const freshExpIso = new Date(
          nowTime + planDurationDays * 24 * 60 * 60 * 1000,
        ).toISOString();
        console.log(
          `[syncLatestUserMembership] Auto-repairing corrupted expiry for tier ${existingTier}: setting to ${freshExpIso} (${planDurationDays} days).`,
        );
        await supabase
          .from("profiles")
          .update({
            tier_expires_at: freshExpIso,
            membership_expires_at: freshExpIso,
            membership_status: "premium",
          })
          .eq("id", userId);
        anyUpdated = true;
      }
    }
  } catch (err) {
    console.warn("Gagal menyelaraskan membership pengguna:", err);
  }

  return anyUpdated;
}

export async function validateAndCompleteMayarTransaction(
  txId: string,
  options?: { forceCheck?: boolean; forceUrlSuccess?: boolean },
) {
  if (!txId) return null;

  try {
    // 1. Fetch transaction record from Supabase by UUID id OR mayar_payment_id
    let txn: any = null;
    const { data: dbTxn } = await supabase
      .from("transactions")
      .select("*")
      .or(`id.eq.${txId},mayar_payment_id.eq.${txId}`)
      .maybeSingle();

    txn = dbTxn;

    // Fallback: check localStorage
    if (!txn) {
      try {
        const localTxStr =
          typeof window !== "undefined" ? localStorage.getItem("batin_pulih_transactions") : null;
        if (localTxStr) {
          const parsed = JSON.parse(localTxStr);
          txn =
            parsed.find(
              (t: any) => t.id === txId || t.mayar_payment_id === txId || t.tempTxnId === txId,
            ) || null;
        }
      } catch (e) {
        console.warn(e);
      }
    }

    // Determine target Mayar payment ID to check with Mayar API
    const targetMayarPaymentId =
      (txn as any)?.mayar_payment_id || (txId.startsWith("tx_") ? "" : txId);

    // If transaction is ALREADY marked paid in DB, ensure profile tier is activated!
    if (txn && txn.status === "paid") {
      await activateUserTierAndMembership(txn);
      return txn;
    }

    // 2. Check payment status strictly via Mayar API server function
    let isMayarVerifiedPaid = false;
    let mayarPayload: any = null;

    if (targetMayarPaymentId) {
      try {
        const serverCheck = await verifyMayarTransactionServerFn({
          data: { mayarPaymentId: targetMayarPaymentId },
        });
        if (serverCheck.isPaid) {
          isMayarVerifiedPaid = true;
          mayarPayload = serverCheck.data;
        }
      } catch (checkErr) {
        console.warn("Gagal mengecek status ke API Mayar via server:", checkErr);
      }
    }

    if (!isMayarVerifiedPaid && (!txn || txn.status !== "paid")) {
      console.warn("Pembayaran belum terkonfirmasi Lunas oleh Mayar.id");
      return null;
    }

    const paidAt = new Date().toISOString();

    // Extract extraData from Mayar response if available
    let extraData: any = {};
    if (mayarPayload?.data?.transactions && Array.isArray(mayarPayload.data.transactions)) {
      const firstTx = mayarPayload.data.transactions[0];
      if (firstTx?.extraData) {
        try {
          extraData =
            typeof firstTx.extraData === "string"
              ? JSON.parse(firstTx.extraData)
              : firstTx.extraData;
        } catch {}
      }
    }

    // Ensure we have a valid txn object to activate tier
    if (!txn) {
      txn = {
        user_id: extraData.userId || "",
        item_type: extraData.itemType || "membership",
        reference_id: extraData.referenceId || "basic",
        amount: mayarPayload?.data?.amount || 0,
        mayar_payment_id: targetMayarPaymentId,
        status: "paid",
        paid_at: paidAt,
      };
    } else {
      txn.status = "paid";
      txn.paid_at = paidAt;
    }

    // 3. Mark transaction status as paid in DB (or upsert if missing)
    if (txn.user_id) {
      const updatePayload: any = {
        status: "paid",
        paid_at: paidAt,
      };
      if (targetMayarPaymentId) {
        updatePayload.mayar_payment_id = targetMayarPaymentId;
      }

      if (txn.id) {
        await supabase.from("transactions").update(updatePayload).eq("id", txn.id);
      } else {
        const insertObj: any = {
          user_id: txn.user_id,
          item_type: txn.item_type,
          reference_id: txn.reference_id,
          amount: txn.amount || 1000,
          payment_gateway: "mayar",
          status: "paid",
          paid_at: paidAt,
        };
        if (targetMayarPaymentId) insertObj.mayar_payment_id = targetMayarPaymentId;

        const { data: upsertedTx } = await supabase
          .from("transactions")
          .upsert(insertObj)
          .select("*")
          .maybeSingle();

        if (upsertedTx) txn = upsertedTx;
      }
    }

    // 4. Upgrade user profile & activate tier (new payment = isNewPayment: true)
    await activateUserTierAndMembership(txn, { isNewPayment: true, forceRecalculate: true });

    // Notify payment success ONCE if not already notified
    const txIdentifier = txn.id || targetMayarPaymentId || txId;
    if (txIdentifier) {
      const msg =
        txn.item_type === "consultation_1on1"
          ? "✅ Pembayaran Konsultasi Privat berhasil! Tim Batin Pulih akan menghubungi kamu via WhatsApp."
          : "🎉 Pembayaran Berhasil Terkonfirmasi! Status membership kamu telah aktif.";
      notifyPaymentSuccessOnce(txIdentifier, msg);
    }

    // 5. Update local storage transaction cache
    try {
      const localTxStr =
        typeof window !== "undefined" ? localStorage.getItem("batin_pulih_transactions") : null;
      if (localTxStr) {
        const parsed = JSON.parse(localTxStr);
        if (Array.isArray(parsed)) {
          const updated = parsed.map((t: any) =>
            t.id === txId || t.mayar_payment_id === targetMayarPaymentId || t.tempTxnId === txId
              ? { ...t, status: "paid", paid_at: paidAt }
              : t,
          );
          localStorage.setItem("batin_pulih_transactions", JSON.stringify(updated));
        }
      }
    } catch (e) {
      console.error(e);
    }

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("batin_pulih_user_history_updated"));
      window.dispatchEvent(new Event("batin_pulih_membership_updated"));
    }

    return txn;
  } catch (err) {
    console.error("Gagal melakukan verifikasi transaksi Mayar:", err);
    return null;
  }
}

/**
 * Global audit & sync helper: Scans all users in the system to ensure their membership tier,
 * transaction status, and expiration dates are accurately calculated and synchronized.
 */
export async function syncAndRepairAllUsersMembership(): Promise<number> {
  try {
    const { data: users, error } = await supabase.from("profiles").select("id");
    if (error || !users) return 0;

    let count = 0;
    for (const u of users) {
      if (u?.id) {
        const updated = await syncLatestUserMembership(u.id);
        if (updated) count++;
      }
    }
    return count;
  } catch (e) {
    console.warn("Error running syncAndRepairAllUsersMembership:", e);
    return 0;
  }
}
