import {
  FIXED_DT,
  GAME_STATE,
  PHYSICS,
  PLAYER_FORM,
  SCORE_COMBO,
  TILE,
  TILE_SIZE,
  VIRTUAL_HEIGHT,
  WORLD_ROWS,
  isSolidTile,
} from "./constants.js";
import {
  createBrickDebris,
  createBumpedBlock,
  createCoinPop,
  createEnemy,
  createFirePuff,
  createFireball,
  createItem,
  createMovingPlatform,
  createPlayer,
  createScorePopup,
  rectsOverlap,
  setPlayerForm,
} from "./entities.js";
import { LEVEL_BUILDERS, loadLevel } from "./levels.js";
import { formatCountdown } from "./reward.js";
import { SpriteAtlas, drawPixelText } from "./sprites.js";

export class GameEngine {
  constructor(canvas, input, audio, uiCallbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.input = input;
    this.audio = audio;
    this.ui = uiCallbacks;

    this.atlas = new SpriteAtlas();

    this.scale = 3;
    this.viewWidth = 426;
    this.cameraX = 0;

    this.state = GAME_STATE.TITLE;
    this.selectedStartWorld = 0;
    this.character = "classic";
    this.levelIndex = 0;
    this.level = null;

    this.score = 0;
    this.coins = 0;
    this.lives = 5;
    this.deaths = 0;
    this.worldsCleared = 0;
    this.timeLeft = 400;
    this.timeTick = 0;
    this.checkpointIndex = -1;
    this.carriedForm = PLAYER_FORM.SMALL;

    // Optional timed unlimited-lives reward mode (launched from learning pages)
    this.rewardMode = false;
    this.rewardTimeLeft = 0;
    this._pendingSavedRun = null;
    this._activeResumeRun = null;
    this._autosaveAccum = 0;
    this.lastSafePos = null;
    this.tileDiffs = new Map();

    this.player = null;
    this.enemies = [];
    this.items = [];
    this.fireballs = [];
    this.platforms = [];
    this.bumpedBlocks = [];
    this.particles = [];
    this.popups = [];
    this.multiCoinCounts = new Map();

    this.globalTime = 0;
    this.introTimer = 0;
    this.flagState = null;

    this._rafId = null;
    this._lastTs = 0;
    this._accumulator = 0;

    // Load World 1-1 for live title-screen background
    this._loadLevelData(0, -1);
    this._notifyState();
  }

