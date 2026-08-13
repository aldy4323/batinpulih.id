//#region node_modules/.nitro/vite/services/ssr/assets/pin-DO8ddc0A.js
async function hashPin(pin) {
	if (typeof window !== "undefined" && window.crypto && window.crypto.subtle) try {
		const data = new TextEncoder().encode(`teman-pulih::${pin}`);
		const digest = await crypto.subtle.digest("SHA-256", data);
		return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
	} catch {}
	let hash = 0;
	const str = `teman-pulih::${pin}`;
	for (let i = 0; i < str.length; i++) {
		const char = str.charCodeAt(i);
		hash = (hash << 5) - hash + char;
		hash |= 0;
	}
	return `pin_fallback_${Math.abs(hash)}`;
}
var PIN_SESSION_KEY = "tp_pin_unlocked";
//#endregion
export { hashPin as n, PIN_SESSION_KEY as t };
