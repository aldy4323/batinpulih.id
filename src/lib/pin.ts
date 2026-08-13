export async function hashPin(pin: string): Promise<string> {
  if (typeof window !== "undefined" && window.crypto && window.crypto.subtle) {
    try {
      const data = new TextEncoder().encode(`teman-pulih::${pin}`);
      const digest = await crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    } catch {
      // Fall through to fallback hash if crypto.subtle throws
    }
  }
  let hash = 0;
  const str = `teman-pulih::${pin}`;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return `pin_fallback_${Math.abs(hash)}`;
}

export const PIN_SESSION_KEY = "tp_pin_unlocked";
