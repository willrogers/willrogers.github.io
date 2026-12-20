// Procedural pixel-art sprite atlas & crisp 5x7 NES-style bitmap font

export const THEMES = {
  overworld: {
    skyTop: "#5c94fc",
    skyBottom: "#78acff",
    groundMain: "#c84c0c",
    groundLight: "#fc9838",
    groundDark: "#581c00",
    brickMain: "#c84c0c",
    brickLight: "#f8a868",
    brickMortar: "#000000",
    hardMain: "#c84c0c",
    hardLight: "#fcbcb0",
    hardDark: "#000000",
    pipeMain: "#00a800",
    pipeLight: "#80d010",
    pipeDark: "#005800",
    hillMain: "#00a800",
    hillDark: "#007800",
    hillLight: "#48d048",
    bushMain: "#28b828",
    bushLight: "#80e848",
    cloudMain: "#ffffff",
    cloudShadow: "#b8d8ff",
    castleMain: "#c84c0c",
    castleLight: "#f8a868",
    castleDark: "#581c00",
  },
  underground: {
    skyTop: "#040610",
    skyBottom: "#0a1024",
    groundMain: "#00708c",
    groundLight: "#58c8e8",
    groundDark: "#002838",
    brickMain: "#006884",
    brickLight: "#4cb8d8",
    brickMortar: "#001824",
    hardMain: "#007898",
    hardLight: "#88e0f8",
    hardDark: "#002030",
    pipeMain: "#009878",
    pipeLight: "#58e8b8",
    pipeDark: "#004838",
    hillMain: "#082038",
    hillDark: "#041020",
    hillLight: "#123858",
    bushMain: "#083048",
    bushLight: "#185870",
    cloudMain: "#182840",
    cloudShadow: "#0c1828",
    castleMain: "#286888",
    castleLight: "#68b8d8",
    castleDark: "#0c2838",
  },
  fortress: {
    skyTop: "#241448",
    skyBottom: "#d86840",
    groundMain: "#808090",
    groundLight: "#d0d0e0",
    groundDark: "#303040",
    brickMain: "#787888",
    brickLight: "#c4c4d4",
    brickMortar: "#20202c",
    hardMain: "#908898",
    hardLight: "#e0d8e8",
    hardDark: "#383040",
    pipeMain: "#488848",
    pipeLight: "#98d888",
    pipeDark: "#204820",
    hillMain: "#482858",
    hillDark: "#281438",
    hillLight: "#783c68",
    bushMain: "#386838",
    bushLight: "#70a850",
    cloudMain: "#f8b890",
    cloudShadow: "#c86860",
    castleMain: "#787888",
    castleLight: "#c4c4d4",
    castleDark: "#282834",
    hazardType: "lava",
  },
  oxford: {
    skyTop: "#4a84e8",
    skyBottom: "#9cc4ff",
    groundMain: "#c9a462",
    groundLight: "#f4dfa8",
    groundDark: "#6a4e26",
    brickMain: "#b89150",
    brickLight: "#ebd294",
    brickMortar: "#4e391b",
    hardMain: "#c4a878",
    hardLight: "#f4e6c4",
    hardDark: "#584426",
    pipeMain: "#2e7d32",
    pipeLight: "#7cd068",
    pipeDark: "#144818",
    hillMain: "#5e8c58",
    hillDark: "#3a6638",
    hillLight: "#8ec07a",
    bushMain: "#2e8b3c",
    bushLight: "#6cd064",
    cloudMain: "#ffffff",
    cloudShadow: "#c8dcf8",
    castleMain: "#d4b478",
    castleLight: "#f6e6b8",
    castleDark: "#6a5028",
    hazardType: "water",
    waterMain: "#1c68c8",
    waterWave: "#5cb0ff",
    waterSparkle: "#e4f4ff",
    bridgeMain: "#9c6228",
    bridgeLight: "#d89c54",
    bridgeDark: "#4a2a0e",
  },
  london: {
    skyTop: "#283e6e",
    skyBottom: "#7b98c8",
    groundMain: "#687484",
    groundLight: "#b4c0d0",
    groundDark: "#2c3440",
    brickMain: "#b8362a",
    brickLight: "#ea7c6a",
    brickMortar: "#3c120e",
    hardMain: "#7c8898",
    hardLight: "#c8d4e4",
    hardDark: "#303844",
    pipeMain: "#1c6a58",
    pipeLight: "#58c4a4",
    pipeDark: "#0c3a30",
    hillMain: "#384c6c",
    hillDark: "#24324a",
    hillLight: "#587098",
    bushMain: "#2a6048",
    bushLight: "#509870",
    cloudMain: "#dce4f4",
    cloudShadow: "#96a8c8",
    castleMain: "#8a929e",
    castleLight: "#d0d8e4",
    castleDark: "#363c48",
    hazardType: "water",
    waterMain: "#163e78",
    waterWave: "#3c78b8",
    waterSparkle: "#b8dcff",
    bridgeMain: "#b82420",
    bridgeLight: "#f46858",
    bridgeDark: "#540c0a",
  },
  paris: {
    skyTop: "#261f54",
    skyBottom: "#ea946c",
    groundMain: "#d4c2a2",
    groundLight: "#f8eed6",
    groundDark: "#6c5c44",
    brickMain: "#526688",
    brickLight: "#9ab0d4",
    brickMortar: "#243044",
    hardMain: "#c8b89c",
    hardLight: "#f4ead4",
    hardDark: "#5c4e3c",
    pipeMain: "#1e6e5c",
    pipeLight: "#68c8aa",
    pipeDark: "#0e3c32",
    hillMain: "#4c3c6c",
    hillDark: "#2e2248",
    hillLight: "#785a8c",
    bushMain: "#2e6b4c",
    bushLight: "#62a878",
    cloudMain: "#ffd0b4",
    cloudShadow: "#d4847c",
    castleMain: "#dccca8",
    castleLight: "#fff4dc",
    castleDark: "#6c5c44",
    hazardType: "water",
    waterMain: "#203a78",
    waterWave: "#5c88d8",
    waterSparkle: "#ffe880",
    bridgeMain: "#686258",
    bridgeLight: "#c8b890",
    bridgeDark: "#2c2822",
  },
};

function makeCanvas(w, h, drawFn) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  drawFn(ctx, w, h);
  return c;
}

function drawGrid(ctx, rows, palette, flipX = false) {
  const h = rows.length;
  const w = rows[0].length;
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      if (ch === "." || ch === " ") continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(flipX ? w - 1 - x : x, y, 1, 1);
    }
  }
}

function makeSpritePair(rows, palette) {
  const h = rows.length;
  const w = rows[0].length;
  return {
    right: makeCanvas(w, h, (ctx) => drawGrid(ctx, rows, palette, false)),
    left: makeCanvas(w, h, (ctx) => drawGrid(ctx, rows, palette, true)),
  };
}

// --- Pixel Grids ---

// Small Hero (16x16)
const SMALL_IDLE = [
  ".....RRRRRR.....",
  "....RRRRRRRRR...",
  "....HHHSSKS.....",
  "...HSHSSSSKSS...",
  "...HSHHSSSSKSS..",
  "...HHSSSSKKKK...",
  ".....SSSSSSS....",
  "....RRBRRR......",
  "...RRRBRRR......",
  "..RRRRBBBBBR....",
  "..SSRBYYBYYB....",
  "..SSBBBBBBBB....",
  "..SSBBBBBBBB....",
  "....BBB..BBB....",
  "...HHH....HHH...",
  "..HHHH....HHHH..",
];

const SMALL_RUN1 = [
  ".....RRRRRR.....",
  "....RRRRRRRRR...",
  "....HHHSSKS.....",
  "...HSHSSSSKSS...",
  "...HSHHSSSSKSS..",
  "...HHSSSSKKKK...",
  ".....SSSSSSS....",
  "....RRBRR.......",
  "...RRRBRRRR.....",
  "..SSRRBBBBSS....",
  "..SSBBBBBYBS....",
  "....BBBBBBBB....",
  "...BBB...BBB....",
  "..HHH.....HHH...",
  "..HHHH.....HH...",
  "................",
];

const SMALL_RUN2 = [
  "................",
  ".....RRRRRR.....",
  "....RRRRRRRRR...",
  "....HHHSSKS.....",
  "...HSHSSSSKSS...",
  "...HSHHSSSSKSS..",
  "...HHSSSSKKKK...",
  ".....SSSSSSS....",
  ".....RBRRR......",
  "....RRBBBBSS....",
  "...RRRBBBYBS....",
  "....BBBBBBBB....",
  ".....BBBBBB.....",
  ".....HHH.HHH....",
  "....HHHH..HH....",
  "................",
];

