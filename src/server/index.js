import { createServer, getServerPort, reddit, context, redis } from "@devvit/web/server";
import { pacificDayKey } from "../../public/story.js";
import { ProgressError } from "../../public/progress.js";
import { getAccountProgress, updateAccountProgress, deleteAccountProgress, getCommunity } from "./progress-service.js";
import {readAction,rateLimit,requireModerator} from "./security.js";
import {AUTO_POST_KEY, editionFor, ensureDailyPost, getDailyPostUrl} from "./daily-post.js";

function reply(response, status, body) {
  const payload = JSON.stringify(body);
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...(status === 429 ? {"Retry-After":"15"} : {}),
    "Content-Length": Buffer.byteLength(payload),
  });
  response.end(payload);
}

const app = createServer(async (request, response) => {
  const path = request.url?.split("?")[0];
  const today = pacificDayKey();
  const { dayKey, archived } = editionFor(context.postData, today); // Server time and trusted post data are authoritative.
  try {
    if (path === "/api/community" && request.method === "GET") {
      if (archived) return reply(response, 410, { error: "This daily ledger has closed." });
      await rateLimit(redis,context.userId,"community",8);
      return reply(response,200,{dayKey,...await getCommunity(redis,dayKey)});
    }
    if (path === "/api/progress") {
      // Identity comes only from Reddit's authenticated request context. The
      // client NEVER sends an account name or user ID.
      const userId = context.userId;
      if (request.method === "GET") {
        await rateLimit(redis,userId,"read",20);
        const progress = await getAccountProgress(redis, userId, dayKey);
        return reply(response, 200, { account: "reddit", ...progress, archived, ...(archived ? { run: null, todayUrl: await getDailyPostUrl(redis, today) } : {}) });
      }
      if (request.method === "DELETE") {
        await rateLimit(redis,userId,"delete",3);
        return reply(response, 200, {
          account: "reddit",
          ...(await deleteAccountProgress(redis, userId, dayKey)),
          archived, ...(archived ? { todayUrl: await getDailyPostUrl(redis, today) } : {}),
        });
      }
      return reply(response, 405, { error: "Method not allowed" });
    }

    if (path === "/api/progress/action") {
      if (request.method !== "POST") return reply(response, 405, { error: "Method not allowed" });
      if (archived) return reply(response, 410, { error: "This dispatch is archived. Open today’s post to play." });
      await rateLimit(redis,context.userId,"action",30);
      const body = await readAction(request);
      const result = await updateAccountProgress(redis, context.userId, dayKey, body.revision, body.action);
      return reply(response, 200, { account: "reddit", ...result, archived: false });
    }

    if (path === "/internal/scheduler/daily-expedition" && request.method === "POST") {
      if (await redis.get(AUTO_POST_KEY) === "1") {
        await ensureDailyPost(redis, reddit, context.subredditName, today);
      }
      return reply(response, 200, { status: "ok" });
    }

    if (["/internal/on/menu/new-post", "/internal/on/menu/enable-daily", "/internal/on/menu/disable-daily", "/internal/on/menu/demo-post"].includes(path) && request.method === "POST") {
      await rateLimit(redis, context.userId, "post", 3);
      await requireModerator(reddit, context);
      if (path.endsWith("/disable-daily")) {
        await redis.set(AUTO_POST_KEY, "0");
        return reply(response, 200, { showToast: { appearance: "success", text: "Automatic daily posts disabled." } });
      }
      if (path.endsWith("/enable-daily")) await redis.set(AUTO_POST_KEY, "1");
      const result = await ensureDailyPost(redis, reddit, context.subredditName, today, { evergreen: path.endsWith("/demo-post") });
      if (!result.url) return reply(response, 200, { showToast: { text: "Today's post is reserved; check the subreddit and logs before retrying." } });
      return reply(response, 200, {
        navigateTo: result.url,
        showToast: { appearance: "success", text: result.created ? "Adventure post created." : "This adventure post already exists." },
      });
    }

    return reply(response, 404, { error: "Not found" });
  } catch (error) {
    const known = error instanceof ProgressError;
    if (!known) console.error("Unreliable Map API failure:", path, error?.name ?? "Error", error?.message ?? "No diagnostic message");
    return reply(response, known ? error.status : 500, {
      error: known ? error.message : path?.startsWith("/internal/") ? "Unable to complete the Reddit action. Check developer logs." : "The adventure could not be saved. Please retry.",
    });
  }
});
app.on("error", (error) => console.error("Devvit server error", error));
app.listen(getServerPort(), () => console.log("Reddit adventure server ready"));
