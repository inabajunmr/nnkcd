const OFFSCREEN_URL = "offscreen.html";
let creatingOffscreen = null;

async function ensureOffscreenDocument() {
  if (await chrome.offscreen.hasDocument()) return;
  if (creatingOffscreen) {
    await creatingOffscreen;
    return;
  }

  creatingOffscreen = chrome.offscreen.createDocument({
    url: OFFSCREEN_URL,
    reasons: [chrome.offscreen.Reason.CLIPBOARD],
    justification: "Write code query parameter to the clipboard."
  });

  try {
    await creatingOffscreen;
  } finally {
    creatingOffscreen = null;
  }
}

function extractCodeParam(url) {
  try {
    const parsed = new URL(url);
    return parsed.searchParams.get("code");
  } catch {
    return null;
  }
}

async function copyToClipboard(text) {
  if (!text) return;
  await ensureOffscreenDocument();
  chrome.runtime.sendMessage({ type: "COPY_TO_CLIPBOARD", text });
}

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  const url = changeInfo.url || tab.url;
  if (!url) return;
  if (changeInfo.status && changeInfo.status !== "complete" && !changeInfo.url) return;

  const code = extractCodeParam(url);
  if (code) copyToClipboard(code);
});
