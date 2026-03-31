import Phaser from "phaser";
import { FONT_STACK, TEKFLU_COLORS, UI_COPY } from "../branding";

export class BootScene extends Phaser.Scene {
  constructor() {
    super("boot");
  }

  preload() {
    this.load.atlas(
      "survival-player",
      "/assets/survival/player/player.png",
      "/assets/survival/player/player.json",
    );
    this.load.atlas(
      "survival-enemies",
      "/assets/survival/enemies/enemies.png",
      "/assets/survival/enemies/enemies.json",
    );
    this.load.atlas(
      "survival-environment",
      "/assets/survival/environment/environment.png",
      "/assets/survival/environment/environment.json",
    );
    this.load.atlas(
      "survival-props",
      "/assets/survival/props/props.png",
      "/assets/survival/props/props.json",
    );
  }

  create() {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor(TEKFLU_COLORS.bg);

    this.add.text(width / 2, height / 2 - 40, UI_COPY.brand, {
      fontFamily: FONT_STACK,
      fontSize: "18px",
      fontStyle: "700",
      color: "#facc15",
      letterSpacing: 6,
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2, "Loading Phaser shell", {
      fontFamily: FONT_STACK,
      fontSize: "34px",
      fontStyle: "700",
      color: "#f8fafc",
    }).setOrigin(0.5);

    const track = this.add.rectangle(width / 2, height / 2 + 62, 380, 12, 0xffffff, 0.08);
    const bar = this.add.rectangle(width / 2 - 190, height / 2 + 62, 0, 12, TEKFLU_COLORS.gold, 1);
    bar.setOrigin(0, 0.5);

    this.tweens.addCounter({
      from: 0,
      to: 380,
      duration: 950,
      onUpdate: (tween) => {
        bar.width = tween.getValue();
      },
      onComplete: () => {
        track.destroy();
        bar.destroy();
        this.scene.start("splash");
      },
    });
  }
}
