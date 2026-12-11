import Chest from "../entities/Chest.js";
import { chestLootTables } from "../data/chestLootTables.js";

export default class ChestSystem {
  constructor(scene) {
    this.scene = scene;
    this.mapManager = scene.mapManager;

    // Stores the interaction sensors belonging to all chests.
    this.scene.chestInteractionZones = scene.add.group();
  }

  openChest(chest) {
    if (!chest.open()) return false;

    const rewards = this.generateLoot(chest.zoneId);
    const result = this.giveRewards(rewards);

    this.scene.lootNotificationUI?.show(result.addedRewards);

    return true;
  }

  removeChest(chest) {
    const collisionTiles = this.getChestCollisionTiles(chest.gridX, chest.gridY);

    for (const tile of collisionTiles) {
      this.mapManager.freeTile(tile.gridX, tile.gridY);
    }

    this.scene.chests.remove(chest, false, false);
    chest.destroy();
  }

  spawnInitialChests() {
    const zones = this.mapManager.getChestZones();

    for (const zone of zones) {
      for (let i = 0; i < zone.maxChests; i++) {
        if (!this.spawnChest(zone)) break;
      }
    }
  }

  advanceDay() {
    const zones = this.mapManager.getChestZones();

    for (const zone of zones) {
      const current = this.getChestCountInZone(zone);
      const missing = Math.max(0, zone.maxChests - current);

      for (let i = 0; i < missing; i++) {
        if (Math.random() >= zone.spawnRate) continue;

        this.spawnChest(zone);
      }
    }
  }

  spawnChest(zone) {
    const maxAttempts = 20;

    for (let i = 0; i < maxAttempts; i++) {
      const point = this.mapManager.getRandomTileInZone(zone);

      // Validate both occupy tiles
      const collisionTiles = this.getChestCollisionTiles(point.gridX, point.gridY);

      const outsideZone = collisionTiles.some((tile) => tile.gridX >= zone.gridX + zone.gridWidth || tile.gridY >= zone.gridY + zone.gridHeight);

      const blocked = collisionTiles.some((tile) => this.mapManager.isTileBlocked(tile.gridX, tile.gridY));

      if (outsideZone || blocked) continue;

      // Create chest
      const { x, y } = this.mapManager.gridToWorld(point.gridX, point.gridY);

      const chest = new Chest(this.scene, x + 32, y + 32, zone.id, point.gridX, point.gridY);

      this.scene.chests.add(chest);
      for (const tile of collisionTiles) {
        this.mapManager.occupyTile(tile.gridX, tile.gridY);
      }

      return true;
    }

    return false;
  }

  getChestCountInZone(zone) {
    let count = 0;

    this.scene.chests.children.iterate((chest) => {
      if (chest.gridX >= zone.gridX && chest.gridX < zone.gridX + zone.gridWidth && chest.gridY >= zone.gridY && chest.gridY < zone.gridY + zone.gridHeight) {
        count++;
      }
    });

    return count;
  }

  getChestCollisionTiles(gridX, gridY) {
    return [
      { gridX, gridY: gridY + 1 },
      { gridX: gridX + 1, gridY: gridY + 1 },
    ];
  }

  generateLoot(zoneId) {
    const lootTable = chestLootTables[zoneId];

    if (!lootTable || lootTable.items.length === 0) {
      console.warn(`No loot table found for chest zone: ${zoneId}`);
      return [];
    }

    const inventory = this.scene.inventorySystem;

    // Remove equipment and blueprints the player already owns.
    const availableItems = lootTable.items.filter((item) => {
      if (item.type === "equipment") {
        return !inventory.ownsEquipment(item.itemId);
      }

      if (item.type === "blueprint") {
        const buildingId = item.itemId.replace("_blueprint", "");
        return !inventory.ownsBlueprint(buildingId);
      }

      // Resources can always drop.
      return true;
    });

    if (availableItems.length === 0) return [];

    const rewardCount = Phaser.Math.Between(lootTable.minRewards, lootTable.maxRewards);

    const rewards = [];

    // Select rewards using their weights.
    for (let i = 0; i < rewardCount && availableItems.length > 0; i++) {
      const totalWeight = availableItems.reduce((total, item) => total + item.weight, 0);

      if (totalWeight <= 0) break;

      let randomWeight = Math.random() * totalWeight;
      let selectedItem = null;

      for (const item of availableItems) {
        randomWeight -= item.weight;

        if (randomWeight < 0) {
          selectedItem = item;
          break;
        }
      }

      if (!selectedItem) break;

      rewards.push({
        itemId: selectedItem.itemId,
        type: selectedItem.type,
        amount: Phaser.Math.Between(selectedItem.min, selectedItem.max),
      });

      // Unique rewards cannot appear twice in the same chest.
      if (selectedItem.type === "equipment" || selectedItem.type === "blueprint") {
        const index = availableItems.indexOf(selectedItem);
        availableItems.splice(index, 1);
      }
    }

    return rewards;
  }

  giveRewards(rewards) {
    const inventory = this.scene.inventorySystem;
    const addedRewards = [];
    const failedRewards = [];

    for (const reward of rewards) {
      let success = false;

      if (reward.type === "equipment") {
        success = inventory.addEquipment(reward.itemId);
      } else if (reward.type === "blueprint") {
        const buildingId = reward.itemId.replace("_blueprint", "");
        success = inventory.unlockBlueprint(buildingId);
      } else if (reward.type === "resource") {
        success = inventory.addItem(reward.itemId, "resource", reward.amount);
      }

      if (success) {
        addedRewards.push(reward);
      } else {
        failedRewards.push(reward);
      }
    }

    return { addedRewards, failedRewards };
  }
}
