const { test, expect } = require("@playwright/test");

async function waitForPlatformerPlaying(page) {
  await page.waitForFunction(
    () => window.__PLATFORMER__?.getState().state === "playing",
    { timeout: 6000 },
  );
}

test.describe("Times Tables Challenge & Shared Platformer Integration", () => {
  test("selects 10 questions up front with child-specific ranges and replays wrong answers at the end", async ({
    page,
  }) => {
    await page.goto("/times-tables/");
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();

    // Default 16-question set for Joseph (3..12 excluding 2x and 10x)
    await expect(page.locator("#mysterycountdown")).toHaveText("16");
    await expect(page.locator("#rewardbutton")).toBeHidden();
    const cardText = (await page.locator("#card").innerText()).toLowerCase();
    expect(cardText).not.toContain("mario");
    expect(cardText).not.toContain("platformer");

    const josephQueue = await page.evaluate(() => window.__TABLES__.getQueue());
    expect(josephQueue).toHaveLength(16);
    for (const q of josephQueue) {
      expect(q.a).toBeGreaterThanOrEqual(3);
      expect(q.a).toBeLessThanOrEqual(12);
      expect(q.b).toBeGreaterThanOrEqual(3);
      expect(q.b).toBeLessThanOrEqual(12);
      expect(q.a).not.toBe(10);
      expect(q.b).not.toBe(10);
    }

    // Switch to Harriet -> 10 questions using 2, 3, 4, 5, 10 tables up to x12
    await page.locator("#harriet").check();
    await expect(page.locator("#mysterycountdown")).toHaveText("10");
    const harrietQueue = await page.evaluate(() =>
      window.__TABLES__.getQueue(),
    );
    expect(harrietQueue).toHaveLength(10);
    const harrietTables = new Set([2, 3, 4, 5, 10]);
    for (const q of harrietQueue) {
      expect(harrietTables.has(q.a) || harrietTables.has(q.b)).toBe(true);
      expect(Math.max(q.a, q.b)).toBeLessThanOrEqual(12);
      expect(Math.min(q.a, q.b)).toBeGreaterThanOrEqual(2);
    }

    // Test wrong-answer end-of-round replay with target=3
    await page.goto("/times-tables/?target=3&duration=5");
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();

    const initialThree = await page.evaluate(() =>
      window.__TABLES__.getQueue(),
    );
    expect(initialThree).toHaveLength(3);
    const [q1, q2, q3] = initialThree;

    // Answer Q1 WRONG -> countdown stays 3 and Q1 moves to end of queue
    await page.locator("#tablesanswer").fill(String(q1.a * q1.b + 1));
    await page.locator("#checkbutton").click();
    await expect(page.locator("#gameresult")).toHaveText("❌");
    await expect(page.locator("#correctanswer")).toHaveText(
      `${q1.a} × ${q1.b} = ${q1.a * q1.b}`,
    );
    await expect(page.locator("#mysterycountdown")).toHaveText("3");
    await page.locator("#nextbutton").click();

    // Next must be Q2 -> answer correctly (countdown 3 -> 2)
    const cur2 = await page.evaluate(() =>
      window.__TABLES__.getCurrentQuestion(),
    );
    expect(cur2).toEqual(q2);
    await page.locator("#tablesanswer").fill(String(q2.a * q2.b));
    await page.locator("#tablesanswer").press("Enter");
    await expect(page.locator("#gameresult")).toHaveText("✅");
    await expect(page.locator("#mysterycountdown")).toHaveText("2");
    await page.locator("#tablesanswer").press("Enter");

    // Next must be Q3 -> answer correctly (countdown 2 -> 1)
    const cur3 = await page.evaluate(() =>
      window.__TABLES__.getCurrentQuestion(),
    );
    expect(cur3).toEqual(q3);
    await page.locator("#tablesanswer").fill(String(q3.a * q3.b));
    await page.locator("#checkbutton").click();
    await expect(page.locator("#mysterycountdown")).toHaveText("1");
    await page.locator("#nextbutton").click();

    // Finally Q1 is replayed at the end -> answer correctly (countdown 1 -> 0 -> unlock!)
    const replayQ1 = await page.evaluate(() =>
      window.__TABLES__.getCurrentQuestion(),
    );
    expect(replayQ1).toEqual(q1);
    await page.locator("#tablesanswer").fill(String(q1.a * q1.b));
    await page.locator("#checkbutton").click();
    await expect(page.locator("#mysterycountdown")).toHaveText("0");
    await expect(page.locator("#rewardbutton")).toBeVisible();
  });

  test("shares saved platformer progress between Spelling and Times Tables per child", async ({
    page,
  }) => {
    // 1. Unlock a short run via Spelling as Joseph and move right
    await page.goto("/spelling/?child=joseph&target=1&duration=3");
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();

    const word = await page.evaluate(() =>
      window.__SPELLING__.getCurrentWord(),
    );
    await page.locator("#spellanswer").fill(word);
    await page.locator("#checkbutton").click();
    await page.locator("#rewardbutton").click();

    await page.locator("#btn-start").click();
    await waitForPlatformerPlaying(page);
    await page.keyboard.down("ArrowRight");
    await page.waitForFunction(
      () => (window.__PLATFORMER__?.getState().player.x || 0) > 110,
      { timeout: 3000 },
    );
    await page.keyboard.up("ArrowRight");

    // Wait for time up so Joseph's progress is saved
    await page.waitForFunction(
      () => window.__PLATFORMER__?.getState().state === "time_up",
      { timeout: 6000 },
    );

    // 2. Earn another run via Times Tables as Joseph -> resumes the SAME saved run!
    await page.goto("/times-tables/?child=joseph&target=1&duration=10");
    await expect(page.locator("#mysterycountdown")).toHaveText("1");
    const q = await page.evaluate(() => window.__TABLES__.getCurrentQuestion());
    await page.locator("#tablesanswer").fill(String(q.a * q.b));
    await page.locator("#checkbutton").click();
    await expect(page.locator("#rewardbutton")).toBeVisible();

    await page.locator("#rewardbutton").click();
    await expect(page).toHaveURL(
      /\/platformer\/\?reward=times-tables%3Ajoseph/,
    );
    await expect(page.locator("#reward-resume-summary")).toBeVisible();
    await expect(page.locator("#btn-start")).toContainText("RESUME RUN");

    await page.locator("#btn-start").click();
    await waitForPlatformerPlaying(page);

    const resumed = await page.evaluate(() => window.__PLATFORMER__.getState());
    expect(resumed.character).toBe("joseph");
    expect(resumed.player.x).toBeGreaterThan(100);
  });

  test("?reset URL parameter resets active child (and ?reset=all resets both) then strips reset from URL", async ({
    page,
  }) => {
    // Give Harriet 1/2 progress on times tables
    await page.goto("/times-tables/?child=harriet&target=2&duration=10");
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();

    const hq = await page.evaluate(() =>
      window.__TABLES__.getCurrentQuestion(),
    );
    await page.locator("#tablesanswer").fill(String(hq.a * hq.b));
    await page.locator("#checkbutton").click();
    await expect(page.locator("#mysterycountdown")).toHaveText("1");

    // Switch to Joseph, complete 2/2 so reward button is unlocked + seed a saved run
    await page.locator("#joseph").check();
    await expect(page.locator("#mysterycountdown")).toHaveText("2");
    for (let i = 0; i < 2; i++) {
      const q = await page.evaluate(() =>
        window.__TABLES__.getCurrentQuestion(),
      );
      await page.locator("#tablesanswer").fill(String(q.a * q.b));
      await page.locator("#checkbutton").click();
      if (i === 0) await page.locator("#nextbutton").click();
    }
    await expect(page.locator("#mysterycountdown")).toHaveText("0");
    await expect(page.locator("#rewardbutton")).toBeVisible();
    await page.evaluate(() => {
      window.localStorage.setItem(
        "wllrg_platformer_saved_run_v1:joseph",
        JSON.stringify({ levelIndex: 1, playerX: 300, score: 1500, deaths: 2 }),
      );
    });

    // Navigate with ?reset -> resets Joseph's countdown, queue & saved run and strips ?reset from URL
    await page.goto("/times-tables/?child=joseph&target=2&duration=10&reset");
    await expect(page).not.toHaveURL(/reset/);
    await expect(page.locator("#mysterycountdown")).toHaveText("2");
    await expect(page.locator("#rewardbutton")).toBeHidden();
    const queueAfterReset = await page.evaluate(() =>
      window.__TABLES__.getQueue(),
    );
    expect(queueAfterReset).toHaveLength(2);
    const savedAfterReset = await page.evaluate(() =>
      JSON.parse(
        window.localStorage.getItem("wllrg_platformer_saved_run_v1:joseph"),
      ),
    );
    expect(savedAfterReset).toBeNull();

    // Harriet's progress is untouched by Joseph's ?reset
    await page.locator("#harriet").check();
    await expect(page.locator("#mysterycountdown")).toHaveText("1");

    // ?reset=all resets both children across pages
    await page.goto("/spelling/?child=joseph&target=2&duration=10");
    const word = await page.evaluate(() =>
      window.__SPELLING__.getCurrentWord(),
    );
    await page.locator("#spellanswer").fill(word);
    await page.locator("#checkbutton").click();
    await expect(page.locator("#mysterycountdown")).toHaveText("1");

    await page.goto("/spelling/?child=joseph&target=2&duration=10&reset=all");
    await expect(page).not.toHaveURL(/reset/);
    await expect(page.locator("#mysterycountdown")).toHaveText("2");
    await expect(page.locator("#rewardbutton")).toBeHidden();

    // Harriet's times tables progress was also cleared by ?reset=all
    await page.goto("/times-tables/?child=harriet&target=2&duration=10");
    await expect(page.locator("#mysterycountdown")).toHaveText("2");
  });
});
