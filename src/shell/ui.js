import Phaser from "phaser";
import { FONT_STACK, TEKFLU_COLORS } from "./branding";

const labelStyle = {
  fontFamily: FONT_STACK,
  color: TEKFLU_COLORS.text,
};

export const createPanel = (
  scene,
  x,
  y,
  width,
  height,
  fillColor = TEKFLU_COLORS.panel,
  alpha = 0.92,
) => {
  const panel = scene.add.rectangle(x, y, width, height, fillColor, alpha);
  panel.setStrokeStyle(1, TEKFLU_COLORS.border, 0.95);
  return panel;
};

export const createButton = (scene, options) => {
  const {
    x,
    y,
    width,
    height = 58,
    label,
    onClick,
    variant = "secondary",
  } = options;

  const styles = {
    primary: { fill: TEKFLU_COLORS.gold, alpha: 1, text: "#0a0a0a", stroke: 0x5f4a08 },
    secondary: { fill: TEKFLU_COLORS.panelAlt, alpha: 0.98, text: "#f8fafc", stroke: TEKFLU_COLORS.border },
    ghost: { fill: 0x050505, alpha: 0.4, text: "#f8fafc", stroke: TEKFLU_COLORS.border },
  }[variant];

  const container = scene.add.container(x, y);
  const background = scene.add.rectangle(0, 0, width, height, styles.fill, styles.alpha);
  background.setStrokeStyle(1, styles.stroke, 1);
  const text = scene.add.text(0, 0, label, {
    ...labelStyle,
    fontSize: "22px",
    fontStyle: "700",
    color: styles.text,
  });
  text.setOrigin(0.5);

  container.add([background, text]);
  container.setSize(width, height);
  container.setInteractive(
    new Phaser.Geom.Rectangle(-width / 2, -height / 2, width, height),
    Phaser.Geom.Rectangle.Contains,
  );
  container.on("pointerover", () => {
    background.setFillStyle(styles.fill, Math.min(styles.alpha + 0.08, 1));
  });
  container.on("pointerout", () => {
    background.setFillStyle(styles.fill, styles.alpha);
    container.setScale(1);
  });
  container.on("pointerdown", () => {
    container.setScale(0.985);
  });
  container.on("pointerup", () => {
    container.setScale(1);
    onClick?.();
  });
  return container;
};

export const createBadge = (scene, x, y, label, fill = TEKFLU_COLORS.accent) => {
  const text = scene.add.text(x, y, label, {
    ...labelStyle,
    fontSize: "14px",
    fontStyle: "700",
    color: "#fde68a",
    padding: { left: 12, right: 12, top: 8, bottom: 8 },
  });
  text.setOrigin(0.5);
  const bounds = text.getBounds();
  const bg = scene.add.rectangle(x, y, bounds.width + 18, bounds.height + 8, fill, 0.95);
  bg.setStrokeStyle(1, TEKFLU_COLORS.goldSoft, 0.35);
  return scene.add.container(0, 0, [bg, text]);
};

export const createStatBox = (scene, x, y, width, label, value) => {
  const panel = createPanel(scene, x, y, width, 84, TEKFLU_COLORS.panelSoft, 0.94);
  const labelText = scene.add.text(x - width / 2 + 18, y - 20, label, {
    ...labelStyle,
    fontSize: "14px",
    color: TEKFLU_COLORS.textMuted,
  });
  const valueText = scene.add.text(x - width / 2 + 18, y + 2, value, {
    ...labelStyle,
    fontSize: "30px",
    fontStyle: "700",
  });
  return { panel, labelText, valueText };
};

export const createTitleLockup = (scene, x, y, kicker, title, subtitle) => {
  const container = scene.add.container(x, y);
  const kickerText = scene.add.text(0, 0, kicker, {
    ...labelStyle,
    fontSize: "16px",
    fontStyle: "700",
    color: "#facc15",
    letterSpacing: 4,
  });
  const titleText = scene.add.text(0, 32, title, {
    ...labelStyle,
    fontSize: "58px",
    fontStyle: "900",
  });
  const subtitleText = scene.add.text(0, 104, subtitle, {
    ...labelStyle,
    fontSize: "22px",
    color: TEKFLU_COLORS.textMuted,
    wordWrap: { width: 620 },
  });
  container.add([kickerText, titleText, subtitleText]);
  return container;
};
