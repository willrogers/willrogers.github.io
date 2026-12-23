import { TILE, TILE_SIZE, WORLD_ROWS } from "./constants.js";

function createGrid(width) {
  return Array.from({ length: WORLD_ROWS }, () =>
    new Uint8Array(width).fill(TILE.EMPTY),
  );
}

function setTile(grid, x, y, id) {
  if (y >= 0 && y < WORLD_ROWS && x >= 0 && x < grid[0].length) {
    grid[y][x] = id;
  }
}

function fillRect(grid, x, y, w, h, id) {
  for (let row = y; row < y + h; row++) {
    for (let col = x; col < x + w; col++) {
      setTile(grid, col, row, id);
    }
  }
}

function addGround(grid, xStart, xEnd, tileId = TILE.GROUND) {
  fillRect(grid, xStart, 13, xEnd - xStart, 2, tileId);
}

function addPipe(grid, x, height, bottomRow = 12) {
  const topRow = bottomRow - height + 1;
  setTile(grid, x, topRow, TILE.PIPE_TL);
  setTile(grid, x + 1, topRow, TILE.PIPE_TR);
  for (let r = topRow + 1; r <= bottomRow; r++) {
    setTile(grid, x, r, TILE.PIPE_BL);
    setTile(grid, x + 1, r, TILE.PIPE_BR);
  }
}

function addStairs(grid, xStart, steps, ascending = true, baseRow = 12) {
  for (let i = 0; i < steps; i++) {
    const h = ascending ? i + 1 : steps - i;
    fillRect(grid, xStart + i, baseRow - h + 1, 1, h, TILE.HARD);
  }
}

function addFlagpole(grid, flagX) {
  setTile(grid, flagX, 12, TILE.HARD);
  for (let r = 3; r <= 11; r++) {
    setTile(grid, flagX, r, TILE.FLAG_POLE);
  }
  setTile(grid, flagX, 2, TILE.FLAG_TOP);
}

function addCoinsRow(grid, xStart, y, count) {
  for (let i = 0; i < count; i++) {
    setTile(grid, xStart + i, y, TILE.COIN);
  }
}

