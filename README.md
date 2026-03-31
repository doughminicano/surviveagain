# Survive Again

Standalone Phaser project for `surviveagain.tekflugames.com`.

Current state:
- off-grid survival prototype
- shared Tekflu UI shell
- room to expand into the full camp-building loop

## Run

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Where To Customize

- Branding and colors:
  [branding.js](/Users/vp/Desktop/surviveagain/src/shell/branding.js)
- Shared layout rules:
  [layout.js](/Users/vp/Desktop/surviveagain/src/shell/layout.js)
- Shared buttons, panels, badges, score boxes:
  [ui.js](/Users/vp/Desktop/surviveagain/src/shell/ui.js)
- Global game config and shared scene stack:
  [gameConfig.js](/Users/vp/Desktop/surviveagain/src/shell/gameConfig.js)
- Starter game scene pattern:
  [BaseGameScene.js](/Users/vp/Desktop/surviveagain/src/shell/core/BaseGameScene.js)
- Example implementation:
  [DemoGameScene.js](/Users/vp/Desktop/surviveagain/src/shell/scenes/DemoGameScene.js)

## New Game Workflow

1. Copy the structure of `DemoGameScene`.
2. Extend `BaseGameScene`.
3. Call `createBaseGame()` in `create()`.
4. Use `createGameplayBounds()`, `launchHud()`, `startRoundTimer()`, `finishRun()`, and `getMoveVector()` instead of rewriting shell plumbing.
5. Add the new scene to [gameConfig.js](/Users/vp/Desktop/surviveagain/src/shell/gameConfig.js) when you want it to become the active game scene.