const SMALL_SKID = [
  ".....RRRRRR.....",
  "....RRRRRRRRR...",
  "....HHHSSKS.....",
  "...HSHSSSSKSS...",
  "...HSHHSSSSKSS..",
  "...HHSSSSKKKK...",
  ".....SSSSSSS....",
  "....RRRRBRR.....",
  "...SSRRBBBB.....",
  "...SSBBBBYB.....",
  "....BBBBBBBB....",
  "....BBBBBBB.....",
  "...HHH...HHH....",
  "..HHHH....HHH...",
  "................",
  "................",
];

const SMALL_JUMP = [
  "............SS..",
  ".....RRRRRR.SS..",
  "....RRRRRRRRRR..",
  "....HHHSSKS.RR..",
  "...HSHSSSSKSSR..",
  "...HSHHSSSSKSR..",
  "...HHSSSSKKKK...",
  ".....SSSSSSS....",
  "..SSRRRBRRRR....",
  "..SSRRBBBBBR....",
  "....BBBBYBBB....",
  "...BBBBBBBBBB...",
  "..HHH.....BBBB..",
  "..HHH......HHH..",
  "...........HHH..",
  "................",
];

const SMALL_DEAD = [
  ".....RRRRRR.....",
  "....RRRRRRRR....",
  "...HSSSSSSSSH...",
  "..HSKSSSSSSKSH..",
  "..HSSSKKKKSSSH..",
  "...SSSSSSSSSS...",
  "..SSRRRRRRRRSS..",
  ".SSRRBBBBBBBRSS.",
  "..RRRBYBBYBRRR..",
  "...BBBBBBBBBB...",
  "...BBBB..BBBB...",
  "..HHH......HHH..",
  "..HHH......HHH..",
  "................",
  "................",
  "................",
];

// Super / Fire Hero (16x32)
const BIG_IDLE = [
  ".....RRRRRR.....",
  "....RRRRRRRRR...",
  "....RRRRRRRRRR..",
  "....HHHSSKS.....",
  "...HSHSSSSKSS...",
  "...HSHHSSSSKSS..",
  "...HSHHSSSSKK...",
  "...HHSSSSKKKK...",
  ".....SSSSSSSS...",
  "......SSSSSS....",
  "....RRBRRRRR....",
  "...RRRBRRRRRR...",
  "..RRRRBBRRRRRR..",
  "..RRRRBBBBBRRR..",
  "..SSRRBYBBYBRR..",
  "..SSRRBBBBBBSS..",
  "..SSBBBBBBBBSS..",
  "....BBBBBBBB....",
  "....BBBBBBBB....",
  "...BBBBBBBBBB...",
  "...BBBB..BBBB...",
  "...BBBB..BBBB...",
  "...BBBB..BBBB...",
  "...BBB....BBB...",
  "...BBB....BBB...",
  "...BBB....BBB...",
  "...HHH....HHH...",
  "..HHHH....HHHH..",
  "..HHHH....HHHH..",
  ".HHHHH....HHHHH.",
  "................",
  "................",
];

const BIG_RUN1 = [
  ".....RRRRRR.....",
  "....RRRRRRRRR...",
  "....RRRRRRRRRR..",
  "....HHHSSKS.....",
  "...HSHSSSSKSS...",
  "...HSHHSSSSKSS..",
  "...HSHHSSSSKK...",
  "...HHSSSSKKKK...",
  ".....SSSSSSSS...",
  "......SSSSSS....",
  "....RRBRRRR.....",
  "...RRRBRRRRR....",
  "..SSRRBBBBBRR...",
  "..SSRRBYBBBSS...",
  "....RRBBBBBSS...",
  "....BBBBBBBB....",
  "...BBBBBBBBBB...",
  "...BBBBBBBBBB...",
  "..BBBB....BBBB..",
  "..BBBB.....BBBB.",
  ".BBBB.......BBB.",
  ".HHH........HHH.",
  ".HHHH.......HHHH",
  ".HHHH........HHH",
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
];

// Shift BIG_RUN1 down so feet align to bottom (y=30)
const BIG_RUN1_ALIGNED = [
  "................",
  "................",
  ".....RRRRRR.....",
  "....RRRRRRRRR...",
  "....RRRRRRRRRR..",
  "....HHHSSKS.....",
  "...HSHSSSSKSS...",
  "...HSHHSSSSKSS..",
  "...HSHHSSSSKK...",
  "...HHSSSSKKKK...",
  ".....SSSSSSSS...",
  "......SSSSSS....",
  "....RRBRRRR.....",
  "...RRRBRRRRR....",
  "..SSRRBBBBBRR...",
  "..SSRRBYBBBSS...",
  "....RRBBBBBSS...",
  "....BBBBBBBB....",
  "...BBBBBBBBBB...",
  "...BBBBBBBBBB...",
  "..BBBB....BBBB..",
  "..BBBB....BBBB..",
  "..BBB......BBBB.",
  "..BBB.......BBB.",
  ".HHHH.......HHH.",
  ".HHHH.......HHHH",
  ".HHHH.......HHHH",
  "..HHH........HHH",
  "................",
  "................",
  "................",
  "................",
];

const BIG_RUN2 = [
  "................",
  ".....RRRRRR.....",
  "....RRRRRRRRR...",
  "....RRRRRRRRRR..",
  "....HHHSSKS.....",
  "...HSHSSSSKSS...",
  "...HSHHSSSSKSS..",
  "...HSHHSSSSKK...",
  "...HHSSSSKKKK...",
  ".....SSSSSSSS...",
  "......SSSSSS....",
  ".....RRBRRR.....",
  "....RRRBBBBSS...",
  "...RRRRBBYBSS...",
  "....RRRBBBBBB...",
  ".....BBBBBBBB...",
  "....BBBBBBBB....",
  "....BBBBBBBB....",
  "....BBBBBBBB....",
  ".....BBB.BBB....",
  ".....BBB.BBB....",
  "....BBBB.BBB....",
  "....HHH..HHH....",
  "...HHHH..HHHH...",
  "...HHHH..HHHH...",
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
];

// Helper to bottom-align a 32-row sprite cleanly to row 31
function bottomAlign(rows, targetH = 32) {
  let lastNonEmpty = rows.length - 1;
  while (lastNonEmpty > 0 && /^\.+$/.test(rows[lastNonEmpty])) {
    lastNonEmpty--;
  }
  const content = rows.slice(0, lastNonEmpty + 1).filter((r, i) => {
    return i > 0 || !/^\.+$/.test(r);
  });
  const padTop = Math.max(0, targetH - content.length);
  const emptyRow = ".".repeat(rows[0].length);
  const result = [];
  for (let i = 0; i < padTop; i++) result.push(emptyRow);
  for (const r of content) {
    if (result.length < targetH) result.push(r);
  }
  while (result.length < targetH) result.push(emptyRow);
  return result;
}

const BIG_JUMP = bottomAlign([
  "............SS..",
  ".....RRRRRR.SS..",
  "....RRRRRRRRRR..",
  "....HHHSSKS.RR..",
  "...HSHSSSSKSSR..",
  "...HSHHSSSSKSR..",
  "...HHSSSSKKKK...",
  ".....SSSSSSSS...",
  "..SSRRRBRRRRR...",
  "..SSRRBBBBBRR...",
  "....RRBYBBYBR...",
  "....BBBBBBBBBB..",
  "...BBBBBBBBBBB..",
  "..BBBB....BBBB..",
  "..HHH......BBBB.",
  "..HHH.......HHH.",
  "..HHH.......HHH.",
  "............HHH.",
]);

const BIG_CROUCH = bottomAlign([
  ".....RRRRRR.....",
  "....RRRRRRRRR...",
  "....HHHSSKS.....",
  "...HSHSSSSKSS...",
  "...HHSSSSKKKK...",
  "....RRRRRRRR....",
  "...RRBBBBBBSS...",
  "..RRRBYBBYBSS...",
  "..BBBBBBBBBB....",
  "..BBBBBBBBBB....",
  "...BBBB..BBBB...",
  "..HHHH....HHHH..",
  "..HHHH....HHHH..",
]);

// --- Joseph Pixel Grids (boy with fair hair & bright clothes) ---

