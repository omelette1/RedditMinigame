// Pure state transitions shared by the standalone client and trusted Reddit server.
// The caller NEVER supplies an identity, score, history, stat block or full run.
import { getDispatch, HEROES, startRun, chooseRoute, scout, advanceToEncounter, getFinaleChoices, prepareRoll, resolvePendingRoll, continueAfterRoll } from "./story.js";

import { beginExpedition, expeditionAction } from "./expedition.js";

export const MAX_HISTORY = 40;
export const PROFILE_SCHEMA = 1;
const ACTIONS = new Set(["start", "route", "scout", "commit", "encounter", "finale", "roll", "continue", "restart", "expedition-start", "expedition-choice", "survey", "passage"]);

export function emptyProfile() {
  return { schema: PROFILE_SCHEMA, revision: 0, currentDay: null, run: null,
    firstByDay: {}, history: [], totalCompleted: 0 };
}

export class ProgressError extends Error {
  constructor(message, status = 400) { super(message); this.name = "ProgressError"; this.status = status; }
}

export function normalizeProfile(value) {
  if (!value || typeof value !== "object" || value.schema !== PROFILE_SCHEMA ||
    !Number.isSafeInteger(value.revision) || value.revision < 0 ||
    !Array.isArray(value.history) || !Number.isSafeInteger(value.totalCompleted) ||
    !value.firstByDay || typeof value.firstByDay !== "object" || Array.isArray(value.firstByDay)) return emptyProfile();
  const p = emptyProfile();
  p.revision = value.revision;
  p.currentDay = typeof value.currentDay === "string" ? value.currentDay : null;
  p.run = value.run && typeof value.run === "object" ? value.run : null;
  p.firstByDay = value.firstByDay;
  p.history = value.history.slice(0, MAX_HISTORY);
  p.totalCompleted = Math.max(0, value.totalCompleted);
  return p;
}

function currentProfile(value, dayKey) {
  const p = normalizeProfile(value);
  // Old completed outcomes live in history; an unfinished older day cannot
  // silently become the next day's quest.
  if (p.currentDay !== dayKey) {
    p.currentDay = dayKey;
    p.run = null;
  }
  return p;
}

export function projectProfile(value, dayKey) {
  const p = currentProfile(value, dayKey);
  return { dayKey, revision: p.revision, run: p.run,
    first: p.firstByDay[dayKey] ?? null, history: p.history,
    totalCompleted: p.totalCompleted };
}

function simpleText(value, max = 64) {
  return typeof value === "string" && value.length <= max;
}

export function applyProgressAction(value, dayKey, action, trustedDie = undefined) {
  if (!action || typeof action !== "object" || Array.isArray(action) || !ACTIONS.has(action.type)) {
    throw new ProgressError("Unknown progress action");
  }
  // Clone after normalization; never mutate the previous profile or the Redis
  // copy referenced by another request.
  const p = structuredClone(currentProfile(value, dayKey));
  const d = getDispatch(dayKey);
  const current = p.run;
  if(current?.version>=5 && current.questId!==d.id && action.type!=="restart") throw new ProgressError("Restart the outdated expedition");
  try {
    if (action.type === "expedition-start") {
      if (!simpleText(action.heroId) || !HEROES.some(h => h.id === action.heroId)) throw new ProgressError("Invalid character");
      if (current && !current.finished) throw new ProgressError("Restart the current journey first");
      p.run = beginExpedition(d, action.heroId);
    } else if ([4,5,6].includes(current?.version) && action.type !== "restart") {
      p.run = expeditionAction(d, current, action, trustedDie);
      if (p.run.finished && !current.finished) {
        const e = p.run.ending;
        const record = {rulesVersion:p.run.version,dayKey, questId:d.id, questTitle:d.title, heroId:p.run.heroId, routeName:e.routeName,title:e.title,rank:e.rank,score:e.score,arrived:e.arrived,keptPromise:e.keptPromise,discovered:e.discovered,detour:e.detour,rolls:e.rolls};
        if (!p.firstByDay[dayKey] || (record.rulesVersion===6 && p.firstByDay[dayKey].rulesVersion!==6)) p.firstByDay[dayKey] = record;
        p.history = [record,...p.history].slice(0,MAX_HISTORY);
        p.totalCompleted++;
        for (const stale of Object.keys(p.firstByDay).sort().reverse().slice(MAX_HISTORY)) delete p.firstByDay[stale];
      }
    } else switch (action.type) {
      case "start":
        if (!simpleText(action.heroId) || !HEROES.some((h) => h.id === action.heroId)) throw new ProgressError("Invalid character");
        if (current && current.phase !== "report") throw new ProgressError("Finish or restart the current journey first");
        p.run = startRun(d, action.heroId);
        break;
      case "restart":
        // A committed daily attempt must reach an ending before replay.
        if (current?.version === 6 && current.questId === d.id && !current.finished &&
            current.step >= 5 && p.firstByDay[dayKey]?.rulesVersion !== 6) {
          throw new ProgressError("Finish today's ranked expedition before replaying.");
        }
        p.run = null;
        break;
      case "route":
        if (!current || !simpleText(action.routeId) || current.phase !== "route") throw new ProgressError("Cannot choose a route now");
        p.run = chooseRoute(d, current, action.routeId);
        break;
      case "scout":
        if (!current) throw new ProgressError("Start an expedition first");
        p.run = scout(d, current);
        break;
      case "commit":
        if (!current) throw new ProgressError("Start an expedition first");
        p.run = advanceToEncounter(d, current);
        break;
      case "encounter":
        if (!current || !Number.isInteger(action.index) || action.index < 0 || action.index >= d.encounterChoices.length)
          throw new ProgressError("Invalid encounter decision");
        p.run = prepareRoll(d, current, "encounter", action.index);
        break;
      case "finale":
        if (!current || !Number.isInteger(action.index) || action.index < 0 ||
            action.index >= getFinaleChoices(d, current).length) throw new ProgressError("Invalid final decision");
        p.run = prepareRoll(d, current, "finale", action.index);
        break;
      case "roll": {
        // Only the trusted server supplies a die from crypto.randomInt. The
        // caller's action body cannot supply or override the rolled number.
        if (!current || current.phase !== "roll" || !Number.isInteger(trustedDie) ||
          trustedDie < 1 || trustedDie > 20) throw new ProgressError("Dice must be rolled by the server");
        p.run = resolvePendingRoll(d, current, trustedDie);
        if (p.run.lastRoll.stage === "finale") {
          const e = p.run.ending;
          const record = {
            dayKey, questId: d.id, questTitle: d.title, heroId: p.run.heroId,
            routeName: e.routeName, title: e.title, rank: e.rank,
            score: e.score, arrived: e.arrived, keptPromise: e.keptPromise,
            discovered: e.discovered, detour: e.detour, rolls: e.rolls,
            encounterChoice: p.run.encounterChoice, finalChoice: p.run.finalChoice,
          };
          if (!p.firstByDay[dayKey]) p.firstByDay[dayKey] = record;
          p.history = [record, ...p.history].slice(0, MAX_HISTORY);
          p.totalCompleted++;
          const days = Object.keys(p.firstByDay).sort().reverse();
          for (const stale of days.slice(MAX_HISTORY)) delete p.firstByDay[stale];
        }
        break;
      }
      case "continue":
        if (!current) throw new ProgressError("No dice outcome to continue from");
        p.run = continueAfterRoll(current);
        break;
    }
  } catch (error) {
    if (error instanceof ProgressError) throw error;
    throw new ProgressError("This action is unavailable at the current stage");
  }
  p.revision++;
  return p;
}
