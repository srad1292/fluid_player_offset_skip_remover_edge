document.addEventListener('DOMContentLoaded', () => {
	const pageCountEl = document.getElementById('pageCount');
	const allTimeEl = document.getElementById('allTimeCount');

	function updateAllTime() {
		chrome.storage.local.get({ totalRemoved: 0 }, (data) => {
			allTimeEl.textContent = data.totalRemoved || 0;
		});
	}

	async function removeOnPageAndUpdate() {
		try {
			const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
			const tab = tabs && tabs[0];
			if (!tab || !tab.id) {
				pageCountEl.textContent = 0;
				return;
			}

			const pageCount = await new Promise((resolve) => {
				chrome.tabs.sendMessage(tab.id, { type: 'removeNow' }, (response) => {
					if (chrome.runtime.lastError) {
						resolve(0);
					} else {
						resolve((response && response.count) || 0);
					}
				});
			});

			pageCountEl.textContent = pageCount;
		} catch (e) {
			pageCountEl.textContent = 0;
		}
	}

	// Initial update: run removal on active page and show counts
	removeOnPageAndUpdate();
	updateAllTime();

	// Refresh all-time display when storage changes
	chrome.storage.onChanged.addListener((changes) => {
		if (changes.totalRemoved) {
			allTimeEl.textContent = changes.totalRemoved.newValue || 0;
		}
	});
});