const JOSEPH_SMALL_IDLE = [
  "....DFFFFF......",
  "...DFFFFFFFD....",
  "...DFFSSSSFD....",
  "...DFSSSSKSS....",
  "....DSSSSKSS....",
  ".....SSSSSSS....",
  "....OOTTTTOO....",
  "...OOYYYYYYOO...",
  "...SSTTTTTTSS...",
  "...SSTTTTTTSS...",
  "....BBBBBBBB....",
  "....BBBBBBBB....",
  "....BBB..BBB....",
  "....BBB..BBB....",
  "...OOW....OOW...",
  "..OOOO....OOOO..",
];

const JOSEPH_SMALL_RUN1 = [
  "....DFFFFF......",
  "...DFFFFFFFD....",
  "...DFFSSSSFD....",
  "...DFSSSSKSS....",
  "....DSSSSKSS....",
  ".....SSSSSSS....",
  "....OOTTTTOO....",
  "...SSYYYYYYSS...",
  "...SSTTTTTTSS...",
  "....TTTTTTTT....",
  "....BBBBBBBB....",
  "...BBB....BBB...",
  "..BBB......BBB..",
  "..OOW......OOW..",
  "..OOO......OOO..",
  "................",
];

const JOSEPH_SMALL_RUN2 = [
  "................",
  "....DFFFFF......",
  "...DFFFFFFFD....",
  "...DFFSSSSFD....",
  "...DFSSSSKSS....",
  "....DSSSSKSS....",
  ".....SSSSSSS....",
  "....OOTTTTOO....",
  "....OYYYYYYS....",
  "....OTTTTTTS....",
  ".....BBBBBB.....",
  ".....BBBBBB.....",
  ".....BB..BB.....",
  "....OOW..OOW....",
  "....OOO..OOO....",
  "................",
];

const JOSEPH_SMALL_SKID = [
  "....DFFFFF......",
  "...DFFFFFFFD....",
  "...DFFSSSSFD....",
  "...DFSSSSKSS....",
  "....DSSSSKSS....",
  ".....SSSSSSS....",
  "...OOTTTTTTO....",
  "..SSYYYYYYYO....",
  "..SSTTTTTTT.....",
  "....BBBBBBBB....",
  "....BBBBBBB.....",
  "...BBB...BBB....",
  "..OOW.....OOW...",
  "..OOO.....OOO...",
  "................",
  "................",
];

const JOSEPH_SMALL_JUMP = [
  "............SS..",
  "....DFFFFF..OO..",
  "...DFFFFFFFDOO..",
  "...DFFSSSSFDO...",
  "...DFSSSSKSS....",
  "....DSSSSKSS....",
  ".....SSSSSSS....",
  "..SSOOTTTTOO....",
  "..SSYYYYYYYY....",
  "....TTTTTTTT....",
  "...BBBBBBBBBB...",
  "..BBB.....BBBB..",
  "..OOW......OOW..",
  "..OOO......OOO..",
  "................",
  "................",
];

const JOSEPH_SMALL_DEAD = [
  "....DFFFFFFD....",
  "...DFFFFFFFFD...",
  "...DFSSSSSSFD...",
  "...SSKSSSSKSS...",
  "...SSSSSSSSSS...",
  "....SSSSSSSS....",
  "..SSOOTTTTOOSS..",
  ".SSOOYYYYYYOOSS.",
  "...TTTTTTTTTT...",
  "....BBBBBBBB....",
  "...BBB....BBB...",
  "..OOW......OOW..",
  "..OOO......OOO..",
  "................",
  "................",
  "................",
];

const JOSEPH_BIG_IDLE = bottomAlign([
  "....DFFFFFF.....",
  "...DFFFFFFFFD...",
  "...DFFFFFFFFFD..",
  "...DFFSSSSSSFD..",
  "...DFSSSSSKSSS..",
  "...DFSSSSSKSSS..",
  "....DSSSSSSSS...",
  ".....SSSSSSSS...",
  "......SSSSSS....",
  "....OOTTTTTTO...",
  "...OOOTTTTTTOO..",
  "..OOOYYYYYYYYOO.",
  "..SSOTTTTTTTTOSS",
  "..SSOTTTTTTTTOSS",
  "..SS.TTTTTTTT.SS",
  ".....TTTTTTTT...",
  "....BBBBBBBBBB..",
  "....BBBBBBBBBB..",
  "....BBBB..BBBB..",
  "....BBBB..BBBB..",
  "....BBBB..BBBB..",
  "....BBB....BBB..",
  "....BBB....BBB..",
  "....BBB....BBB..",
  "...OOOW....OOOW.",
  "..OOOOO....OOOOO",
  "..WWWWW....WWWWW",
]);

const JOSEPH_BIG_RUN1 = bottomAlign([
  "....DFFFFFF.....",
  "...DFFFFFFFFD...",
  "...DFFFFFFFFFD..",
  "...DFFSSSSSSFD..",
  "...DFSSSSSKSSS..",
  "...DFSSSSSKSSS..",
  "....DSSSSSSSS...",
  ".....SSSSSSSS...",
  "......SSSSSS....",
  "....OOTTTTTTO...",
  "...SSOTTTTTTOO..",
  "..SSSYYYYYYYYSS.",
  "..SS.TTTTTTTTSS.",
  ".....TTTTTTTT...",
  "....BBBBBBBBBB..",
  "...BBBBBBBBBBB..",
  "..BBBB.....BBBB.",
  "..BBB.......BBB.",
  ".BBB........BBB.",
  ".OOOW.......OOOW",
  ".OOOO......OOOOO",
  ".WWWW......WWWWW",
]);

const JOSEPH_BIG_RUN2 = bottomAlign([
  "....DFFFFFF.....",
  "...DFFFFFFFFD...",
  "...DFFFFFFFFFD..",
  "...DFFSSSSSSFD..",
  "...DFSSSSSKSSS..",
  "...DFSSSSSKSSS..",
  "....DSSSSSSSS...",
  ".....SSSSSSSS...",
  "......SSSSSS....",
  ".....OOTTTTO....",
  "....OOTTTTTTO...",
  "....OYYYYYYYSS..",
  "....OTTTTTTTSS..",
  ".....TTTTTTTT...",
  ".....BBBBBBBB...",
  ".....BBBBBBBB...",
  ".....BBB..BBB...",
  ".....BBB..BBB...",
  "....BBB....BBB..",
  "....OOOW..OOOW..",
  "...OOOOO..OOOOO.",
  "...WWWWW..WWWWW.",
]);

const JOSEPH_BIG_JUMP = bottomAlign([
  "............SS..",
  "....DFFFFFF.OO..",
  "...DFFFFFFFFOO..",
  "...DFFFFFFFFOO..",
  "...DFFSSSSSSFD..",
  "...DFSSSSSKSSS..",
  "...DFSSSSSKSSS..",
  "....DSSSSSSSS...",
  ".....SSSSSSSS...",
  "..SSOOTTTTTTO...",
  "..SSOYYYYYYYY...",
  "....TTTTTTTTTT..",
  "....TTTTTTTTT...",
  "...BBBBBBBBBBB..",
  "..BBBB.....BBBB.",
  "..OOOW......BBB.",
  "..OOOO......OOOW",
  "..WWWW......OOOO",
  "............WWWW",
]);

const JOSEPH_BIG_CROUCH = bottomAlign([
  "....DFFFFFF.....",
  "...DFFFFFFFFD...",
  "...DFFSSSSSSFD..",
  "...DFSSSSSKSSS..",
  "....DSSSSSSSS...",
  "...OOTTTTTTTOO..",
  "..SSYYYYYYYYYSS.",
  "..SSTTTTTTTTTSS.",
  "...BBBBBBBBBBB..",
  "...BBBB...BBBB..",
  "..OOOOO...OOOOO.",
  "..WWWWW...WWWWW.",
]);

// --- Harriet Pixel Grids (girl with reddish-blonde shoulder-length hair & pink dress) ---

const HARRIET_SMALL_IDLE = [
  "....LHHHHH......",
  "...AHHHHHHL.....",
  "..AHHHSSSSS.....",
  "..AHHSSSSKSS....",
  "..AHHSSSSKSS....",
  "..AHHSSSSSS.....",
  ".AAHHQQQQQQ.....",
  "..AHHPPPPPPP....",
  "..ASSPPPPPSS....",
  "....PPPPPPPP....",
  "...PPPPPPPPPP...",
  "..PPPPPPPPPPPP..",
  "..MMMMMMMMMMMM..",
  ".....SS..SS.....",
  "....WW....WW....",
  "...OOO....OOO...",
];

