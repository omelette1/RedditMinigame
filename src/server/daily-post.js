import { getDispatch, pacificDayKey } from "../../public/story.js";

export const AUTO_POST_KEY = "unreliable-map:auto-post:v1";
const POSTS = "unreliable-map:daily-posts:v1";
const PENDING = "pending";

// Post dates are trusted only from Reddit's server context, never action bodies.
export function editionFor(postData, today = pacificDayKey()) {
  const date = postData?.dayKey;
  const valid = typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0,10) === date && date <= today;
  const dayKey = valid ? date : today;
  return { dayKey, archived: dayKey !== today };
}

export async function ensureDailyPost(redis, reddit, subredditName, dayKey = pacificDayKey()) {
  if (!subredditName) throw new Error("Missing subreddit context");
  const quest = getDispatch(dayKey);
  // Reserve before posting. A failed/ambiguous submission stays reserved rather
  // than risking duplicate Reddit posts on retries or concurrent menu/cron calls.
  if (!await redis.hSetNX(POSTS, dayKey, PENDING)) {
    const existing = await redis.hGet(POSTS, dayKey);
    return { created: false, url: existing && existing !== PENDING ? existing : null };
  }
  const post = await reddit.submitCustomPost({
    subredditName,
    title: "The Unreliable Map · " + dayKey + " · " + quest.title,
    entry: "default",
    postData: { dayKey },
    textFallback: { text: "A daily fantasy expedition. Read the map, choose your path, and compare your ending." },
  });
  if (!post?.url) throw new Error("Post submission returned no URL");
  await redis.hSet(POSTS, { [dayKey]: post.url });
  return { created: true, url: post.url };
}
