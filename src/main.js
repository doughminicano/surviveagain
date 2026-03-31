import Phaser from "phaser";
import "./styles.css";
import { applyShellRegistryDefaults, createShellGameConfig } from "./shell/gameConfig";

document.querySelector("#app").innerHTML = `
  <div class="phaser-shell-page">
    <div class="phaser-shell-frame">
      <div id="phaser-root" class="phaser-shell-root"></div>
    </div>
  </div>
`;

const game = new Phaser.Game(createShellGameConfig());
applyShellRegistryDefaults(game);