const HARRIET_SMALL_RUN1 = [
  "....LHHHHH......",
  "...AHHHHHHL.....",
  "..AHHHSSSSS.....",
  "..AHHSSSSKSS....",
  "..AHHSSSSKSS....",
  ".AAHHSSSSSS.....",
  ".AAHHQQQQQQ.....",
  "..ASSPPPPPPSS...",
  ".....PPPPPP.....",
  "...PPPPPPPPPP...",
  "..PPPPPPPPPPPP..",
  "..MMMMMMMMMMMM..",
  "...SS......SS...",
  "..WW........WW..",
  "..OOO......OOO..",
  "................",
];

const HARRIET_SMALL_RUN2 = [
  "................",
  "....LHHHHH......",
  "...AHHHHHHL.....",
  "..AHHHSSSSS.....",
  "..AHHSSSSKSS....",
  "..AHHSSSSKSS....",
  "..AHHSSSSSS.....",
  ".AAHHQQQQQQ.....",
  "..AHHPPPPPPSS...",
  "....PPPPPPPP....",
  "...PPPPPPPPPP...",
  "...MMMMMMMMMM...",
  ".....SS..SS.....",
  ".....WW..WW.....",
  "....OOO..OOO....",
  "................",
];

const HARRIET_SMALL_SKID = [
  "....LHHHHH......",
  "...AHHHHHHL.....",
  "..AHHHSSSSS.....",
  "..AHHSSSSKSS....",
  "..AHHSSSSKSS....",
  "..AHHSSSSSS.....",
  ".AAHHQQQQQQ.....",
  "..SSPPPPPPPP....",
  "..SSPPPPPPPP....",
  "...PPPPPPPPPP...",
  "..MMMMMMMMMMMM..",
  "....SS....SS....",
  "...WW......WW...",
  "..OOO......OOO..",
  "................",
  "................",
];

const HARRIET_SMALL_JUMP = [
  "............SS..",
  "....LHHHHH..QQ..",
  "...AHHHHHHL.PP..",
  "..AHHHSSSSS.PP..",
  "..AHHSSSSKSS....",
  ".AAHHSSSSKSS....",
  ".AAHHSSSSSS.....",
  "..SSQQQQQQQQ....",
  "..SSPPPPPPPP....",
  "...PPPPPPPPPP...",
  "..PPPPPPPPPPPP..",
  "..MMMMMMMMMMMM..",
  "..WW........WW..",
  "..OOO......OOO..",
  "................",
  "................",
];

const HARRIET_SMALL_DEAD = [
  "....LHHHHHL.....",
  "...LHHHHHHHL....",
  "..AHHSSSSSSHA...",
  "..AHSSKSSKSHA...",
  "..AHHSSSSSSHA...",
  "..AHHSSSSSSHA...",
  "..SSQQQQQQQQSS..",
  ".SSPPPPPPPPPPSS.",
  "...PPPPPPPPPP...",
  "..PPPPPPPPPPPP..",
  "..MMMMMMMMMMMM..",
  "...WW......WW...",
  "..OOO......OOO..",
  "................",
  "................",
  "................",
];

const HARRIET_BIG_IDLE = bottomAlign([
  "....LHHHHHH.....",
  "...AHHHHHHHL....",
  "..AHHHHHHHHH....",
  "..AHHHSSSSSS....",
  "..AHHSSSSSKSS...",
  "..AHHSSSSSKSS...",
  "..AHHSSSSSSS....",
  ".AAHHHSSSSSS....",
  ".AAHHQQQQQQ.....",
  ".AAHHQQQQQQ.....",
  "..AHHPPPPPPP....",
  "..AHHPPPPPPPP...",
  "..SSPPPPPPPPSS..",
  "..SSPPPPPPPPSS..",
  "....PPPPPPPP....",
  "...PPPPPPPPPP...",
  "...PPPPPPPPPP...",
  "..PPPPPPPPPPPP..",
  "..PPPPPPPPPPPP..",
  ".PPPPPPPPPPPPPP.",
  ".QQQQQQQQQQQQQQ.",
  ".MMMMMMMMMMMMMM.",
  "....SSS..SSS....",
  "....SSS..SSS....",
  "....WWW..WWW....",
  "...OOOO..OOOO...",
  "..OOOOO..OOOOO..",
]);

const HARRIET_BIG_RUN1 = bottomAlign([
  "....LHHHHHH.....",
  "...AHHHHHHHL....",
  "..AHHHHHHHHH....",
  "..AHHHSSSSSS....",
  "..AHHSSSSSKSS...",
  ".AAHHSSSSSKSS...",
  ".AAHHSSSSSSS....",
  ".AAHHHSSSSSS....",
  "..AHHQQQQQQ.....",
  "..SSPPPPPPPPSS..",
  "..SSPPPPPPPPSS..",
  "....PPPPPPPP....",
  "...PPPPPPPPPP...",
  "..PPPPPPPPPPPP..",
  ".PPPPPPPPPPPPPP.",
  ".QQQQQQQQQQQQQQ.",
  ".MMMMMMMMMMMMMM.",
  "...SSS....SSS...",
  "..SSS......SSS..",
  "..WWW......WWW..",
  ".OOOO......OOOO.",
  ".OOOO......OOOO.",
]);

const HARRIET_BIG_RUN2 = bottomAlign([
  "....LHHHHHH.....",
  "...AHHHHHHHL....",
  "..AHHHHHHHHH....",
  "..AHHHSSSSSS....",
  "..AHHSSSSSKSS...",
  "..AHHSSSSSKSS...",
  "..AHHSSSSSSS....",
  ".AAHHHSSSSSS....",
  ".AAHHQQQQQQ.....",
  "..AHHPPPPPPPSS..",
  "..AHHPPPPPPPSS..",
  "....PPPPPPPP....",
  "...PPPPPPPPPP...",
  "...PPPPPPPPPP...",
  "..PPPPPPPPPPPP..",
  "..QQQQQQQQQQQQ..",
  "..MMMMMMMMMMMM..",
  "....SSS..SSS....",
  "....SSS..SSS....",
  "....WWW..WWW....",
  "...OOOO..OOOO...",
  "...OOOO..OOOO...",
]);

const HARRIET_BIG_JUMP = bottomAlign([
  "............SS..",
  "....LHHHHHH.QQ..",
  "...AHHHHHHHLPP..",
  "..AHHHHHHHHHPP..",
  "..AHHHSSSSSS....",
  ".AAHHSSSSSKSS...",
  ".AAHHSSSSSKSS...",
  ".AAHHSSSSSSS....",
  "..SSQQQQQQQQ....",
  "..SSPPPPPPPP....",
  "....PPPPPPPPPP..",
  "...PPPPPPPPPPP..",
  "..PPPPPPPPPPPP..",
  ".PPPPPPPPPPPPPP.",
  ".QQQQQQQQQQQQQQ.",
  ".MMMMMMMMMMMMMM.",
  "..WWW......SSS..",
  "..OOOO.....WWW..",
  "..OOOO....OOOO..",
  "..........OOOO..",
]);

const HARRIET_BIG_CROUCH = bottomAlign([
  "....LHHHHHH.....",
  "...AHHHHHHHL....",
  "..AHHHSSSSSS....",
  "..AHHSSSSSKSS...",
  "..AHHSSSSSSS....",
  ".AAHHQQQQQQ.....",
  "..SSPPPPPPPPSS..",
  "..PPPPPPPPPPPP..",
  ".PPPPPPPPPPPPPP.",
  ".QQQQQQQQQQQQQQ.",
  ".MMMMMMMMMMMMMM.",
  "..OOOO....OOOO..",
]);

// Goomba (16x16)
const GOOMBA_1 = [
  "......BBBB......",
  ".....BBBBBB.....",
  "....BBBBBBBB....",
  "...BBBBBBBBBB...",
  "..BBKKBBBBKKBB..",
  ".BBBWWKBBKWWBBB.",
  ".BBBWWKBBKWWBBB.",
  ".BBBBBBBBBBBBBB.",
  "..BBBBSSSSBBBB..",
  "...BBSSSSSSBB...",
  ".....SSSSSS.....",
  "....SSSSSSSS....",
  "...KKKSSSSKKK...",
  "..KKKKK..KKKKK..",
  "..KKKK....KKKK..",
  "................",
];

const GOOMBA_2 = [
  "......BBBB......",
  ".....BBBBBB.....",
  "....BBBBBBBB....",
  "...BBBBBBBBBB...",
  "..BBKKBBBBKKBB..",
  ".BBBWWKBBKWWBBB.",
  ".BBBWWKBBKWWBBB.",
  ".BBBBBBBBBBBBBB.",
  "..BBBBSSSSBBBB..",
  "...BBSSSSSSBB...",
  ".....SSSSSS.....",
  "....SSSSSSSS....",
  "....KKSSSSKKK...",
  "...KKKK..KKKKK..",
  "....KKK....KK...",
  "................",
];

