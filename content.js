(function () {
	const LOG_PREFIX = "[WistiaDownloader/content]";
	const SCRIPT_ID = "wistia-downloader-injected-script";

	function isTopFrame() {
		try {
			return window.top === window;
		} catch (_) {
			return false;
		}
	}

	function logInfo(...args) { /* no-op */ }
	function logWarn(...args) { /* no-op */ }
	function logError(...args) { /* no-op */ }

	function inject() {
		try {
			if (document.getElementById(SCRIPT_ID)) {
				logInfo("already injected, skipping", { url: location.href, top: isTopFrame() });
				return;
			}
			const s = document.createElement("script");
			s.id = SCRIPT_ID;
			s.src = chrome.runtime.getURL("injected.js");
			s.type = "text/javascript";
			s.onload = function () {
				try {
					this.parentNode && this.parentNode.removeChild(this);
				} catch (e) {
					logWarn("failed to remove injected tag", e);
				}
			};
			(document.documentElement || document.head || document.body).appendChild(s);
		} catch (err) {
			logError("inject error", err);
		}
	}

	// Try immediately and also on DOM ready
	try {
		inject();
	} catch (_) {}

	if (document.readyState === "loading") {
		try {
			document.addEventListener("DOMContentLoaded", inject, { once: true });
		} catch (e) {
			logWarn("DOMContentLoaded listener failed", e);
		}
	}

	// Fallback: observe for documentElement if missing at document_start
	try {
		if (!document.documentElement) {
			const obs = new MutationObserver(() => {
				if (document.documentElement) {
					try { inject(); } catch (_) {}
					try { obs.disconnect(); } catch (_) {}
				}
			});
			obs.observe(document, { childList: true, subtree: true });
			setTimeout(() => { try { obs.disconnect(); } catch (_) {} }, 5000);
		}
	} catch (_) {}

	// Relay download requests from injected script to background for saving
	try {
		window.addEventListener("message", (evt) => {
			try {
				if (evt.source !== window) return;
				const data = evt.data;
				if (!data || data.source !== "wistia-downloader" || data.type !== "download") return;
				const url = data.url;
				const filename = "video.mp4"; // enforce .mp4 name as requested
				chrome.runtime.sendMessage({ type: "wistia-download", url, filename });
			} catch (_) {}
		});
	} catch (_) {}
})();


