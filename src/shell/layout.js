import { BASE_HEIGHT, BASE_WIDTH } from "./branding";

export const getViewportMetrics = (scene) => {
  const width = scene.scale.width;
  const height = scene.scale.height;
  const shortSide = Math.min(width, height);
  const pad = Math.round(shortSide * 0.028);
  const topBarHeight = Math.round(height * 0.115);
  const showMobileControls = scene.sys.game.device.input.touch || width < 920;
  const mobileControlHeight = showMobileControls ? Math.round(height * 0.2) : 0;

  return {
    width,
    height,
    pad,
    topBarHeight,
    contentTop: pad + topBarHeight + 12,
    contentBottom: height - pad - mobileControlHeight,
    contentHeight: height - (pad * 2) - topBarHeight - mobileControlHeight - 12,
    mobileControlHeight,
    showMobileControls,
    scaleX: width / BASE_WIDTH,
    scaleY: height / BASE_HEIGHT,
  };
};

export const centerWithin = (metrics) => ({
  x: metrics.width / 2,
  y: metrics.height / 2,
});
