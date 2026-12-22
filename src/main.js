import PreloadScene from "./scenes/PreloadScene.js";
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

  transparent: true,

  scene: [PreloadScene, GameScene],
};

async function startGame() {
  // Request landscape orientation where supported.
  try {
    if (screen.orientation?.lock) {
      await screen.orientation.lock("landscape");
    }
  } catch (error) {
    // Browsers may reject this unless triggered by a user gesture.
    console.log("Landscape orientation lock unavailable.");
  }

  new Phaser.Game(config);
}

startGame();