const GOOMBA_FLAT = [
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
  "...BBBBBBBBBB...",
  ".BBBBKKBBKKBBBB.",
  "BBBBWWWWWWWWBBBB",
  "BBBBBBBBBBBBBBBB",
  "..SSSSSSSSSSSS..",
  "..KKKK....KKKK..",
  "................",
];

// Koopa Troopa (16x24)
const KOOPA_1 = [
  "..........YYYY..",
  ".........YYYYYY.",
  ".........YYKWYY.",
  ".........YYKWYY.",
  ".........YYYYYY.",
  ".........YYYY...",
  "....GGGG..YYY...",
  "...GGGGGG.YYY...",
  "..GGWWWWGGYY....",
  "..GGWWGGGGYY....",
  ".GGGWWGGGGYY....",
  ".GGWWWWGGGYY....",
  ".GGGGGGGGGY.....",
  "..GGGGGGGGY.....",
  "..WWWWWWWW......",
  "...YYYYYYY......",
  "...YYY.YYYY.....",
  "..YYYY..YYY.....",
  "..YYYY...YYY....",
  ".OOOOO...OOOO...",
  ".OOOOO...OOOO...",
  "................",
  "................",
  "................",
];

const KOOPA_2 = [
  "................",
  "..........YYYY..",
  ".........YYYYYY.",
  ".........YYKWYY.",
  ".........YYKWYY.",
  ".........YYYYYY.",
  ".........YYYY...",
  "....GGGG..YYY...",
  "...GGGGGG.YYY...",
  "..GGWWWWGGYY....",
  "..GGWWGGGGYY....",
  ".GGGWWGGGGYY....",
  ".GGWWWWGGGYY....",
  ".GGGGGGGGGY.....",
  "..GGGGGGGGY.....",
  "..WWWWWWWW......",
  "....YYYYYY......",
  "....YYY.YYY.....",
  "...YYYY.YYY.....",
  "...OOOO.OOOO....",
  "...OOOO.OOOO....",
  "................",
  "................",
  "................",
];

const KOOPA_SHELL = [
  "................",
  "................",
  "................",
  "....GGGGGGGG....",
  "..GGGGGGGGGGGG..",
  ".GGGWWWWWWWWGGG.",
  ".GGWWGGGGGGWWGG.",
  "GGGWWGGGGGGWWGGG",
  "GGGGGGGGGGGGGGGG",
  "GGGWWWWWWWWWWGGG",
  ".GGGGGGGGGGGGGG.",
  ".WWWWWWWWWWWWWW.",
  "..WWWWWWWWWWWW..",
  "...KKKKKKKKKK...",
  "................",
  "................",
];

const PIRANHA_OPEN = [
  "..RR..WWWW..RR..",
  ".RRRR.WWWW.RRRR.",
  ".RRWRR....RRWRR.",
  "RRRRRR....RRRRRR",
  "RRWRRR....RRRWRR",
  "RRRRRRR..RRRRRRR",
  ".RRRRRRRRRRRRRR.",
  "..RRRWRRRRWRRR..",
  "...RRRRRRRRRR...",
  "....WWWWWWWW....",
  ".....GGGGGG.....",
  ".GG..GGGGGG..GG.",
  "GGGG.GGLLGG.GGGG",
  "GGLLGGGLLGGGLLGG",
  ".GGGGGGLLGGGGGG.",
  "..GGGGGGGGGGGG..",
  ".....GGLLGG.....",
  ".....GGLLGG.....",
  ".....GGLLGG.....",
  ".....GGLLGG.....",
  ".....GGLLGG.....",
  ".....GGLLGG.....",
  ".....GGLLGG.....",
  ".....GGLLGG.....",
];

const PIRANHA_CLOSED = [
  ".....RRRRRR.....",
  "...RRRRRRRRRR...",
  "..RRWRRRRRRWRR..",
  ".RRRRRRRRRRRRRR.",
  ".RRRRRRKKRRRRRR.",
  ".RRWRRRKKRRRWRR.",
  ".RRRRRRRRRRRRRR.",
  "..RRRWRRRRWRRR..",
  "...RRRRRRRRRR...",
  "....WWWWWWWW....",
  ".....GGGGGG.....",
  "..GG.GGGGGG.GG..",
  ".GGGGGGLLGGGGGG.",
  ".GLLGGGLLGGGLLG.",
  "..GGGGGLLGGGGG..",
  ".....GGLLGG.....",
  ".....GGLLGG.....",
  ".....GGLLGG.....",
  ".....GGLLGG.....",
  ".....GGLLGG.....",
  ".....GGLLGG.....",
  ".....GGLLGG.....",
  ".....GGLLGG.....",
  ".....GGLLGG.....",
];

// Items (16x16)
const MUSHROOM_GRID = [
  ".....KKKKKK.....",
  "...KKRRRRRRKK...",
  "..KRRWWWRRWRRK..",
  ".KRRWWWWWRRWRRK.",
  ".KRWWWWWRRRWWKK.",
  "KRRWWWRRRRRWWWRK",
  "KRRRRRRRRRRRWWRK",
  "KRRRRRRRRRRRRRRK",
  "KRWWWRRRRRRWWWRK",
  ".KKKKKKKKKKKKKK.",
  "..KSSSSSSSSSSK..",
  "..KSSSKSSKSSSK..",
  "..KSSSKSSKSSSK..",
  "..KSSSSSSSSSSK..",
  "...KSSSSSSSSK...",
  "....KKKKKKKK....",
];

const FLOWER_GRID = [
  "....KKKKKKKK....",
  "..KKRRRRRRRRKK..",
  ".KRROOOOOOOORRK.",
  ".KROOYYYYYYOORK.",
  "KROOYWWWWWWYOORK",
  "KROOYWKWKWKYOORK",
  "KROOYWWWWWWYOORK",
  ".KROOYYYYYYOORK.",
  ".KRROOOOOOOORRK.",
  "..KKRRRRRRRRKK..",
  "....KKGGGGKK....",
  ".GG...GGGG...GG.",
  "GGGG..GGGG..GGGG",
  ".GGGG.GGGG.GGGG.",
  "..GGGGGGGGGGGG..",
  "....GGGGGGGG....",
];

const STAR_GRID = [
  ".......KK.......",
  "......KYYK......",
  "......KYYK......",
  ".....KYYYYK.....",
  ".KKKKYYYYYYKKKK.",
  "KYYYYYYYYYYYYYYK",
  ".KYYYYKYYKYYYYK.",
  "..KYYYKYYKYYYK..",
  "...KYYYYYYYYK...",
  "...KYYYYYYYYK..",
  "..KYYYYYYYYYYK..",
  "..KYYYYKKYYYYK..",
  ".KYYYKK..KKYYYK.",
  ".KYYK......KYYK.",
  ".KKK........KKK.",
  "................",
].map((r) => r.padEnd(16, "."));

const HERO_PALETTES = {
  small: {
    R: "#e52521",
    H: "#6b3800",
    S: "#fca044",
    K: "#000000",
    B: "#2050e8",
    Y: "#fbd000",
  },
  big: {
    R: "#e52521",
    H: "#6b3800",
    S: "#fca044",
    K: "#000000",
    B: "#2050e8",
    Y: "#fbd000",
  },
  fire: {
    R: "#ffffff",
    H: "#883000",
    S: "#fca044",
    K: "#000000",
    B: "#e52521",
    Y: "#fbd000",
  },
  star0: {
    R: "#fbd000",
    H: "#c84c0c",
    S: "#fff4b0",
    K: "#000000",
    B: "#e52521",
    Y: "#ffffff",
  },
  star1: {
    R: "#40e860",
    H: "#006820",
    S: "#d0ffc0",
    K: "#000000",
    B: "#00a844",
    Y: "#ffffff",
  },
  star2: {
    R: "#48d8ff",
    H: "#004888",
    S: "#d8f4ff",
    K: "#000000",
    B: "#2068f8",
    Y: "#ffffff",
  },
};