  resize(cssWidth, cssHeight, dpr = window.devicePixelRatio || 1) {
    const w = Math.max(1, Math.round(cssWidth * dpr));
    const h = Math.max(1, Math.round(cssHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.scale = h / VIRTUAL_HEIGHT;
    this.viewWidth = w / this.scale;
    this._clampCamera();
  }

  start() {
    this._lastTs = performance.now();
    const loop = (ts) => {
      const rawDt = Math.min(0.05, Math.max(0, (ts - this._lastTs) / 1000));
      this._lastTs = ts;

      this._handleFrameActions();

      this._accumulator += rawDt;
      while (this._accumulator >= FIXED_DT) {
        this._step(FIXED_DT);
        this._accumulator -= FIXED_DT;
      }

      this._render();
      this._rafId = requestAnimationFrame(loop);
    };
    this._rafId = requestAnimationFrame(loop);
  }

  stop() {
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    this.audio.stopMusic();
  }

  setCharacter(name) {
    if (name === "joseph" || name === "harriet" || name === "classic") {
      this.character = name;
    } else {
      this.character = "classic";
    }
  }

  _getHeroAtlas() {
    return this.atlas.heroes[this.character] || this.atlas.heroes.classic;
  }

  setSelectedWorld(index) {
    this.selectedStartWorld = Math.max(
      0,
      Math.min(index, LEVEL_BUILDERS.length - 1),
    );
    if (this.state === GAME_STATE.TITLE) {
      this._loadLevelData(this.selectedStartWorld, -1);
    }
  }

  configureRewardMode({ remainingSeconds, savedRun = null }) {
    this.rewardMode = true;
    this.rewardTimeLeft = Math.max(0, Number(remainingSeconds) || 0);
    this._pendingSavedRun = savedRun || null;

    if (savedRun) {
      this.levelIndex = Math.max(
        0,
        Math.min(savedRun.levelIndex || 0, LEVEL_BUILDERS.length - 1),
      );
      this.score = savedRun.score || 0;
      this.coins = savedRun.coins || 0;
      this.deaths = savedRun.deaths || 0;
      this.worldsCleared = savedRun.worldsCleared || 0;
      this.checkpointIndex =
        typeof savedRun.checkpointIndex === "number"
          ? savedRun.checkpointIndex
          : savedRun.checkpointReached
            ? 0
            : -1;
      this.carriedForm = savedRun.form || PLAYER_FORM.SMALL;
      this._loadLevelData(this.levelIndex, -1, savedRun);
    } else {
      this.levelIndex = 0;
      this.score = 0;
      this.coins = 0;
      this.deaths = 0;
      this.worldsCleared = 0;
      this.checkpointIndex = -1;
      this.carriedForm = PLAYER_FORM.SMALL;
      this._loadLevelData(0, -1);
    }

    if (this.rewardTimeLeft <= 0) {
      this.state = GAME_STATE.TIME_UP;
    } else {
      this.state = GAME_STATE.TITLE;
    }
    this._notifyState();
  }

  startRewardPlay(fresh = false) {
    if (!this.rewardMode || this.rewardTimeLeft <= 0) return;
    this.audio.unlock();
    if (fresh || !this._pendingSavedRun) {
      this._pendingSavedRun = null;
      this._activeResumeRun = null;
      this.score = 0;
      this.coins = 0;
      this.deaths = 0;
      this.worldsCleared = 0;
      this.carriedForm = PLAYER_FORM.SMALL;
      this.checkpointIndex = -1;
      this.levelIndex = 0;
      this._beginLevelIntro(1.2);
    } else {
      const saved = this._pendingSavedRun;
      this._pendingSavedRun = null;
      this._activeResumeRun = saved;
      this.levelIndex = Math.max(
        0,
        Math.min(saved.levelIndex || 0, LEVEL_BUILDERS.length - 1),
      );
      this.score = saved.score || 0;
      this.coins = saved.coins || 0;
      this.deaths = saved.deaths || 0;
      this.worldsCleared = saved.worldsCleared || 0;
      this.checkpointIndex =
        typeof saved.checkpointIndex === "number"
          ? saved.checkpointIndex
          : saved.checkpointReached
            ? 0
            : -1;
      this.carriedForm = saved.form || PLAYER_FORM.SMALL;
      this._beginLevelIntro(0.9);
    }
  }

  getProgressPercent() {
    if (!this.level || !this.player) return 0;
    const startX = this.level.spawn.tx * TILE_SIZE;
    const endX = this.level.flagX * TILE_SIZE;
    const ratio = (this.player.x - startX) / Math.max(1, endX - startX);
    return Math.max(0, Math.min(100, Math.round(ratio * 100)));
  }

  _getActiveCheckpoint() {
    if (!this.level || !Array.isArray(this.level.checkpoints)) return null;
    if (
      this.checkpointIndex < 0 ||
      this.checkpointIndex >= this.level.checkpoints.length
    ) {
      return null;
    }
    return this.level.checkpoints[this.checkpointIndex];
  }

  getRewardSnapshot() {
    const activeCp = this._getActiveCheckpoint();
    const fallbackTx = activeCp
      ? activeCp.tx
      : this.level
        ? this.level.spawn.tx
        : 3;
    const fallbackTy = activeCp
      ? activeCp.ty
      : this.level
        ? this.level.spawn.ty
        : 12;
    const h = this.carriedForm === PLAYER_FORM.SMALL ? 14 : 28;
    const safeX = this.lastSafePos
      ? this.lastSafePos.x
      : fallbackTx * TILE_SIZE + 2;
    const safeY = this.lastSafePos
      ? this.lastSafePos.y
      : (fallbackTy + 1) * TILE_SIZE - h;

    const tileDiffs = [];
    for (const [key, val] of this.tileDiffs.entries()) {
      const [tx, ty] = key.split(",").map(Number);
      tileDiffs.push([tx, ty, val]);
    }

    return {
      levelIndex: this.levelIndex,
      world: this.level ? this.level.id : "1-1",
      playerX: Math.round(safeX),
      playerY: Math.round(safeY),
      form: this.carriedForm,
      score: this.score,
      coins: this.coins,
      deaths: this.deaths,
      checkpointIndex: this.checkpointIndex,
      checkpointReached: this.checkpointIndex >= 0,
      worldsCleared: this.worldsCleared,
      tileDiffs,
      progressPercent: this.getProgressPercent(),
    };
  }

  _emitProgressSave() {
    if (!this.rewardMode || !this.ui.onProgressSave) return;
    if (this.state === GAME_STATE.TITLE || this.state === GAME_STATE.TIME_UP) {
      return;
    }
    this.ui.onProgressSave(this.rewardTimeLeft, this.getRewardSnapshot());
  }

  startNewGame(worldIndex = this.selectedStartWorld) {
    if (this.rewardMode) {
      this.startRewardPlay(false);
      return;
    }
    this.audio.unlock();
    this.score = 0;
    this.coins = 0;
    this.lives = 5;
    this.deaths = 0;
    this.worldsCleared = 0;
    this.carriedForm = PLAYER_FORM.SMALL;
    this.checkpointIndex = -1;
    this.levelIndex = Math.max(
      0,
      Math.min(worldIndex, LEVEL_BUILDERS.length - 1),
    );
    this._beginLevelIntro();
  }

  restartCurrentLevel() {
    if (this.state === GAME_STATE.TITLE || this.state === GAME_STATE.TIME_UP) {
      return;
    }
    this.audio.unlock();
    this.checkpointIndex = -1;
    this.carriedForm = PLAYER_FORM.SMALL;
    this._activeResumeRun = null;
    this._beginLevelIntro();
  }

  returnToTitle() {
    if (this.rewardMode) {
      const snapshot = this.getRewardSnapshot();
      this._pendingSavedRun = snapshot;
      this._emitProgressSave();
    }
    this.audio.stopMusic();
    this.state = GAME_STATE.TITLE;
    if (!this.rewardMode) {
      this._loadLevelData(this.selectedStartWorld, -1);
    }
    this._notifyState();
  }

  togglePause() {
    if (this.state === GAME_STATE.PLAYING) {
      this.state = GAME_STATE.PAUSED;
      this.audio.stopMusic();
      this._emitProgressSave();
      this._notifyState();
    } else if (this.state === GAME_STATE.PAUSED) {
      this.state = GAME_STATE.PLAYING;
      this._resumeAppropriateMusic();
      this._notifyState();
    }
  }

  toggleMute() {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    if (this.ui.onMuteChange) {
      this.ui.onMuteChange(muted);
    }
    return muted;
  }

  _beginLevelIntro(duration = 1.45) {
    this.audio.stopMusic();
    this.audio.setHurry(false);
    const resumeRun = this._activeResumeRun;
    this._activeResumeRun = null;
    this._loadLevelData(this.levelIndex, this.checkpointIndex, resumeRun);
    this.state = GAME_STATE.LEVEL_INTRO;
    this.introTimer = duration;
    this._notifyState();
  }

  _loadLevelData(index, checkpointIndex = -1, resumeRun = null) {
    this.level = loadLevel(index);
    this.tileDiffs = new Map();

    if (resumeRun && Array.isArray(resumeRun.tileDiffs)) {
      for (const [tx, ty, tid] of resumeRun.tileDiffs) {
        if (tx >= 0 && tx < this.level.width && ty >= 0 && ty < WORLD_ROWS) {
          this.level.grid[ty][tx] = tid;
          this.tileDiffs.set(`${tx},${ty}`, tid);
        }
      }
    }

    const cpList = Array.isArray(this.level.checkpoints)
      ? this.level.checkpoints
      : [];
    const activeCp =
      checkpointIndex >= 0 && checkpointIndex < cpList.length
        ? cpList[checkpointIndex]
        : null;
    const spawnTx = activeCp ? activeCp.tx : this.level.spawn.tx;
    const spawnTy = activeCp ? activeCp.ty : this.level.spawn.ty;

    this.player = createPlayer(spawnTx, spawnTy, this.carriedForm);
    if (resumeRun && typeof resumeRun.playerX === "number") {
      this.player.x = Math.max(
        2,
        Math.min(resumeRun.playerX, (this.level.flagX - 2) * TILE_SIZE),
      );
      if (typeof resumeRun.playerY === "number") {
        this.player.y = Math.max(
          0,
          Math.min(resumeRun.playerY, VIRTUAL_HEIGHT - this.player.h - 32),
        );
      }
    }

    const protectSpawn = Boolean(activeCp || resumeRun);
    // Guarantee safe respawn/resume space so no enemy can immediately hit the player
    const safeMinX = this.player.x - 4 * TILE_SIZE;
    const safeMaxX = this.player.x + 9 * TILE_SIZE;
    this.enemies = this.level.enemies
      .filter((def) => {
        if (!protectSpawn || def.type === "piranha") return true;
        const ex = def.tx * TILE_SIZE;
        return ex < safeMinX || ex > safeMaxX;
      })
      .map(createEnemy);
    if (protectSpawn) {
      this.player.invincibleTimer = 1.5;
    }

    this.lastSafePos = { x: this.player.x, y: this.player.y };
    this.platforms = this.level.platforms.map(createMovingPlatform);
    this.items = [];
    this.fireballs = [];
    this.bumpedBlocks = [];
    this.particles = [];
    this.popups = [];
    this.multiCoinCounts = new Map();
    this.timeLeft = this.level.timeLimit;
    this.timeTick = 0;
    this.flagState = null;

    this.cameraX = Math.max(0, this.player.x - this.viewWidth * 0.32);
    this._clampCamera();
  }

  _resumeAppropriateMusic() {
    if (this.player && this.player.starTimer > 0) {
      this.audio.startMusic("star");
    } else if (this.level) {
      this.audio.startMusic(this.level.music);
    }
  }

  _notifyState() {
    if (this.ui.onStateChange) {
      this.ui.onStateChange(this.state, {
        score: this.score,
        coins: this.coins,
        lives: this.lives,
        deaths: this.deaths,
        worldsCleared: this.worldsCleared,
        world: this.level ? this.level.id : "1-1",
        rewardMode: this.rewardMode,
        rewardTimeLeft: this.rewardTimeLeft,
        progressPercent: this.getProgressPercent(),
      });
    }
  }

  _handleFrameActions() {
    const actions = this.input.consumeFrameActions();

    if (actions.mute) {
      this.toggleMute();
    }

    if (actions.pause) {
      if (
        this.state === GAME_STATE.PLAYING ||
        this.state === GAME_STATE.PAUSED
      ) {
        this.togglePause();
      }
    }

    if (actions.restart) {
      if (
        this.state === GAME_STATE.PLAYING ||
        this.state === GAME_STATE.PAUSED
      ) {
        this.restartCurrentLevel();
      } else if (
        this.state === GAME_STATE.GAME_OVER ||
        this.state === GAME_STATE.VICTORY
      ) {
        this.startNewGame(0);
      }
    }

    if (actions.confirm) {
      if (this.state === GAME_STATE.PAUSED) {
        this.togglePause();
      } else if (this.state === GAME_STATE.TITLE) {
        this.startNewGame(this.selectedStartWorld);
      } else if (this.state === GAME_STATE.TIME_UP && this.ui.onReturnRequest) {
        this.ui.onReturnRequest();
      } else if (
        this.state === GAME_STATE.GAME_OVER ||
        this.state === GAME_STATE.VICTORY
      ) {
        this.startNewGame(0);
      }
    }
  }

  _step(dt) {
    this.globalTime += dt;

    if (this.state === GAME_STATE.TITLE || this.state === GAME_STATE.PAUSED) {
      this.input.consumeStepActions();
      return;
    }

    if (this.state === GAME_STATE.LEVEL_INTRO) {
      this.input.consumeStepActions();
      this.introTimer -= dt;
      if (this.introTimer <= 0) {
        this.state = GAME_STATE.PLAYING;
        this._resumeAppropriateMusic();
        this._notifyState();
      }
      return;
    }

    if (this.state === GAME_STATE.DYING) {
      this.input.consumeStepActions();
      this._stepDying(dt);
      return;
    }

    if (this.state === GAME_STATE.FLAGPOLE) {
      this.input.consumeStepActions();
      this._stepFlagpole(dt);
      this._stepParticlesAndPopups(dt);
      return;
    }

    if (
      this.state === GAME_STATE.GAME_OVER ||
      this.state === GAME_STATE.VICTORY ||
      this.state === GAME_STATE.TIME_UP
    ) {
      this.input.consumeStepActions();
      return;
    }

    // Active Gameplay (GAME_STATE.PLAYING)
    this._stepTimer(dt);
    if (this.state !== GAME_STATE.PLAYING) return;
    this._stepPlatforms(dt);
    this._stepPlayer(dt);
    this._stepItems(dt);
    this._stepFireballs(dt);
    this._stepEnemies(dt);
    this._stepBumpedBlocks(dt);
    this._stepParticlesAndPopups(dt);
    this._updateCamera();
  }

  _stepTimer(dt) {
    if (this.rewardMode) {
      this.rewardTimeLeft = Math.max(0, this.rewardTimeLeft - dt);
      this.audio.setHurry(this.rewardTimeLeft <= 15);
      this._autosaveAccum += dt;
      if (this._autosaveAccum >= 1.0) {
        this._autosaveAccum = 0;
        this._emitProgressSave();
      }
      if (this.rewardTimeLeft <= 0) {
        this._triggerTimeUp();
      }
      return;
    }

    this.timeTick += dt;
    if (this.timeTick >= 0.4) {
      this.timeTick -= 0.4;
      this.timeLeft = Math.max(0, this.timeLeft - 1);
      if (this.timeLeft <= 100) {
        this.audio.setHurry(true);
      }
      if (this.timeLeft === 0) {
        this._killPlayer();
      }
    }
  }

  _triggerTimeUp() {
    if (this.state === GAME_STATE.TIME_UP) return;
    this.state = GAME_STATE.TIME_UP;
    this.rewardTimeLeft = 0;
    this.audio.stopMusic();
    this.audio.stageClear();
    const snapshot = this.getRewardSnapshot();
    if (this.ui.onTimeUp) {
      this.ui.onTimeUp(snapshot);
    }
    this._notifyState();
  }

  _stepPlatforms(dt) {
    for (const p of this.platforms) {
      p.prevX = p.x;
      p.prevY = p.y;
      p.time += dt * p.speed;
      const offset = Math.sin(p.time + p.phase) * p.range;
      if (p.axis === "x") {
        p.x = p.originX + offset;
      } else {
        p.y = p.originY + offset;
      }
    }
  }

  _stepPlayer(dt) {
    const p = this.player;
    const held = this.input.held;
    const stepActions = this.input.consumeStepActions();

    if (p.invincibleTimer > 0)
      p.invincibleTimer = Math.max(0, p.invincibleTimer - dt);
    if (p.stompGraceTimer > 0)
      p.stompGraceTimer = Math.max(0, p.stompGraceTimer - dt);
    if (p.fireCooldown > 0) p.fireCooldown = Math.max(0, p.fireCooldown - dt);
    if (p.starTimer > 0) {
      p.starTimer = Math.max(0, p.starTimer - dt);
      if (p.starTimer === 0 && this.level) {
        this.audio.startMusic(this.level.music);
      }
    }

    // Carry player with moving platform
    if (p.onPlatform) {
      p.x += p.onPlatform.x - p.onPlatform.prevX;
      p.y += p.onPlatform.y - p.onPlatform.prevY;
    }

    // Crouch handling (Super / Fire only)
    const wantsCrouch = p.form !== PLAYER_FORM.SMALL && p.onGround && held.down;
    if (wantsCrouch && !p.crouching) {
      p.crouching = true;
      const feet = p.y + p.h;
      p.h = 18;
      p.y = feet - p.h;
    } else if (!wantsCrouch && p.crouching) {
      const feet = p.y + p.h;
      const newY = feet - 28;
      if (!this._rectHitsSolid(p.x, newY, p.w, 28)) {
        p.crouching = false;
        p.h = 28;
        p.y = newY;
      }
    }

    // Fireball on B press (Z) when Fire Mario
    if (
      stepActions.fire &&
      p.form === PLAYER_FORM.FIRE &&
      !p.crouching &&
      p.fireCooldown <= 0 &&
      this.fireballs.length < PHYSICS.MAX_FIREBALLS
    ) {
      const fx = p.facing > 0 ? p.x + p.w : p.x - 8;
      const fy = p.y + 8;
      this.fireballs.push(createFireball(fx, fy, p.facing));
      p.fireCooldown = 0.2;
      this.audio.fireball();
    }

    // Horizontal acceleration & skidding
    const moveDir =
      p.crouching && p.onGround
        ? 0
        : (held.right ? 1 : 0) - (held.left ? 1 : 0);
    const maxSpeed = held.run ? PHYSICS.RUN_MAX_SPEED : PHYSICS.WALK_MAX_SPEED;
    p.skidding = false;

    if (moveDir !== 0) {
      p.facing = moveDir;
      const reversing = p.vx !== 0 && Math.sign(p.vx) !== moveDir;
      if (p.onGround && reversing && Math.abs(p.vx) > 25) {
        p.skidding = true;
        p.vx += moveDir * PHYSICS.SKID_DECEL * dt;
      } else {
        const accel = p.onGround
          ? held.run
            ? PHYSICS.RUN_ACCEL
            : PHYSICS.GROUND_ACCEL
          : PHYSICS.AIR_ACCEL;
        p.vx += moveDir * accel * dt;
      }

      if (Math.abs(p.vx) > maxSpeed) {
        // Ease down smoothly if releasing run button while sprinting
        const decel = 320 * dt;
        if (Math.abs(p.vx) - decel > maxSpeed) {
          p.vx = Math.sign(p.vx) * (Math.abs(p.vx) - decel);
        } else {
          p.vx = Math.sign(p.vx) * maxSpeed;
        }
      }
    } else if (p.onGround) {
      const friction = PHYSICS.GROUND_FRICTION * dt;
      if (Math.abs(p.vx) <= friction) {
        p.vx = 0;
      } else {
        p.vx -= Math.sign(p.vx) * friction;
      }
    }

    // Coyote time & jump buffer
    if (p.onGround) {
      p.coyoteTimer = PHYSICS.COYOTE_TIME;
    } else {
      p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
    }

    if (stepActions.jump) {
      p.jumpBufferTimer = PHYSICS.JUMP_BUFFER_TIME;
    } else {
      p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
    }

    if (p.jumpBufferTimer > 0 && p.coyoteTimer > 0) {
      const speedRatio = Math.min(1, Math.abs(p.vx) / PHYSICS.RUN_MAX_SPEED);
      p.vy = PHYSICS.JUMP_VEL_BASE + PHYSICS.JUMP_VEL_RUN_BONUS * speedRatio;
      p.onGround = false;
      p.onPlatform = null;
      p.coyoteTimer = 0;
      p.jumpBufferTimer = 0;
      if (p.form === PLAYER_FORM.SMALL) {
        this.audio.jumpSmall();
      } else {
        this.audio.jumpBig();
      }
    }

    // Variable gravity
    const gravity =
      p.vy < 0
        ? held.jump
          ? PHYSICS.GRAVITY_HOLD
          : PHYSICS.GRAVITY_RELEASE
        : PHYSICS.GRAVITY_FALL;
    p.vy = Math.min(PHYSICS.MAX_FALL_SPEED, p.vy + gravity * dt);

    // Move & resolve X
    p.x += p.vx * dt;
    this._resolvePlayerX(p);

    // Move & resolve Y
    const prevBottom = p.y + p.h;
    const prevTop = p.y;
    p.y += p.vy * dt;
    this._resolvePlayerY(p, prevBottom, prevTop);

    // Collect world coins & check lava
    this._checkPlayerTileTriggers(p);

    // Checkpoint check (supports multiple checkpoints per world)
    const cps = this.level.checkpoints || [];
    for (let i = this.checkpointIndex + 1; i < cps.length; i++) {
      const cp = cps[i];
      if (p.x >= cp.tx * TILE_SIZE) {
        this.checkpointIndex = i;
        this.audio.powerupAppear();
        this.popups.push(
          createScorePopup(
            cp.tx * TILE_SIZE - 16,
            (cp.ty - 2) * TILE_SIZE,
            "CHECKPOINT!",
          ),
        );
        this._emitProgressSave();
      }
    }

    // Flagpole check
    const flagPx = this.level.flagX * TILE_SIZE + 5;
    if (p.x + p.w >= flagPx) {
      this._triggerFlagpole();
      return;
    }

    // Pit death
    if (p.y > VIRTUAL_HEIGHT + 24) {
      this._killPlayer();
      return;
    }

    // Run animation timer
    if (p.onGround && Math.abs(p.vx) > 8) {
      p.animTimer += dt * (4 + Math.abs(p.vx) / 20);
    } else {
      p.animTimer = 0;
    }
  }

  _resolvePlayerX(p) {
    // Keep within level left boundary
    if (p.x < 0) {
      p.x = 0;
      p.vx = 0;
    }
    const maxRight = this.level.width * TILE_SIZE - p.w;
    if (p.x > maxRight) {
      p.x = maxRight;
      p.vx = 0;
    }

    const topRow = Math.floor((p.y + 1) / TILE_SIZE);
    const bottomRow = Math.floor((p.y + p.h - 1) / TILE_SIZE);

    if (p.vx > 0) {
      const rightCol = Math.floor((p.x + p.w) / TILE_SIZE);
      for (let r = topRow; r <= bottomRow; r++) {
        if (isSolidTile(this._getTile(rightCol, r))) {
          p.x = rightCol * TILE_SIZE - p.w - 0.001;
          p.vx = 0;
          break;
        }
      }
    } else if (p.vx < 0) {
      const leftCol = Math.floor(p.x / TILE_SIZE);
      for (let r = topRow; r <= bottomRow; r++) {
        if (isSolidTile(this._getTile(leftCol, r))) {
          p.x = (leftCol + 1) * TILE_SIZE + 0.001;
          p.vx = 0;
          break;
        }
      }
    }
  }

  _resolvePlayerY(p, prevBottom, prevTop) {
    p.onGround = false;
    p.onPlatform = null;

    const leftCol = Math.floor((p.x + 1) / TILE_SIZE);
    const rightCol = Math.floor((p.x + p.w - 1) / TILE_SIZE);

    if (p.vy >= 0) {
      // Check solid ground tiles
      const bottomRow = Math.floor((p.y + p.h) / TILE_SIZE);
      for (let c = leftCol; c <= rightCol; c++) {
        if (isSolidTile(this._getTile(c, bottomRow))) {
          p.y = bottomRow * TILE_SIZE - p.h;
          p.vy = 0;
          p.onGround = true;
          p.stompCombo = 0;
          this.lastSafePos = { x: p.x, y: p.y };
          break;
        }
      }

      // Check moving platforms (one-way solid top)
      if (!p.onGround) {
        for (const plat of this.platforms) {
          const horizOverlap =
            p.x + p.w > plat.x + 1 && p.x < plat.x + plat.w - 1;
          if (
            horizOverlap &&
            prevBottom <= plat.prevY + 5 &&
            p.y + p.h >= plat.y
          ) {
            p.y = plat.y - p.h;
            p.vy = 0;
            p.onGround = true;
            p.onPlatform = plat;
            p.stompCombo = 0;
            break;
          }
        }
      }
    } else if (p.vy < 0) {
      const topRow = Math.floor(p.y / TILE_SIZE);
      const hitCols = [];
      for (let c = leftCol; c <= rightCol; c++) {
        const tid = this._getTile(c, topRow);
        const hiddenHit =
          tid === TILE.HIDDEN_1UP && prevTop >= (topRow + 1) * TILE_SIZE - 2;
        if (isSolidTile(tid) || hiddenHit) {
          hitCols.push(c);
        }
      }

      if (hitCols.length > 0) {
        // Forgiving corner-nudge when grazing a single block edge
        if (hitCols.length === 1 && leftCol !== rightCol) {
          const hitCol = hitCols[0];
          const tileLeft = hitCol * TILE_SIZE;
          const tileRight = tileLeft + TILE_SIZE;
          if (hitCol === leftCol && tileRight - p.x <= 4) {
            p.x = tileRight + 0.01;
            return;
          }
          if (hitCol === rightCol && p.x + p.w - tileLeft <= 4) {
            p.x = tileLeft - p.w - 0.01;
            return;
          }
        }

        // Choose block closest to player's horizontal center to bump
        const centerX = p.x + p.w / 2;
        let bestCol = hitCols[0];
        let bestDist = Infinity;
        for (const c of hitCols) {
          const dist = Math.abs((c + 0.5) * TILE_SIZE - centerX);
          if (dist < bestDist) {
            bestDist = dist;
            bestCol = c;
          }
        }

        p.y = (topRow + 1) * TILE_SIZE + 0.001;
        p.vy = 0;
        this._bumpTile(bestCol, topRow);
      }
    }
  }

  _checkPlayerTileTriggers(p) {
    const c0 = Math.floor(p.x / TILE_SIZE);
    const c1 = Math.floor((p.x + p.w) / TILE_SIZE);
    const r0 = Math.floor(p.y / TILE_SIZE);
    const r1 = Math.floor((p.y + p.h) / TILE_SIZE);

    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const tid = this._getTile(c, r);
        if (tid === TILE.COIN) {
          this._setTile(c, r, TILE.EMPTY);
          this._addCoin(c * TILE_SIZE, r * TILE_SIZE);
        } else if (tid === TILE.LAVA) {
          this._killPlayer();
          return;
        }
      }
    }
  }

