import Archer from "../entities/Archer.js";
import Tower from "../entities/Tower.js";
import Goblin from "../entities/Goblin.js";
import GoblinTank from "../entities/GoblinTank.js";
import GoblinShaman from "../entities/GoblinShaman.js";
import Player from "../player/Player.js";

export default class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: "PreloadScene" });
  }

  preload() {
    // Loading Screen
    this.load.on("progress", (value) => {
      const percentage = Math.min(100, Math.max(0, Math.floor(value * 100)));

      const fill = document.getElementById("loading-fill");
      const percentText = document.getElementById("loading-percent");

      if (fill) {
        fill.style.width = `${percentage}%`;
      }

      if (percentText) {
        percentText.textContent = `${percentage}%`;
      }
    });

    // Start Screen
    this.load.image("game_title", "assets/ui/wildhold_title_logo.png");

    // Entities
    Player.preload(this);
    Goblin.preload(this);
    GoblinTank.preload(this);
    GoblinShaman.preload(this);
    Archer.preload(this);
    Tower.preload(this);

    // Campfire
    this.load.atlas("campfire", "assets/building/campfire/campfire.png", "assets/building/campfire/campfire_atlas.json");

    this.load.animation("campfire_anim", "assets/building/campfire/campfire_anim.json");

    // Trees
    this.load.atlas("tree", "assets/tree.png", "assets/tree_atlas.json");

    // Buildings and resources
    this.load.image("base", "assets/base.png");
    this.load.image("wall", "assets/wall.png");
    this.load.image("spike", "assets/spike.png");
    this.load.image("wood", "assets/wood.png");
    this.load.image("rock", "assets/rock.png");
    this.load.image("stone", "assets/stone.png");
    this.load.image("health_potion", "assets/potion_2.png");
    this.load.image("stamina_potion", "assets/potion_3.png");

    // Chests
    this.load.atlas("chest", "assets/chest/chest.png", "assets/chest/chest_atlas.json");

    this.load.animation("chest_anim", "assets/chest/chest_anim.json");

    // Equipment
    this.load.atlas("equipment", "assets/equipment/equipment.png", "assets/equipment/equipment_atlas.json");

    // Projectiles
    this.load.image("arrow", "assets/arrow.png");

    // Map
    this.load.image("Tileset & Objects", "assets/map/Tileset & Objects.png");

    this.load.image("goblin_camp", "assets/map/goblin_camp.png");

    this.load.tilemapTiledJSON("world_map", "assets/map/wildhold_survival_map.json");
  }

  async create() {
    // Wait until Inter is ready before creating gameplay text.
    try {
      await document.fonts.load('12px "Inter"');
      await document.fonts.ready;
    } catch (error) {
      console.error("Failed to load Inter font:", error);
    }

    const fill = document.getElementById("loading-fill");
    const percentText = document.getElementById("loading-percent");

    if (fill) {
      fill.style.width = "100%";
    }

    if (percentText) {
      percentText.textContent = "100%";
    }

    this.scene.start("StartScene");

    // Give the gameplay scene a moment to start before removing the overlay.
    setTimeout(() => {
      document.getElementById("loading-screen")?.classList.add("hidden");
    }, 150);
  }
}