function buildWorld11() {
  const width = 202;
  const grid = createGrid(width);

  // Ground segments (with forgiving 2-tile jumpable pits)
  addGround(grid, 0, 66);
  addGround(grid, 68, 85);
  addGround(grid, 87, 136);
  addGround(grid, 138, width);

  // Opening block cluster
  setTile(grid, 15, 9, TILE.Q_COIN);
  setTile(grid, 19, 9, TILE.BRICK);
  setTile(grid, 20, 9, TILE.Q_POWERUP);
  setTile(grid, 21, 9, TILE.BRICK);
  setTile(grid, 22, 9, TILE.Q_COIN);
  setTile(grid, 23, 9, TILE.BRICK);
  setTile(grid, 21, 5, TILE.Q_COIN);

  // Classic ascending pipes
  addPipe(grid, 28, 2);
  addPipe(grid, 37, 3);
  addPipe(grid, 46, 4);
  addPipe(grid, 56, 4);

  // Hidden 1-Up block just before the first pit
  setTile(grid, 63, 8, TILE.HIDDEN_1UP);

  // Mid-section elevated bricks + Fire Flower opportunity
  setTile(grid, 73, 9, TILE.BRICK);
  setTile(grid, 74, 9, TILE.Q_POWERUP);
  setTile(grid, 75, 9, TILE.BRICK);
  fillRect(grid, 76, 5, 7, 1, TILE.BRICK);
  addCoinsRow(grid, 77, 4, 5);

  // Checkpoint recovery power-up & multi-coin brick
  setTile(grid, 91, 9, TILE.Q_POWERUP);
  fillRect(grid, 90, 5, 3, 1, TILE.BRICK);
  setTile(grid, 93, 5, TILE.Q_COIN);
  setTile(grid, 93, 9, TILE.BRICK_MULTI_COIN);

  // Star block & Koopa zone
  setTile(grid, 99, 9, TILE.BRICK);
  setTile(grid, 100, 9, TILE.Q_STAR);
  setTile(grid, 105, 9, TILE.Q_COIN);
  setTile(grid, 108, 9, TILE.Q_COIN);
  setTile(grid, 108, 5, TILE.Q_POWERUP);
  setTile(grid, 111, 9, TILE.Q_COIN);

  // Brick island
  setTile(grid, 116, 9, TILE.BRICK);
  fillRect(grid, 119, 5, 3, 1, TILE.BRICK);
  setTile(grid, 124, 5, TILE.BRICK);
  setTile(grid, 125, 5, TILE.Q_COIN);
  setTile(grid, 126, 5, TILE.Q_COIN);
  setTile(grid, 127, 5, TILE.BRICK);
  fillRect(grid, 125, 9, 2, 1, TILE.BRICK);

  // Twin pyramids over pit
  addStairs(grid, 131, 4, true);
  fillRect(grid, 135, 9, 1, 4, TILE.HARD);
  addCoinsRow(grid, 136, 7, 2);
  addStairs(grid, 138, 4, false);

  // Final sprint with pipes & bricks
  addPipe(grid, 150, 2);
  setTile(grid, 156, 9, TILE.BRICK);
  setTile(grid, 157, 9, TILE.BRICK);
  setTile(grid, 158, 9, TILE.Q_COIN);
  setTile(grid, 159, 9, TILE.BRICK);
  addPipe(grid, 165, 3);

  // Grand staircase & flagpole
  addStairs(grid, 173, 8, true);
  fillRect(grid, 181, 5, 1, 8, TILE.HARD);

  const flagX = 188;
  addFlagpole(grid, flagX);

  const enemies = [
    { type: "goomba", tx: 21, ty: 12 },
    { type: "goomba", tx: 41, ty: 12 },
    { type: "goomba", tx: 51, ty: 12 },
    { type: "piranha", tx: 56, ty: 9 },
    { type: "goomba", tx: 79, ty: 4 },
    // Plenty of safe room around checkpoints 31, 69, 90, 143
    { type: "goomba", tx: 100, ty: 12 },
    { type: "koopa", tx: 108, ty: 11 },
    { type: "goomba", tx: 117, ty: 12 },
    { type: "goomba", tx: 126, ty: 12 },
    { type: "koopa", tx: 153, ty: 11 },
    { type: "goomba", tx: 161, ty: 12 },
  ];

  const checkpoints = [
    { tx: 31, ty: 12 },
    { tx: 69, ty: 12 },
    { tx: 90, ty: 12 },
    { tx: 143, ty: 12 },
  ];

  return {
    id: "1-1",
    name: "SUNLIT KINGDOM",
    theme: "overworld",
    music: "overworld",
    width,
    grid,
    spawn: { tx: 3, ty: 12 },
    checkpoints,
    checkpointTx: checkpoints[0].tx,
    flagX,
    castleX: flagX + 4,
    timeLimit: 400,
    enemies,
    platforms: [],
  };
}