  _bumpTile(tx, ty) {
    const tid = this._getTile(tx, ty);
    this._bumpEntitiesAbove(tx, ty);

    if (tid === TILE.Q_COIN) {
      this._setTile(tx, ty, TILE.USED);
      this.bumpedBlocks.push(createBumpedBlock(tx, ty));
      this.particles.push(createCoinPop(tx, ty));
      this._addCoin(tx * TILE_SIZE, (ty - 1) * TILE_SIZE);
      return;
    }

    if (tid === TILE.Q_POWERUP) {
      this._setTile(tx, ty, TILE.USED);
      this.bumpedBlocks.push(createBumpedBlock(tx, ty));
      const itemType =
        this.player.form === PLAYER_FORM.SMALL ? "mushroom" : "flower";
      this.items.push(createItem(itemType, tx, ty));
      this.audio.powerupAppear();
      return;
    }

    if (tid === TILE.Q_1UP || tid === TILE.HIDDEN_1UP) {
      this._setTile(tx, ty, TILE.USED);
      this.bumpedBlocks.push(createBumpedBlock(tx, ty));
      this.items.push(createItem("oneup", tx, ty));
      this.audio.powerupAppear();
      return;
    }

    if (tid === TILE.Q_STAR) {
      this._setTile(tx, ty, TILE.USED);
      this.bumpedBlocks.push(createBumpedBlock(tx, ty));
      this.items.push(createItem("star", tx, ty));
      this.audio.powerupAppear();
      return;
    }

    if (tid === TILE.BRICK_MULTI_COIN) {
      const key = `${tx},${ty}`;
      const left = this.multiCoinCounts.has(key)
        ? this.multiCoinCounts.get(key)
        : 8;
      this.bumpedBlocks.push(createBumpedBlock(tx, ty));
      this.particles.push(createCoinPop(tx, ty));
      this._addCoin(tx * TILE_SIZE, (ty - 1) * TILE_SIZE);
      if (left <= 1) {
        this._setTile(tx, ty, TILE.USED);
        this.multiCoinCounts.delete(key);
      } else {
        this.multiCoinCounts.set(key, left - 1);
      }
      return;
    }

    if (tid === TILE.BRICK) {
      if (this.player.form !== PLAYER_FORM.SMALL) {
        this._setTile(tx, ty, TILE.EMPTY);
        this.particles.push(...createBrickDebris(tx, ty));
        this.score += 50;
        this.audio.brickBreak();
      } else {
        this.bumpedBlocks.push(createBumpedBlock(tx, ty));
        this.audio.bump();
      }
      return;
    }

    this.audio.bump();
  }

  _bumpEntitiesAbove(tx, ty) {
    const blockBox = {
      x: tx * TILE_SIZE - 2,
      y: (ty - 1) * TILE_SIZE,
      w: TILE_SIZE + 4,
      h: TILE_SIZE,
    };

    for (const e of this.enemies) {
      if (!e.alive || e.flipped || e.squished || e.type === "piranha") continue;
      if (rectsOverlap(blockBox, e)) {
        this._defeatEnemyFlip(e, 100);
      }
    }

    for (const item of this.items) {
      if (!item.alive || item.emerging) continue;
      if (rectsOverlap(blockBox, item)) {
        item.vy = -140;
        if (item.vx !== 0) {
          item.vx =
            item.x + item.w / 2 < (tx + 0.5) * TILE_SIZE
              ? -Math.abs(item.vx)
              : Math.abs(item.vx);
        }
      }
    }
  }

  _stepItems(dt) {
    const p = this.player;
    for (const item of this.items) {
      if (!item.alive) continue;
      item.animTimer += dt;

      if (item.emerging) {
        item.y -= 36 * dt;
        if (item.y <= item.targetY) {
          item.y = item.targetY;
          item.emerging = false;
        }
      } else if (item.type !== "flower") {
        item.vy = Math.min(PHYSICS.MAX_FALL_SPEED, item.vy + 780 * dt);
        item.x += item.vx * dt;
        this._resolveEntityX(item, true);
        item.y += item.vy * dt;
        const landed = this._resolveEntityY(item);
        if (landed && item.type === "star") {
          item.vy = PHYSICS.STAR_BOUNCE;
        }
        if (item.y > VIRTUAL_HEIGHT + 32) {
          item.alive = false;
        }
      }

      if (item.alive && rectsOverlap(p, item)) {
        item.alive = false;
        this._collectItem(item);
      }
    }
    this.items = this.items.filter((i) => i.alive);
  }

  _collectItem(item) {
    const p = this.player;
    if (item.type === "mushroom") {
      if (p.form === PLAYER_FORM.SMALL) {
        setPlayerForm(p, PLAYER_FORM.BIG);
        this.carriedForm = PLAYER_FORM.BIG;
      }
      this._addScore(1000, item.x, item.y);
      this.audio.powerupCollect();
    } else if (item.type === "flower") {
      setPlayerForm(p, PLAYER_FORM.FIRE);
      this.carriedForm = PLAYER_FORM.FIRE;
      this._addScore(1000, item.x, item.y);
      this.audio.powerupCollect();
    } else if (item.type === "oneup") {
      this.lives += 1;
      this.popups.push(createScorePopup(item.x, item.y - 4, "1UP"));
      this.audio.oneUp();
    } else if (item.type === "star") {
      p.starTimer = 11.0;
      this._addScore(1000, item.x, item.y);
      this.audio.powerupCollect();
      this.audio.startMusic("star");
    }
  }

