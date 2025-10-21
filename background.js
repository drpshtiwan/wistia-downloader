chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
	try {
		if (message && message.type === "wistia-download" && typeof message.url === "string") {
			const filename = typeof message.filename === "string" && message.filename.trim() ? message.filename.trim() : "video.mp4";
			chrome.downloads.download({ url: message.url, filename, saveAs: true }, (downloadId) => {
				if (chrome.runtime.lastError) {
					sendResponse({ ok: false, error: chrome.runtime.lastError.message || String(chrome.runtime.lastError) });
				} else {
					sendResponse({ ok: true, id: downloadId });
				}
			});
			return true;
		}
	} catch (e) {
		try { sendResponse({ ok: false, error: String(e) }); } catch (_) {}
	}
});