function buildWorld12() {
  const width = 200;
  const grid = createGrid(width);

  // Underground floor with chasms
  addGround(grid, 0, 56);
  addGround(grid, 59, 74);
  addGround(grid, 86, 122);
  addGround(grid, 134, 152);
  addGround(grid, 155, width);

  // Classic cavern ceiling positioned cleanly below the HUD (with optional secret rooftop run!)
  fillRect(grid, 6, 2, 166, 1, TILE.BRICK);
  // Bonus coins along secret rooftop
  addCoinsRow(grid, 32, 1, 8);
  addCoinsRow(grid, 95, 1, 10);

  // Early stepping blocks to allow optional ceiling entry or main path
  setTile(grid, 10, 9, TILE.Q_POWERUP);
  setTile(grid, 11, 9, TILE.Q_COIN);
  setTile(grid, 12, 9, TILE.Q_COIN);
  setTile(grid, 13, 9, TILE.Q_COIN);
  setTile(grid, 14, 9, TILE.Q_COIN);

  // Cavern pillars & stepping stones
  fillRect(grid, 20, 11, 1, 2, TILE.HARD);
  fillRect(grid, 24, 10, 1, 3, TILE.HARD);
  fillRect(grid, 28, 9, 1, 4, TILE.HARD);
  addCoinsRow(grid, 21, 9, 3);
  fillRect(grid, 33, 10, 1, 3, TILE.HARD);
  fillRect(grid, 37, 11, 1, 2, TILE.HARD);

  // Brick cavern alcove with coins & multi-coin block
  fillRect(grid, 42, 7, 10, 1, TILE.BRICK);
  setTile(grid, 46, 7, TILE.BRICK_MULTI_COIN);
  addCoinsRow(grid, 43, 6, 8);
  fillRect(grid, 44, 10, 6, 1, TILE.BRICK);
  setTile(grid, 47, 10, TILE.Q_POWERUP);

  // First pit + pipe gauntlet
  addPipe(grid, 63, 3);
  addPipe(grid, 70, 4);
  setTile(grid, 67, 8, TILE.Q_COIN);

  // Chasm with moving platforms (x = 74..86)
  addCoinsRow(grid, 76, 7, 8);

  // Midpoint Koopa shell bowling alley (x = 88..120)
  fillRect(grid, 88, 9, 4, 1, TILE.BRICK);
  setTile(grid, 90, 9, TILE.Q_POWERUP);
  setTile(grid, 98, 9, TILE.Q_STAR);
  fillRect(grid, 102, 7, 12, 1, TILE.BRICK);
  addCoinsRow(grid, 104, 6, 8);
  setTile(grid, 116, 12, TILE.HARD); // Backstop to bounce kicked shells

  // Second chasm with vertical & horizontal moving platforms (x = 122..134)
  addCoinsRow(grid, 124, 6, 8);

  // Pipe valley & hidden 1-Up
  addPipe(grid, 138, 2);
  setTile(grid, 143, 8, TILE.HIDDEN_1UP);
  addPipe(grid, 146, 3);

  // Brick tunnel exit & grand staircase
  fillRect(grid, 158, 9, 6, 1, TILE.BRICK);
  setTile(grid, 160, 9, TILE.Q_COIN);
  setTile(grid, 162, 9, TILE.Q_COIN);
  addStairs(grid, 172, 7, true);
  fillRect(grid, 179, 6, 1, 7, TILE.HARD);

  const flagX = 186;
  addFlagpole(grid, flagX);

  const enemies = [
    { type: "goomba", tx: 17, ty: 12 },
    { type: "koopa", tx: 29, ty: 11 },
    { type: "goomba", tx: 49, ty: 12 },
    { type: "piranha", tx: 70, ty: 9 },
    // Bowling alley well ahead of checkpoint at tx: 87
    { type: "koopa", tx: 99, ty: 11 },
    { type: "goomba", tx: 106, ty: 12 },
    { type: "goomba", tx: 110, ty: 12 },
    { type: "goomba", tx: 114, ty: 12 },
    { type: "piranha", tx: 146, ty: 10 },
    { type: "goomba", tx: 161, ty: 12 },
    { type: "koopa", tx: 167, ty: 11 },
  ];

  const checkpoints = [
    { tx: 39, ty: 12 },
    { tx: 60, ty: 12 },
    { tx: 87, ty: 12 },
    { tx: 135, ty: 12 },
  ];

  const platforms = [
    {
      x: 75 * TILE_SIZE,
      y: 11 * TILE_SIZE,
      width: 64,
      axis: "x",
      range: 36,
      speed: 1.2,
      phase: 0,
    },
    {
      x: 80 * TILE_SIZE,
      y: 9 * TILE_SIZE,
      width: 64,
      axis: "y",
      range: 30,
      speed: 1.4,
      phase: 1.4,
    },
    {
      x: 123 * TILE_SIZE,
      y: 10 * TILE_SIZE,
      width: 64,
      axis: "y",
      range: 30,
      speed: 1.4,
      phase: 0.4,
    },
    {
      x: 128 * TILE_SIZE,
      y: 9 * TILE_SIZE,
      width: 64,
      axis: "x",
      range: 36,
      speed: 1.3,
      phase: 2.1,
    },
  ];

  return {
    id: "1-2",
    name: "CRYSTAL CAVERN",
    theme: "underground",
    music: "underground",
    width,
    grid,
    spawn: { tx: 2, ty: 12 },
    checkpoints,
    checkpointTx: checkpoints[0].tx,
    flagX,
    castleX: flagX + 4,
    timeLimit: 400,
    enemies,
    platforms,
  };
}