  _stepFireballs(dt) {
    for (const fb of this.fireballs) {
      if (!fb.alive) continue;
      fb.animTimer += dt * 16;
      fb.vy = Math.min(
        PHYSICS.MAX_FALL_SPEED,
        fb.vy + PHYSICS.FIREBALL_GRAVITY * dt,
      );

      fb.x += fb.vx * dt;
      if (this._rectHitsSolid(fb.x, fb.y, fb.w, fb.h)) {
        fb.alive = false;
        this.particles.push(createFirePuff(fb.x, fb.y));
        this.audio.bump();
        continue;
      }

      fb.y += fb.vy * dt;
      if (fb.vy > 0 && this._rectHitsSolid(fb.x, fb.y, fb.w, fb.h)) {
        const row = Math.floor((fb.y + fb.h) / TILE_SIZE);
        fb.y = row * TILE_SIZE - fb.h;
        fb.vy = PHYSICS.FIREBALL_BOUNCE;
      } else if (fb.vy < 0 && this._rectHitsSolid(fb.x, fb.y, fb.w, fb.h)) {
        fb.alive = false;
        this.particles.push(createFirePuff(fb.x, fb.y));
        continue;
      }

      if (
        fb.y > VIRTUAL_HEIGHT + 16 ||
        fb.x < this.cameraX - 32 ||
        fb.x > this.cameraX + this.viewWidth + 32
      ) {
        fb.alive = false;
        continue;
      }

      // Hit enemies
      for (const e of this.enemies) {
        if (!e.alive || e.squished || e.flipped) continue;
        if (rectsOverlap(fb, e)) {
          fb.alive = false;
          this.particles.push(createFirePuff(fb.x, fb.y));
          this._defeatEnemyFlip(e, 200);
          break;
        }
      }
    }
    this.fireballs = this.fireballs.filter((f) => f.alive);
  }

  _stepEnemies(dt) {
    const p = this.player;
    const wakeRight = this.cameraX + this.viewWidth + 40;

    for (const e of this.enemies) {
      if (!e.alive) continue;

      if (e.type === "piranha") {
        this._stepPiranha(e, dt);
        continue;
      }

      if (!e.active) {
        if (e.x <= wakeRight) {
          e.active = true;
        } else {
          continue;
        }
      }

      if (e.squished) {
        e.squishTimer -= dt;
        if (e.squishTimer <= 0) e.alive = false;
        continue;
      }

      if (e.flipped) {
        e.vy += 900 * dt;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        if (e.y > VIRTUAL_HEIGHT + 40) e.alive = false;
        continue;
      }

      if (e.shellSafeTimer > 0) {
        e.shellSafeTimer = Math.max(0, e.shellSafeTimer - dt);
      }

      e.animTimer += dt * 6;
      e.vy = Math.min(PHYSICS.MAX_FALL_SPEED, e.vy + 820 * dt);

      // Red Koopa turns around at platform ledges (classic smart Koopa!)
      if (e.red && !e.inShell && e.onGround) {
        const probeX = e.vx < 0 ? e.x - 2 : e.x + e.w + 2;
        const probeCol = Math.floor(probeX / TILE_SIZE);
        const belowRow = Math.floor((e.y + e.h + 2) / TILE_SIZE);
        if (!isSolidTile(this._getTile(probeCol, belowRow))) {
          e.vx = -e.vx;
          e.facing = Math.sign(e.vx);
        }
      }

      e.x += e.vx * dt;
      const hitWall = this._resolveEntityX(e, true);
      if (hitWall && e.inShell && e.shellMoving) {
        this.audio.bump();
      }
      if (e.vx !== 0) e.facing = Math.sign(e.vx);

      e.y += e.vy * dt;
      e.onGround = this._resolveEntityY(e);

      // Paratroopa hops rhythmically upon landing
      if (e.type === "paratroopa" && e.onGround) {
        e.vy = -215;
        e.onGround = false;
      }

      if (e.y > VIRTUAL_HEIGHT + 32) {
        e.alive = false;
        continue;
      }

      // Moving shell bowls through other enemies!
      if (e.inShell && e.shellMoving) {
        for (const other of this.enemies) {
          if (
            other === e ||
            !other.alive ||
            other.squished ||
            other.flipped ||
            other.type === "piranha"
          ) {
            continue;
          }
          if (rectsOverlap(e, other)) {
            const pts =
              SCORE_COMBO[Math.min(e.shellCombo, SCORE_COMBO.length - 1)];
            e.shellCombo += 1;
            this._defeatEnemyFlip(other, pts);
          }
        }
      } else if (!e.inShell) {
        // Regular enemies bounce off each other gently
        for (const other of this.enemies) {
          if (
            other === e ||
            !other.alive ||
            !other.active ||
            other.squished ||
            other.flipped ||
            other.inShell ||
            other.type === "piranha"
          ) {
            continue;
          }
          if (rectsOverlap(e, other)) {
            if (e.x < other.x) {
              e.vx = -Math.abs(e.vx);
              other.vx = Math.abs(other.vx);
            } else {
              e.vx = Math.abs(e.vx);
              other.vx = -Math.abs(other.vx);
            }
          }
        }
      }

      // Player interaction
      if (rectsOverlap(p, e)) {
        this._handlePlayerEnemyCollision(p, e);
      }
    }

    this.enemies = this.enemies.filter((e) => e.alive);
  }

  _stepPiranha(e, dt) {
    e.animTimer += dt * 7;
    const p = this.player;
    const playerNearPipe = Math.abs(p.x + p.w / 2 - (e.x + e.w / 2)) < 34;

    const topY = e.baseY - 20;
    const hiddenY = e.baseY + 4;

    if (e.state === "hidden") {
      e.y = hiddenY;
      e.phaseTimer -= dt;
      if (e.phaseTimer <= 0 && !playerNearPipe) {
        e.state = "rising";
      }
    } else if (e.state === "rising") {
      e.y -= 20 * dt;
      if (e.y <= topY) {
        e.y = topY;
        e.state = "exposed";
        e.phaseTimer = 1.1;
      }
    } else if (e.state === "exposed") {
      e.phaseTimer -= dt;
      if (e.phaseTimer <= 0) {
        e.state = "lowering";
      }
    } else if (e.state === "lowering") {
      e.y += 22 * dt;
      if (e.y >= hiddenY) {
        e.y = hiddenY;
        e.state = "hidden";
        e.phaseTimer = 2.2;
      }
    }

    // Only collide when peeking above pipe rim (generous inset hurtbox)
    if (e.y < e.baseY - 5) {
      const hitBox = {
        x: e.x + 3,
        y: e.y + 4,
        w: e.w - 6,
        h: Math.max(0, e.baseY - e.y - 4),
      };
      if (rectsOverlap(p, hitBox)) {
        if (p.starTimer > 0) {
          this._defeatEnemyFlip(e, 200);
        } else {
          this._hurtPlayer();
        }
      }
    }
  }

  _handlePlayerEnemyCollision(p, e) {
    // Starman invincibility flattens everything!
    if (p.starTimer > 0) {
      this._defeatEnemyFlip(e, 200);
      return;
    }

    // Stationary shell can be kicked by walking into it
    if (e.inShell && !e.shellMoving) {
      const kickDir = p.x + p.w / 2 < e.x + e.w / 2 ? 1 : -1;
      e.vx = kickDir * PHYSICS.SHELL_SPEED;
      e.shellMoving = true;
      e.shellCombo = 0;
      e.shellSafeTimer = 0.2;
      this.audio.kick();
      this._addScore(400, e.x, e.y);
      return;
    }

    if (e.inShell && e.shellSafeTimer > 0) {
      return;
    }

    // Generous stomp check from above (forgiving even at high fall speed or near jump apex)
    const playerBottom = p.y + p.h;
    const playerCenterY = p.y + p.h * 0.5;
    const enemyCenterY = e.y + e.h * 0.5;
    const stompDepthLimit = Math.max(14, e.h * 0.72);
    const isStomp =
      !p.onGround &&
      p.vy >= -30 &&
      (playerBottom - e.y <= stompDepthLimit || playerCenterY < enemyCenterY);

    if (isStomp) {
      const bounce = this.input.held.jump
        ? PHYSICS.STOMP_BOUNCE_HIGH
        : PHYSICS.STOMP_BOUNCE_LOW;
      p.vy = bounce;
      p.y = e.y - p.h;
      p.stompGraceTimer = 0.16;

      const pts = SCORE_COMBO[Math.min(p.stompCombo, SCORE_COMBO.length - 1)];
      p.stompCombo += 1;

      if (e.type === "goomba") {
        e.squished = true;
        e.squishTimer = 0.45;
        e.vx = 0;
        this.audio.stomp();
        this._addScore(pts, e.x, e.y);
      } else if (e.type === "paratroopa") {
        // Lose wings -> becomes regular Koopa
        e.type = "koopa";
        e.vy = 0;
        this.audio.stomp();
        this._addScore(pts, e.x, e.y);
      } else if (e.type === "koopa") {
        if (!e.inShell) {
          e.inShell = true;
          e.shellMoving = false;
          e.vx = 0;
          const feet = e.y + e.h;
          e.h = 14;
          e.y = feet - e.h;
          this.audio.stomp();
          this._addScore(pts, e.x, e.y);
        } else {
          // Stop a spinning shell!
          e.shellMoving = false;
          e.vx = 0;
          this.audio.stomp();
          this._addScore(pts, e.x, e.y);
        }
      }
      return;
    }

    // Forgiving inset hurtbox so grazing enemy pixel edges doesn't cause cheap hits
    if (p.stompGraceTimer > 0) return;
    const enemyHurtBox = {
      x: e.x + 3,
      y: e.y + 4,
      w: Math.max(4, e.w - 6),
      h: Math.max(4, e.h - 4),
    };
    if (!rectsOverlap(p, enemyHurtBox)) {
      return;
    }

    // Otherwise player takes damage
    this._hurtPlayer();
  }

  _defeatEnemyFlip(e, pts) {
    e.flipped = true;
    e.vx = (Math.random() > 0.5 ? 1 : -1) * 45;
    e.vy = -170;
    this.audio.kick();
    this._addScore(pts, e.x, e.y);
  }

  _hurtPlayer() {
    const p = this.player;
    if (p.invincibleTimer > 0 || p.starTimer > 0 || p.dead) return;

    if (p.form === PLAYER_FORM.FIRE) {
      setPlayerForm(p, PLAYER_FORM.BIG);
      this.carriedForm = PLAYER_FORM.BIG;
      p.invincibleTimer = 2.5;
      p.vy = -120;
      this.audio.hurt();
    } else if (p.form === PLAYER_FORM.BIG) {
      setPlayerForm(p, PLAYER_FORM.SMALL);
      this.carriedForm = PLAYER_FORM.SMALL;
      p.invincibleTimer = 2.5;
      p.vy = -120;
      this.audio.hurt();
    } else {
      this._killPlayer();
    }
  }

  _killPlayer() {
    if (this.state === GAME_STATE.DYING) return;
    this.state = GAME_STATE.DYING;
    this.player.dead = true;
    this.player.vx = 0;
    this.player.vy = -255;
    this.player.deathTimer = this.rewardMode ? 1.5 : 2.2;
    this.carriedForm = PLAYER_FORM.SMALL;
    this.deaths += 1;
    if (!this.rewardMode) {
      this.lives -= 1;
    } else {
      // If time expires mid-death, resume cleanly at checkpoint/spawn
      this.lastSafePos = null;
      this._emitProgressSave();
    }
    this.audio.die();
    this._notifyState();
  }