const CHARACTER_PALETTES = {
  classic: HERO_PALETTES,
  joseph: {
    small: {
      F: "#f8dc68",
      D: "#cfa028",
      S: "#fcca94",
      K: "#000000",
      T: "#00c868",
      Y: "#ffdd20",
      O: "#ff6620",
      B: "#1888ff",
      W: "#ffffff",
    },
    big: {
      F: "#f8dc68",
      D: "#cfa028",
      S: "#fcca94",
      K: "#000000",
      T: "#00c868",
      Y: "#ffdd20",
      O: "#ff6620",
      B: "#1888ff",
      W: "#ffffff",
    },
    fire: {
      F: "#f8dc68",
      D: "#cfa028",
      S: "#fcca94",
      K: "#000000",
      T: "#ffffff",
      Y: "#ff4818",
      O: "#ff4818",
      B: "#ff8818",
      W: "#ffffff",
    },
    star0: {
      F: "#fff480",
      D: "#f8b800",
      S: "#fff4c0",
      K: "#000000",
      T: "#ff4818",
      Y: "#ffffff",
      O: "#fbd000",
      B: "#ff8800",
      W: "#ffffff",
    },
    star1: {
      F: "#d0ffc0",
      D: "#40e860",
      S: "#e8ffd8",
      K: "#000000",
      T: "#00c848",
      Y: "#ffffff",
      O: "#80f860",
      B: "#008844",
      W: "#ffffff",
    },
    star2: {
      F: "#d8f8ff",
      D: "#48d8ff",
      S: "#e8f8ff",
      K: "#000000",
      T: "#2088ff",
      Y: "#ffffff",
      O: "#60e8ff",
      B: "#5040ff",
      W: "#ffffff",
    },
  },
  harriet: {
    small: {
      H: "#e87c3c",
      L: "#f8b85c",
      A: "#a84418",
      S: "#fcca94",
      K: "#000000",
      P: "#ff5aa8",
      Q: "#ffa8d6",
      M: "#d82c7c",
      W: "#ffffff",
      O: "#e03c88",
    },
    big: {
      H: "#e87c3c",
      L: "#f8b85c",
      A: "#a84418",
      S: "#fcca94",
      K: "#000000",
      P: "#ff5aa8",
      Q: "#ffa8d6",
      M: "#d82c7c",
      W: "#ffffff",
      O: "#e03c88",
    },
    fire: {
      H: "#e87c3c",
      L: "#f8b85c",
      A: "#a84418",
      S: "#fcca94",
      K: "#000000",
      P: "#ffffff",
      Q: "#fbd000",
      M: "#ff3878",
      W: "#ffffff",
      O: "#ff3878",
    },
    star0: {
      H: "#fbd000",
      L: "#ffffff",
      A: "#e87800",
      S: "#fff4c0",
      K: "#000000",
      P: "#ff5890",
      Q: "#fff480",
      M: "#e52521",
      W: "#ffffff",
      O: "#ff8800",
    },
    star1: {
      H: "#80f860",
      L: "#ffffff",
      A: "#009838",
      S: "#e8ffd8",
      K: "#000000",
      P: "#40e888",
      Q: "#ffffff",
      M: "#00a848",
      W: "#ffffff",
      O: "#00c860",
    },
    star2: {
      H: "#68e8ff",
      L: "#ffffff",
      A: "#1870d8",
      S: "#e8f8ff",
      K: "#000000",
      P: "#78a8ff",
      Q: "#ffffff",
      M: "#4858f8",
      W: "#ffffff",
      O: "#3898ff",
    },
  },
};

const CHARACTER_GRIDS = {
  classic: {
    smallIdle: SMALL_IDLE,
    smallRun1: SMALL_RUN1,
    smallRun2: SMALL_RUN2,
    smallSkid: SMALL_SKID,
    smallJump: SMALL_JUMP,
    smallDead: SMALL_DEAD,
    bigIdle: bottomAlign(BIG_IDLE),
    bigRun1: bottomAlign(BIG_RUN1_ALIGNED),
    bigRun2: bottomAlign(BIG_RUN2),
    bigJump: BIG_JUMP,
    bigCrouch: BIG_CROUCH,
  },
  joseph: {
    smallIdle: JOSEPH_SMALL_IDLE,
    smallRun1: JOSEPH_SMALL_RUN1,
    smallRun2: JOSEPH_SMALL_RUN2,
    smallSkid: JOSEPH_SMALL_SKID,
    smallJump: JOSEPH_SMALL_JUMP,
    smallDead: JOSEPH_SMALL_DEAD,
    bigIdle: JOSEPH_BIG_IDLE,
    bigRun1: JOSEPH_BIG_RUN1,
    bigRun2: JOSEPH_BIG_RUN2,
    bigJump: JOSEPH_BIG_JUMP,
    bigCrouch: JOSEPH_BIG_CROUCH,
  },
  harriet: {
    smallIdle: HARRIET_SMALL_IDLE,
    smallRun1: HARRIET_SMALL_RUN1,
    smallRun2: HARRIET_SMALL_RUN2,
    smallSkid: HARRIET_SMALL_SKID,
    smallJump: HARRIET_SMALL_JUMP,
    smallDead: HARRIET_SMALL_DEAD,
    bigIdle: HARRIET_BIG_IDLE,
    bigRun1: HARRIET_BIG_RUN1,
    bigRun2: HARRIET_BIG_RUN2,
    bigJump: HARRIET_BIG_JUMP,
    bigCrouch: HARRIET_BIG_CROUCH,
  },
};

// 5x7 crisp bitmap font
const FONT_5X7 = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01110"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  0: ["01110", "10011", "10101", "10101", "11001", "10001", "01110"],
  1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  2: ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  3: ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  4: ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  5: ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  6: ["01110", "10000", "11110", "10001", "10001", "10001", "01110"],
  7: ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  8: ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  9: ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  ":": ["00000", "00100", "00100", "00000", "00100", "00100", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "00000", "00100"],
  "×": ["00000", "10001", "01010", "00100", "01010", "10001", "00000"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
};

export function drawPixelText(
  ctx,
  text,
  x,
  y,
  color = "#ffffff",
  shadow = "#000000",
  scale = 1,
) {
  const str = String(text).toUpperCase();
  const charStep = 6 * scale;

  for (let pass = 0; pass < (shadow ? 2 : 1); pass++) {
    const isShadow = shadow && pass === 0;
    ctx.fillStyle = isShadow ? shadow : color;
    const ox = isShadow ? scale : 0;
    const oy = isShadow ? scale : 0;

    for (let i = 0; i < str.length; i++) {
      const glyph = FONT_5X7[str[i]] || FONT_5X7[" "];
      const gx = x + i * charStep + ox;
      for (let row = 0; row < 7; row++) {
        const line = glyph[row];
        for (let col = 0; col < 5; col++) {
          if (line[col] === "1") {
            ctx.fillRect(gx + col * scale, y + row * scale + oy, scale, scale);
          }
        }
      }
    }
  }
}

export class SpriteAtlas {
  constructor() {
    this.themes = {};
    for (const [name, pal] of Object.entries(THEMES)) {
      this.themes[name] = this._buildThemeTiles(pal);
    }
    this.heroes = {
      classic: this._buildHeroSprites("classic"),
      joseph: this._buildHeroSprites("joseph"),
      harriet: this._buildHeroSprites("harriet"),
    };
    this.hero = this.heroes.classic;
    this.enemies = this._buildEnemySprites();
    this.items = this._buildItemSprites();
    this.misc = this._buildMiscSprites();
  }

  _buildThemeTiles(pal) {
    const ground = makeCanvas(16, 16, (ctx) => {
      ctx.fillStyle = pal.groundMain;
      ctx.fillRect(0, 0, 16, 16);
      // Top bevel highlight
      ctx.fillStyle = pal.groundLight;
      ctx.fillRect(1, 0, 9, 1);
      ctx.fillRect(11, 0, 4, 1);
      ctx.fillRect(0, 1, 1, 8);
      ctx.fillRect(10, 1, 1, 6);
      ctx.fillRect(1, 10, 5, 1);
      ctx.fillRect(7, 8, 8, 1);
      // Classic cobblestone cracks
      ctx.fillStyle = pal.groundDark;
      ctx.fillRect(9, 1, 1, 7);
      ctx.fillRect(0, 9, 7, 1);
      ctx.fillRect(6, 7, 10, 1);
      ctx.fillRect(6, 8, 1, 8);
      ctx.fillRect(15, 0, 1, 16);
      ctx.fillRect(0, 15, 16, 1);
    });

    const brick = makeCanvas(16, 16, (ctx) => {
      ctx.fillStyle = pal.brickMain;
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = pal.brickLight;
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 4, 16, 1);
      ctx.fillRect(0, 8, 16, 1);
      ctx.fillRect(0, 12, 16, 1);
      ctx.fillStyle = pal.brickMortar;
      for (const y of [3, 7, 11, 15]) {
        ctx.fillRect(0, y, 16, 1);
      }
      ctx.fillRect(7, 0, 1, 4);
      ctx.fillRect(15, 0, 1, 4);
      ctx.fillRect(3, 4, 1, 4);
      ctx.fillRect(11, 4, 1, 4);
      ctx.fillRect(7, 8, 1, 4);
      ctx.fillRect(15, 8, 1, 4);
      ctx.fillRect(3, 12, 1, 4);
      ctx.fillRect(11, 12, 1, 4);
    });

