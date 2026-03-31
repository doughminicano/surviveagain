import Phaser from "phaser";
import { FONT_STACK } from "../branding";
import { centerWithin } from "../layout";
import { createButton, createPanel } from "../ui";

export class PauseScene extends Phaser.Scene {
  constructor() {
    super("pause");
  }

  create() {
    const { width, height } = this.scale;
    const center = centerWithin({ width, height });
    const targetScene = this.scene.settings.data?.targetScene ?? "demo";

    this.add.rectangle(center.x, center.y, width, height, 0x000000, 0.58);
    createPanel(this, center.x, center.y, 420, 300);

    this.add.text(center.x, center.y - 92, "Paused", {
      fontFamily: FONT_STACK,
      fontSize: "40px",
      fontStyle: "700",
      color: "#f8fafc",
    }).setOrigin(0.5);

    this.add.text(center.x, center.y - 42, "Keep the shell flow consistent across games.", {
      fontFamily: FONT_STACK,
      fontSize: "18px",
      color: "#b3b3b3",
    }).setOrigin(0.5);

    createButton(this, {
      x: center.x,
      y: center.y + 18,
      width: 240,
      label: "Resume",
      variant: "primary",
      onClick: () => {
        this.registry.set("paused", false);
        this.scene.stop();
        this.scene.resume(targetScene);
      },
    });

    createButton(this, {
      x: center.x,
      y: center.y + 92,
      width: 240,
      label: "Restart",
      onClick: () => {
        this.registry.set("paused", false);
        this.scene.stop("hud");
        this.scene.stop();
        this.scene.stop(targetScene);
        this.scene.start(targetScene);
      },
    });
  }
}
