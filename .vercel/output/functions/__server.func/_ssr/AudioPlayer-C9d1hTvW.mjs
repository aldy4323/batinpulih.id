import { i as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection.mjs";
import { $ as LoaderCircle, l as Volume2 } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AudioPlayer-C9d1hTvW.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Parses any audio URL (Direct MP3/WAV, Google Drive, YouTube)
* and returns structured info with direct streamable links and embed URLs.
*/
function parseAudioUrl(url) {
	if (!url || typeof url !== "string") return {
		type: "direct",
		originalUrl: "",
		directUrl: ""
	};
	const cleanUrl = url.trim();
	const ytMatch = cleanUrl.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
	if (ytMatch && ytMatch[1]) {
		const videoId = ytMatch[1];
		return {
			type: "youtube",
			originalUrl: cleanUrl,
			videoId,
			directUrl: cleanUrl,
			embedUrl: `https://www.youtube.com/embed/${videoId}?autoplay=0&rel=0`
		};
	}
	const driveMatch = cleanUrl.replace(/\/FILE_ID\//i, "/").match(/(?:drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?.*id=)|docs\.google\.com\/file\/d\/|drive\.usercontent\.google\.com\/download\?id=)([a-zA-Z0-9_-]+)/);
	if (driveMatch && driveMatch[1]) {
		const fileId = driveMatch[1];
		return {
			type: "drive",
			originalUrl: cleanUrl,
			fileId,
			directUrl: `https://drive.usercontent.google.com/download?id=${fileId}&export=download`,
			embedUrl: `https://drive.google.com/file/d/${fileId}/preview`
		};
	}
	return {
		type: "direct",
		originalUrl: cleanUrl,
		directUrl: cleanUrl
	};
}
function AudioPlayer({ src, title, className = "", compact = false }) {
	const info = parseAudioUrl(src);
	if (!src || !src.trim()) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs text-muted-foreground italic",
		children: "Media belum tersedia."
	});
	if (info.type === "youtube" && info.embedUrl) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `w-full overflow-hidden rounded-2xl border border-border/80 bg-black shadow-md ${className}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `relative aspect-video w-full ${compact ? "max-h-[220px]" : ""}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
				src: `${info.embedUrl}&controls=1&modestbranding=1&rel=0&playsinline=1`,
				title: title || "Video Player",
				className: "absolute inset-0 h-full w-full border-0 rounded-2xl",
				allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
				allowFullScreen: true
			})
		})
	});
	if (info.type === "drive" && info.fileId) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleDriveAudioPlayer, {
		fileId: info.fileId,
		title,
		className,
		compact,
		embedUrl: info.embedUrl
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex items-center gap-2 ${className}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
			controls: true,
			preload: "metadata",
			src: info.directUrl,
			className: `${compact ? "h-8" : "h-9"} w-full rounded-xl`
		})]
	});
}
function GoogleDriveAudioPlayer({ fileId, title, className, compact, embedUrl }) {
	const [blobUrl, setBlobUrl] = (0, import_react.useState)(null);
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	const [isError, setIsError] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let isMounted = true;
		let activeObjectUrl = null;
		const fetchAudio = async () => {
			setIsLoading(true);
			setIsError(false);
			const driveCandidates = [
				`https://drive.usercontent.google.com/download?id=${fileId}&export=download`,
				`https://docs.google.com/uc?export=download&id=${fileId}`,
				`https://drive.google.com/uc?export=download&id=${fileId}`,
				`https://drive.google.com/uc?id=${fileId}&export=media`
			];
			for (const candidateUrl of driveCandidates) try {
				const response = await fetch(candidateUrl);
				if (response.ok) {
					const blob = await response.blob();
					if (isMounted && blob.size > 0) {
						activeObjectUrl = URL.createObjectURL(blob);
						setBlobUrl(activeObjectUrl);
						setIsLoading(false);
						return;
					}
				}
			} catch (err) {
				console.warn("Retrying next candidate for Google Drive audio ID:", fileId, err);
			}
			if (isMounted) {
				setIsLoading(false);
				setIsError(true);
			}
		};
		fetchAudio();
		return () => {
			isMounted = false;
			if (activeObjectUrl) URL.revokeObjectURL(activeObjectUrl);
		};
	}, [fileId]);
	if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex items-center gap-2 ${className}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `w-full flex items-center justify-center gap-2 rounded-xl border border-border/60 bg-muted/30 px-3 text-xs text-muted-foreground ${compact ? "h-8" : "h-9"}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Memuat audio..." })]
		})]
	});
	if (isError || !blobUrl) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex items-center gap-2 ${className}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `w-full overflow-hidden rounded-xl border border-border/70 bg-muted/40 ${compact ? "h-8" : "h-9"}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
				src: embedUrl,
				title: title || "Audio Player",
				className: "h-9 w-full border-0 rounded-xl opacity-90",
				allow: "autoplay; encrypted-media"
			})
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex items-center gap-2 ${className}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
			controls: true,
			preload: "auto",
			src: blobUrl,
			className: `${compact ? "h-8" : "h-9"} w-full rounded-xl`
		})]
	});
}
//#endregion
export { parseAudioUrl as n, AudioPlayer as t };