    const hard = makeCanvas(16, 16, (ctx) => {
      ctx.fillStyle = pal.hardMain;
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = pal.hardLight;
      ctx.fillRect(0, 0, 15, 1);
      ctx.fillRect(0, 0, 1, 15);
      ctx.fillRect(1, 1, 13, 1);
      ctx.fillRect(1, 1, 1, 13);
      ctx.fillStyle = pal.hardDark;
      ctx.fillRect(15, 0, 1, 16);
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(14, 1, 1, 14);
      ctx.fillRect(1, 14, 14, 1);
      ctx.fillRect(4, 4, 8, 8);
      ctx.fillStyle = pal.hardMain;
      ctx.fillRect(5, 5, 6, 6);
    });

    const qFrames = ["#f8b800", "#fcb848", "#d87800"].map((bg) =>
      makeCanvas(16, 16, (ctx) => {
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = bg;
        ctx.fillRect(1, 1, 14, 14);
        ctx.fillStyle = "#fff0a8";
        ctx.fillRect(1, 1, 13, 1);
        ctx.fillRect(1, 1, 1, 13);
        ctx.fillStyle = "#984400";
        ctx.fillRect(14, 1, 1, 14);
        ctx.fillRect(1, 14, 14, 1);
        // Corner rivets
        ctx.fillStyle = "#000000";
        ctx.fillRect(2, 2, 1, 1);
        ctx.fillRect(13, 2, 1, 1);
        ctx.fillRect(2, 13, 1, 1);
        ctx.fillRect(13, 13, 1, 1);
        // Question mark shadow + white
        const drawQ = (ox, oy, col) => {
          ctx.fillStyle = col;
          ctx.fillRect(5 + ox, 3 + oy, 6, 2);
          ctx.fillRect(4 + ox, 4 + oy, 2, 2);
          ctx.fillRect(10 + ox, 4 + oy, 2, 3);
          ctx.fillRect(8 + ox, 7 + oy, 2, 2);
          ctx.fillRect(7 + ox, 8 + oy, 2, 2);
          ctx.fillRect(7 + ox, 11 + oy, 2, 2);
        };
        drawQ(1, 1, "#883000");
        drawQ(0, 0, "#fff8d8");
      }),
    );

    const used = makeCanvas(16, 16, (ctx) => {
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = "#9c6438";
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = "#c89060";
      ctx.fillRect(1, 1, 13, 1);
      ctx.fillRect(1, 1, 1, 13);
      ctx.fillStyle = "#583418";
      ctx.fillRect(14, 1, 1, 14);
      ctx.fillRect(1, 14, 14, 1);
      ctx.fillStyle = "#000000";
      ctx.fillRect(2, 2, 1, 1);
      ctx.fillRect(13, 2, 1, 1);
      ctx.fillRect(2, 13, 1, 1);
      ctx.fillRect(13, 13, 1, 1);
    });

