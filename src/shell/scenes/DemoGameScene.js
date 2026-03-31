import Phaser from "phaser";
import { BaseGameScene } from "../core/BaseGameScene";

const PLAYER_SPEED = 185;
const ROUND_TIME = 75;
const ATTACK_COOLDOWN = 360;
const PLAYER_MAX_HEALTH = 6;
const BASE_MAX_HEALTH = 10;
const RESOURCE_COUNT = 8;
const ENEMY_SPAWN_MS = 2200;
const ENEMY_CONTACT_DAMAGE_MS = 900;

export class DemoGameScene extends BaseGameScene {
  constructor() {
    super("demo", {
      title: "Off-Grid Survival",
      timeLimit: ROUND_TIME,
    });
  }

  create() {
    this.createBaseGame({
      title: "Off-Grid Survival",
      timeLimit: ROUND_TIME,
      scoreLabel: "Scrap",
      timeLabel: "Daylight",
    });

    this.lastFacing = "down";
    this.playerHealth = PLAYER_MAX_HEALTH;
    this.baseHealth = BASE_MAX_HEALTH;
    this.lastAttackAt = 0;
    this.lastEnemyDamageAt = new Map();

    this.add.rectangle(640, 360, 1280, 720, 0x090909, 1);
    this.add.circle(240, 132, 190, 0xfacc15, 0.06);
    this.add.circle(1030, 120, 160, 0xf59e0b, 0.05);

    this.createGameplayBounds();
    this.createEnvironment();
    this.createAnimations();

    this.baseHouse = this.add.image(
      this.bounds.x + 132,
      this.bounds.centerY - 24,
      "survival-props",
      "house_starter_1",
    );
    this.baseHouse.setScale(1.6);
    this.baseHouse.setDepth(3);
    this.baseZone = new Phaser.Geom.Circle(this.baseHouse.x, this.baseHouse.y + 14, 92);

    this.basePulse = this.add.circle(this.baseHouse.x, this.baseHouse.y + 16, 88, 0xfacc15, 0.07);
    this.basePulse.setDepth(1);

    this.player = this.physics.add.sprite(
      this.baseHouse.x + 74,
      this.baseHouse.y + 28,
      "survival-player",
      "idle_down_1",
    );
    this.player.setScale(1.1);
    this.player.setDepth(5);
    this.player.body.setCollideWorldBounds(true);
    this.player.body.setSize(24, 24).setOffset(20, 28);
    this.player.on("animationcomplete", (animation) => {
      if (animation.key.startsWith("player-attack")) {
        this.player.play(`player-idle-${this.lastFacing}`, true);
      }
    });

    this.resourceNodes = this.physics.add.staticGroup();
    this.spawnResources();

    this.enemies = this.physics.add.group();
    this.enemySpawnEvent = this.time.addEvent({
      delay: ENEMY_SPAWN_MS,
      loop: true,
      callback: () => this.spawnEnemy(),
    });

    this.physics.add.overlap(this.player, this.resourceNodes, (_, node) => {
      node.destroy();
      this.addScore(1);
      this.spawnResourceNode();
    });

    this.physics.add.overlap(this.player, this.enemies, (_, enemy) => {
      this.damagePlayer(enemy);
    });

    this.keys = this.input.keyboard.addKeys({
      left: "LEFT",
      right: "RIGHT",
      up: "UP",
      down: "DOWN",
      a: "A",
      d: "D",
      w: "W",
      s: "S",
      attack: "SPACE",
    });

    this.registry.set(
      "uiTitle",
      `Off-Grid Survival • HP ${this.playerHealth} • Base ${this.baseHealth}`,
    );

    this.launchHud();
    this.startRoundTimer(ROUND_TIME, () => {
      this.finishRun({
        title: this.baseHealth > 0 ? "Off-Grid Survival" : "Base Overrun",
      });
    });
  }

