import { BUILDINGS } from "../data/buildings.js";
import { POTIONS } from "../data/potions.js";

export default class HotbarSystem {
  constructor(scene) {
    this.scene = scene;
  }

  getItems() {
    if (this.scene.dayNightSystem.isNight) {
      return ["healthPotion", "staminaPotion"];
    }

    const items = ["wall", "tower", "campfire"];

    if (this.scene.inventorySystem.ownsBlueprint("spike")) {
      items.push("spike");
    }

    return items;
  }

  getItemData(itemId) {
    return BUILDINGS[itemId] || POTIONS[itemId];
  }

  activateItem(itemId) {
    if (!itemId) return;

    const actionId = `hotbar.${itemId}`;

    console.log(
      "Hotbar action:",
      actionId,
      "tutorial active:",
      this.scene.tutorialSystem?.active,
      "current step:",
      this.scene.tutorialSystem?.getCurrentStep()?.id,
    );

    if (!this.scene.tutorialSystem?.isActionAllowed(actionId)) {
      console.log("Hotbar action blocked:", actionId);
      return;
    }

    if (BUILDINGS[itemId]) {
      const started = this.scene.placementSystem.start(itemId);

      if (started) {
        this.scene.tutorialSystem?.handleAction(actionId);
      }

      return;
    }

    if (POTIONS[itemId]) {
      this.scene.actionSystem.handlePotion(itemId);

      this.scene.tutorialSystem?.handleAction(actionId);
    }
  }
}
