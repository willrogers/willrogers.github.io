const PREVENT_DEFAULT_CODES = new Set([
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "Space",
  "Escape",
]);

export class InputManager {
  constructor() {
    this.held = {
      left: false,
      right: false,
      up: false,
      down: false,
      run: false, // Button B (Z)
      jump: false, // Button A (X or Space)
    };

    this._keySources = {
      left: new Set(),
      right: new Set(),
      up: new Set(),
      down: new Set(),
      run: new Set(),
      jump: new Set(),
    };

    this._stepQueued = {
      jump: false,
      fire: false,
    };

    this._frameQueued = {
      pause: false,
      mute: false,
      restart: false,
      confirm: false,
    };

    this._onFirstGesture = null;
    this._gestureFired = false;

    this._handleKeyDown = this._handleKeyDown.bind(this);
    this._handleKeyUp = this._handleKeyUp.bind(this);
    this._handleBlur = this._handleBlur.bind(this);

    window.addEventListener("keydown", this._handleKeyDown);
    window.addEventListener("keyup", this._handleKeyUp);
    window.addEventListener("blur", this._handleBlur);
  }

  onFirstGesture(callback) {
    this._onFirstGesture = callback;
  }

  _triggerGesture() {
    if (!this._gestureFired && this._onFirstGesture) {
      this._gestureFired = true;
      this._onFirstGesture();
    }
  }

  _setSource(action, sourceId, pressed) {
    const set = this._keySources[action];
    if (!set) return false;
    const wasHeld = set.size > 0;
    if (pressed) {
      set.add(sourceId);
    } else {
      set.delete(sourceId);
    }
    const isHeld = set.size > 0;
    this.held[action] = isHeld;
    return !wasHeld && isHeld;
  }

  _mapCodeToAction(code) {
    switch (code) {
      case "ArrowLeft":
        return "left";
      case "ArrowRight":
        return "right";
      case "ArrowUp":
        return "up";
      case "ArrowDown":
        return "down";
      case "KeyZ":
        return "run";
      case "KeyX":
      case "Space":
        return "jump";
      default:
        return null;
    }
  }

  _handleKeyDown(e) {
    this._triggerGesture();

    if (PREVENT_DEFAULT_CODES.has(e.code)) {
      e.preventDefault();
    }

    const action = this._mapCodeToAction(e.code);
    if (action) {
      const newlyPressed = this._setSource(action, e.code, true);
      if (newlyPressed && !e.repeat) {
        if (action === "jump") {
          this._stepQueued.jump = true;
        } else if (action === "run") {
          this._stepQueued.fire = true;
        }
      }
      return;
    }

    if (e.repeat) return;

    if (e.code === "KeyP" || e.code === "Escape") {
      this._frameQueued.pause = true;
    } else if (e.code === "KeyM") {
      this._frameQueued.mute = true;
    } else if (e.code === "KeyR") {
      this._frameQueued.restart = true;
    } else if (e.code === "Enter") {
      this._frameQueued.confirm = true;
    }
  }

  _handleKeyUp(e) {
    const action = this._mapCodeToAction(e.code);
    if (action) {
      this._setSource(action, e.code, false);
    }
  }

  _handleBlur() {
    for (const action of Object.keys(this._keySources)) {
      this._keySources[action].clear();
      this.held[action] = false;
    }
  }

  bindTouchButtons(container) {
    if (!container) return;
    const buttons = container.querySelectorAll("[data-touch-key]");
    const keyMap = {
      left: "left",
      right: "right",
      down: "down",
      b: "run",
      a: "jump",
    };

    const btnByKey = new Map();
    for (const btn of buttons) {
      btnByKey.set(btn.dataset.touchKey, btn);
    }

    // Track active pointerId -> touchKey so sliding a thumb across D-pad buttons works seamlessly
    const activePointers = new Map();

    const activateKey = (pointerId, touchKey) => {
      const prevKey = activePointers.get(pointerId);
      if (prevKey === touchKey) return;
      if (prevKey) {
        const prevAction = keyMap[prevKey];
        const prevBtn = btnByKey.get(prevKey);
        if (prevBtn) prevBtn.classList.remove("pressed");
        if (prevAction) {
          this._setSource(prevAction, `touch-${pointerId}`, false);
        }
      }
      if (touchKey && keyMap[touchKey]) {
        activePointers.set(pointerId, touchKey);
        const btn = btnByKey.get(touchKey);
        if (btn) btn.classList.add("pressed");
        const action = keyMap[touchKey];
        const newlyPressed = this._setSource(
          action,
          `touch-${pointerId}`,
          true,
        );
        if (newlyPressed) {
          if (action === "jump") this._stepQueued.jump = true;
          if (action === "run") this._stepQueued.fire = true;
        }
      } else {
        activePointers.delete(pointerId);
      }
    };

    for (const btn of buttons) {
      const touchKey = btn.dataset.touchKey;
      if (!keyMap[touchKey]) continue;

      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        this._triggerGesture();
        activateKey(e.pointerId, touchKey);
      });
    }

    container.addEventListener("pointermove", (e) => {
      if (!activePointers.has(e.pointerId)) return;
      e.preventDefault();
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const targetBtn = el ? el.closest("[data-touch-key]") : null;
      const nextKey = targetBtn ? targetBtn.dataset.touchKey : null;
      const curKey = activePointers.get(e.pointerId);
      // Only allow sliding within D-pad keys so thumb drift doesn't accidentally fire A/B
      const dpadKeys = new Set(["left", "down", "right"]);
      if (dpadKeys.has(curKey) && nextKey && dpadKeys.has(nextKey)) {
        activateKey(e.pointerId, nextKey);
      }
    });

    const endPointer = (e) => {
      if (!activePointers.has(e.pointerId)) return;
      activateKey(e.pointerId, null);
    };

    window.addEventListener("pointerup", endPointer);
    window.addEventListener("pointercancel", endPointer);
  }

  consumeStepActions() {
    const out = {
      jump: this._stepQueued.jump,
      fire: this._stepQueued.fire,
    };
    this._stepQueued.jump = false;
    this._stepQueued.fire = false;
    return out;
  }

  consumeFrameActions() {
    const out = {
      pause: this._frameQueued.pause,
      mute: this._frameQueued.mute,
      restart: this._frameQueued.restart,
      confirm: this._frameQueued.confirm,
    };
    this._frameQueued.pause = false;
    this._frameQueued.mute = false;
    this._frameQueued.restart = false;
    this._frameQueued.confirm = false;
    return out;
  }

  destroy() {
    window.removeEventListener("keydown", this._handleKeyDown);
    window.removeEventListener("keyup", this._handleKeyUp);
    window.removeEventListener("blur", this._handleBlur);
  }
}