  createEnvironment() {
    const tileSize = 64;
    for (let y = this.bounds.y; y < this.bounds.bottom; y += tileSize) {
      for (let x = this.bounds.x; x < this.bounds.right; x += tileSize) {
        const frame = Phaser.Math.Between(0, 100) < 24 ? "moss_1" : "dirt_1";
        const tile = this.add.image(
          x + tileSize / 2,
          y + tileSize / 2,
          "survival-environment",
          frame,
        );
        tile.setDisplaySize(tileSize, tileSize);
        tile.setAlpha(frame === "moss_1" ? 0.95 : 0.88);
      }
    }

    const waterFrames = ["water_1", "water_2", "water_3", "water_4"];
    this.water = this.add.tileSprite(
      this.bounds.right - 160,
      this.bounds.y + 108,
      190,
      140,
      "survival-environment",
      waterFrames[0],
    );
    this.water.setAlpha(0.94);
    this.water.setDepth(0.5);
    this.waterFrameIndex = 0;
    this.time.addEvent({
      delay: 240,
      loop: true,
      callback: () => {
        this.waterFrameIndex = (this.waterFrameIndex + 1) % waterFrames.length;
        this.water.setFrame(waterFrames[this.waterFrameIndex]);
      },
    });

    for (let i = 0; i < 11; i += 1) {
      const treeFrame = i % 2 === 0 ? "tree_green_1" : "tree_autumn_1";
      const tree = this.add.image(
        Phaser.Math.Between(this.bounds.x + 120, this.bounds.right - 80),
        Phaser.Math.Between(this.bounds.y + 80, this.bounds.bottom - 70),
        "survival-props",
        treeFrame,
      );
      tree.setScale(1.2 + (i % 3) * 0.08);
      tree.setAlpha(0.92);
      tree.setDepth(2);
    }

    for (let i = 0; i < 9; i += 1) {
      const rock = this.add.image(
        Phaser.Math.Between(this.bounds.x + 90, this.bounds.right - 90),
        Phaser.Math.Between(this.bounds.y + 70, this.bounds.bottom - 60),
        "survival-environment",
        "rock_1",
      );
      rock.setScale(0.65 + (i % 4) * 0.08);
      rock.setAlpha(0.85);
      rock.setDepth(2);
    }
  }

  createAnimations() {
    if (this.anims.exists("player-walk-down")) {
      return;
    }

    ["down", "left", "right", "up"].forEach((direction) => {
      this.anims.create({
        key: `player-idle-${direction}`,
        frames: this.anims.generateFrameNames("survival-player", {
          start: 1,
          end: 4,
          prefix: `idle_${direction}_`,
        }),
        frameRate: 5,
        repeat: -1,
      });

      this.anims.create({
        key: `player-walk-${direction}`,
        frames: this.anims.generateFrameNames("survival-player", {
          start: 1,
          end: 6,
          prefix: `walk_${direction}_`,
        }),
        frameRate: 10,
        repeat: -1,
      });

      this.anims.create({
        key: `player-attack-${direction}`,
        frames: this.anims.generateFrameNames("survival-player", {
          start: 1,
          end: 4,
          prefix: `attack_${direction}_`,
        }),
        frameRate: 14,
        repeat: 0,
      });
    });

    this.anims.create({
      key: "boar-walk",
      frames: this.anims.generateFrameNames("survival-enemies", {
        start: 1,
        end: 4,
        prefix: "boar_walk_",
      }),
      frameRate: 8,
      repeat: -1,
    });

    this.anims.create({
      key: "snake-move",
      frames: this.anims.generateFrameNames("survival-enemies", {
        start: 1,
        end: 4,
        prefix: "snake_move_",
      }),
      frameRate: 8,
      repeat: -1,
    });
  }

  spawnResources() {
    for (let i = 0; i < RESOURCE_COUNT; i += 1) {
      this.spawnResourceNode();
    }
  }

  spawnResourceNode() {
    const atlas = Phaser.Math.Between(0, 1) === 0 ? "survival-props" : "survival-environment";
    const frame =
      atlas === "survival-props"
        ? Phaser.Utils.Array.GetRandom(["bucket_1", "machete_1"])
        : "rock_1";

    const node = this.resourceNodes.create(
      Phaser.Math.Between(this.bounds.x + 100, this.bounds.right - 90),
      Phaser.Math.Between(this.bounds.y + 86, this.bounds.bottom - 50),
      atlas,
      frame,
    );
    node.setScale(frame === "rock_1" ? 0.85 : 1.05);
    node.refreshBody();
  }

