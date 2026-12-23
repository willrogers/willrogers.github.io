export const TILE_SIZE = 16;
export const WORLD_ROWS = 15;
export const VIRTUAL_HEIGHT = WORLD_ROWS * TILE_SIZE; // 240 virtual px
export const FIXED_DT = 1 / 60;

export const TILE = {
  EMPTY: 0,
  GROUND: 1,
  BRICK: 2,
  Q_COIN: 3,
  Q_POWERUP: 4,
  Q_1UP: 5,
  Q_STAR: 6,
  HARD: 7,
  USED: 8,
  PIPE_TL: 9,
  PIPE_TR: 10,
  PIPE_BL: 11,
  PIPE_BR: 12,
  BRIDGE: 13,
  CASTLE: 14,
  FLAG_POLE: 15,
  FLAG_TOP: 16,
  LAVA: 17,
  HIDDEN_1UP: 18,
  COIN: 19,
  BRICK_MULTI_COIN: 20,
};

export function isSolidTile(tileId) {
  return (
    tileId === TILE.GROUND ||
    tileId === TILE.BRICK ||
    tileId === TILE.Q_COIN ||
    tileId === TILE.Q_POWERUP ||
    tileId === TILE.Q_1UP ||
    tileId === TILE.Q_STAR ||
    tileId === TILE.HARD ||
    tileId === TILE.USED ||
    tileId === TILE.PIPE_TL ||
    tileId === TILE.PIPE_TR ||
    tileId === TILE.PIPE_BL ||
    tileId === TILE.PIPE_BR ||
    tileId === TILE.BRIDGE ||
    tileId === TILE.BRICK_MULTI_COIN
  );
}

export function isBumpableTile(tileId) {
  return (
    tileId === TILE.BRICK ||
    tileId === TILE.Q_COIN ||
    tileId === TILE.Q_POWERUP ||
    tileId === TILE.Q_1UP ||
    tileId === TILE.Q_STAR ||
    tileId === TILE.HIDDEN_1UP ||
    tileId === TILE.BRICK_MULTI_COIN
  );
}

export const PHYSICS = {
  WALK_MAX_SPEED: 92,
  RUN_MAX_SPEED: 136,
  GROUND_ACCEL: 380,
  RUN_ACCEL: 460,
  AIR_ACCEL: 360,
  SKID_DECEL: 780,
  GROUND_FRICTION: 520,

  JUMP_VEL_BASE: -306,
  JUMP_VEL_RUN_BONUS: -20,
  GRAVITY_HOLD: 650,
  GRAVITY_RELEASE: 1380,
  GRAVITY_FALL: 1080,
  MAX_FALL_SPEED: 310,

  STOMP_BOUNCE_LOW: -210,
  STOMP_BOUNCE_HIGH: -295,

  COYOTE_TIME: 0.13,
  JUMP_BUFFER_TIME: 0.14,

  FIREBALL_SPEED: 230,
  FIREBALL_BOUNCE: -155,
  FIREBALL_GRAVITY: 820,
  MAX_FIREBALLS: 2,

  ENEMY_SPEED: 30,
  SHELL_SPEED: 205,
  MUSHROOM_SPEED: 50,
  STAR_SPEED: 72,
  STAR_BOUNCE: -185,
};

export const GAME_STATE = {
  TITLE: "title",
  LEVEL_INTRO: "level_intro",
  PLAYING: "playing",
  PAUSED: "paused",
  FLAGPOLE: "flagpole",
  DYING: "dying",
  GAME_OVER: "game_over",
  VICTORY: "victory",
  TIME_UP: "time_up",
};

export const PLAYER_FORM = {
  SMALL: "small",
  BIG: "big",
  FIRE: "fire",
};

export const SCORE_COMBO = [100, 200, 400, 500, 800, 1000, 2000, 4000, 8000];
