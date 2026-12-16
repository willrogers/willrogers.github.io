const { test, expect } = require("@playwright/test");

async function spellCurrentWordCorrectly(page) {
  const word = await page.evaluate(() => window.__SPELLING__.getCurrentWord());
  await page.locator("#spellanswer").fill(word);
  await page.locator("#checkbutton").click();
  await expect(page.locator("#gameresult")).toHaveText("✅");
}

async function waitForPlatformerPlaying(page) {
  await page.waitForFunction(
    () => window.__PLATFORMER__?.getState().state === "playing",
    { timeout: 6000 },
  );
}

test.describe("Spelling -> Platformer Reward Integration", () => {
  test("shows mystery countdown, keeps Joseph & Harriet separate, unlocks 3-min run, expires, and resumes saved progress", async ({
    page,
  }) => {
    // Use short target=2 & duration=3 overrides for fast E2E verification
    await page.goto("/spelling/?target=2&duration=3");
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();

    // Countdown shows 2 without revealing what it counts down to
    await expect(page.locator("#mysterycountdown")).toHaveText("2");
    await expect(page.locator("#rewardbutton")).toBeHidden();
    const cardText = (await page.locator("#card").innerText()).toLowerCase();
    expect(cardText).not.toContain("mario");
    expect(cardText).not.toContain("platformer");
    expect(cardText).not.toContain("minute");

    // Wrong answer does not decrement countdown
    await page.locator("#spellanswer").fill("nottherightword");
    await page.locator("#checkbutton").click();
    await expect(page.locator("#gameresult")).toHaveText("❌");
    await expect(page.locator("#mysterycountdown")).toHaveText("2");
    await page.locator("#nextbutton").click();

    // First correct word for Joseph -> countdown 2 -> 1
    await spellCurrentWordCorrectly(page);
    await expect(page.locator("#mysterycountdown")).toHaveText("1");
    await expect(page.locator("#rewardbutton")).toBeHidden();

    // Switch to Harriet -> independent countdown starts at 2
    await page.locator("#harriet").check();
    await expect(page.locator("#mysterycountdown")).toHaveText("2");
    await expect(page.locator("#rewardbutton")).toBeHidden();

    // Switch back to Joseph -> still at 1
    await page.locator("#joseph").check();
    await expect(page.locator("#mysterycountdown")).toHaveText("1");

    // Second correct word -> countdown hits 0 and mystery button appears
    await spellCurrentWordCorrectly(page);
    await expect(page.locator("#mysterycountdown")).toHaveText("0");
    await expect(page.locator("#rewardbutton")).toBeVisible();

    // Launch platformer reward session
    await page.locator("#rewardbutton").click();
    await expect(page).toHaveURL(/\/platformer\/\?reward=spelling%3Ajoseph/);
    await expect(page.locator("#overlay-title")).toBeVisible();
    await expect(page.locator("#world-picker")).toBeHidden();

    // Start timed unlimited-lives run
    await page.locator("#btn-start").click();
    await waitForPlatformerPlaying(page);

    const initialPlay = await page.evaluate(() =>
      window.__PLATFORMER__.getState(),
    );
    expect(initialPlay.rewardMode).toBe(true);
    expect(initialPlay.character).toBe("joseph");
    expect(initialPlay.deaths).toBe(0);
    expect(initialPlay.rewardTimeLeft).toBeGreaterThan(0);

    // Move right so saved position differs noticeably from starting tile (x=50)
    await page.keyboard.down("ArrowRight");
    await page.waitForFunction(
      () => (window.__PLATFORMER__?.getState().player.x || 0) > 110,
      { timeout: 3000 },
    );
    await page.keyboard.up("ArrowRight");

    const movedState = await page.evaluate(() =>
      window.__PLATFORMER__.getState(),
    );
    expect(movedState.player.x).toBeGreaterThan(110);

    // Wait for 3-second test timer to expire -> TIME'S UP modal
    await page.waitForFunction(
      () => window.__PLATFORMER__?.getState().state === "time_up",
      { timeout: 6000 },
    );
    await expect(page.locator("#overlay-timeup")).toBeVisible();
    await expect(page.locator("#timeup-title")).toHaveText("TIME'S UP!");
    await expect(page.locator("#timeup-stats")).toContainText("DEATHS: 0");

    // Refreshing an expired reward URL must stay locked
    await page.reload();
    await expect(page.locator("#overlay-timeup")).toBeVisible();

    // Return to spelling -> restores Joseph with countdown reset to 2
    await page.locator("#btn-timeup-return").click();
    await expect(page).toHaveURL(/\/spelling\/\?.*child=joseph/);
    await expect(page.locator("#joseph")).toBeChecked();
    await expect(page.locator("#mysterycountdown")).toHaveText("2");
    await expect(page.locator("#rewardbutton")).toBeHidden();

    // Complete 2 more spellings to earn another timed window and resume
    await spellCurrentWordCorrectly(page);
    await expect(page.locator("#mysterycountdown")).toHaveText("1");
    await page.locator("#nextbutton").click();
    await spellCurrentWordCorrectly(page);
    await expect(page.locator("#mysterycountdown")).toHaveText("0");
    await expect(page.locator("#rewardbutton")).toBeVisible();

    await page.locator("#rewardbutton").click();
    await expect(page.locator("#reward-resume-summary")).toBeVisible();
    await expect(page.locator("#btn-start")).toContainText("RESUME RUN");

    await page.locator("#btn-start").click();
    await waitForPlatformerPlaying(page);

    const resumedState = await page.evaluate(() =>
      window.__PLATFORMER__.getState(),
    );
    // Resumed near saved position rather than starting back at tile 3 (x=50)
    expect(resumedState.player.x).toBeGreaterThan(100);
    expect(resumedState.character).toBe("joseph");
  });

  test("launches Harriet with her pink-dress character from spelling", async ({
    page,
  }) => {
    await page.goto("/spelling/?child=harriet&target=1&duration=10");
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();

    await expect(page.locator("#harriet")).toBeChecked();
    await spellCurrentWordCorrectly(page);
    await expect(page.locator("#rewardbutton")).toBeVisible();
    await page.locator("#rewardbutton").click();

    await expect(page).toHaveURL(/\/platformer\/\?reward=spelling%3Aharriet/);
    await page.locator("#btn-start").click();
    await waitForPlatformerPlaying(page);

    const state = await page.evaluate(() => window.__PLATFORMER__.getState());
    expect(state.character).toBe("harriet");
    expect(state.rewardMode).toBe(true);
  });

  test("re-clicking Play word while speaking defers after cancel and keeps subsequent words working", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const events = [];
      let speaking = false;
      window.__SPEECH_EVENTS__ = events;
      Object.defineProperty(window, "speechSynthesis", {
        configurable: true,
        value: {
          get speaking() {
            return speaking;
          },
          pending: false,
          paused: false,
          getVoices: () => [],
          onvoiceschanged: null,
          resume: () => {},
          cancel: () => {
            events.push({ type: "cancel", t: performance.now() });
            speaking = false;
          },
          speak: (u) => {
            events.push({ type: "speak", text: u.text, t: performance.now() });
            speaking = true;
          },
        },
      });
    });

    await page.goto("/spelling/");
    // First click starts speaking
    await page.locator("#playbutton").click();
    await page.waitForTimeout(20);
    // Second click while still speaking cancels then speaks after a short delay
    await page.locator("#playbutton").click();
    await page.waitForTimeout(150);

    const events = await page.evaluate(() => window.__SPEECH_EVENTS__);
    expect(events.map((e) => e.type)).toEqual(["speak", "cancel", "speak"]);
    // Ensure speak after cancel is deferred rather than synchronous in the same tick
    expect(events[2].t - events[1].t).toBeGreaterThanOrEqual(50);
  });
});