function buildWorld13() {
  const width = 204;
  const grid = createGrid(width);

  // Opening stone rampart
  addGround(grid, 0, 18);

  // Lava floor under skyway gaps for visual drama
  fillRect(grid, 18, 14, 152, 1, TILE.LAVA);

  // Intro power-up
  setTile(grid, 10, 9, TILE.Q_POWERUP);
  setTile(grid, 12, 9, TILE.Q_COIN);

  // Sky bridges (tiered wooden/crimson bridges)
  fillRect(grid, 20, 11, 10, 1, TILE.BRIDGE);
  addCoinsRow(grid, 22, 9, 6);

  fillRect(grid, 33, 9, 10, 1, TILE.BRIDGE);
  setTile(grid, 37, 5, TILE.Q_COIN);
  setTile(grid, 38, 5, TILE.Q_POWERUP);

  fillRect(grid, 46, 11, 12, 1, TILE.BRIDGE);
  addPipe(grid, 51, 2, 10);

  fillRect(grid, 61, 8, 9, 1, TILE.BRIDGE);
  addCoinsRow(grid, 63, 6, 5);

  // Stone mid-island + checkpoint
  addGround(grid, 79, 98);
  setTile(grid, 84, 9, TILE.BRICK);
  setTile(grid, 85, 9, TILE.Q_POWERUP);
  setTile(grid, 86, 9, TILE.BRICK);
  setTile(grid, 90, 9, TILE.Q_STAR);
  addPipe(grid, 94, 3);

  // High skyway bridge run with Paratroopas
  fillRect(grid, 101, 10, 12, 1, TILE.BRIDGE);
  addCoinsRow(grid, 104, 8, 6);

  fillRect(grid, 116, 8, 11, 1, TILE.BRIDGE);
  setTile(grid, 121, 4, TILE.Q_1UP);

  // Moving platform gauntlet (x = 128..146)
  addCoinsRow(grid, 130, 6, 5);
  addCoinsRow(grid, 138, 5, 5);

  // Fortress stone approach
  addGround(grid, 146, 158);
  setTile(grid, 150, 9, TILE.Q_POWERUP);
  addPipe(grid, 156, 3);

  // Final twin bridge jump
  fillRect(grid, 161, 10, 8, 1, TILE.BRIDGE);
  addCoinsRow(grid, 163, 8, 4);

  // Grand castle grounds & staircase
  addGround(grid, 170, width);
  addStairs(grid, 175, 8, true);
  fillRect(grid, 183, 5, 1, 8, TILE.HARD);

  const flagX = 190;
  addFlagpole(grid, flagX);

  const enemies = [
    { type: "goomba", tx: 25, ty: 10 },
    { type: "koopa", tx: 36, ty: 7, red: true },
    { type: "paratroopa", tx: 65, ty: 6 },
    // Well clear of checkpoints 47, 80, 117, 147
    { type: "goomba", tx: 91, ty: 12 },
    { type: "piranha", tx: 94, ty: 10 },
    { type: "paratroopa", tx: 106, ty: 8 },
    { type: "koopa", tx: 126, ty: 6, red: true },
    { type: "piranha", tx: 156, ty: 10 },
    { type: "goomba", tx: 164, ty: 9 },
    { type: "paratroopa", tx: 172, ty: 10 },
  ];

  const checkpoints = [
    { tx: 47, ty: 10 },
    { tx: 80, ty: 12 },
    { tx: 117, ty: 7 },
    { tx: 147, ty: 12 },
  ];

  const platforms = [
    {
      x: 72 * TILE_SIZE,
      y: 10 * TILE_SIZE,
      width: 64,
      axis: "x",
      range: 38,
      speed: 1.3,
      phase: 0,
    },
    {
      x: 129 * TILE_SIZE,
      y: 9 * TILE_SIZE,
      width: 64,
      axis: "y",
      range: 28,
      speed: 1.5,
      phase: 0.2,
    },
    {
      x: 135 * TILE_SIZE,
      y: 8 * TILE_SIZE,
      width: 64,
      axis: "x",
      range: 34,
      speed: 1.4,
      phase: 1.3,
    },
    {
      x: 141 * TILE_SIZE,
      y: 10 * TILE_SIZE,
      width: 64,
      axis: "y",
      range: 26,
      speed: 1.5,
      phase: 2.4,
    },
  ];

  return {
    id: "1-3",
    name: "SUNSET SKYWAY",
    theme: "fortress",
    music: "fortress",
    width,
    grid,
    spawn: { tx: 3, ty: 12 },
    checkpoints,
    checkpointTx: checkpoints[0].tx,
    flagX,
    castleX: flagX + 4,
    timeLimit: 400,
    enemies,
    platforms,
  };
}

