//#region node_modules/.nitro/vite/services/ssr/assets/__23tanstack-start-server-fn-resolver-BFNrqxIG.js
var manifest = {
	"4bcb8e7971d2c8dbcb83e8df8ac38fe75d23a9dd5f9d773baee697cd0bcb9565": {
		functionName: "verifyMayarTransactionServerFn_createServerFn_handler",
		importer: () => import("./_ssr/mayar-v2Eowyll.mjs")
	},
	"816a6ebc294593eb1170359cdb2940c1cbadb487456f31d25de4e7f0e9dab969": {
		functionName: "processMayarWebhookServerFn_createServerFn_handler",
		importer: () => import("./_ssr/mayar-DTrus8ML.mjs")
	},
	"d8d90655d3137d76a4723ffa3ae4d2c2a92f1b550373c2929a2070a58fa3f06f": {
		functionName: "createMayarPaymentLinkServerFn_createServerFn_handler",
		importer: () => import("./_ssr/mayar-v2Eowyll.mjs")
	}
};
async function getServerFnById(id, access) {
	const serverFnInfo = manifest[id];
	if (!serverFnInfo) throw new Error("Server function info not found for " + id);
	const fnModule = serverFnInfo.module ?? await serverFnInfo.importer();
	if (!fnModule) throw new Error("Server function module not resolved for " + id);
	const action = fnModule[serverFnInfo.functionName];
	if (!action) throw new Error("Server function module export not resolved for serverFn ID: " + id);
	return action;
}
//#endregion
export { getServerFnById as t };
