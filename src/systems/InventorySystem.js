import { BUILDINGS } from "../data/buildings.js";

export default class InventorySystem {
  constructor(scene) {
    this.scene = scene;

    this.unlockedBlueprints = new Set(["wall", "tower", "campfire"]);

    // Starter equipment for testing.
    this.ownedEquipment = new Set(["wooden_sword", "bow", "steel_helmet", "steel_armor", "leather_boots"]);

    this.inventory = Array(20).fill(null);

    this.inventory[0] = { id: "wood", type: "resource", amount: 20 };
    this.inventory[1] = { id: "stone", type: "resource", amount: 20 };
    this.inventory[2] = { id: "apple", type: "resource", amount: 0 };

    // this.inventoryText = this.scene.add
    //   .text(scene.scale.width - 150, 20, "", {
    //     fontSize: "16px",
    //     fill: "#ffffff",
    //   })
    //   .setScrollFactor(0)
    //   .setDepth(10000);

    this.updateInventoryUI();
  }

  addItem(id, type, amount) {
    // Stack existing item.
    for (let slot of this.inventory) {
      if (slot && slot.id === id) {
        slot.amount += amount;

        if (type === "resource") {
          this.scene.questSystem.addResource(id, amount);
        }

        this.updateInventoryUI();
        return true;
      }
    }

    // Find empty slot.
    for (let i = 0; i < this.inventory.length; i++) {
      if (this.inventory[i] === null) {
        this.inventory[i] = {
          id,
          type,
          amount,
        };

        if (type === "resource") {
          this.scene.questSystem.addResource(id, amount);
        }

        this.updateInventoryUI();
        return true;
      }
    }

    return false;
  }

  removeItem(type, amount = 1) {
    for (let i = 0; i < this.inventory.length; i++) {
      const slot = this.inventory[i];

      if (slot && slot.type === type) {
        slot.amount -= amount;

        if (slot.amount <= 0) {
          this.inventory[i] = null;
        }

        this.updateInventoryUI();
        return true;
      }
    }
    return false;
  }

  ownsBlueprint(buildingId) {
    return this.unlockedBlueprints.has(buildingId);
  }

  unlockBlueprint(buildingId) {
    if (!BUILDINGS[buildingId] || this.ownsBlueprint(buildingId)) {
      return false;
    }

    this.unlockedBlueprints.add(buildingId);
    return true;
  }

  ownsEquipment(id) {
    return this.ownedEquipment.has(id);
  }

  addEquipment(id) {
    if (this.ownedEquipment.has(id)) return false;

    this.ownedEquipment.add(id);
    return true;
  }

  removeEquipment(id) {
    return this.ownedEquipment.delete(id);
  }

  getOwnedEquipment() {
    return [...this.ownedEquipment];
  }

  updateInventoryUI() {
    let text = "Inventory\n";

    this.inventory.forEach((slot, i) => {
      if (slot) {
        text += `[${i + 1}] ${slot.id}: ${slot.amount}\n`;
      } else {
        text += `[${i + 1}] Empty\n`;
      }
    });

    // this.inventoryText.setText(text);
  }

  hasResource(id, amount) {
    const item = this.inventory.find((i) => i?.id === id);

    if (!item) return false;

    return item.amount >= amount;
  }

  consumeResource(id, amount) {
    const item = this.inventory.find((i) => i?.id === id);

    if (!item) return false;

    if (item.amount < amount) {
      return false;
    }

    item.amount -= amount;

    if (item.amount <= 0) {
      const index = this.inventory.indexOf(item);
      this.inventory[index] = null;
    }

    this.updateInventoryUI();

    return true;
  }
}
