import GameScene from "./scenes/GameScene.js";

const config = {
  type: Phaser.AUTO,
  parent: "game-container",

  width: 800,
  height: 600,

  backgroundColor: "#2d2d2d",

  pixelArt: true,
  antialias: false,
  roundPixels: true,

  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    zoom: 1,
  },

  fps: {
    smoothStep: true,
    panicMax: 10,
  },

  // smooth the text for device with higher pixel ratio
  resolution: Math.min(window.devicePixelRatio || 1, 2),

  physics: {
    default: "arcade",
    arcade: {
      debug: false,
    },
  },

  dom: {
    createContainer: true,
  },

  scene: [GameScene],
};

async function startGame() {
  await document.fonts.load('12px "Inter"');
  await document.fonts.ready;

  const game = new Phaser.Game(config);
}

startGame();
