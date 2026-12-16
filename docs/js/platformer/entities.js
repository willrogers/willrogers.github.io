import { PHYSICS, PLAYER_FORM, TILE_SIZE } from "./constants.js";

export function createPlayer(tx, ty, form = PLAYER_FORM.SMALL) {
  const isTall = form !== PLAYER_FORM.SMALL;
  const h = isTall ? 28 : 14;
  return {
    x: tx * TILE_SIZE + 2,
    y: (ty + 1) * TILE_SIZE - h,
    w: 12,
    h,
    vx: 0,
    vy: 0,
    facing: 1,
    form,
    onGround: true,
    crouching: false,
    skidding: false,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    invincibleTimer: 0,
    stompGraceTimer: 0,
    starTimer: 0,
    fireCooldown: 0,
    animTimer: 0,
    stompCombo: 0,
    dead: false,
    deathTimer: 0,
    onPlatform: null,
  };
}

export function setPlayerForm(player, newForm) {
  const feetY = player.y + player.h;
  player.form = newForm;
  if (newForm === PLAYER_FORM.SMALL) {
    player.crouching = false;
    player.h = 14;
  } else {
    player.h = player.crouching ? 18 : 28;
  }
  player.y = feetY - player.h;
}

export function createEnemy(def) {
  if (def.type === "piranha") {
    const baseY = def.ty * TILE_SIZE;
    return {
      type: "piranha",
      x: def.tx * TILE_SIZE + 8, // Centered on 2-tile pipe
      y: baseY + 18,
      baseY,
      w: 14,
      h: 22,
      vx: 0,
      vy: 0,
      active: true,
      alive: true,
      phaseTimer: 0.6,
      state: "hidden", // hidden -> rising -> exposed -> lowering
      animTimer: 0,
    };
  }

  const isKoopa = def.type === "koopa" || def.type === "paratroopa";
  const h = isKoopa ? 22 : 14;
  return {
    type: def.type,
    red: Boolean(def.red),
    x: def.tx * TILE_SIZE + 1,
    y: (def.ty + 1) * TILE_SIZE - h,
    w: 14,
    h,
    vx: -PHYSICS.ENEMY_SPEED,
    vy: 0,
    facing: -1,
    active: false,
    alive: true,
    squished: false,
    squishTimer: 0,
    flipped: false,
    inShell: false,
    shellMoving: false,
    shellCombo: 0,
    shellSafeTimer: 0,
    onGround: false,
    animTimer: 0,
  };
}

export function createItem(type, tx, ty) {
  return {
    type, // 'mushroom' | 'flower' | 'star' | 'oneup'
    x: tx * TILE_SIZE + 1,
    y: ty * TILE_SIZE,
    startY: ty * TILE_SIZE,
    targetY: (ty - 1) * TILE_SIZE,
    w: 14,
    h: 14,
    vx:
      type === "flower"
        ? 0
        : type === "star"
          ? PHYSICS.STAR_SPEED
          : PHYSICS.MUSHROOM_SPEED,
    vy: 0,
    emerging: true,
    alive: true,
    animTimer: 0,
  };
}

export function createFireball(x, y, dir) {
  return {
    x,
    y,
    w: 8,
    h: 8,
    vx: dir * PHYSICS.FIREBALL_SPEED,
    vy: 40,
    alive: true,
    animTimer: 0,
  };
}

export function createMovingPlatform(def) {
  return {
    originX: def.x,
    originY: def.y,
    x: def.x,
    y: def.y,
    prevX: def.x,
    prevY: def.y,
    w: def.width,
    h: 8,
    axis: def.axis,
    range: def.range,
    speed: def.speed,
    phase: def.phase || 0,
    time: 0,
  };
}

export function createBumpedBlock(tx, ty) {
  return {
    tx,
    ty,
    timer: 0,
    duration: 0.16,
  };
}

export function createBrickDebris(tx, ty) {
  const cx = tx * TILE_SIZE + 4;
  const cy = ty * TILE_SIZE + 4;
  return [
    { kind: "shard", x: cx - 4, y: cy - 4, vx: -75, vy: -220, life: 0.9 },
    { kind: "shard", x: cx + 4, y: cy - 4, vx: 75, vy: -220, life: 0.9 },
    { kind: "shard", x: cx - 4, y: cy + 4, vx: -55, vy: -155, life: 0.9 },
    { kind: "shard", x: cx + 4, y: cy + 4, vx: 55, vy: -155, life: 0.9 },
  ];
}

export function createCoinPop(tx, ty) {
  return {
    kind: "coin",
    x: tx * TILE_SIZE,
    y: (ty - 1) * TILE_SIZE,
    vx: 0,
    vy: -210,
    life: 0.42,
    animTimer: 0,
  };
}

export function createFirePuff(x, y) {
  return {
    kind: "puff",
    x,
    y,
    vx: 0,
    vy: 0,
    life: 0.16,
  };
}

export function createScorePopup(x, y, text) {
  return {
    x,
    y,
    text: String(text),
    life: 0.85,
  };
}

export function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
  );
}
