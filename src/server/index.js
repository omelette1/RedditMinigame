import { createServer, getServerPort, reddit, context, redis } from "@devvit/web/server";
import { pacificDayKey } from "../../public/story.js";
import { ProgressError } from "../../public/progress.js";
import { getAccountProgress, updateAccountProgress, deleteAccountProgress, getCommunity } from "./progress-service.js";
import {readAction,rateLimit,requireModerator} from "./security.js";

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
  const dayKey = pacificDayKey(); // Server time is authoritative.
  try {
    if (path === "/api/community" && request.method === "GET") {
      await rateLimit(redis,context.userId,"community",8);
      return reply(response,200,{dayKey,...await getCommunity(redis,dayKey)});
    }
    if (path === "/api/progress") {
      // Identity comes only from Reddit's authenticated request context. The
      // client NEVER sends an account name or user ID.
      const userId = context.userId;
      if (request.method === "GET") {
        await rateLimit(redis,userId,"read",20);
        return reply(response, 200, {
          account: "reddit",
          ...(await getAccountProgress(redis, userId, dayKey)),
        });
      }
      if (request.method === "DELETE") {
        await rateLimit(redis,userId,"delete",3);
        return reply(response, 200, {
          account: "reddit",
          ...(await deleteAccountProgress(redis, userId, dayKey)),
        });
      }
      return reply(response, 405, { error: "Method not allowed" });
    }

    if (path === "/api/progress/action") {
      if (request.method !== "POST") return reply(response, 405, { error: "Method not allowed" });
      await rateLimit(redis,context.userId,"action",30);
      const body = await readAction(request);
      const result = await updateAccountProgress(redis, context.userId, dayKey, body.revision, body.action);
      return reply(response, 200, { account: "reddit", ...result });
    }

    if (path === "/internal/on/menu/new-post" && request.method === "POST") {
      await rateLimit(redis,context.userId,"post",3);
      await requireModerator(reddit,context);
      const post = await reddit.submitCustomPost({
        title: "The Unreliable Map · Today's Story Expedition",
        entry: "default",
        textFallback: "A daily fantasy expedition. Choose a route through an unreliable world and compare your ending.",
      });
      return reply(response, 200, {
        navigateTo: post.url,
        showToast: { appearance: "success", text: "Daily adventure post created." },
      });
    }

    return reply(response, 404, { error: "Not found" });
  } catch (error) {
    const known = error instanceof ProgressError;
    if (!known) console.error("Unreliable Map API failure:",error?.name??"Error");
    return reply(response, known ? error.status : 500, {
      error: known ? error.message : "The adventure could not be saved. Please retry.",
    });
  }
});
app.on("error", (error) => console.error("Devvit server error", error));
app.listen(getServerPort(), () => console.log("Reddit adventure server ready"));
