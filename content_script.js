function removeElements() {
    const els = document.querySelectorAll('.fluid_player_skip_offset');
    const nodes = Array.from(els);
    nodes.forEach(n => n.remove());
    return nodes.length;
}

// Debounced removal for mutation observer to avoid heavy work
let removalScheduled = false;
function scheduleRemovalDebounced(delay = 150) {
    if (removalScheduled) return;
    removalScheduled = true;
    setTimeout(() => {
        try {
            const count = removeElements();
            if (count > 0) {
                chrome.runtime.sendMessage({ type: 'removed', count });
            }
        } catch (e) {
            // ignore
        }
        removalScheduled = false;
    }, delay);
}

// Observe dynamic content additions
try {
    const observer = new MutationObserver((mutations) => {
        // If any mutation adds nodes or changes subtree, schedule a removal pass
        for (const m of mutations) {
            if (m.addedNodes && m.addedNodes.length > 0) {
                scheduleRemovalDebounced();
                return;
            }
        }
    });
    observer.observe(document.documentElement || document.body, { childList: true, subtree: true });
} catch (e) {
    // ignore pages that disallow observers
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg && msg.type === 'removeNow') {
        const count = removeElements();
        chrome.runtime.sendMessage({ type: 'removed', count });
        sendResponse({ count });
        return true;
    }
});

// Run once when the script is injected / page loads
try {
    const initial = removeElements();
    if (initial > 0) {
        chrome.runtime.sendMessage({ type: 'removed', count: initial });
    }
} catch (e) {
    // ignore errors on pages that block JS
}
