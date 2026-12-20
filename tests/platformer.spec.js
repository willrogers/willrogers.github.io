const { test, expect } = require("@playwright/test");

// These tests assume the Eleventy dev server is running on http://localhost:8080
// Start it with: npm run start:dev

async function waitForPlaying(page) {
  await page.waitForFunction(
    () => window.__PLATFORMER__?.getState().state === "playing",
    { timeout: 6000 },
  );
}

test.describe("2D Platformer", () => {
  test("loads cleanly with zero console or page errors and fills the entire viewport", async ({
    page,
  }) => {
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    const response = await page.goto("/platformer/");
    expect(response.status()).toBe(200);

    const metrics = await page.evaluate(() => {
      const canvas = document.getElementById("game-canvas");
      const rect = canvas.getBoundingClientRect();
      return {
        canvasWidth: Math.round(rect.width),
        canvasHeight: Math.round(rect.height),
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        scrollWidth: document.documentElement.scrollWidth,
        scrollHeight: document.documentElement.scrollHeight,
      };
    });

    expect(metrics.canvasWidth).toBe(metrics.innerWidth);
    expect(metrics.canvasHeight).toBe(metrics.innerHeight);
    expect(metrics.scrollWidth).toBe(metrics.innerWidth);
    expect(metrics.scrollHeight).toBe(metrics.innerHeight);

    // Resize window and confirm canvas still takes up 100% of browser window
    await page.setViewportSize({ width: 920, height: 580 });
    await page.waitForTimeout(100);

    const resized = await page.evaluate(() => {
      const canvas = document.getElementById("game-canvas");
      const rect = canvas.getBoundingClientRect();
      return {
        canvasWidth: Math.round(rect.width),
        canvasHeight: Math.round(rect.height),
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
      };
    });

    expect(resized.canvasWidth).toBe(920);
    expect(resized.canvasHeight).toBe(580);
    expect(errors).toEqual([]);
  });

  test("starts gameplay and responds to Arrow keys, Z (run), and X / Space (jump)", async ({
    page,
  }) => {
    await page.goto("/platformer/");
    await expect(page.locator("#overlay-title")).toBeVisible();

    await page.locator("#btn-start").click();
    await waitForPlaying(page);
    await expect(page.locator("#overlay-title")).toBeHidden();

    const startState = await page.evaluate(() =>
      window.__PLATFORMER__.getState(),
    );
    expect(startState.world).toBe("1-1");
    expect(startState.player.onGround).toBe(true);

    // Jump with X (Button A) on open starting ground
    await page.keyboard.down("KeyX");
    await page.waitForTimeout(160);
    const midJumpX = await page.evaluate(() =>
      window.__PLATFORMER__.getState(),
    );
    await page.keyboard.up("KeyX");

    expect(midJumpX.player.onGround).toBe(false);
    expect(midJumpX.player.y).toBeLessThan(startState.player.y - 15);

    // Wait to land, then confirm Space also jumps
    await page.waitForFunction(
      () => window.__PLATFORMER__.getState().player.onGround === true,
      { timeout: 3000 },
    );
    const beforeJumpSpace = await page.evaluate(() =>
      window.__PLATFORMER__.getState(),
    );
    await page.keyboard.down("Space");
    await page.waitForTimeout(160);
    const midJumpSpace = await page.evaluate(() =>
      window.__PLATFORMER__.getState(),
    );
    await page.keyboard.up("Space");

    expect(midJumpSpace.player.onGround).toBe(false);
    expect(midJumpSpace.player.y).toBeLessThan(beforeJumpSpace.player.y - 15);

    // Wait to land before testing horizontal walk vs Z-sprint
    await page.waitForFunction(
      () => window.__PLATFORMER__.getState().player.onGround === true,
      { timeout: 3000 },
    );
    const beforeMove = await page.evaluate(() =>
      window.__PLATFORMER__.getState(),
    );

    // Walk right with ArrowRight
    await page.keyboard.down("ArrowRight");
    await page.waitForFunction(
      (startX) => {
        const s = window.__PLATFORMER__?.getState();
        return s && s.player.x > startX + 15 && s.player.vx > 50;
      },
      beforeMove.player.x,
      { timeout: 3000 },
    );
    const walkState = await page.evaluate(() =>
      window.__PLATFORMER__.getState(),
    );
    await page.keyboard.up("ArrowRight");

    expect(walkState.player.x).toBeGreaterThan(beforeMove.player.x + 15);
    expect(walkState.player.vx).toBeGreaterThan(50);

    // Run right holding Z (Button B) + ArrowRight -> faster than max walk speed (114)
    await page.keyboard.down("KeyZ");
    await page.keyboard.down("ArrowRight");
    await page.waitForFunction(
      () => (window.__PLATFORMER__?.getState().player.vx || 0) > 120,
      { timeout: 3000 },
    );
    const runState = await page.evaluate(() =>
      window.__PLATFORMER__.getState(),
    );
    await page.keyboard.up("ArrowRight");
    await page.keyboard.up("KeyZ");

    expect(runState.player.vx).toBeGreaterThan(120);
  });

  test("supports pause (P), mute (M), and world selection (1-2 / 1-3)", async ({
    page,
  }) => {
    await page.goto("/platformer/");

    // Select World 1-2 from title screen
    await page.locator('.world-btn[data-world="1"]').click();
    await page.keyboard.press("Enter");
    await waitForPlaying(page);

    const state12 = await page.evaluate(() => window.__PLATFORMER__.getState());
    expect(state12.world).toBe("1-2");

    // Pause with P
    await page.keyboard.press("KeyP");
    await expect(page.locator("#overlay-pause")).toBeVisible();
    const pausedState = await page.evaluate(() =>
      window.__PLATFORMER__.getState(),
    );
    expect(pausedState.state).toBe("paused");

    // Resume with P
    await page.keyboard.press("KeyP");
    await expect(page.locator("#overlay-pause")).toBeHidden();

    // Move right, pause with Escape, and verify Enter / Escape / Resume button all resume at same spot
    await page.keyboard.down("ArrowRight");
    await page.waitForTimeout(350);
    await page.keyboard.up("ArrowRight");
    const posBeforeEsc = await page.evaluate(
      () => window.__PLATFORMER__.getState().player.x,
    );

    await page.keyboard.press("Escape");
    await expect(page.locator("#overlay-pause")).toBeVisible();
    await expect(page.locator("#btn-resume")).toBeVisible();
    await expect(page.locator("#pause-stats")).toContainText("WORLD 1-2");

    // Resume with Enter
    await page.keyboard.press("Enter");
    await expect(page.locator("#overlay-pause")).toBeHidden();
    const posAfterEnter = await page.evaluate(
      () => window.__PLATFORMER__.getState().player.x,
    );
    expect(posAfterEnter).toBeGreaterThanOrEqual(posBeforeEsc - 2);

    // Pause with Escape and resume by clicking RESUME button
    await page.keyboard.press("Escape");
    await expect(page.locator("#overlay-pause")).toBeVisible();
    await page.locator("#btn-resume").click();
    await expect(page.locator("#overlay-pause")).toBeHidden();
    const stateAfterClick = await page.evaluate(() =>
      window.__PLATFORMER__.getState(),
    );
    expect(stateAfterClick.state).toBe("playing");
    expect(stateAfterClick.player.x).toBeGreaterThanOrEqual(posBeforeEsc - 2);

    // Mute toggle with M
    await expect(page.locator("#btn-mute")).toHaveText("SFX: ON");
    await page.keyboard.press("KeyM");
    await expect(page.locator("#btn-mute")).toHaveText("SFX: OFF");
    await page.keyboard.press("KeyM");
    await expect(page.locator("#btn-mute")).toHaveText("SFX: ON");
  });

  test("is linked from the /links/ page", async ({ page }) => {
    await page.goto("/links/");
    const link = page.locator('a[href="/platformer"]');
    await expect(link).toBeVisible();
    await link.click();
    await expect(page).toHaveURL(/\/platformer\/?$/);
    await expect(page.locator("#game-canvas")).toBeVisible();
  });

  test("keeps all world checkpoints safely clear of nearby enemies", async ({
    page,
  }) => {
    const expectedIds = ["1-1", "1-2", "1-3", "2-1", "2-2", "2-3"];
    for (let worldIndex = 0; worldIndex < expectedIds.length; worldIndex++) {
      await page.goto("/platformer/");
      await page.locator(`.world-btn[data-world="${worldIndex}"]`).click();
      await page.locator("#btn-start").click();
      await waitForPlaying(page);

      const state = await page.evaluate(() => window.__PLATFORMER__.getState());
      expect(state.world).toBe(expectedIds[worldIndex]);
      expect(state.lives).toBe(5);
      expect(state.checkpoints.length).toBe(4);

      for (const cp of state.checkpoints) {
        for (const enemy of state.enemies) {
          const distFromCheckpoint = Math.abs(enemy.x - cp.x);
          expect(
            distFromCheckpoint,
            `World ${state.world} ${enemy.type} too close to checkpoint at x=${cp.x}`,
          ).toBeGreaterThanOrEqual(144);
        }
      }
    }
  });

  test("docks touch controls below the canvas on mobile portrait with zero overlap", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    await page.goto("/platformer/?character=harriet");
    await page.locator("#btn-start").click();
    await waitForPlaying(page);

    const layout = await page.evaluate(() => {
      const canvas = document
        .getElementById("game-canvas")
        .getBoundingClientRect();
      const hud = document
        .getElementById("hud-actions")
        .getBoundingClientRect();
      const touch = document
        .getElementById("touch-controls")
        .getBoundingClientRect();
      return {
        canvasBottom: Math.round(canvas.bottom),
        canvasHeight: Math.round(canvas.height),
        hudTop: Math.round(hud.top),
        hudBottom: Math.round(hud.bottom),
        touchTop: Math.round(touch.top),
        touchBottom: Math.round(touch.bottom),
        touchHeight: Math.round(touch.height),
        innerHeight: window.innerHeight,
      };
    });

    expect(layout.canvasHeight).toBeGreaterThan(300);
    expect(layout.touchHeight).toBeGreaterThanOrEqual(170);
    expect(layout.hudTop).toBeGreaterThanOrEqual(layout.canvasBottom - 1);
    expect(layout.touchTop).toBeGreaterThanOrEqual(layout.hudBottom - 1);
    expect(layout.touchBottom).toBeLessThanOrEqual(layout.innerHeight + 1);

    await context.close();
  });
});
