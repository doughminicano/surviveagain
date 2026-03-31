import Phaser from "phaser";
import { getViewportMetrics } from "../layout";

export class BaseGameScene extends Phaser.Scene {
  constructor(sceneKey, options = {}) {
    super(sceneKey);
    this.sceneKey = sceneKey;
    this.defaultTitle = options.title ?? "Tekflu Game";
    this.defaultTimeLimit = options.timeLimit ?? 30;
    this.mobileInput = { left: false, right: false, up: false, down: false };
  }

  createBaseGame(config = {}) {
    const {
      title = this.defaultTitle,
      timeLimit = this.defaultTimeLimit,
      scoreLabel = "Score",
      timeLabel = "Time",
    } = config;

    this.metrics = getViewportMetrics(this);
    this.registry.set("uiTitle", title);
    this.registry.set("score", 0);
    this.registry.set("scoreLabel", scoreLabel);
    this.registry.set("timeLeft", timeLimit);
    this.registry.set("timeLabel", timeLabel);
    this.registry.set("paused", false);

    this.events.on("shutdown", this.teardownBaseGame, this);
    this.game.events.on("shell-mobile-control", this.handleMobileControl, this);
    this.game.events.on("shell-action", this.handleShellAction, this);

    this.input.keyboard.on("keydown-P", this.openPause, this);
    this.input.keyboard.on("keydown-ESC", this.openPause, this);
  }

  teardownBaseGame() {
    this.game.events.off("shell-mobile-control", this.handleMobileControl, this);
    this.game.events.off("shell-action", this.handleShellAction, this);
    this.input.keyboard.off("keydown-P", this.openPause, this);
    this.input.keyboard.off("keydown-ESC", this.openPause, this);
    this.timeLimitEvent?.remove(false);
  }

  createGameplayBounds() {
    this.bounds = new Phaser.Geom.Rectangle(
      this.metrics.pad,
      this.metrics.contentTop,
      this.metrics.width - this.metrics.pad * 2,
      this.metrics.contentHeight,
    );

    this.physics.world.setBounds(
      this.bounds.x,
      this.bounds.y,
      this.bounds.width,
      this.bounds.height,
    );

    return this.bounds;
  }

  setScore(nextScore) {
    this.registry.set("score", nextScore);
  }

  addScore(amount = 1) {
    this.setScore((this.registry.get("score") ?? 0) + amount);
  }

  setTimeLeft(nextTime) {
    this.registry.set("timeLeft", Math.max(0, nextTime));
  }

  launchHud() {
    if (!this.scene.isActive("hud")) {
      this.scene.launch("hud");
    }
  }

  stopHud() {
    if (this.scene.isActive("hud")) {
      this.scene.stop("hud");
    }
  }

  startRoundTimer(seconds = this.defaultTimeLimit, onComplete) {
    this.setTimeLeft(seconds);
    this.timeLimitEvent?.remove(false);
    this.timeLimitEvent = this.time.addEvent({
      delay: 1000,
      repeat: Math.max(0, seconds - 1),
      callback: () => {
        const nextTime = Math.max(0, (this.registry.get("timeLeft") ?? 0) - 1);
        this.setTimeLeft(nextTime);
        if (nextTime <= 0) {
          onComplete?.();
        }
      },
    });
  }

  openPause() {
    if (this.scene.isActive("pause")) {
      return;
    }

    this.registry.set("paused", true);
    this.scene.launch("pause", {
      targetScene: this.sceneKey,
    });
    this.scene.pause();
  }

  restartRun() {
    this.registry.set("paused", false);
    this.stopHud();
    this.scene.restart();
  }

  finishRun(payload = {}) {
    this.registry.set("paused", false);
    this.stopHud();
    this.scene.start("game-over", {
      score: this.registry.get("score") ?? 0,
      title: this.registry.get("uiTitle") ?? this.defaultTitle,
      restartScene: this.sceneKey,
      ...payload,
    });
  }

  handleMobileControl(payload) {
    this.mobileInput[payload.control] = payload.active;
  }

  handleShellAction(action) {
    if (action === "pause") {
      this.openPause();
    }

    if (action === "restart") {
      this.restartRun();
    }
  }

  getMoveVector(keys) {
    const left = keys.left.isDown || keys.a.isDown || this.mobileInput.left;
    const right = keys.right.isDown || keys.d.isDown || this.mobileInput.right;
    const up = keys.up.isDown || keys.w.isDown || this.mobileInput.up;
    const down = keys.down.isDown || keys.s.isDown || this.mobileInput.down;

    let vx = 0;
    let vy = 0;

    if (left) vx -= 1;
    if (right) vx += 1;
    if (up) vy -= 1;
    if (down) vy += 1;

    if (vx !== 0 && vy !== 0) {
      const scale = Math.SQRT1_2;
      vx *= scale;
      vy *= scale;
    }

    return { vx, vy };
  }
}
