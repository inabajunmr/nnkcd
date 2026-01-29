chrome.runtime.onMessage.addListener((message) => {
  if (!message || message.type !== "COPY_TO_CLIPBOARD") return;
  if (typeof message.text !== "string") return;
  navigator.clipboard.writeText(message.text).catch(() => {});
});
