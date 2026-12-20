const STORAGE_PREFIX = "wllrg_platformer_reward_v1:";
const SAVED_RUN_PREFIX = "wllrg_platformer_saved_run_v1:";

export const DEFAULT_TARGET_COUNT = 10;
export const DEFAULT_REWARD_SECONDS = 120;

function parsePositiveInt(raw, fallback) {
  if (raw === null || raw === undefined || raw === "") return fallback;
  const n = Number.parseInt(String(raw), 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function readStorageKey(fullKey) {
  try {
    const raw = window.localStorage.getItem(fullKey);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStorageKey(fullKey, value) {
  try {
    window.localStorage.setItem(fullKey, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private-mode errors gracefully
  }
}

function readStorage(key) {
  return readStorageKey(STORAGE_PREFIX + key);
}

function writeStorage(key, value) {
  writeStorageKey(STORAGE_PREFIX + key, value);
}

function resolveSaveSlot(key, rec) {
  if (rec && rec.saveKey) return rec.saveKey;
  if (rec && (rec.character === "joseph" || rec.character === "harriet")) {
    return rec.character;
  }
  return key;
}

function readSharedSavedRun(key, rec) {
  const slot = resolveSaveSlot(key, rec);
  const shared = readStorageKey(SAVED_RUN_PREFIX + slot);
  if (shared !== null) return shared;
  return rec ? rec.savedRun || null : null;
}

function writeSharedSavedRun(key, rec, savedRun) {
  const slot = resolveSaveSlot(key, rec);
  writeStorageKey(SAVED_RUN_PREFIX + slot, savedRun ?? null);
}

function clearKeysWithPrefix(prefix) {
  try {
    const toRemove = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(prefix)) toRemove.push(k);
    }
    for (const k of toRemove) {
      window.localStorage.removeItem(k);
    }
  } catch {
    // Ignore storage errors
  }
}

function getResetMode(params) {
  if (!params.has("reset")) return null;
  const raw = (params.get("reset") || "").trim().toLowerCase();
  if (raw === "0" || raw === "false") return null;
  if (raw === "all") return "all";
  return "active";
}

function stripResetFromAddressBar() {
  try {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("reset")) return;
    url.searchParams.delete("reset");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  } catch {
    // Ignore history errors
  }
}

function appendForwardedParams(baseUrl, sourceParams) {
  try {
    const url = new URL(baseUrl, window.location.origin);
    for (const param of ["target", "duration"]) {
      if (sourceParams.has(param) && !url.searchParams.has(param)) {
        url.searchParams.set(param, sourceParams.get(param));
      }
    }
    return url.pathname + url.search + url.hash;
  } catch {
    return baseUrl;
  }
}

function defaultRecord(
  target,
  durationSeconds,
  returnUrl,
  character = "classic",
  saveKey = null,
) {
  return {
    target,
    remainingWords: target,
    durationSeconds,
    returnUrl,
    character,
    saveKey,
    rewardGranted: false,
    rewardRemainingSeconds: 0,
    savedRun: null,
  };
}

/**
 * Creates a reusable reward-gate controller for any learning page (e.g. spelling, times-tables, maths).
 * Separate pages keep their own countdowns via `key`, while sharing a child's saved platformer run
 * via `saveKey` (defaults to `character` for named child profiles like "joseph" / "harriet").
 */
export function createRewardGate({
  key,
  target = DEFAULT_TARGET_COUNT,
  durationSeconds = DEFAULT_REWARD_SECONDS,
  returnUrl = "/",
  character = "classic",
  saveKey = null,
  search = typeof window !== "undefined" ? window.location.search : "",
}) {
  const params = new URLSearchParams(search);
  const explicitTarget = parsePositiveInt(params.get("target"), null);
  let activeTarget = explicitTarget ?? target;
  const effectiveDuration = parsePositiveInt(
    params.get("duration"),
    durationSeconds,
  );

  const resetMode = getResetMode(params);

  let activeKey = key;
  let activeReturnUrl = appendForwardedParams(returnUrl, params);
  let activeCharacter = character;
  let activeSaveKey = saveKey;

  if (resetMode === "all") {
    clearKeysWithPrefix(STORAGE_PREFIX);
    clearKeysWithPrefix(SAVED_RUN_PREFIX);
    stripResetFromAddressBar();
  } else if (resetMode === "active") {
    const fresh = defaultRecord(
      activeTarget,
      effectiveDuration,
      activeReturnUrl,
      activeCharacter,
      activeSaveKey,
    );
    writeStorage(activeKey, fresh);
    writeSharedSavedRun(activeKey, fresh, null);
    stripResetFromAddressBar();
  }

  function loadAndSync() {
    let rec = readStorage(activeKey);
    if (!rec || typeof rec !== "object") {
      rec = defaultRecord(
        activeTarget,
        effectiveDuration,
        activeReturnUrl,
        activeCharacter,
        activeSaveKey,
      );
    } else {
      if (rec.target !== activeTarget) {
        rec.target = activeTarget;
        rec.remainingWords = Math.min(
          Math.max(0, Number(rec.remainingWords) || 0),
          activeTarget,
        );
      }
      rec.durationSeconds = effectiveDuration;
      rec.returnUrl = activeReturnUrl;
      rec.character = activeCharacter;
      if (activeSaveKey) rec.saveKey = activeSaveKey;
      if (typeof rec.remainingWords !== "number" || rec.remainingWords < 0) {
        rec.remainingWords = activeTarget;
      }
    }
    writeStorage(activeKey, rec);
    return rec;
  }

  // Ensure initial state exists
  loadAndSync();

  return {
    wasReset: resetMode,

    getKey() {
      return activeKey;
    },

    getTarget() {
      return loadAndSync().target;
    },

    getState() {
      const rec = loadAndSync();
      return {
        ...rec,
        savedRun: readSharedSavedRun(activeKey, rec),
      };
    },

    getRemaining() {
      return loadAndSync().remainingWords;
    },

    isReady() {
      const rec = loadAndSync();
      return (
        rec.remainingWords <= 0 &&
        rec.rewardGranted &&
        rec.rewardRemainingSeconds > 0
      );
    },

    hasSavedRun() {
      const rec = loadAndSync();
      return Boolean(readSharedSavedRun(activeKey, rec));
    },

    recordSuccess() {
      const rec = loadAndSync();
      if (rec.remainingWords > 0) {
        rec.remainingWords -= 1;
      }
      if (rec.remainingWords <= 0) {
        rec.remainingWords = 0;
        if (!rec.rewardGranted || rec.rewardRemainingSeconds <= 0) {
          rec.rewardGranted = true;
          rec.rewardRemainingSeconds = rec.durationSeconds;
        }
      }
      writeStorage(activeKey, rec);
      return rec;
    },

    getLaunchUrl() {
      return `/platformer/?reward=${encodeURIComponent(activeKey)}`;
    },

    resetSession() {
      const fresh = defaultRecord(
        activeTarget,
        effectiveDuration,
        activeReturnUrl,
        activeCharacter,
        activeSaveKey,
      );
      writeStorage(activeKey, fresh);
      writeSharedSavedRun(activeKey, fresh, null);
      return fresh;
    },

    switchProfile({
      key: nextKey,
      returnUrl: nextReturnUrl,
      character: nextCharacter,
      saveKey: nextSaveKey,
      target: nextTarget,
    }) {
      activeKey = nextKey;
      activeReturnUrl = appendForwardedParams(nextReturnUrl, params);
      if (nextCharacter) activeCharacter = nextCharacter;
      if (nextSaveKey !== undefined) activeSaveKey = nextSaveKey;
      if (explicitTarget === null && typeof nextTarget === "number") {
        activeTarget = nextTarget;
      }
      return loadAndSync();
    },
  };
}

/**
 * Loads an existing reward session on the platformer page, hydrating shared savedRun.
 */
export function loadRewardSession(key) {
  if (!key) return null;
  const rec = readStorage(key);
  if (!rec) return null;
  return {
    ...rec,
    savedRun: readSharedSavedRun(key, rec),
  };
}

/**
 * Persists remaining timed-play seconds and exact game snapshot while playing.
 */
export function saveRewardProgress(key, { rewardRemainingSeconds, savedRun }) {
  if (!key) return null;
  const rec = readStorage(key);
  if (!rec) return null;
  rec.rewardRemainingSeconds = Math.max(0, rewardRemainingSeconds);
  if (savedRun !== undefined) {
    rec.savedRun = savedRun;
    writeSharedSavedRun(key, rec, savedRun);
  }
  writeStorage(key, rec);
  return rec;
}

/**
 * Finalizes a completed timed window: locks play until the next learning round
 * completes, resets the learning countdown to target, and preserves savedRun for resume.
 */
export function completeRewardWindow(key, savedRun) {
  if (!key) return null;
  const rec = readStorage(key);
  if (!rec) return null;
  rec.rewardGranted = false;
  rec.rewardRemainingSeconds = 0;
  rec.remainingWords = rec.target || DEFAULT_TARGET_COUNT;
  if (savedRun !== undefined) {
    rec.savedRun = savedRun;
    writeSharedSavedRun(key, rec, savedRun);
  }
  writeStorage(key, rec);
  return rec;
}

/**
 * Clears saved game progress so the player can start fresh from World 1-1.
 */
export function resetSavedRun(key) {
  if (!key) return null;
  const rec = readStorage(key);
  if (!rec) return null;
  rec.savedRun = null;
  writeSharedSavedRun(key, rec, null);
  writeStorage(key, rec);
  return rec;
}

export function formatCountdown(seconds) {
  const clamped = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}