function buildWorld21() {
  const width = 202;
  const grid = createGrid(width);

  // Oxford college quads + sparkling River Cherwell & Isis crossings
  addGround(grid, 0, 40);
  fillRect(grid, 40, 14, 30, 1, TILE.LAVA); // River Cherwell (water in oxford theme)
  addGround(grid, 70, 112);
  fillRect(grid, 112, 14, 36, 1, TILE.LAVA); // River Isis (water in oxford theme)
  addGround(grid, 148, width);

  // Opening college quad
  setTile(grid, 13, 9, TILE.Q_COIN);
  setTile(grid, 14, 9, TILE.Q_POWERUP);
  setTile(grid, 15, 9, TILE.Q_COIN);
  fillRect(grid, 19, 9, 4, 1, TILE.BRICK);
  addCoinsRow(grid, 19, 8, 4);
  addPipe(grid, 28, 2);

  // River Cherwell punting bridges
  fillRect(grid, 42, 11, 11, 1, TILE.BRIDGE);
  addCoinsRow(grid, 44, 9, 6);
  fillRect(grid, 56, 10, 11, 1, TILE.BRIDGE);
  setTile(grid, 60, 6, TILE.Q_COIN);
  setTile(grid, 61, 6, TILE.Q_POWERUP);

  // Radcliffe Quad & cloister arches
  setTile(grid, 75, 9, TILE.Q_POWERUP);
  fillRect(grid, 80, 9, 5, 1, TILE.BRICK);
  setTile(grid, 82, 9, TILE.BRICK_MULTI_COIN);
  fillRect(grid, 87, 6, 6, 1, TILE.BRICK);
  addCoinsRow(grid, 88, 5, 4);
  setTile(grid, 93, 9, TILE.Q_STAR);
  addPipe(grid, 98, 3);
  setTile(grid, 103, 8, TILE.HIDDEN_1UP);

  // River Isis bridges + gentle punting moving platform
  fillRect(grid, 115, 10, 10, 1, TILE.BRIDGE);
  addCoinsRow(grid, 117, 8, 5);
  fillRect(grid, 136, 10, 9, 1, TILE.BRIDGE);
  addCoinsRow(grid, 138, 8, 5);

  // Magdalen approach & staircase
  setTile(grid, 153, 9, TILE.Q_POWERUP);
  fillRect(grid, 157, 9, 5, 1, TILE.BRICK);
  setTile(grid, 159, 9, TILE.Q_COIN);
  addPipe(grid, 165, 3);
  addStairs(grid, 173, 8, true);
  fillRect(grid, 181, 5, 1, 8, TILE.HARD);

  const flagX = 188;
  addFlagpole(grid, flagX);

  const enemies = [
    { type: "goomba", tx: 22, ty: 12 },
    { type: "goomba", tx: 47, ty: 10 },
    { type: "koopa", tx: 61, ty: 8, red: true },
    { type: "goomba", tx: 83, ty: 12 },
    { type: "goomba", tx: 92, ty: 12 },
    { type: "koopa", tx: 119, ty: 8, red: true },
    { type: "paratroopa", tx: 139, ty: 8 },
    { type: "goomba", tx: 161, ty: 12 },
  ];

  const checkpoints = [
    { tx: 34, ty: 12 },
    { tx: 72, ty: 12 },
    { tx: 108, ty: 12 },
    { tx: 150, ty: 12 },
  ];

  const platforms = [
    {
      x: 128 * TILE_SIZE,
      y: 10 * TILE_SIZE,
      width: 64,
      axis: "x",
      range: 34,
      speed: 1.2,
      phase: 0,
    },
  ];

  return {
    id: "2-1",
    name: "OXFORD",
    theme: "oxford",
    music: "oxford",
    width,
    grid,
    spawn: { tx: 3, ty: 12 },
    checkpoints,
    checkpointTx: checkpoints[0].tx,
    flagX,
    castleX: flagX + 4,
    timeLimit: 400,
    enemies,
    platforms,
  };
}

