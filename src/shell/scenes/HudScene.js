import Phaser from "phaser";
import { FONT_STACK, TEKFLU_COLORS, UI_COPY } from "../branding";
import { getViewportMetrics } from "../layout";
import { createButton, createPanel, createStatBox } from "../ui";
import { loadSoundEnabled, saveSoundEnabled } from "../settings";

export class HudScene extends Phaser.Scene {
  constructor() {
    super("hud");
  }

  create() {
    const metrics = getViewportMetrics(this);
    const pad = metrics.pad;
    const topBarY = pad + metrics.topBarHeight / 2;

    createPanel(
      this,
      metrics.width / 2,
      topBarY,
      metrics.width - pad * 2,
      metrics.topBarHeight,
      TEKFLU_COLORS.panel,
      0.92,
    );

    this.add.text(pad + 28, topBarY - 18, UI_COPY.brand, {
      fontFamily: FONT_STACK,
      fontSize: "14px",
      fontStyle: "700",
      color: "#facc15",
      letterSpacing: 5,
    });

    this.titleText = this.add.text(pad + 28, topBarY + 4, this.registry.get("uiTitle") ?? "Game", {
      fontFamily: FONT_STACK,
      fontSize: "28px",
      fontStyle: "700",
      color: "#f8fafc",
    });

    const scoreBox = createStatBox(
      this,
      metrics.width - pad - 290,
      topBarY,
      220,
      this.registry.get("scoreLabel") ?? "Score",
      "0",
    );
    this.scoreLabel = scoreBox.labelText;
    this.scoreValue = scoreBox.valueText;

    const timeBox = createStatBox(
      this,
      metrics.width - pad - 80,
      topBarY,
      180,
      this.registry.get("timeLabel") ?? "Time",
      "30s",
    );
    this.timeLabel = timeBox.labelText;
    this.timeValue = timeBox.valueText;

    this.soundButton = createButton(this, {
      x: metrics.width - pad - 480,
      y: topBarY,
      width: 150,
      label: loadSoundEnabled() ? "Sound On" : "Sound Off",
      height: 48,
      onClick: () => this.toggleSound(),
    });

    this.pauseButton = createButton(this, {
      x: metrics.width - pad - 620,
      y: topBarY,
      width: 140,
      label: "Pause",
      height: 48,
      onClick: () => this.game.events.emit("shell-action", "pause"),
    });

    if (metrics.showMobileControls) {
      this.createMobileControls(metrics);
    }
  }

  createMobileControls(metrics) {
    const y = metrics.height - metrics.pad - metrics.mobileControlHeight / 2;
    const leftX = metrics.pad + 80;
    const buttonSize = 74;

    const controlButton = (x, yPos, label, control) => {
      const button = createButton(this, {
        x,
        y: yPos,
        width: buttonSize,
        height: buttonSize,
        label,
        variant: "ghost",
      });
      button.on("pointerdown", () => this.game.events.emit("shell-mobile-control", { control, active: true }));
      button.on("pointerup", () => this.game.events.emit("shell-mobile-control", { control, active: false }));
      button.on("pointerout", () => this.game.events.emit("shell-mobile-control", { control, active: false }));
      return button;
    };

    controlButton(leftX + 78, y - 78, "U", "up");
    controlButton(leftX, y, "L", "left");
    controlButton(leftX + 78, y, "D", "down");
    controlButton(leftX + 156, y, "R", "right");

    createButton(this, {
      x: metrics.width - metrics.pad - 104,
      y,
      width: 180,
      height: 82,
      label: "Pause",
      variant: "primary",
      onClick: () => this.game.events.emit("shell-action", "pause"),
    });
  }

  toggleSound() {
    const nextValue = !(this.registry.get("soundOn") ?? loadSoundEnabled());
    this.registry.set("soundOn", nextValue);
    saveSoundEnabled(nextValue);
    this.soundButton.list[1].setText(nextValue ? "Sound On" : "Sound Off");
  }

  update() {
    this.scoreLabel.setText(this.registry.get("scoreLabel") ?? "Score");
    this.scoreValue.setText(String(this.registry.get("score") ?? 0));
    this.timeLabel.setText(this.registry.get("timeLabel") ?? "Time");
    this.timeValue.setText(`${this.registry.get("timeLeft") ?? 0}s`);
    this.titleText.setText(this.registry.get("uiTitle") ?? "Game");
  }
}
