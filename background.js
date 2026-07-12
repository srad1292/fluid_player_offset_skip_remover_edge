chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (!msg || msg.type !== 'removed') return;
    const count = Number(msg.count) || 0;

    // Update all-time total
    if (count > 0) {
        chrome.storage.local.get({ totalRemoved: 0 }, (data) => {
            const newTotal = (data.totalRemoved || 0) + count;
            chrome.storage.local.set({ totalRemoved: newTotal });
        });
    }

    // Update badge for the originating tab (shows removed on current page)
    try {
        const tabId = sender && sender.tab && sender.tab.id;
        if (typeof tabId === 'number') {
            const text = count > 0 ? String(count) : '';
            chrome.action.setBadgeBackgroundColor({ color: '#336dab', tabId });
            chrome.action.setBadgeText({ text, tabId });
        }
    } catch (e) {
        // ignore
    }
});

// Clear badge when the tab starts navigating (new page)
chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
    if (changeInfo && changeInfo.status === 'loading') {
        chrome.action.setBadgeText({ text: '', tabId });
    }
});

// Clear badge when switching tabs (so badge reflects current page)
chrome.tabs.onActivated.addListener((activeInfo) => {
    if (activeInfo && typeof activeInfo.tabId === 'number') {
        chrome.action.setBadgeText({ text: '', tabId: activeInfo.tabId });
    }
});
