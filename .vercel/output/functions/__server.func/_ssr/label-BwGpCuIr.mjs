import { i as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection.mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { n as cn } from "./button-DRsC1qZi.mjs";
import { t as Root } from "../_libs/radix-ui__react-label.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/label-BwGpCuIr.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Formats user passwords so simple passwords (e.g., '1234', 'mila12345', 'bismillah')
* will always satisfy Supabase Auth GoTrue password complexity requirements
* while keeping password creation extremely easy and hassle-free for users.
*/
function formatPassword(rawPassword) {
	if (!rawPassword) return rawPassword;
	if (rawPassword.endsWith("_TPulih2026!")) return rawPassword;
	return `${rawPassword}_TPulih2026!`;
}
var labelVariants = cva("text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70");
var Label = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Root, {
	ref,
	className: cn(labelVariants(), className),
	...props
}));
Label.displayName = Root.displayName;
//#endregion
export { formatPassword as n, Label as t };
