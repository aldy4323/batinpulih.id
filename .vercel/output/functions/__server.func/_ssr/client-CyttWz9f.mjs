import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/client-CyttWz9f.js
function createSupabaseClient() {
	const SUPABASE_URL = "https://vqydbrjendluntnderby.supabase.co";
	const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_QoLC7hBxRpgDeyJ9DZpwMA_VfBtc5Yn";
	const safeStorage = () => {
		if (typeof window === "undefined") return void 0;
		try {
			const testKey = "__tp_test_storage__";
			window.localStorage.setItem(testKey, "1");
			window.localStorage.removeItem(testKey);
			return window.localStorage;
		} catch {
			return;
		}
	};
	const isBrowser = typeof window !== "undefined";
	return createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, { auth: {
		storage: safeStorage(),
		persistSession: isBrowser,
		autoRefreshToken: isBrowser,
		detectSessionInUrl: isBrowser
	} });
}
var _supabase;
var supabase = new Proxy({}, { get(_, prop, receiver) {
	if (!_supabase) _supabase = createSupabaseClient();
	return Reflect.get(_supabase, prop, receiver);
} });
//#endregion
export { supabase as t };
