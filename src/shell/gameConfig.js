import Phaser from "phaser";
import { BASE_HEIGHT, BASE_WIDTH, FONT_STACK, TEKFLU_COLORS } from "./branding";
import { BootScene } from "./scenes/BootScene";
import { SplashScene } from "./scenes/SplashScene";
import { MainMenuScene } from "./scenes/MainMenuScene";
import { DemoGameScene } from "./scenes/DemoGameScene";
import { HudScene } from "./scenes/HudScene";
import { PauseScene } from "./scenes/PauseScene";
import { GameOverScene } from "./scenes/GameOverScene";

export const SHELL_SCENES = [
  BootScene,
  SplashScene,
  MainMenuScene,
  DemoGameScene,
  HudScene,
  PauseScene,
  GameOverScene,
];

export const createShellGameConfig = () => ({
  type: Phaser.AUTO,
  parent: "phaser-root",
  width: BASE_WIDTH,
  height: BASE_HEIGHT,
  backgroundColor: TEKFLU_COLORS.bg,
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 0 },
      debug: false,
    },
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: BASE_WIDTH,
    height: BASE_HEIGHT,
  },
  render: {
    antialias: true,
    pixelArt: false,
  },
  scene: SHELL_SCENES,
});

export const applyShellRegistryDefaults = (game) => {
  game.registry.set("fontFamily", FONT_STACK);
};
