import { exitExpandedMode, getWebViewMode } from "@devvit/web/client";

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
