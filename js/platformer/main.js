import { RetroAudio } from "./audio.js";
import { GAME_STATE } from "./constants.js";
import { GameEngine } from "./engine.js";
import { InputManager } from "./input.js";
import {
  DEFAULT_REWARD_SECONDS,
  completeRewardWindow,
  formatCountdown,
  loadRewardSession,
  resetSavedRun,
  saveRewardProgress,
} from "./reward.js";

function initPlatformer() {
  const root = document.getElementById("game-root");
  const canvas = document.getElementById("game-canvas");
  const touchControls = document.getElementById("touch-controls");

  const overlayTitle = document.getElementById("overlay-title");
  const overlayPause = document.getElementById("overlay-pause");
  const overlayGameOver = document.getElementById("overlay-gameover");
  const overlayVictory = document.getElementById("overlay-victory");
  const overlayTimeUp = document.getElementById("overlay-timeup");

  const titleBadge = document.getElementById("title-badge");
  const gameSubtitle = document.getElementById("game-subtitle");
  const rewardResumeSummary = document.getElementById("reward-resume-summary");
  const characterPicker = document.getElementById("character-picker");
  const worldPicker = document.getElementById("world-picker");
  const hudBackLink = document.getElementById("hud-back-link");

  const btnMute = document.getElementById("btn-mute");
  const btnPause = document.getElementById("btn-pause");
  const btnRestart = document.getElementById("btn-restart");
  const btnStart = document.getElementById("btn-start");
  const btnStartFresh = document.getElementById("btn-start-fresh");
  const btnResume = document.getElementById("btn-resume");
  const btnPauseRestart = document.getElementById("btn-pause-restart");
  const btnPauseTitle = document.getElementById("btn-pause-title");
  const btnGameOverRetry = document.getElementById("btn-gameover-retry");
  const btnGameOverTitle = document.getElementById("btn-gameover-title");
  const btnVictoryReplay = document.getElementById("btn-victory-replay");
  const btnVictoryTitle = document.getElementById("btn-victory-title");
  const btnTimeUpReturn = document.getElementById("btn-timeup-return");

  const gameoverStats = document.getElementById("gameover-stats");
  const victoryStats = document.getElementById("victory-stats");
  const pauseStats = document.getElementById("pause-stats");
  const timeupBadge = document.getElementById("timeup-badge");
  const timeupTitle = document.getElementById("timeup-title");
  const timeupStats = document.getElementById("timeup-stats");
  const timeupHint = document.getElementById("timeup-hint");
  const worldButtons = document.querySelectorAll(".world-btn");
  const charButtons = document.querySelectorAll(".char-btn");

  const params = new URLSearchParams(window.location.search);
  const rewardKey = params.get("reward");
  const rewardSession = rewardKey ? loadRewardSession(rewardKey) : null;
  const isRewardMode = Boolean(rewardKey);
  const returnUrl = (rewardSession && rewardSession.returnUrl) || "/spelling/";

  const input = new InputManager();
  const audio = new RetroAudio();

  input.onFirstGesture(() => audio.unlock());
  input.bindTouchButtons(touchControls);

  function navigateBackToSource() {
    window.location.href = returnUrl;
  }

  function updateMuteButton(muted) {
    btnMute.textContent = muted ? "SFX: OFF" : "SFX: ON";
    btnMute.setAttribute("aria-pressed", muted ? "true" : "false");
  }

  function formatRunStats(stats) {
    const scoreStr = String(stats.score || 0).padStart(6, "0");
    const worldStr = stats.world || "1-1";
    const pct =
      typeof stats.progressPercent === "number"
        ? ` (${stats.progressPercent}%)`
        : "";
    const clears =
      stats.worldsCleared > 0 ? `  •  CLEARS: ${stats.worldsCleared}` : "";
    return `WORLD ${worldStr}${pct}  •  SCORE ${scoreStr}  •  DEATHS: ${stats.deaths || 0}${clears}`;
  }

  function updateOverlays(state, stats) {
    root.dataset.state = state;
    overlayTitle.classList.toggle("hidden", state !== GAME_STATE.TITLE);
    overlayPause.classList.toggle("hidden", state !== GAME_STATE.PAUSED);
    overlayGameOver.classList.toggle("hidden", state !== GAME_STATE.GAME_OVER);
    overlayVictory.classList.toggle("hidden", state !== GAME_STATE.VICTORY);
    overlayTimeUp.classList.toggle("hidden", state !== GAME_STATE.TIME_UP);

    const scoreStr = String(stats.score).padStart(6, "0");
    if (state === GAME_STATE.PAUSED) {
      if (isRewardMode) {
        const pausedTime = formatCountdown(stats.rewardTimeLeft || 0);
        pauseStats.textContent = `TIME PAUSED AT ${pausedTime}  •  WORLD ${stats.world}  •  DEATHS: ${stats.deaths || 0}`;
      } else {
        pauseStats.textContent = `WORLD ${stats.world}  •  SCORE ${scoreStr}  •  LIVES ×${stats.lives}`;
      }
    } else if (state === GAME_STATE.TITLE && isRewardMode) {
      const latest = loadRewardSession(rewardKey);
      const saved = latest && latest.savedRun;
      const rem = formatCountdown(stats.rewardTimeLeft || 0);
      if (saved && (stats.rewardTimeLeft || 0) > 0) {
        titleBadge.textContent = `TIMED BONUS • ${rem}`;
        rewardResumeSummary.textContent = `SAVED: ${formatRunStats(saved)}`;
        rewardResumeSummary.classList.remove("hidden");
        btnStart.textContent = `RESUME RUN — ${rem} (ENTER)`;
        btnStartFresh.classList.remove("hidden");
      }
    } else if (state === GAME_STATE.GAME_OVER) {
      gameoverStats.textContent = `SCORE: ${scoreStr}  •  COINS: ${stats.coins}`;
    } else if (state === GAME_STATE.VICTORY) {
      victoryStats.textContent = `FINAL SCORE: ${scoreStr}  •  COINS: ${stats.coins}`;
    } else if (state === GAME_STATE.TIME_UP) {
      const latest = rewardKey ? loadRewardSession(rewardKey) : null;
      const saved = (latest && latest.savedRun) || stats;
      const hadPlayTime =
        rewardSession &&
        rewardSession.rewardGranted &&
        rewardSession.rewardRemainingSeconds > 0;

      if (!hadPlayTime && stats.score === 0 && !saved.world) {
        const defaultTime = formatCountdown(
          (rewardSession && rewardSession.durationSeconds) ||
            DEFAULT_REWARD_SECONDS,
        );
        timeupBadge.textContent = "SESSION LOCKED";
        timeupTitle.textContent = "EARN MORE TIME";
        timeupStats.textContent = `Complete a round to unlock ${defaultTime} of play!`;
        timeupHint.textContent = "Head back and finish the countdown.";
      } else {
        timeupBadge.textContent = "TIMED RUN COMPLETE";
        timeupTitle.textContent = "TIME'S UP!";
        timeupStats.textContent = formatRunStats(stats);
        timeupHint.textContent =
          "Your progress is saved! Complete another set to resume right here.";
      }
    }

    btnPause.textContent = state === GAME_STATE.PAUSED ? "RESUME" : "PAUSE";
  }

  const engine = new GameEngine(canvas, input, audio, {
    onStateChange: updateOverlays,
    onMuteChange: updateMuteButton,
    onProgressSave: (remainingSeconds, snapshot) => {
      if (!isRewardMode) return;
      saveRewardProgress(rewardKey, {
        rewardRemainingSeconds: remainingSeconds,
        savedRun: snapshot,
      });
    },
    onTimeUp: (snapshot) => {
      if (!isRewardMode) return;
      completeRewardWindow(rewardKey, snapshot);
    },
    onReturnRequest: navigateBackToSource,
  });

  if (isRewardMode) {
    hudBackLink.href = returnUrl;
    hudBackLink.textContent = "← BACK";
    hudBackLink.title = "Return to challenge";
    worldPicker.classList.add("hidden");
    characterPicker.classList.add("hidden");
    btnPauseTitle.textContent = "SAVE & EXIT";

    const inferredChar =
      (rewardSession && rewardSession.character) ||
      (rewardKey.toLowerCase().includes("harriet")
        ? "harriet"
        : rewardKey.toLowerCase().includes("joseph")
          ? "joseph"
          : "classic");
    engine.setCharacter(inferredChar);

    const granted =
      rewardSession &&
      rewardSession.rewardGranted &&
      rewardSession.rewardRemainingSeconds > 0;
    const remaining = granted ? rewardSession.rewardRemainingSeconds : 0;
    const savedRun = rewardSession ? rewardSession.savedRun : null;

    const timeText = formatCountdown(
      remaining ||
        (rewardSession && rewardSession.durationSeconds) ||
        DEFAULT_REWARD_SECONDS,
    );
    titleBadge.textContent = `TIMED BONUS • ${timeText}`;
    gameSubtitle.textContent = "Unlimited Lives — Get As Far As You Can!";

    if (savedRun && granted) {
      rewardResumeSummary.textContent = `SAVED: ${formatRunStats(savedRun)}`;
      rewardResumeSummary.classList.remove("hidden");
      btnStart.textContent = `RESUME RUN — ${timeText} (ENTER)`;
      btnStartFresh.classList.remove("hidden");
    } else {
      btnStart.textContent = `START ${timeText} RUN (ENTER)`;
    }

    engine.configureRewardMode({
      remainingSeconds: remaining,
      savedRun,
    });

    const flushSave = () => {
      const dbg = engine.getDebugState();
      if (
        dbg.state === GAME_STATE.PLAYING ||
        dbg.state === GAME_STATE.PAUSED ||
        dbg.state === GAME_STATE.DYING ||
        dbg.state === GAME_STATE.FLAGPOLE
      ) {
        saveRewardProgress(rewardKey, {
          rewardRemainingSeconds: dbg.rewardTimeLeft,
          savedRun: engine.getRewardSnapshot(),
        });
      }
    };
    window.addEventListener("pagehide", flushSave);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) flushSave();
    });
  } else {
    const requestedChar = (params.get("character") || "").toLowerCase();
    if (requestedChar === "joseph" || requestedChar === "harriet") {
      engine.setCharacter(requestedChar);
      for (const b of charButtons) {
        b.classList.toggle("active", b.dataset.character === requestedChar);
      }
    }
  }

  function getVisibleViewport() {
    const vv = window.visualViewport;
    if (vv) {
      return {
        width: Math.max(1, Math.round(vv.width)),
        height: Math.max(1, Math.round(vv.height)),
        offsetTop: Math.max(0, Math.round(vv.offsetTop)),
        offsetLeft: Math.max(0, Math.round(vv.offsetLeft)),
      };
    }
    return {
      width: window.innerWidth,
      height: window.innerHeight,
      offsetTop: 0,
      offsetLeft: 0,
    };
  }

  function updateDeviceClasses(vp) {
    const hasTouch =
      "ontouchstart" in window ||
      navigator.maxTouchPoints > 0 ||
      navigator.msMaxTouchPoints > 0 ||
      (window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
    const isPortrait = vp.height > vp.width;
    document.documentElement.classList.toggle("touch-device", hasTouch);
    document.documentElement.classList.toggle(
      "portrait-layout",
      hasTouch && isPortrait,
    );
  }

  function handleResize() {
    const vp = getVisibleViewport();
    root.style.width = `${vp.width}px`;
    root.style.height = `${vp.height}px`;
    root.style.top = `${vp.offsetTop}px`;
    root.style.left = `${vp.offsetLeft}px`;
    updateDeviceClasses(vp);
    const w = canvas.clientWidth || vp.width;
    const h = canvas.clientHeight || vp.height;
    engine.resize(w, h);
  }

  handleResize();
  window.addEventListener("resize", handleResize);
  window.addEventListener("orientationchange", () => {
    handleResize();
    setTimeout(handleResize, 250);
  });
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", handleResize);
    window.visualViewport.addEventListener("scroll", handleResize);
  }
  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(() => handleResize());
    ro.observe(canvas);
  }

  // Character selection buttons on standalone title screen
  for (const btn of charButtons) {
    btn.addEventListener("click", () => {
      for (const b of charButtons) b.classList.remove("active");
      btn.classList.add("active");
      engine.setCharacter(btn.dataset.character || "classic");
      btn.blur();
    });
  }

  // World selection buttons on title screen (standalone mode)
  for (const btn of worldButtons) {
    btn.addEventListener("click", () => {
      for (const b of worldButtons) b.classList.remove("active");
      btn.classList.add("active");
      engine.setSelectedWorld(Number(btn.dataset.world) || 0);
      btn.blur();
    });
  }

  // Blur buttons after click so Space/Enter stay focused on gameplay
  const bindBtn = (el, fn) => {
    if (!el) return;
    el.addEventListener("click", () => {
      audio.unlock();
      fn();
      el.blur();
    });
  };

  bindBtn(btnMute, () => engine.toggleMute());
  bindBtn(btnPause, () => engine.togglePause());
  bindBtn(btnRestart, () => engine.restartCurrentLevel());
  bindBtn(btnStart, () => engine.startNewGame());
  bindBtn(btnStartFresh, () => {
    if (isRewardMode) {
      resetSavedRun(rewardKey);
      engine.startRewardPlay(true);
    }
  });
  bindBtn(btnResume, () => engine.togglePause());
  bindBtn(btnPauseRestart, () => engine.restartCurrentLevel());
  bindBtn(btnPauseTitle, () => {
    if (isRewardMode) {
      const dbg = engine.getDebugState();
      saveRewardProgress(rewardKey, {
        rewardRemainingSeconds: dbg.rewardTimeLeft,
        savedRun: engine.getRewardSnapshot(),
      });
      navigateBackToSource();
    } else {
      engine.returnToTitle();
    }
  });
  bindBtn(btnGameOverRetry, () => engine.startNewGame(0));
  bindBtn(btnGameOverTitle, () => engine.returnToTitle());
  bindBtn(btnVictoryReplay, () => engine.startNewGame(0));
  bindBtn(btnVictoryTitle, () => engine.returnToTitle());
  bindBtn(btnTimeUpReturn, navigateBackToSource);

  // Expose read-only inspection handle for E2E tests
  window.__PLATFORMER__ = {
    getState: () => engine.getDebugState(),
  };

  engine.start();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initPlatformer);
} else {
  initPlatformer();
}