function buildWorld22() {
  const width = 202;
  const grid = createGrid(width);

  // Westminster Embankment, Thames crimson bridges, South Bank & Tower Bridge span
  addGround(grid, 0, 42);
  fillRect(grid, 42, 14, 32, 1, TILE.LAVA); // River Thames (water in london theme)
  addGround(grid, 74, 116);
  fillRect(grid, 116, 14, 32, 1, TILE.LAVA); // Tower Bridge Thames span
  addGround(grid, 148, width);

  // Westminster red-brick terraces
  setTile(grid, 11, 9, TILE.Q_COIN);
  setTile(grid, 12, 9, TILE.Q_POWERUP);
  fillRect(grid, 16, 9, 6, 1, TILE.BRICK);
  addCoinsRow(grid, 17, 8, 4);
  addPipe(grid, 26, 3);

  // Thames bridges
  fillRect(grid, 44, 11, 11, 1, TILE.BRIDGE);
  addCoinsRow(grid, 46, 9, 6);
  fillRect(grid, 58, 9, 11, 1, TILE.BRIDGE);
  setTile(grid, 62, 5, TILE.Q_POWERUP);
  setTile(grid, 64, 5, TILE.Q_COIN);

  // South Bank double-deck brick street & Underground-style pipes
  setTile(grid, 79, 9, TILE.Q_POWERUP);
  fillRect(grid, 84, 9, 8, 1, TILE.BRICK);
  setTile(grid, 88, 9, TILE.BRICK_MULTI_COIN);
  fillRect(grid, 86, 5, 6, 1, TILE.BRICK);
  addCoinsRow(grid, 87, 4, 4);
  addPipe(grid, 96, 2);
  addPipe(grid, 104, 3);

  // Tower Bridge central pier + moving spans
  fillRect(grid, 128, 10, 8, 1, TILE.BRIDGE);
  setTile(grid, 132, 6, TILE.Q_1UP);
  addCoinsRow(grid, 129, 8, 6);

  // Westminster Palace grand approach
  setTile(grid, 153, 9, TILE.Q_POWERUP);
  setTile(grid, 156, 9, TILE.Q_STAR);
  fillRect(grid, 160, 9, 5, 1, TILE.BRICK);
  addCoinsRow(grid, 160, 8, 5);
  addStairs(grid, 173, 8, true);
  fillRect(grid, 181, 5, 1, 8, TILE.HARD);

  const flagX = 188;
  addFlagpole(grid, flagX);

  const enemies = [
    { type: "goomba", tx: 21, ty: 12 },
    { type: "goomba", tx: 48, ty: 10 },
    { type: "koopa", tx: 63, ty: 7, red: true },
    { type: "goomba", tx: 87, ty: 12 },
    { type: "goomba", tx: 91, ty: 12 },
    { type: "piranha", tx: 104, ty: 10 },
    { type: "paratroopa", tx: 132, ty: 8 },
    { type: "goomba", tx: 161, ty: 12 },
    { type: "koopa", tx: 167, ty: 11 },
  ];

  const checkpoints = [
    { tx: 36, ty: 12 },
    { tx: 76, ty: 12 },
    { tx: 114, ty: 12 },
    { tx: 150, ty: 12 },
  ];

  const platforms = [
    {
      x: 119 * TILE_SIZE,
      y: 11 * TILE_SIZE,
      width: 64,
      axis: "x",
      range: 32,
      speed: 1.3,
      phase: 0,
    },
    {
      x: 140 * TILE_SIZE,
      y: 10 * TILE_SIZE,
      width: 64,
      axis: "y",
      range: 26,
      speed: 1.4,
      phase: 1.1,
    },
  ];

  return {
    id: "2-2",
    name: "LONDON",
    theme: "london",
    music: "london",
    width,
    grid,
    spawn: { tx: 3, ty: 12 },
    checkpoints,
    checkpointTx: checkpoints[0].tx,
    flagX,
    castleX: flagX + 4,
    timeLimit: 400,
    enemies,
    platforms,
  };
}