    const pipeTL = makeCanvas(16, 16, (ctx) => {
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = pal.pipeMain;
      ctx.fillRect(1, 1, 15, 14);
      ctx.fillStyle = pal.pipeLight;
      ctx.fillRect(2, 1, 14, 2);
      ctx.fillRect(3, 1, 3, 14);
      ctx.fillRect(7, 1, 1, 14);
      ctx.fillStyle = pal.pipeDark;
      ctx.fillRect(1, 14, 15, 1);
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 15, 16, 1);
    });

    const pipeTR = makeCanvas(16, 16, (ctx) => {
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = pal.pipeMain;
      ctx.fillRect(0, 1, 15, 14);
      ctx.fillStyle = pal.pipeLight;
      ctx.fillRect(0, 1, 14, 2);
      ctx.fillStyle = pal.pipeDark;
      ctx.fillRect(9, 1, 6, 14);
      ctx.fillRect(7, 1, 1, 14);
      ctx.fillRect(0, 14, 15, 1);
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 15, 16, 1);
    });

    const pipeBL = makeCanvas(16, 16, (ctx) => {
      ctx.fillStyle = "#000000";
      ctx.fillRect(1, 0, 15, 16);
      ctx.fillStyle = pal.pipeMain;
      ctx.fillRect(2, 0, 14, 16);
      ctx.fillStyle = pal.pipeLight;
      ctx.fillRect(4, 0, 3, 16);
      ctx.fillRect(8, 0, 1, 16);
    });

    const pipeBR = makeCanvas(16, 16, (ctx) => {
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, 15, 16);
      ctx.fillStyle = pal.pipeMain;
      ctx.fillRect(0, 0, 14, 16);
      ctx.fillStyle = pal.pipeDark;
      ctx.fillRect(8, 0, 6, 16);
      ctx.fillRect(6, 0, 1, 16);
    });

    const bridge = makeCanvas(16, 16, (ctx) => {
      const dark = pal.bridgeDark || "#581c00";
      const main = pal.bridgeMain || "#c84818";
      const light = pal.bridgeLight || "#f89848";
      ctx.fillStyle = dark;
      ctx.fillRect(0, 0, 16, 10);
      ctx.fillStyle = main;
      ctx.fillRect(0, 1, 16, 7);
      ctx.fillStyle = light;
      ctx.fillRect(0, 1, 16, 2);
      ctx.fillStyle = "#221008";
      ctx.fillRect(7, 1, 1, 8);
      ctx.fillRect(15, 1, 1, 8);
      // Support posts
      ctx.fillStyle = dark;
      ctx.fillRect(2, 9, 3, 7);
      ctx.fillRect(11, 9, 3, 7);
    });

    const lavaFrames = [0, 1].map((frame) =>
      makeCanvas(16, 16, (ctx) => {
        if (pal.hazardType === "water") {
          ctx.fillStyle = pal.waterMain || "#1c68c8";
          ctx.fillRect(0, 3, 16, 13);
          ctx.fillStyle = pal.waterWave || "#5cb0ff";
          for (let x = 0; x < 16; x++) {
            const wave =
              Math.sin(((x + frame * 8) / 16) * Math.PI * 2) > 0 ? 1 : 3;
            ctx.fillRect(x, wave, 1, 3);
          }
          ctx.fillStyle = pal.waterSparkle || "#e4f4ff";
          ctx.fillRect(frame === 0 ? 2 : 9, 4, 4, 1);
          ctx.fillRect(frame === 0 ? 10 : 3, 9, 3, 1);
          return;
        }
        ctx.fillStyle = "#c82000";
        ctx.fillRect(0, 3, 16, 13);
        ctx.fillStyle = "#f87810";
        for (let x = 0; x < 16; x++) {
          const wave =
            Math.sin(((x + frame * 8) / 16) * Math.PI * 2) > 0 ? 1 : 3;
          ctx.fillRect(x, wave, 1, 4);
        }
        ctx.fillStyle = "#fbd000";
        ctx.fillRect(frame === 0 ? 2 : 10, 4, 4, 2);
        ctx.fillRect(frame === 0 ? 11 : 4, 9, 3, 2);
      }),
    );

    const brickShard = makeCanvas(8, 8, (ctx) => {
      ctx.fillStyle = pal.brickMortar;
      ctx.fillRect(0, 0, 8, 8);
      ctx.fillStyle = pal.brickMain;
      ctx.fillRect(1, 1, 6, 6);
      ctx.fillStyle = pal.brickLight;
      ctx.fillRect(1, 1, 5, 2);
    });

    return {
      palette: pal,
      ground,
      brick,
      hard,
      qFrames,
      used,
      pipeTL,
      pipeTR,
      pipeBL,
      pipeBR,
      bridge,
      lavaFrames,
      brickShard,
    };
  }

  _buildHeroSprites(character = "classic") {
    const grids = CHARACTER_GRIDS[character] || CHARACTER_GRIDS.classic;
    const palettes =
      CHARACTER_PALETTES[character] || CHARACTER_PALETTES.classic;
    const out = {};
    for (const [formName, pal] of Object.entries(palettes)) {
      if (formName === "small") {
        out.small = {
          idle: makeSpritePair(grids.smallIdle, pal),
          run: [
            makeSpritePair(grids.smallRun1, pal),
            makeSpritePair(grids.smallIdle, pal),
            makeSpritePair(grids.smallRun2, pal),
          ],
          skid: makeSpritePair(grids.smallSkid, pal),
          jump: makeSpritePair(grids.smallJump, pal),
          dead: makeCanvas(16, 16, (ctx) =>
            drawGrid(ctx, grids.smallDead, pal),
          ),
        };
      } else {
        out[formName] = {
          idle: makeSpritePair(grids.bigIdle, pal),
          run: [
            makeSpritePair(grids.bigRun1, pal),
            makeSpritePair(grids.bigIdle, pal),
            makeSpritePair(grids.bigRun2, pal),
          ],
          skid: makeSpritePair(grids.bigRun1, pal),
          jump: makeSpritePair(grids.bigJump, pal),
          crouch: makeSpritePair(grids.bigCrouch, pal),
          smallIdle: makeSpritePair(grids.smallIdle, pal),
          smallRun: [
            makeSpritePair(grids.smallRun1, pal),
            makeSpritePair(grids.smallIdle, pal),
            makeSpritePair(grids.smallRun2, pal),
          ],
          smallJump: makeSpritePair(grids.smallJump, pal),
        };
      }
    }
    return out;
  }

  _buildEnemySprites() {
    const goombaPal = {
      B: "#a84408",
      S: "#fca870",
      W: "#ffffff",
      K: "#000000",
    };

    const koopaPal = {
      G: "#00a800",
      W: "#ffffff",
      Y: "#f8d848",
      O: "#e45c10",
      K: "#000000",
    };

    const redKoopaPal = {
      G: "#d82800",
      W: "#ffffff",
      Y: "#f8d848",
      O: "#e45c10",
      K: "#000000",
    };

    const piranhaPal = {
      R: "#d82800",
      W: "#ffffff",
      G: "#009800",
      L: "#70e028",
      K: "#000000",
    };

    return {
      goomba: [
        makeCanvas(16, 16, (ctx) => drawGrid(ctx, GOOMBA_1, goombaPal)),
        makeCanvas(16, 16, (ctx) => drawGrid(ctx, GOOMBA_2, goombaPal)),
      ],
      goombaFlat: makeCanvas(16, 16, (ctx) =>
        drawGrid(ctx, GOOMBA_FLAT, goombaPal),
      ),
      koopa: [
        makeSpritePair(KOOPA_1, koopaPal),
        makeSpritePair(KOOPA_2, koopaPal),
      ],
      koopaRed: [
        makeSpritePair(KOOPA_1, redKoopaPal),
        makeSpritePair(KOOPA_2, redKoopaPal),
      ],
      shell: makeCanvas(16, 16, (ctx) => drawGrid(ctx, KOOPA_SHELL, koopaPal)),
      shellRed: makeCanvas(16, 16, (ctx) =>
        drawGrid(ctx, KOOPA_SHELL, redKoopaPal),
      ),
      piranha: [
        makeCanvas(16, 24, (ctx) => drawGrid(ctx, PIRANHA_OPEN, piranhaPal)),
        makeCanvas(16, 24, (ctx) => drawGrid(ctx, PIRANHA_CLOSED, piranhaPal)),
      ],
      wingUp: makeCanvas(8, 10, (ctx) => {
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, 7, 9);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(1, 1, 5, 7);
        ctx.fillStyle = "#b8d8ff";
        ctx.fillRect(2, 5, 4, 2);
      }),
      wingDown: makeCanvas(8, 10, (ctx) => {
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 2, 7, 8);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(1, 3, 5, 6);
        ctx.fillStyle = "#b8d8ff";
        ctx.fillRect(2, 6, 4, 2);
      }),
    };
  }

  _buildItemSprites() {
    const mushRed = makeCanvas(16, 16, (ctx) =>
      drawGrid(ctx, MUSHROOM_GRID, {
        R: "#e52521",
        W: "#ffffff",
        S: "#fce4a8",
        K: "#000000",
      }),
    );

    const mush1Up = makeCanvas(16, 16, (ctx) =>
      drawGrid(ctx, MUSHROOM_GRID, {
        R: "#00b800",
        W: "#ffffff",
        S: "#fce4a8",
        K: "#000000",
      }),
    );

    const flowerFrames = [
      {
        R: "#e52521",
        O: "#fc9838",
        Y: "#fbd000",
        W: "#ffffff",
        G: "#00a800",
        K: "#000000",
      },
      {
        R: "#fc9838",
        O: "#fbd000",
        Y: "#ffffff",
        W: "#fff4b0",
        G: "#48d838",
        K: "#000000",
      },
    ].map((pal) =>
      makeCanvas(16, 16, (ctx) => drawGrid(ctx, FLOWER_GRID, pal)),
    );

    const starFrames = [
      { Y: "#fbd000", K: "#000000" },
      { Y: "#fff4a0", K: "#c84c0c" },
    ].map((pal) => makeCanvas(16, 16, (ctx) => drawGrid(ctx, STAR_GRID, pal)));

    const coinWidths = [10, 6, 2, 6];
    const coinFrames = coinWidths.map((w) =>
      makeCanvas(16, 16, (ctx) => {
        const x = Math.floor((16 - w) / 2);
        ctx.fillStyle = "#000000";
        ctx.fillRect(x - 1, 2, w + 2, 12);
        ctx.fillStyle = "#fbd000";
        ctx.fillRect(x, 3, w, 10);
        if (w >= 6) {
          ctx.fillStyle = "#fff8b8";
          ctx.fillRect(x + 1, 4, 2, 8);
          ctx.fillStyle = "#c87800";
          ctx.fillRect(x + w - 2, 4, 1, 8);
        }
      }),
    );

    const fireballFrames = [0, 1, 2, 3].map((f) =>
      makeCanvas(8, 8, (ctx) => {
        ctx.fillStyle = "#e52521";
        ctx.fillRect(1, 1, 6, 6);
        ctx.fillStyle = "#fc9838";
        ctx.fillRect(2, 1, 4, 6);
        ctx.fillRect(1, 2, 6, 4);
        ctx.fillStyle = "#fff480";
        const cx = f % 2 === 0 ? 2 : 3;
        const cy = f < 2 ? 2 : 3;
        ctx.fillRect(cx, cy, 3, 3);
      }),
    );

    return {
      mushroom: mushRed,
      oneup: mush1Up,
      flower: flowerFrames,
      star: starFrames,
      coin: coinFrames,
      fireball: fireballFrames,
    };
  }

  _buildMiscSprites() {
    const flagpole = makeCanvas(16, 16, (ctx) => {
      ctx.fillStyle = "#005800";
      ctx.fillRect(7, 0, 3, 16);
      ctx.fillStyle = "#80d010";
      ctx.fillRect(7, 0, 1, 16);
    });

    const flagtop = makeCanvas(16, 16, (ctx) => {
      ctx.fillStyle = "#005800";
      ctx.fillRect(7, 8, 3, 8);
      ctx.fillStyle = "#80d010";
      ctx.fillRect(7, 8, 1, 8);
      // Golden orb finial
      ctx.fillStyle = "#000000";
      ctx.fillRect(4, 2, 8, 8);
      ctx.fillStyle = "#00a800";
      ctx.fillRect(5, 3, 6, 6);
      ctx.fillStyle = "#a8f850";
      ctx.fillRect(5, 3, 3, 3);
    });

    const flagPennant = makeCanvas(16, 16, (ctx) => {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 2, 15, 11);
      ctx.fillStyle = "#00a800";
      ctx.fillRect(2, 4, 11, 7);
      ctx.fillStyle = "#fbd000";
      ctx.fillRect(6, 6, 3, 3);
    });

    const miniCoin = makeCanvas(8, 10, (ctx) => {
      ctx.fillStyle = "#000000";
      ctx.fillRect(1, 0, 6, 10);
      ctx.fillStyle = "#fbd000";
      ctx.fillRect(2, 1, 4, 8);
      ctx.fillStyle = "#fff8b8";
      ctx.fillRect(2, 2, 1, 6);
    });

    const movingPlatform = makeCanvas(48, 8, (ctx) => {
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, 48, 8);
      ctx.fillStyle = "#e45c10";
      ctx.fillRect(1, 1, 46, 6);
      ctx.fillStyle = "#fca858";
      ctx.fillRect(1, 1, 46, 2);
      ctx.fillStyle = "#581c00";
      for (let x = 8; x < 48; x += 8) {
        ctx.fillRect(x, 1, 1, 6);
      }
    });

    return {
      flagpole,
      flagtop,
      flagPennant,
      miniCoin,
      movingPlatform,
    };
  }
}