  _stepDying(dt) {
    const p = this.player;
    p.deathTimer -= dt;
    if (p.deathTimer < (this.rewardMode ? 1.2 : 1.85)) {
      p.vy += 680 * dt;
      p.y += p.vy * dt;
    }
    if (p.deathTimer <= 0) {
      if (!this.rewardMode && this.lives <= 0) {
        this.state = GAME_STATE.GAME_OVER;
        this.audio.gameOver();
        this._notifyState();
      } else {
        this._beginLevelIntro(this.rewardMode ? 0.9 : 1.45);
      }
    }
  }

  _triggerFlagpole() {
    const p = this.player;
    const poleX = this.level.flagX * TILE_SIZE;
    const heightRatio = Math.max(
      0,
      Math.min(1, (12 * TILE_SIZE - p.y) / (9 * TILE_SIZE)),
    );
    const bonusTiers = [100, 400, 800, 2000, 5000];
    const bonus =
      bonusTiers[Math.min(bonusTiers.length - 1, Math.floor(heightRatio * 5))];

    this._addScore(bonus, poleX, p.y);
    this.audio.flagpole();

    p.x = poleX - p.w + 7;
    p.vx = 0;
    p.vy = 0;
    p.facing = 1;

    this.state = GAME_STATE.FLAGPOLE;
    this.flagState = {
      phase: "slide", // slide -> walk -> tally -> done
      flagY: 3 * TILE_SIZE,
      targetFlagY: 11 * TILE_SIZE,
      castleDoorX: (this.level.castleX + 2) * TILE_SIZE + 2,
      timer: 0,
      hiddenInCastle: false,
    };
    this._notifyState();
  }

  _stepFlagpole(dt) {
    const p = this.player;
    const fs = this.flagState;
    const baseY = 12 * TILE_SIZE - p.h;

    if (fs.phase === "slide") {
      p.y = Math.min(baseY, p.y + 110 * dt);
      fs.flagY = Math.min(fs.targetFlagY, fs.flagY + 115 * dt);
      if (p.y >= baseY && fs.flagY >= fs.targetFlagY) {
        fs.phase = "walk";
        this.audio.stageClear();
      }
    } else if (fs.phase === "walk") {
      p.vx = 64;
      p.vy = Math.min(PHYSICS.MAX_FALL_SPEED, p.vy + PHYSICS.GRAVITY_FALL * dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const bottomRow = Math.floor((p.y + p.h) / TILE_SIZE);
      if (
        isSolidTile(
          this._getTile(Math.floor((p.x + p.w / 2) / TILE_SIZE), bottomRow),
        )
      ) {
        p.y = bottomRow * TILE_SIZE - p.h;
        p.vy = 0;
        p.onGround = true;
      }
      p.animTimer += dt * 9;

      if (p.x >= fs.castleDoorX) {
        fs.hiddenInCastle = true;
        fs.phase = "tally";
        fs.timer = 0.4;
      }
    } else if (fs.phase === "tally") {
      if (!this.rewardMode && this.timeLeft > 0) {
        const take = Math.min(this.timeLeft, 6);
        this.timeLeft -= take;
        this.score += take * 50;
      } else {
        fs.timer -= dt;
        if (fs.timer <= 0) {
          this.checkpointIndex = -1;
          if (this.levelIndex + 1 < LEVEL_BUILDERS.length) {
            this.levelIndex += 1;
            this.lastSafePos = null;
            this._emitProgressSave();
            this._beginLevelIntro(this.rewardMode ? 1.0 : 1.45);
          } else if (this.rewardMode) {
            // In timed reward mode, celebrate and loop back to 1-1 to keep playing until time runs out!
            this.worldsCleared += 1;
            this.score += 5000;
            this.levelIndex = 0;
            this.lastSafePos = null;
            this._emitProgressSave();
            this._beginLevelIntro(1.1);
          } else {
            this.state = GAME_STATE.VICTORY;
            this._notifyState();
          }
        }
      }
    }
    this._updateCamera();
  }

  _stepBumpedBlocks(dt) {
    for (const b of this.bumpedBlocks) {
      b.timer += dt;
    }
    this.bumpedBlocks = this.bumpedBlocks.filter((b) => b.timer < b.duration);
  }

  _stepParticlesAndPopups(dt) {
    for (const part of this.particles) {
      part.life -= dt;
      if (part.kind === "shard") {
        part.vy += 680 * dt;
        part.x += part.vx * dt;
        part.y += part.vy * dt;
      } else if (part.kind === "coin") {
        part.vy += 760 * dt;
        part.y += part.vy * dt;
        part.animTimer += dt * 20;
      }
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    for (const pop of this.popups) {
      pop.life -= dt;
      pop.y -= 28 * dt;
    }
    this.popups = this.popups.filter((p) => p.life > 0);
  }

  _addCoin(x, y) {
    this.coins += 1;
    this.score += 200;
    this.audio.coin();
    if (this.coins >= 100) {
      this.coins -= 100;
      this.lives += 1;
      this.audio.oneUp();
      this.popups.push(createScorePopup(x, y - 6, "1UP"));
    } else {
      this.popups.push(createScorePopup(x, y - 2, "200"));
    }
  }

  _addScore(pts, x, y) {
    this.score += pts;
    this.popups.push(createScorePopup(x, y - 4, pts));
  }

  _getTile(tx, ty) {
    if (!this.level) return TILE.EMPTY;
    if (tx < 0 || tx >= this.level.width) return TILE.HARD;
    if (ty < 0 || ty >= WORLD_ROWS) return TILE.EMPTY;
    return this.level.grid[ty][tx];
  }

  _setTile(tx, ty, id) {
    if (!this.level) return;
    if (tx >= 0 && tx < this.level.width && ty >= 0 && ty < WORLD_ROWS) {
      this.level.grid[ty][tx] = id;
      this.tileDiffs.set(`${tx},${ty}`, id);
    }
  }

  _rectHitsSolid(x, y, w, h) {
    const c0 = Math.floor((x + 0.5) / TILE_SIZE);
    const c1 = Math.floor((x + w - 0.5) / TILE_SIZE);
    const r0 = Math.floor((y + 0.5) / TILE_SIZE);
    const r1 = Math.floor((y + h - 0.5) / TILE_SIZE);
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        if (isSolidTile(this._getTile(c, r))) return true;
      }
    }
    return false;
  }

  _resolveEntityX(ent, bounce = false) {
    const topRow = Math.floor((ent.y + 1) / TILE_SIZE);
    const bottomRow = Math.floor((ent.y + ent.h - 1) / TILE_SIZE);
    if (ent.vx > 0) {
      const rightCol = Math.floor((ent.x + ent.w) / TILE_SIZE);
      for (let r = topRow; r <= bottomRow; r++) {
        if (isSolidTile(this._getTile(rightCol, r))) {
          ent.x = rightCol * TILE_SIZE - ent.w - 0.01;
          ent.vx = bounce ? -ent.vx : 0;
          return true;
        }
      }
    } else if (ent.vx < 0) {
      const leftCol = Math.floor(ent.x / TILE_SIZE);
      for (let r = topRow; r <= bottomRow; r++) {
        if (isSolidTile(this._getTile(leftCol, r))) {
          ent.x = (leftCol + 1) * TILE_SIZE + 0.01;
          ent.vx = bounce ? -ent.vx : 0;
          return true;
        }
      }
    }
    return false;
  }

  _resolveEntityY(ent) {
    const leftCol = Math.floor((ent.x + 1) / TILE_SIZE);
    const rightCol = Math.floor((ent.x + ent.w - 1) / TILE_SIZE);
    if (ent.vy >= 0) {
      const bottomRow = Math.floor((ent.y + ent.h) / TILE_SIZE);
      for (let c = leftCol; c <= rightCol; c++) {
        if (isSolidTile(this._getTile(c, bottomRow))) {
          ent.y = bottomRow * TILE_SIZE - ent.h;
          ent.vy = 0;
          return true;
        }
      }
    } else if (ent.vy < 0) {
      const topRow = Math.floor(ent.y / TILE_SIZE);
      for (let c = leftCol; c <= rightCol; c++) {
        if (isSolidTile(this._getTile(c, topRow))) {
          ent.y = (topRow + 1) * TILE_SIZE;
          ent.vy = 0;
          return false;
        }
      }
    }
    return false;
  }

  _updateCamera() {
    if (!this.player || !this.level) return;
    const targetX = this.player.x - this.viewWidth * 0.36;
    // Smooth responsive horizontal tracking
    this.cameraX += (targetX - this.cameraX) * 0.16;
    this._clampCamera();
  }

  _clampCamera() {
    if (!this.level) return;
    const maxCam = Math.max(0, this.level.width * TILE_SIZE - this.viewWidth);
    this.cameraX = Math.max(0, Math.min(maxCam, this.cameraX));
  }

  // --- Rendering ---

  _render() {
    const ctx = this.ctx;
    ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    ctx.imageSmoothingEnabled = false;

    if (this.state === GAME_STATE.LEVEL_INTRO) {
      this._renderLevelIntro(ctx);
      return;
    }

    const theme = this.atlas.themes[this.level.theme];
    const camX = Math.round(this.cameraX);

    // 1. Sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, VIRTUAL_HEIGHT);
    skyGrad.addColorStop(0, theme.palette.skyTop);
    skyGrad.addColorStop(1, theme.palette.skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, this.viewWidth + 2, VIRTUAL_HEIGHT);

    // 2. Parallax clouds, hills, bushes
    this._renderScenery(ctx, theme.palette, camX);

    // 3. Castle behind player & flagpole
    this._renderCastle(ctx, theme.palette, camX);

    // 4. Piranha plants (rendered behind pipe lips!)
    this._renderPiranhas(ctx, camX);

    // 5. Visible tilemap
    this._renderTiles(ctx, theme, camX);

    // 6. Checkpoint marker & end flagpole pennant
    this._renderCheckpointFlag(ctx, camX);
    this._renderFlagPennant(ctx, camX);

    // 7. Moving platforms
    for (const plat of this.platforms) {
      const sx = Math.round(plat.x - camX);
      const sy = Math.round(plat.y);
      ctx.drawImage(this.atlas.misc.movingPlatform, sx, sy, plat.w, plat.h);
    }

    // 8. Items
    this._renderItems(ctx, camX);

    // 9. Enemies (non-piranha)
    this._renderEnemies(ctx, camX);

    // 10. Player
    if (!this.flagState || !this.flagState.hiddenInCastle) {
      this._renderPlayer(ctx, camX);
    }

    // 11. Fireballs & particles & floating popups
    this._renderFireballsAndEffects(ctx, theme, camX);

    // 12. Classic NES top HUD
    this._renderHud(ctx);
  }

  _renderLevelIntro(ctx) {
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, this.viewWidth + 2, VIRTUAL_HEIGHT);
    this._renderHud(ctx);

    const cx = Math.floor(this.viewWidth / 2);
    const worldLabel = `WORLD ${this.level.id}`;
    drawPixelText(
      ctx,
      worldLabel,
      cx - (worldLabel.length * 6) / 2,
      82,
      "#ffffff",
    );
    drawPixelText(
      ctx,
      this.level.name,
      cx - (this.level.name.length * 6) / 2,
      98,
      "#fbd000",
    );