  spawnEnemy() {
    const fromLeft = Phaser.Math.Between(0, 1) === 0;
    const isBoar = Phaser.Math.Between(0, 100) < 58;
    const enemy = this.physics.add.sprite(
      fromLeft ? this.bounds.x + 30 : this.bounds.right - 30,
      Phaser.Math.Between(this.bounds.y + 50, this.bounds.bottom - 40),
      "survival-enemies",
      isBoar ? "boar_walk_1" : "snake_move_1",
    );

    enemy.enemyType = isBoar ? "boar" : "snake";
    enemy.speed = isBoar ? 84 : 112;
    enemy.baseDamage = isBoar ? 2 : 1;
    enemy.targetMode = Phaser.Math.Between(0, 100) < 62 ? "base" : "player";
    enemy.setScale(isBoar ? 1.2 : 1.04);
    enemy.setDepth(4);
    enemy.body.setSize(24, 24).setOffset(20, 26);
    enemy.play(isBoar ? "boar-walk" : "snake-move");
    this.enemies.add(enemy);
  }

  damagePlayer(enemy) {
    const lastHit = this.lastEnemyDamageAt.get(enemy) ?? 0;
    if (this.time.now - lastHit < ENEMY_CONTACT_DAMAGE_MS) {
      return;
    }

    this.lastEnemyDamageAt.set(enemy, this.time.now);
    this.playerHealth -= enemy.enemyType === "boar" ? 2 : 1;
    this.cameras.main.flash(120, 255, 210, 120, false);
    this.syncStatusTitle();
    if (this.playerHealth <= 0) {
      this.finishRun({
        title: "You Were Overrun",
      });
    }
  }

  syncStatusTitle() {
    this.registry.set(
      "uiTitle",
      `Off-Grid Survival • HP ${Math.max(0, this.playerHealth)} • Base ${Math.max(0, this.baseHealth)}`,
    );
  }

  performAttack() {
    if (this.time.now - this.lastAttackAt < ATTACK_COOLDOWN) {
      return;
    }

    this.lastAttackAt = this.time.now;
    this.player.play(`player-attack-${this.lastFacing}`, true);

    const reach = new Phaser.Geom.Circle(this.player.x, this.player.y, 72);
    this.enemies.getChildren().forEach((enemy) => {
      if (Phaser.Geom.Circle.Contains(reach, enemy.x, enemy.y)) {
        this.addScore(enemy.enemyType === "boar" ? 2 : 1);
        enemy.destroy();
      }
    });
  }

  update() {
    const body = this.player.body;
    const { vx, vy } = this.getMoveVector(this.keys);
    const isMoving = vx !== 0 || vy !== 0;

    if (Phaser.Input.Keyboard.JustDown(this.keys.attack)) {
      this.performAttack();
    }

    if (isMoving) {
      if (Math.abs(vx) > Math.abs(vy)) {
        this.lastFacing = vx > 0 ? "right" : "left";
      } else if (vy !== 0) {
        this.lastFacing = vy > 0 ? "down" : "up";
      }

      if (!this.player.anims.currentAnim?.key.startsWith("player-attack")) {
        this.player.play(`player-walk-${this.lastFacing}`, true);
      }
    } else if (!this.player.anims.currentAnim?.key.startsWith("player-attack")) {
      this.player.play(`player-idle-${this.lastFacing}`, true);
    }

    body.setVelocity(vx * PLAYER_SPEED, vy * PLAYER_SPEED);

    this.basePulse.setAlpha(0.05 + (1 - this.baseHealth / BASE_MAX_HEALTH) * 0.1);
    this.basePulse.setStrokeStyle(2, 0xfacc15, 0.2 + (1 - this.baseHealth / BASE_MAX_HEALTH) * 0.4);

    this.enemies.getChildren().forEach((enemy) => {
      const targetX = enemy.targetMode === "player" ? this.player.x : this.baseHouse.x;
      const targetY = enemy.targetMode === "player" ? this.player.y : this.baseHouse.y;
      const angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, targetX, targetY);
      this.physics.velocityFromRotation(angle, enemy.speed, enemy.body.velocity);

      if (enemy.targetMode === "base" && Phaser.Geom.Circle.Contains(this.baseZone, enemy.x, enemy.y)) {
        enemy.destroy();
        this.baseHealth = Math.max(0, this.baseHealth - enemy.baseDamage);
        this.syncStatusTitle();
        this.cameras.main.shake(140, 0.003);
        if (this.baseHealth <= 0) {
          this.finishRun({
            title: "Base Overrun",
          });
        }
      }
    });
  }
}
