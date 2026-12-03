import { illustrate, mountPainting } from "../../public/scene-art.js";
import { requestExpandedMode, context } from "@devvit/web/client";
import { getDispatch, pacificDayKey } from "../../public/story.js";

function refreshPreview() {
  const today = pacificDayKey();
  const stored = context?.postData?.dayKey;
  const key = typeof stored === "string" && /^\d{4}-\d{2}-\d{2}$/.test(stored) && Number.isFinite(Date.parse(stored)) && new Date(stored).toISOString().slice(0,10) === stored && stored <= today ? stored : today;
  const quest = getDispatch(key);
  const backdrop=document.getElementById("splash-landscape");
  if(backdrop.dataset.quest!==quest.id){const vector=illustrate(quest.id,1);backdrop.replaceChildren(vector);mountPainting(backdrop,vector,quest.id,["cover"]);backdrop.dataset.quest=quest.id;}
  document.getElementById("day-label").textContent = key;
  document.getElementById("quest-icon").textContent = quest.icon;
  document.getElementById("quest-name").textContent = quest.title;
  document.getElementById("quest-detail").textContent = quest.introduction;
  document.getElementById("launch").textContent = key !== today ? "VIEW ARCHIVED DISPATCH ↗" : "BEGIN EXPEDITION ↗";
  document.getElementById("edition-status").textContent = key !== today ? "PAST EDITION · DISCUSSION REMAINS OPEN" : "TODAY’S SHARED QUEST · YOUR CHOICES, YOUR ENDING";
}
document.getElementById("launch").addEventListener("click", (event) => {
  try {
    requestExpandedMode(event, "game", { title: "The Unreliable Map" });
  } catch (error) {
    const message = document.getElementById("launch-error");
    message.hidden = false;
    message.textContent = "Expanded mode unavailable here. Open the full game in your browser.";
    // Outside Reddit, keep the locally hosted preview useful.
    if (window.top === window.self) window.location.assign("./index.html");
    console.error("Could not enter expanded mode:", error);
  }
});
refreshPreview();
window.addEventListener("focus", refreshPreview);
document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshPreview(); });
