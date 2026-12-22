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
    mode: Phaser.Scale.NONE,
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

const game = new Phaser.Game(config);

let resizeTimeout;

function resizeGame() {
  clearTimeout(resizeTimeout);

  // Wait for the browser to finish updating its viewport.
  resizeTimeout = setTimeout(() => {
    const container = document.getElementById("game-container");

    if (!container || !game.isBooted) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    if (width <= 0 || height <= 0) return;

    game.scale.resize(width, height);
  }, 250);
}

window.addEventListener("resize", resizeGame);
window.addEventListener("orientationchange", resizeGame);

// Also listen for mobile browser viewport changes.
window.visualViewport?.addEventListener("resize", resizeGame);
