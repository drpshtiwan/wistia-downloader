(function () {
	const LOG_PREFIX = "[WistiaDownloader/injected]";
	const TARGET_PREFIX = "https://fast.wistia.com/embed/medias/";
	const BUTTON_ID = "wistia-downloader-open-original";
	let wistiaOriginalUrl = null;
	let wistiaOriginalName = null;

	function ensureOpenButton(name) {
		try {
			let btn = document.getElementById(BUTTON_ID);
			if (!btn) {
				btn = document.createElement("button");
				btn.id = BUTTON_ID;
				btn.type = "button";
				btn.textContent = "Save Wistia Original";
				btn.style.cssText = "position:fixed;bottom:16px;right:16px;z-index:2147483647;padding:8px 12px;background:#2949E5;color:#fff;border:none;border-radius:6px;font:600 12px/1.1 system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,0.25);opacity:0.92;";
				btn.addEventListener("mouseenter", () => { btn.style.opacity = "1"; });
				btn.addEventListener("mouseleave", () => { btn.style.opacity = "0.92"; });
				btn.addEventListener("click", () => {
					try {
						if (!wistiaOriginalUrl) return;
						const filename = "video.mp4";
						window.postMessage({ source: "wistia-downloader", type: "download", url: wistiaOriginalUrl, filename }, "*");
					} catch (_) {}
				});
				(document.body || document.documentElement).appendChild(btn);
			}
			if (name) btn.title = name;
			btn.style.display = wistiaOriginalUrl ? "inline-block" : "none";
		} catch (_) {}
	}

	function setOriginalUrlAndShow(url, name) {
		try {
			wistiaOriginalUrl = url;
			wistiaOriginalName = name || null;
			ensureOpenButton(name);
		} catch (_) {}
	}

	function log() {}
	function warn() {}
	function error() {}

	function logOriginalAssetFromJson(data) {
		try {
			const media = data && data.media;
			if (!media || !Array.isArray(media.assets)) {
				return;
			}
			const original = media.assets.find(
				(a) => a && a.type === "original" && a.url
			);
			if (original) {
				const name = media.name || media.hashedId || "";
				const url = original.url;
				// Emit exactly the requested log format
				console.log(`${LOG_PREFIX} logged original asset {name: '${name}', url: '${url}'}`);
				setOriginalUrlAndShow(url, name);
			}
		} catch (_) {}
	}

	log("installed in main world", { url: location.href });

	// Hook fetch
	try {
		const originalFetch = window.fetch;
		if (typeof originalFetch === "function") {
			window.fetch = function (...args) {
				let reqUrl = undefined;
				try {
					const req = args[0];
					reqUrl = typeof req === "string" ? req : req && req.url;
				} catch (_) {}

				const isTarget = typeof reqUrl === "string" && reqUrl.startsWith(TARGET_PREFIX);
				const p = originalFetch.apply(this, args);
				if (!isTarget) return p;

				return p.then((resp) => {
					try {
						resp
							.clone()
							.text()
							.then((txt) => {
								try {
									const data = JSON.parse(txt);
									logOriginalAssetFromJson(data);
								} catch (_) {}
							})
							.catch(() => {});
					} catch (_) {}
					return resp;
				});
			};
		}
	} catch (_) {}

	// Hook XHR
	try {
		const originalOpen = XMLHttpRequest.prototype.open;
		const originalSend = XMLHttpRequest.prototype.send;

		XMLHttpRequest.prototype.open = function (method, url, ...rest) {
			try {
				this.__wistia_url = url;
			} catch (_) {}
			return originalOpen.call(this, method, url, ...rest);
		};

		XMLHttpRequest.prototype.send = function (...args) {
			try {
				this.addEventListener("load", () => {
					try {
						const url = this.__wistia_url;
						const isTarget = typeof url === "string" && url.startsWith(TARGET_PREFIX);
						if (isTarget) {
							try {
								const text = this.responseText;
								const data = JSON.parse(text);
								logOriginalAssetFromJson(data);
							} catch (_) {}
						}
					} catch (_) {}
				});
			} catch (_) {}
			return originalSend.apply(this, args);
		};
	} catch (_) {}
})();


