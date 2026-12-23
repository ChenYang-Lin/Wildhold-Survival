import PreloadScene from "./scenes/PreloadScene.js";
import StartScene from "./scenes/StartScene.js";
import GameScene from "./scenes/GameScene.js";

const config = {
  type: Phaser.AUTO,
  parent: "game-container",

  // Initial size only. Resize after Phaser boots.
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

  scene: [PreloadScene, StartScene, GameScene],
};

const game = new Phaser.Game(config);

let resizeTimeout;

const container = document.getElementById("game-container");

function resizeGame() {
  clearTimeout(resizeTimeout);

  // Immediately hide the canvas while the viewport changes.
  container.classList.add("resizing");

  resizeTimeout = setTimeout(() => {
    if (!game.isBooted) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    if (width <= 0 || height <= 0) return;

    if (game.scale.width === width && game.scale.height === height) {
      container.classList.remove("resizing");
      return;
    }

    game.scale.resize(width, height);

    // Wait for the resized canvas to render before revealing it.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        container.classList.remove("resizing");
      });
    });
  }, 250);
}

// Initial resize after Phaser boots.
game.events.once(Phaser.Core.Events.READY, resizeGame);

// Observe actual container dimensions.
const resizeObserver = new ResizeObserver(resizeGame);
resizeObserver.observe(container);

// Browser resize fallbacks.
window.addEventListener("resize", resizeGame);
window.addEventListener("orientationchange", resizeGame);
window.visualViewport?.addEventListener("resize", resizeGame);
