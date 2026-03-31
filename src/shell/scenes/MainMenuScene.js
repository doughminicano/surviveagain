import Phaser from "phaser";
import { UI_COPY } from "../branding";
import { centerWithin, getViewportMetrics } from "../layout";
import { createBadge, createButton, createPanel, createTitleLockup } from "../ui";
import { loadSoundEnabled, saveSoundEnabled } from "../settings";

export class MainMenuScene extends Phaser.Scene {
  constructor() {
    super("menu");
  }

  create() {
    const metrics = getViewportMetrics(this);
    const center = centerWithin(metrics);
    const soundEnabled = this.registry.get("soundOn");
    if (soundEnabled === undefined) {
      this.registry.set("soundOn", loadSoundEnabled());
    }

    createTitleLockup(
      this,
      metrics.pad * 1.5,
      metrics.pad * 1.6,
      UI_COPY.brand,
      "Main Menu Shell",
      "This is the base front door for future Phaser games. Every bigger game can inherit the same menus, controls, score box, and overlay language.",
    );

    createPanel(this, center.x + 250, center.y - 50, 420, 360);
    const listX = center.x + 80;
    const listY = center.y - 170;
    this.add.text(listX, listY, "Shared pieces", {
      fontFamily: this.registry.get("fontFamily"),
      fontSize: "18px",
      color: "#facc15",
      fontStyle: "700",
    });

    [
      "Loading + splash flow",
      "Main menu + button system",
      "Header bar + score box",
      "Pause + game over overlays",
      "Mobile controls + sound toggle",
      "Shared spacing + panel rules",
    ].forEach((line, index) => {
      this.add.text(listX, listY + 46 + index * 38, `• ${line}`, {
        fontFamily: this.registry.get("fontFamily"),
        fontSize: "24px",
        color: "#f8fafc",
      });
    });

    createBadge(this, center.x + 250, center.y + 160, "Template Ready");

    createButton(this, {
      x: center.x - 250,
      y: center.y + 120,
      width: 280,
      label: "Launch Survival Run",
      variant: "primary",
      onClick: () => this.scene.start("demo"),
    });

    createButton(this, {
      x: center.x - 250,
      y: center.y + 190,
      width: 280,
      label: this.registry.get("soundOn") ? "Sound: On" : "Sound: Off",
      onClick: () => {
        const nextValue = !this.registry.get("soundOn");
        this.registry.set("soundOn", nextValue);
        saveSoundEnabled(nextValue);
        this.scene.restart();
      },
    });
  }
}