function buildWorld23() {
  const width = 204;
  const grid = createGrid(width);

  // Left Bank, Seine bridges, Île de la Cité, Champ de Mars & Champs-Élysées
  addGround(grid, 0, 24);
  fillRect(grid, 24, 14, 50, 1, TILE.LAVA); // River Seine (water in paris theme)
  addGround(grid, 74, 104);
  fillRect(grid, 104, 14, 44, 1, TILE.LAVA); // Seine wide crossing
  addGround(grid, 148, width);

  // Left Bank boulevard
  setTile(grid, 10, 9, TILE.Q_POWERUP);
  setTile(grid, 12, 9, TILE.Q_COIN);
  fillRect(grid, 15, 9, 5, 1, TILE.BRICK);
  addCoinsRow(grid, 15, 8, 5);

  // Pont Neuf & Seine bridges
  fillRect(grid, 26, 11, 10, 1, TILE.BRIDGE);
  addCoinsRow(grid, 28, 9, 5);
  fillRect(grid, 39, 9, 13, 1, TILE.BRIDGE);
  setTile(grid, 45, 5, TILE.Q_POWERUP);
  setTile(grid, 47, 5, TILE.Q_COIN);
  fillRect(grid, 55, 10, 11, 1, TILE.BRIDGE);
  addCoinsRow(grid, 57, 8, 6);

  // Île de la Cité
  setTile(grid, 79, 9, TILE.Q_POWERUP);
  setTile(grid, 85, 9, TILE.Q_STAR);
  fillRect(grid, 88, 9, 6, 1, TILE.BRICK);
  setTile(grid, 91, 9, TILE.BRICK_MULTI_COIN);
  addPipe(grid, 98, 3);

  // Champ de Mars skyway bridges & moving platforms
  fillRect(grid, 106, 10, 9, 1, TILE.BRIDGE);
  addCoinsRow(grid, 107, 8, 5);
  fillRect(grid, 117, 8, 12, 1, TILE.BRIDGE);
  setTile(grid, 122, 4, TILE.Q_POWERUP);
  setTile(grid, 124, 4, TILE.Q_1UP);
  addCoinsRow(grid, 132, 6, 5);
  addCoinsRow(grid, 140, 7, 5);

  // Champs-Élysées grand finale
  setTile(grid, 153, 9, TILE.Q_POWERUP);
  fillRect(grid, 158, 9, 6, 1, TILE.BRICK);
  setTile(grid, 160, 9, TILE.Q_COIN);
  setTile(grid, 162, 9, TILE.Q_COIN);
  addStairs(grid, 175, 8, true);
  fillRect(grid, 183, 5, 1, 8, TILE.HARD);

  const flagX = 190;
  addFlagpole(grid, flagX);

  const enemies = [
    { type: "goomba", tx: 18, ty: 12 },
    { type: "koopa", tx: 31, ty: 9, red: true },
    { type: "paratroopa", tx: 58, ty: 8 },
    { type: "goomba", tx: 88, ty: 12 },
    { type: "koopa", tx: 94, ty: 11 },
    { type: "paratroopa", tx: 108, ty: 8 },
    { type: "goomba", tx: 161, ty: 12 },
    { type: "koopa", tx: 168, ty: 11, red: true },
  ];

  const checkpoints = [
    { tx: 42, ty: 8 },
    { tx: 76, ty: 12 },
    { tx: 118, ty: 7 },
    { tx: 150, ty: 12 },
  ];

  const platforms = [
    {
      x: 68 * TILE_SIZE,
      y: 10 * TILE_SIZE,
      width: 64,
      axis: "x",
      range: 28,
      speed: 1.3,
      phase: 0,
    },
    {
      x: 132 * TILE_SIZE,
      y: 9 * TILE_SIZE,
      width: 64,
      axis: "y",
      range: 28,
      speed: 1.4,
      phase: 0.4,
    },
    {
      x: 140 * TILE_SIZE,
      y: 9 * TILE_SIZE,
      width: 64,
      axis: "x",
      range: 34,
      speed: 1.4,
      phase: 1.5,
    },
  ];

  return {
    id: "2-3",
    name: "PARIS",
    theme: "paris",
    music: "paris",
    width,
    grid,
    spawn: { tx: 3, ty: 12 },
    checkpoints,
    checkpointTx: checkpoints[0].tx,
    flagX,
    castleX: flagX + 4,
    timeLimit: 400,
    enemies,
    platforms,
  };
}

export const LEVEL_BUILDERS = [
  buildWorld11,
  buildWorld12,
  buildWorld13,
  buildWorld21,
  buildWorld22,
  buildWorld23,
];

export function loadLevel(index) {
  const safeIndex = Math.max(0, Math.min(index, LEVEL_BUILDERS.length - 1));
  return LEVEL_BUILDERS[safeIndex]();
}
