import Phaser from "phaser";
import { FONT_STACK } from "../branding";
import { centerWithin } from "../layout";
import { createBadge, createButton, createPanel } from "../ui";

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super("game-over");
  }

  init(data) {
    this.finalScore = data.score ?? 0;
    this.title = data.title ?? "Demo Collector";
    this.restartScene = data.restartScene ?? "demo";
  }

  create() {
    const { width, height } = this.scale;
    const center = centerWithin({ width, height });

    this.add.rectangle(center.x, center.y, width, height, 0x000000, 0.7);
    createPanel(this, center.x, center.y, 540, 360);

    this.add.text(center.x, center.y - 118, "Game Over", {
      fontFamily: FONT_STACK,
      fontSize: "48px",
      fontStyle: "700",
      color: "#f8fafc",
    }).setOrigin(0.5);

    this.add.text(center.x, center.y - 62, this.title, {
      fontFamily: FONT_STACK,
      fontSize: "24px",
      color: "#b3b3b3",
    }).setOrigin(0.5);

    createBadge(this, center.x, center.y - 2, `Final Score ${this.finalScore}`);

    createButton(this, {
      x: center.x,
      y: center.y + 92,
      width: 260,
      label: "Play Again",
      variant: "primary",
      onClick: () => this.scene.start(this.restartScene),
    });

    createButton(this, {
      x: center.x,
      y: center.y + 164,
      width: 260,
      label: "Back To Menu",
      onClick: () => this.scene.start("menu"),
    });
  }
}
