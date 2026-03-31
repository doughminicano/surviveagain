import Phaser from "phaser";
import { UI_COPY } from "../branding";
import { centerWithin, getViewportMetrics } from "../layout";
import { createBadge, createButton, createTitleLockup } from "../ui";

export class SplashScene extends Phaser.Scene {
  constructor() {
    super("splash");
  }

  create() {
    const metrics = getViewportMetrics(this);
    const center = centerWithin(metrics);

    const glow = this.add.circle(center.x, center.y - 140, 220, 0xfacc15, 0.08);
    const glow2 = this.add.circle(center.x + 260, center.y - 180, 180, 0xf59e0b, 0.05);
    glow.setBlendMode(Phaser.BlendModes.SCREEN);
    glow2.setBlendMode(Phaser.BlendModes.SCREEN);

    createTitleLockup(
      this,
      center.x - 340,
      center.y - 170,
      UI_COPY.brand,
      "Off-Grid Survival",
      "A first real Phaser prototype built on the Tekflu shell: shared loading, menus, HUD, pause flow, game over, sound toggle, and mobile controls.",
    );

    createBadge(this, center.x - 120, center.y + 64, "Black + Gold");
    createBadge(this, center.x + 34, center.y + 64, "Scene-based");
    createBadge(this, center.x + 188, center.y + 64, "Reusable");

    createButton(this, {
      x: center.x - 120,
      y: center.y + 160,
      width: 240,
      label: "Enter Shell",
      variant: "primary",
      onClick: () => this.scene.start("menu"),
    });

    createButton(this, {
      x: center.x + 160,
      y: center.y + 160,
      width: 240,
      label: "Skip To Survival",
      onClick: () => this.scene.start("demo"),
    });
  }
}