    const heroIcon = this._getHeroAtlas().small.idle.right;
    if (this.rewardMode) {
      const timeLabel = `TIME LEFT ${formatCountdown(this.rewardTimeLeft)}`;
      drawPixelText(
        ctx,
        timeLabel,
        cx - (timeLabel.length * 6) / 2,
        120,
        "#80f860",
      );
      const deathLabel = `DEATHS ${this.deaths}`;
      drawPixelText(
        ctx,
        deathLabel,
        cx - (deathLabel.length * 6) / 2,
        134,
        "#ffffff",
      );
    } else {
      ctx.drawImage(heroIcon, cx - 26, 122);
      drawPixelText(ctx, `× ${this.lives}`, cx - 4, 127, "#ffffff");
    }
  }

  _renderScenery(ctx, pal, camX) {
    const theme = this.level.theme;
    if (theme === "oxford") {
      this._renderOxfordScenery(ctx, pal, camX);
      return;
    }
    if (theme === "london") {
      this._renderLondonScenery(ctx, pal, camX);
      return;
    }
    if (theme === "paris") {
      this._renderParisScenery(ctx, pal, camX);
      return;
    }

    const isUnderground = theme === "underground";

    // Distant hills (0.25x parallax)
    const hillSpan = 160;
    const hillOffset = Math.floor((camX * 0.25) % hillSpan);
    for (
      let hx = -hillOffset - hillSpan;
      hx < this.viewWidth + hillSpan;
      hx += hillSpan
    ) {
      // Large hill
      ctx.fillStyle = pal.hillMain;
      ctx.beginPath();
      ctx.moveTo(hx + 10, 208);
      ctx.lineTo(hx + 46, 152);
      ctx.lineTo(hx + 82, 208);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = pal.hillLight;
      ctx.fillRect(hx + 40, 168, 6, 4);
      ctx.fillRect(hx + 34, 182, 8, 4);
      ctx.fillRect(hx + 50, 184, 6, 4);

      // Small hill
      ctx.fillStyle = pal.hillDark;
      ctx.beginPath();
      ctx.moveTo(hx + 94, 208);
      ctx.lineTo(hx + 118, 174);
      ctx.lineTo(hx + 142, 208);
      ctx.closePath();
      ctx.fill();
    }

    if (isUnderground) return;

    // Fluffy pixel clouds (0.35x parallax)
    const cloudSpan = 140;
    const cloudOffset = Math.floor((camX * 0.35) % cloudSpan);
    for (
      let cx = -cloudOffset - cloudSpan;
      cx < this.viewWidth + cloudSpan;
      cx += cloudSpan
    ) {
      const cy =
        36 +
        ((Math.abs(Math.floor((cx + camX * 0.35) / cloudSpan)) * 17) % 3) * 14;
      this._drawCloud(ctx, Math.round(cx), cy, pal);
    }

    // Foreground bushes (0.6x parallax)
    const bushSpan = 128;
    const bushOffset = Math.floor((camX * 0.6) % bushSpan);
    for (
      let bx = -bushOffset - bushSpan;
      bx < this.viewWidth + bushSpan;
      bx += bushSpan
    ) {
      const x = Math.round(bx + 24);
      ctx.fillStyle = pal.bushMain;
      ctx.fillRect(x, 198, 36, 10);
      ctx.fillRect(x + 4, 193, 28, 6);
      ctx.fillRect(x + 10, 189, 16, 5);
      ctx.fillStyle = pal.bushLight;
      ctx.fillRect(x + 12, 191, 8, 3);
      ctx.fillRect(x + 6, 196, 6, 3);
    }
  }

  _drawCloud(ctx, x, y, pal) {
    ctx.fillStyle = pal.cloudShadow;
    ctx.fillRect(x + 2, y + 12, 34, 4);
    ctx.fillStyle = pal.cloudMain;
    ctx.fillRect(x + 2, y + 6, 34, 7);
    ctx.fillRect(x + 6, y + 2, 24, 5);
    ctx.fillRect(x + 12, y, 12, 3);
  }

  _renderCloudsParallax(ctx, pal, camX, speed = 0.3) {
    const cloudSpan = 150;
    const cloudOffset = Math.floor((camX * speed) % cloudSpan);
    for (
      let cx = -cloudOffset - cloudSpan;
      cx < this.viewWidth + cloudSpan;
      cx += cloudSpan
    ) {
      const cy =
        34 +
        ((Math.abs(Math.floor((cx + camX * speed) / cloudSpan)) * 17) % 3) * 14;
      this._drawCloud(ctx, Math.round(cx), cy, pal);
    }
  }

  _renderOxfordScenery(ctx, pal, camX) {
    this._renderCloudsParallax(ctx, pal, camX, 0.28);

    // Dreaming Spires skyline: Radcliffe Camera, Gothic Spire, College Quad (0.22x parallax)
    const span = 240;
    const offset = Math.floor((camX * 0.22) % span);
    const groundY = 208;

    for (let sx = -offset - span; sx < this.viewWidth + span; sx += span) {
      const x = Math.round(sx);

      // 1. College Quad building with honey Cotswold stone & crenellations
      ctx.fillStyle = "#c8a96e";
      ctx.fillRect(x + 6, groundY - 46, 56, 46);
      ctx.fillStyle = "#ebd29a";
      ctx.fillRect(x + 6, groundY - 46, 56, 3);
      for (let m = 0; m < 7; m++) {
        ctx.fillStyle = "#c8a96e";
        ctx.fillRect(x + 7 + m * 8, groundY - 51, 5, 5);
      }
      ctx.fillStyle = "#5c4830";
      for (let w = 0; w < 4; w++) {
        ctx.fillRect(x + 12 + w * 12, groundY - 36, 6, 12);
        ctx.fillRect(x + 12 + w * 12, groundY - 18, 6, 10);
      }

      // 2. Radcliffe Camera (circular drum + lead dome + lantern)
      const rx = x + 80;
      ctx.fillStyle = "#d4b578";
      ctx.fillRect(rx, groundY - 48, 52, 48);
      ctx.fillStyle = "#f2dca4";
      ctx.fillRect(rx - 2, groundY - 50, 56, 4);
      // Drum columns & arched windows
      ctx.fillStyle = "#624b2c";
      for (let w = 0; w < 5; w++) {
        ctx.fillRect(rx + 5 + w * 9, groundY - 40, 5, 13);
        ctx.fillRect(rx + 5 + w * 9, groundY - 20, 5, 11);
      }
      // Lead-blue dome
      ctx.fillStyle = "#5f7a98";
      ctx.fillRect(rx + 6, groundY - 62, 40, 12);
      ctx.fillRect(rx + 10, groundY - 70, 32, 8);
      ctx.fillRect(rx + 15, groundY - 76, 22, 6);
      ctx.fillStyle = "#8aa6c4";
      ctx.fillRect(rx + 12, groundY - 68, 8, 14);
      // Cupola lantern & finial
      ctx.fillStyle = "#ebd29a";
      ctx.fillRect(rx + 22, groundY - 86, 8, 10);
      ctx.fillStyle = "#5f7a98";
      ctx.fillRect(rx + 23, groundY - 90, 6, 4);
      ctx.fillRect(rx + 25, groundY - 96, 2, 6);

      // 3. St Mary's / Magdalen Gothic Spire
      const spx = x + 158;
      ctx.fillStyle = "#c2a266";
      ctx.fillRect(spx, groundY - 66, 28, 66);
      ctx.fillStyle = "#ebd29a";
      ctx.fillRect(spx, groundY - 66, 3, 66);
      // Corner pinnacles
      ctx.fillStyle = "#d8ba7e";
      ctx.fillRect(spx - 1, groundY - 78, 4, 12);
      ctx.fillRect(spx + 25, groundY - 78, 4, 12);
      // Slender Gothic spire
      ctx.fillStyle = "#d4b578";
      ctx.beginPath();
      ctx.moveTo(spx + 4, groundY - 66);
      ctx.lineTo(spx + 14, groundY - 122);
      ctx.lineTo(spx + 24, groundY - 66);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#f2dca4";
      ctx.fillRect(spx + 13, groundY - 128, 2, 8);
      // Tall Gothic lancet windows
      ctx.fillStyle = "#564126";
      ctx.fillRect(spx + 7, groundY - 56, 4, 18);
      ctx.fillRect(spx + 17, groundY - 56, 4, 18);
      ctx.fillRect(spx + 10, groundY - 26, 8, 16);

      // 4. Smaller college hall & chimney
      ctx.fillStyle = "#b89658";
      ctx.fillRect(x + 194, groundY - 38, 38, 38);
      ctx.fillStyle = "#6c5234";
      ctx.fillRect(x + 202, groundY - 46, 5, 8);
      ctx.fillStyle = "#564126";
      ctx.fillRect(x + 200, groundY - 28, 6, 10);
      ctx.fillRect(x + 214, groundY - 28, 6, 10);
    }

    // Lush riverbank greenery (0.55x parallax)
    const bushSpan = 136;
    const bushOffset = Math.floor((camX * 0.55) % bushSpan);
    for (
      let bx = -bushOffset - bushSpan;
      bx < this.viewWidth + bushSpan;
      bx += bushSpan
    ) {
      const x = Math.round(bx + 20);
      ctx.fillStyle = pal.bushMain;
      ctx.fillRect(x, 198, 38, 10);
      ctx.fillRect(x + 5, 193, 28, 6);
      ctx.fillRect(x + 11, 189, 16, 5);
      ctx.fillStyle = pal.bushLight;
      ctx.fillRect(x + 13, 191, 8, 3);
    }
  }

  _renderLondonScenery(ctx, pal, camX) {
    this._renderCloudsParallax(ctx, pal, camX, 0.28);

    // Iconic London skyline: Big Ben, London Eye, Tower Bridge, The Shard (0.22x parallax)
    const span = 280;
    const offset = Math.floor((camX * 0.22) % span);
    const groundY = 208;

    for (let sx = -offset - span; sx < this.viewWidth + span; sx += span) {
      const x = Math.round(sx);

      // 1. Elizabeth Tower (Big Ben)
      const bx = x + 16;
      ctx.fillStyle = "#a8946c";
      ctx.fillRect(bx, groundY - 94, 24, 94);
      ctx.fillStyle = "#d4c094";
      ctx.fillRect(bx, groundY - 94, 3, 94);
      // Clock housing band
      ctx.fillStyle = "#88744e";
      ctx.fillRect(bx - 2, groundY - 106, 28, 22);
      // Glowing pixel clock face
      ctx.fillStyle = "#fff6cc";
      ctx.fillRect(bx + 4, groundY - 102, 16, 14);
      ctx.fillStyle = "#222018";
      ctx.fillRect(bx + 11, groundY - 100, 2, 6);
      ctx.fillRect(bx + 11, groundY - 95, 5, 2);
      // Gothic spire roof
      ctx.fillStyle = "#2e4852";
      ctx.beginPath();
      ctx.moveTo(bx - 2, groundY - 106);
      ctx.lineTo(bx + 12, groundY - 134);
      ctx.lineTo(bx + 26, groundY - 106);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fbd000";
      ctx.fillRect(bx + 11, groundY - 138, 2, 6);
      // Tower vertical ribbing
      ctx.fillStyle = "#7a6846";
      ctx.fillRect(bx + 6, groundY - 82, 2, 78);
      ctx.fillRect(bx + 16, groundY - 82, 2, 78);

      // 2. London Eye ferris wheel
      const ex = x + 84;
      const ey = groundY - 52;
      const er = 32;
      ctx.strokeStyle = "#c8d8f0";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ex, ey, er, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.strokeStyle = "#8ca4c8";
      for (let a = 0; a < 8; a++) {
        const ang = (a * Math.PI) / 4 + this.globalTime * 0.12;
        ctx.beginPath();
        ctx.moveTo(ex, ey);
        ctx.lineTo(ex + Math.cos(ang) * er, ey + Math.sin(ang) * er);
        ctx.stroke();
      }
      // A-frame support legs
      ctx.strokeStyle = "#98a8c0";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ex - 16, groundY);
      ctx.lineTo(ex, ey);
      ctx.lineTo(ex + 12, groundY);
      ctx.stroke();

      // 3. Tower Bridge (twin Gothic towers + upper walkway + cables)
      const tx = x + 136;
      const drawBridgeTower = (txPos) => {
        ctx.fillStyle = "#9aa4b2";
        ctx.fillRect(txPos, groundY - 68, 18, 68);
        ctx.fillStyle = "#c6d0de";
        ctx.fillRect(txPos, groundY - 68, 2, 68);
        // Pointed blue-slate turret roof
        ctx.fillStyle = "#324c6c";
        ctx.beginPath();
        ctx.moveTo(txPos - 1, groundY - 68);
        ctx.lineTo(txPos + 9, groundY - 84);
        ctx.lineTo(txPos + 19, groundY - 68);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#3c4654";
        ctx.fillRect(txPos + 5, groundY - 54, 8, 10);
        ctx.fillRect(txPos + 5, groundY - 34, 8, 12);
      };
      drawBridgeTower(tx);
      drawBridgeTower(tx + 54);
      // High horizontal walkways
      ctx.fillStyle = "#6890c4";
      ctx.fillRect(tx + 18, groundY - 60, 36, 4);
      ctx.fillRect(tx + 18, groundY - 52, 36, 3);
      // Roadway deck
      ctx.fillStyle = "#4c5c70";
      ctx.fillRect(tx - 12, groundY - 22, 96, 5);

      // 4. The Shard glass spire
      const shx = x + 236;
      ctx.fillStyle = "#5678a8";
      ctx.beginPath();
      ctx.moveTo(shx, groundY);
      ctx.lineTo(shx + 12, groundY - 126);
      ctx.lineTo(shx + 26, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#8cb4e4";
      ctx.beginPath();
      ctx.moveTo(shx + 12, groundY - 126);
      ctx.lineTo(shx + 18, groundY);
      ctx.lineTo(shx + 11, groundY);
      ctx.closePath();
      ctx.fill();
    }
  }

  _renderParisScenery(ctx, pal, camX) {
    // Subtle twinkling twilight stars in upper sky
    ctx.fillStyle = "#fff6cc";
    for (let i = 0; i < 18; i++) {
      const sx = (i * 53 + 17) % Math.max(240, Math.ceil(this.viewWidth));
      const sy = 26 + ((i * 29) % 44);
      if (Math.floor(this.globalTime * 2 + i) % 3 !== 0) {
        ctx.fillRect(sx, sy, 1, 1);
      }
    }

    this._renderCloudsParallax(ctx, pal, camX, 0.26);

    // Parisian skyline: Eiffel Tower, Haussmann roofs, Arc de Triomphe, Sacré-Cœur (0.22x parallax)
    const span = 280;
    const offset = Math.floor((camX * 0.22) % span);
    const groundY = 208;

    for (let sx = -offset - span; sx < this.viewWidth + span; sx += span) {
      const x = Math.round(sx);

      // 1. Haussmann apartment block with slate mansard roof & warm lit windows
      ctx.fillStyle = "#c8b498";
      ctx.fillRect(x + 8, groundY - 46, 52, 46);
      ctx.fillStyle = "#3e4c6c";
      ctx.fillRect(x + 10, groundY - 56, 48, 10);
      ctx.fillStyle = "#ffe888";
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 4; col++) {
          ctx.fillRect(x + 14 + col * 11, groundY - 40 + row * 16, 5, 8);
        }
      }

      // 2. Eiffel Tower lattice silhouette with golden beacon
      const ex = x + 98;
      ctx.fillStyle = "#4c384e";
      // Upper spire
      ctx.beginPath();
      ctx.moveTo(ex - 4, groundY - 76);
      ctx.lineTo(ex, groundY - 134);
      ctx.lineTo(ex + 4, groundY - 76);
      ctx.closePath();
      ctx.fill();
      // Mid section
      ctx.beginPath();
      ctx.moveTo(ex - 13, groundY - 38);
      ctx.lineTo(ex - 4, groundY - 76);
      ctx.lineTo(ex + 4, groundY - 76);
      ctx.lineTo(ex + 13, groundY - 38);
      ctx.closePath();
      ctx.fill();
      // Base legs
      ctx.beginPath();
      ctx.moveTo(ex - 26, groundY);
      ctx.lineTo(ex - 13, groundY - 38);
      ctx.lineTo(ex + 13, groundY - 38);
      ctx.lineTo(ex + 26, groundY);
      ctx.closePath();
      ctx.fill();
      // Cutout arch under base legs
      ctx.fillStyle = pal.skyBottom;
      ctx.beginPath();
      ctx.arc(ex, groundY + 2, 13, Math.PI, 0);
      ctx.fill();
      // Observation decks & twinkling iron lights
      ctx.fillStyle = "#7a586c";
      ctx.fillRect(ex - 16, groundY - 40, 32, 4);
      ctx.fillRect(ex - 8, groundY - 78, 16, 3);
      ctx.fillStyle =
        Math.floor(this.globalTime * 4) % 2 === 0 ? "#fff490" : "#f8b848";
      ctx.fillRect(ex - 1, groundY - 138, 2, 5);
      ctx.fillRect(ex - 5, groundY - 56, 2, 2);
      ctx.fillRect(ex + 3, groundY - 64, 2, 2);
      ctx.fillRect(ex - 10, groundY - 26, 2, 2);
      ctx.fillRect(ex + 8, groundY - 22, 2, 2);

      // 3. Arc de Triomphe
      const ax = x + 152;
      ctx.fillStyle = "#d8c4a4";
      ctx.fillRect(ax, groundY - 48, 44, 48);
      ctx.fillStyle = "#f4e6cc";
      ctx.fillRect(ax - 2, groundY - 52, 48, 5);
      ctx.fillRect(ax, groundY - 38, 44, 2);
      // Central vault opening
      ctx.fillStyle = "#483658";
      ctx.fillRect(ax + 14, groundY - 28, 16, 28);
      ctx.beginPath();
      ctx.arc(ax + 22, groundY - 28, 8, Math.PI, 0);
      ctx.fill();

      // 4. Sacré-Cœur Basilica domes
      const scx = x + 218;
      ctx.fillStyle = "#e6dcc8";
      ctx.fillRect(scx, groundY - 36, 44, 36);
      ctx.fillStyle = "#f6efe0";
      ctx.beginPath();
      ctx.arc(scx + 22, groundY - 36, 12, Math.PI, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(scx + 8, groundY - 34, 7, Math.PI, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(scx + 36, groundY - 34, 7, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(scx + 21, groundY - 54, 2, 8);
    }
  }

  _renderCastle(ctx, pal, camX) {
    const cx = Math.round(this.level.castleX * TILE_SIZE - camX);
    if (cx > this.viewWidth + 96 || cx + 80 < -16) return;

    const baseY = 13 * TILE_SIZE;
    // Main fortress body (5 tiles wide x 5 tiles tall)
    ctx.fillStyle = pal.castleMain;
    ctx.fillRect(cx, baseY - 48, 80, 48);
    // Upper tower
    ctx.fillRect(cx + 16, baseY - 76, 48, 28);
    // Battlements
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(cx + i * 16 + 2, baseY - 54, 10, 6);
    }
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(cx + 16 + i * 16 + 2, baseY - 82, 10, 6);
    }
    // Brick highlights
    ctx.fillStyle = pal.castleLight;
    ctx.fillRect(cx, baseY - 48, 80, 2);
    ctx.fillRect(cx + 16, baseY - 76, 48, 2);
    // Windows
    ctx.fillStyle = "#000000";
    ctx.fillRect(cx + 24, baseY - 68, 8, 12);
    ctx.fillRect(cx + 48, baseY - 68, 8, 12);
    // Archway door
    ctx.fillRect(cx + 32, baseY - 26, 16, 26);
    ctx.fillRect(cx + 34, baseY - 30, 12, 4);
    // Mortar lines
    ctx.fillStyle = pal.castleDark;
    for (let y = baseY - 40; y < baseY; y += 8) {
      ctx.fillRect(cx, y, 31, 1);
      ctx.fillRect(cx + 49, y, 31, 1);
    }
  }

  _renderPiranhas(ctx, camX) {
    for (const e of this.enemies) {
      if (!e.alive || e.type !== "piranha") continue;
      const sx = Math.round(e.x - camX - 1);
      const sy = Math.round(e.y);
      const frame = Math.floor(e.animTimer) % 2;
      ctx.drawImage(this.atlas.enemies.piranha[frame], sx, sy);
    }
  }

  _renderTiles(ctx, theme, camX) {
    const startCol = Math.max(0, Math.floor(camX / TILE_SIZE));
    const endCol = Math.min(
      this.level.width - 1,
      Math.ceil((camX + this.viewWidth) / TILE_SIZE) + 1,
    );

    const qFrame = Math.floor(this.globalTime * 5) % theme.qFrames.length;
    const coinFrame =
      Math.floor(this.globalTime * 7) % this.atlas.items.coin.length;
    const lavaFrame = Math.floor(this.globalTime * 4) % 2;

    // Quick lookup of active bumped blocks
    const bumpMap = new Map();
    for (const b of this.bumpedBlocks) {
      const progress = b.timer / b.duration;
      const dy = -Math.sin(progress * Math.PI) * 6;
      bumpMap.set(`${b.tx},${b.ty}`, dy);
    }

    for (let r = 0; r < WORLD_ROWS; r++) {
      for (let c = startCol; c <= endCol; c++) {
        const tid = this.level.grid[r][c];
        if (tid === TILE.EMPTY || tid === TILE.HIDDEN_1UP) continue;

        const bumpOffset = bumpMap.get(`${c},${r}`) || 0;
        const sx = c * TILE_SIZE - camX;
        const sy = Math.round(r * TILE_SIZE + bumpOffset);

        switch (tid) {
          case TILE.GROUND:
            ctx.drawImage(theme.ground, sx, sy);
            break;
          case TILE.BRICK:
          case TILE.BRICK_MULTI_COIN:
            ctx.drawImage(theme.brick, sx, sy);
            break;
          case TILE.Q_COIN:
          case TILE.Q_POWERUP:
          case TILE.Q_1UP:
          case TILE.Q_STAR:
            ctx.drawImage(theme.qFrames[qFrame], sx, sy);
            break;
          case TILE.USED:
            ctx.drawImage(theme.used, sx, sy);
            break;
          case TILE.HARD:
            ctx.drawImage(theme.hard, sx, sy);
            break;
          case TILE.PIPE_TL:
            ctx.drawImage(theme.pipeTL, sx, sy);
            break;
          case TILE.PIPE_TR:
            ctx.drawImage(theme.pipeTR, sx, sy);
            break;
          case TILE.PIPE_BL:
            ctx.drawImage(theme.pipeBL, sx, sy);
            break;
          case TILE.PIPE_BR:
            ctx.drawImage(theme.pipeBR, sx, sy);
            break;
          case TILE.BRIDGE:
            ctx.drawImage(theme.bridge, sx, sy);
            break;
          case TILE.LAVA:
            ctx.drawImage(theme.lavaFrames[lavaFrame], sx, sy);
            break;
          case TILE.FLAG_POLE:
            ctx.drawImage(this.atlas.misc.flagpole, sx, sy);
            break;
          case TILE.FLAG_TOP:
            ctx.drawImage(this.atlas.misc.flagtop, sx, sy);
            break;
          case TILE.COIN:
            ctx.drawImage(this.atlas.items.coin[coinFrame], sx, sy);
            break;
          default:
            break;
        }
      }
    }
  }

  _renderCheckpointFlag(ctx, camX) {
    if (!this.level || !Array.isArray(this.level.checkpoints)) return;
    for (let i = 0; i < this.level.checkpoints.length; i++) {
      const cp = this.level.checkpoints[i];
      const x = Math.round(cp.tx * TILE_SIZE - camX + 6);
      if (x < -16 || x > this.viewWidth + 16) continue;
      const baseY = (cp.ty + 1) * TILE_SIZE;
      const reached = i <= this.checkpointIndex;
      // Pole
      ctx.fillStyle = "#000000";
      ctx.fillRect(x, baseY - 26, 4, 26);
      ctx.fillStyle = "#e8e8e8";
      ctx.fillRect(x + 1, baseY - 25, 2, 25);
      // Pennant (red until passed, bright green once checkpoint reached)
      ctx.fillStyle = "#000000";
      ctx.fillRect(x + 3, baseY - 25, 11, 9);
      ctx.fillStyle = reached ? "#40e050" : "#e52521";
      ctx.fillRect(x + 4, baseY - 24, 9, 7);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x + 6, baseY - 22, 3, 3);
    }
  }

  _renderFlagPennant(ctx, camX) {
    const flagPx = this.level.flagX * TILE_SIZE - camX - 8;
    const flagPy = this.flagState
      ? Math.round(this.flagState.flagY)
      : 3 * TILE_SIZE;
    ctx.drawImage(this.atlas.misc.flagPennant, flagPx, flagPy);
  }

  _renderItems(ctx, camX) {
    const fIdx = Math.floor(this.globalTime * 8) % 2;
    for (const item of this.items) {
      const sx = Math.round(item.x - camX - 1);
      const sy = Math.round(item.y - 1);
      if (item.type === "mushroom") {
        ctx.drawImage(this.atlas.items.mushroom, sx, sy);
      } else if (item.type === "oneup") {
        ctx.drawImage(this.atlas.items.oneup, sx, sy);
      } else if (item.type === "flower") {
        ctx.drawImage(this.atlas.items.flower[fIdx], sx, sy);
      } else if (item.type === "star") {
        ctx.drawImage(this.atlas.items.star[fIdx], sx, sy);
      }
    }
  }

  _renderEnemies(ctx, camX) {
    for (const e of this.enemies) {
      if (!e.alive || e.type === "piranha") continue;
      const sx = Math.round(e.x - camX - 1);
      const sy = Math.round(e.y - (e.h === 14 ? 2 : 2));
      if (sx < -32 || sx > this.viewWidth + 32) continue;

      ctx.save();
      if (e.flipped) {
        ctx.translate(sx + 8, sy + e.h / 2);
        ctx.scale(1, -1);
        ctx.translate(-(sx + 8), -(sy + e.h / 2));
      }

      if (e.type === "goomba") {
        const img = e.squished
          ? this.atlas.enemies.goombaFlat
          : this.atlas.enemies.goomba[Math.floor(e.animTimer) % 2];
        ctx.drawImage(img, sx, sy);
      } else if (e.type === "koopa" || e.type === "paratroopa") {
        if (e.inShell) {
          const img = e.red
            ? this.atlas.enemies.shellRed
            : this.atlas.enemies.shell;
          ctx.drawImage(img, sx, sy);
        } else {
          const frames = e.red
            ? this.atlas.enemies.koopaRed
            : this.atlas.enemies.koopa;
          const pair = frames[Math.floor(e.animTimer) % 2];
          const img = e.facing > 0 ? pair.right : pair.left;
          ctx.drawImage(img, sx, sy);

          if (e.type === "paratroopa") {
            const wing =
              Math.floor(this.globalTime * 10) % 2 === 0
                ? this.atlas.enemies.wingUp
                : this.atlas.enemies.wingDown;
            const wx = e.facing > 0 ? sx - 1 : sx + 10;
            ctx.drawImage(wing, wx, sy + 4);
          }
        }
      }
      ctx.restore();
    }
  }

  _renderPlayer(ctx, camX) {
    const p = this.player;
    // Blink during post-hit invincibility
    if (p.invincibleTimer > 0 && Math.floor(this.globalTime * 18) % 2 === 0) {
      return;
    }

    const heroAtlas = this._getHeroAtlas();
    const dir = p.facing >= 0 ? "right" : "left";
    let sprite;

    if (p.dead) {
      sprite = heroAtlas.small.dead;
    } else {
      let paletteKey = p.form;
      if (p.starTimer > 0) {
        const starCycle = ["star0", "star1", "star2"];
        paletteKey = starCycle[Math.floor(this.globalTime * 14) % 3];
      }

      const isSmall = p.form === PLAYER_FORM.SMALL;
      if (isSmall) {
        const set = p.starTimer > 0 ? heroAtlas[paletteKey] : heroAtlas.small;
        if (p.starTimer > 0) {
          if (!p.onGround) {
            sprite = set.smallJump[dir];
          } else if (Math.abs(p.vx) > 8) {
            sprite = set.smallRun[Math.floor(p.animTimer) % 3][dir];
          } else {
            sprite = set.smallIdle[dir];
          }
        } else if (!p.onGround) {
          sprite = set.jump[dir];
        } else if (p.skidding) {
          sprite = set.skid[dir];
        } else if (Math.abs(p.vx) > 8) {
          sprite = set.run[Math.floor(p.animTimer) % 3][dir];
        } else {
          sprite = set.idle[dir];
        }
      } else {
        const set = heroAtlas[paletteKey];
        if (p.crouching) {
          sprite = set.crouch[dir];
        } else if (!p.onGround) {
          sprite = set.jump[dir];
        } else if (p.skidding) {
          sprite = set.skid[dir];
        } else if (Math.abs(p.vx) > 8) {
          sprite = set.run[Math.floor(p.animTimer) % 3][dir];
        } else {
          sprite = set.idle[dir];
        }
      }
    }

    const drawX = Math.round(p.x - camX - 2);
    const drawY = Math.round(p.y + p.h - sprite.height);
    ctx.drawImage(sprite, drawX, drawY);
  }

  _renderFireballsAndEffects(ctx, theme, camX) {
    for (const fb of this.fireballs) {
      const f = Math.floor(fb.animTimer) % 4;
      ctx.drawImage(
        this.atlas.items.fireball[f],
        Math.round(fb.x - camX),
        Math.round(fb.y),
      );
    }

    for (const part of this.particles) {
      const sx = Math.round(part.x - camX);
      const sy = Math.round(part.y);
      if (part.kind === "shard") {
        ctx.drawImage(theme.brickShard, sx, sy);
      } else if (part.kind === "coin") {
        const f = Math.floor(part.animTimer) % 4;
        ctx.drawImage(this.atlas.items.coin[f], sx, sy);
      } else if (part.kind === "puff") {
        ctx.fillStyle = "#fff4a0";
        ctx.fillRect(sx - 2, sy - 2, 10, 10);
        ctx.fillStyle = "#e52521";
        ctx.fillRect(sx, sy, 6, 6);
      }
    }

    for (const pop of this.popups) {
      drawPixelText(
        ctx,
        pop.text,
        Math.round(pop.x - camX),
        Math.round(pop.y),
        pop.text === "1UP" ? "#80f860" : "#ffffff",
        "#000000",
        1,
      );
    }
  }

  _renderHud(ctx) {
    const compact = this.viewWidth < 280;
    const padX = compact ? 6 : 10;
    const topY = 8;
    const usableW = compact
      ? Math.max(150, this.viewWidth - padX * 2)
      : Math.min(260, Math.max(210, this.viewWidth - 105));

    // SCORE
    const hudName =
      this.character === "joseph"
        ? "JOSEPH"
        : this.character === "harriet"
          ? "HARRIET"
          : "MARIO";
    drawPixelText(ctx, hudName, padX, topY, "#ffffff");
    drawPixelText(
      ctx,
      String(this.score).padStart(6, "0"),
      padX,
      topY + 9,
      "#ffffff",
    );

    // COINS
    const coinX = Math.round(padX + usableW * (compact ? 0.27 : 0.24));
    ctx.drawImage(this.atlas.misc.miniCoin, coinX, topY + 7);
    drawPixelText(
      ctx,
      `×${String(this.coins).padStart(2, "0")}`,
      coinX + 9,
      topY + 9,
      "#fbd000",
    );

    // WORLD
    const worldX = Math.round(padX + usableW * (compact ? 0.47 : 0.44));
    drawPixelText(ctx, compact ? "WLD" : "WORLD", worldX, topY, "#ffffff");
    drawPixelText(
      ctx,
      this.level ? this.level.id : "1-1",
      worldX + (compact ? 0 : 6),
      topY + 9,
      "#ffffff",
    );

    // TIME
    const timeX = Math.round(padX + usableW * (compact ? 0.64 : 0.64));
    drawPixelText(ctx, "TIME", timeX, topY, "#ffffff");
    if (this.rewardMode) {
      const urgent = this.rewardTimeLeft <= 15;
      const flash = urgent && Math.floor(this.globalTime * 6) % 2 === 0;
      drawPixelText(
        ctx,
        formatCountdown(this.rewardTimeLeft),
        timeX,
        topY + 9,
        urgent ? (flash ? "#ff5050" : "#fbd000") : "#80f860",
      );
    } else {
      drawPixelText(
        ctx,
        String(this.timeLeft).padStart(3, "0"),
        timeX + 3,
        topY + 9,
        this.timeLeft <= 100 ? "#ff8080" : "#ffffff",
      );
    }

    // LIVES (normal) or DEATHS (reward unlimited-lives mode)
    const rightX = Math.round(padX + usableW * (compact ? 0.83 : 0.84));
    if (this.rewardMode) {
      drawPixelText(ctx, compact ? "KO" : "DEATHS", rightX, topY, "#ffffff");
      drawPixelText(
        ctx,
        String(this.deaths),
        rightX + (compact ? 3 : 12),
        topY + 9,
        "#ffb860",
      );
    } else {
      drawPixelText(ctx, compact ? "LIV" : "LIVES", rightX, topY, "#ffffff");
      drawPixelText(
        ctx,
        `×${this.lives}`,
        rightX + (compact ? 2 : 6),
        topY + 9,
        "#80f860",
      );
    }
  }

  getDebugState() {
    const checkpoints =
      this.level && Array.isArray(this.level.checkpoints)
        ? this.level.checkpoints.map((cp) => ({
            x: cp.tx * TILE_SIZE,
            y: cp.ty * TILE_SIZE,
          }))
        : [];
    const checkpointX = checkpoints.length > 0 ? checkpoints[0].x : null;
    const enemies = this.enemies
      .filter((e) => e.alive)
      .map((e) => ({ type: e.type, x: e.x, y: e.y }));
    return {
      state: this.state,
      character: this.character,
      world: this.level ? this.level.id : null,
      score: this.score,
      coins: this.coins,
      lives: this.lives,
      deaths: this.deaths,
      worldsCleared: this.worldsCleared,
      rewardMode: this.rewardMode,
      rewardTimeLeft: this.rewardTimeLeft,
      progressPercent: this.getProgressPercent(),
      timeLeft: this.timeLeft,
      muted: this.audio.muted,
      checkpointIndex: this.checkpointIndex,
      checkpointReached: this.checkpointIndex >= 0,
      checkpointX,
      checkpoints,
      cameraX: this.cameraX,
      viewWidth: this.viewWidth,
      fireballCount: this.fireballs.length,
      enemies,
      player: this.player
        ? {
            x: this.player.x,
            y: this.player.y,
            vx: this.player.vx,
            vy: this.player.vy,
            onGround: this.player.onGround,
            form: this.player.form,
            facing: this.player.facing,
            invincibleTimer: this.player.invincibleTimer,
          }
        : null,
    };
  }
}
