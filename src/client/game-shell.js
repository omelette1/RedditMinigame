import { exitExpandedMode, getWebViewMode, navigateTo } from "@devvit/web/client";

const exit = document.getElementById("exit-expedition");
const bar = document.getElementById("expanded-controls");
const status = document.getElementById("exit-status");
function syncMode() {
  try { bar.hidden = getWebViewMode() !== "expanded"; }
  catch { bar.hidden = true; }
}
exit.addEventListener("click", (event) => {
  try {
    const result = exitExpandedMode(event);
    Promise.resolve(result).catch(() => { status.textContent = "Use Reddit’s close button to return to the post."; });
  } catch { status.textContent = "Use Reddit’s close button to return to the post."; }
});
syncMode();
window.addEventListener("focus", syncMode);

// Keep Reddit navigation on the official client bridge and require a click.
document.addEventListener("click", (event) => {
  const target = event.target.closest?.("[data-reddit-destination]");
  if (!target) return;
  try { const dest = new URL(target.dataset.redditDestination);
    if (dest.protocol !== "https:" || !["www.reddit.com","reddit.com"].includes(dest.hostname)) return;
    event.preventDefault();
    navigateTo(dest.href);
  } catch { status.textContent = "Unable to open the Reddit post. Return using Reddit’s navigation."; }
});
