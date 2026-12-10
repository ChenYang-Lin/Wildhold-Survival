import { BUILDINGS } from "../data/buildings.js";
import { RESOURCES } from "../data/resources.js";
import { EQUIPMENT } from "../data/equipment.js";

export default class LootNotificationUI {
  constructor(scene) {
    this.scene = scene;

    this.panelWidth = 320;
    this.panelHeight = 112;

    this.itemWidth = 72;
    this.itemGap = 8;

    this.items = [];
    this.currentRewards = [];

    this.container = scene.add.container(0, 0);
    this.container.setScrollFactor(0);
    this.container.setDepth(12000);
    this.container.setVisible(false);

    this.background = scene.add.rectangle(0, 0, this.panelWidth, this.panelHeight, 0x1d2b22, 0.96).setStrokeStyle(2, 0x83a96b);

    this.title = scene.add
      .text(0, -43, "CHEST REWARDS", {
        fontSize: "16px",
        color: "#d9edc8",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    this.container.add([this.background, this.title]);

    this.hideEvent = null;
    this.tween = null;

    this.resetPosition();

    scene.scale.on("resize", this.resetPosition, this);
    scene.events.once("shutdown", this.destroy, this);
  }

  show(rewards) {
    if (!rewards || rewards.length === 0) return;

    this.currentRewards = this.formatRewards(rewards);

    if (this.currentRewards.length === 0) return;

    this.hideEvent?.remove();
    this.hideEvent = null;

    this.tween?.stop();
    this.tween = null;

    this.clearItems();
    this.createItems();

    this.resetPosition();

    this.container.setVisible(true);
    this.container.setAlpha(0);

    const targetY = this.getTargetY();

    this.container.setY(targetY - 12);

    this.tween = this.scene.tweens.add({
      targets: this.container,
      alpha: 1,
      y: targetY,
      duration: 250,
      ease: "Quad.easeOut",
      onComplete: () => {
        this.hideEvent = this.scene.time.delayedCall(2200, () => {
          this.hide();
        });
      },
    });
  }

  formatRewards(rewards) {
    const resourceAmounts = new Map();
    const blueprintRewards = [];
    const equipmentRewards = [];

    for (const reward of rewards) {
      const { itemId, amount, type } = reward;

      // Equipment
      if (type === "equipment") {
        const equipment = EQUIPMENT[itemId];

        if (!equipment) continue;

        equipmentRewards.push({
          id: itemId,
          name: equipment.name,
          icon: equipment.icon,
          isEquipment: true,
        });

        continue;
      }

      // Blueprints
      if (type === "blueprint") {
        const buildingId = itemId.replace("_blueprint", "");
        const building = BUILDINGS[buildingId];

        if (!building) continue;

        blueprintRewards.push({
          id: buildingId,
          name: building.name,
          icon: building.icon,
          spriteWidth: building.spriteWidth,
          spriteHeight: building.spriteHeight,
          isBlueprint: true,
        });

        continue;
      }

      // Resources
      if (type === "resource") {
        const resource = RESOURCES[itemId];

        if (!resource) continue;

        const currentAmount = resourceAmounts.get(itemId) ?? 0;
        resourceAmounts.set(itemId, currentAmount + amount);
      }
    }

    const resourceRewards = [...resourceAmounts.entries()].map(([itemId, amount]) => {
      const resource = RESOURCES[itemId];

      return {
        id: itemId,
        name: resource.name,
        icon: resource.icon,
        spriteWidth: resource.spriteWidth,
        spriteHeight: resource.spriteHeight,
        amount,
      };
    });

    return [...resourceRewards, ...blueprintRewards, ...equipmentRewards];
  }

  createItems() {
    const count = this.currentRewards.length;

    const availableWidth = Math.max(160, this.scene.scale.width - 24);
    const maxPanelWidth = Math.min(360, availableWidth);

    this.itemWidth = Math.min(72, (maxPanelWidth - 28 - this.itemGap * (count - 1)) / count);

    const contentWidth = count * this.itemWidth + (count - 1) * this.itemGap;

    this.panelWidth = Math.max(180, contentWidth + 28);

    this.background.setSize(this.panelWidth, this.panelHeight);

    const startX = -contentWidth / 2 + this.itemWidth / 2;

    this.currentRewards.forEach((reward, index) => {
      const x = startX + index * (this.itemWidth + this.itemGap);

      const isBlueprint = reward.isBlueprint;
      const isEquipment = reward.isEquipment;
      const isSpecial = isBlueprint || isEquipment;

      const cardColor = isBlueprint ? 0x49402a : isEquipment ? 0x343653 : 0x304335;

      const borderColor = isBlueprint ? 0xe9c46a : isEquipment ? 0x9b9bd1 : 0x526d4e;

      const card = this.scene.add.rectangle(x, 10, this.itemWidth, 76, cardColor, 0.85).setStrokeStyle(1, borderColor);

      const icon = isEquipment ? this.scene.add.image(x, -2, "equipment", reward.icon) : this.scene.add.image(x, -2, reward.icon);

      icon.setOrigin(0.5);

      const spriteWidth = reward.spriteWidth || 32;
      const spriteHeight = reward.spriteHeight || 32;

      const scale = Math.min(36 / spriteWidth, 36 / spriteHeight);

      icon.setScale(scale);

      const amountText = this.scene.add
        .text(x, 23, isSpecial ? "NEW!" : `×${reward.amount}`, {
          fontSize: "14px",
          fontStyle: "bold",
          color: isBlueprint || isEquipment ? "#e9c46a" : "#ffffff",
          stroke: "#000000",
          strokeThickness: 2,
        })
        .setOrigin(0.5);

      const nameText = this.scene.add
        .text(x, 42, reward.name, {
          fontSize: "10px",
          color: isSpecial ? "#e9c46a" : "#d9edc8",
          fontStyle: "bold",
        })
        .setOrigin(0.5);

      this.container.add([card, icon, amountText, nameText]);

      this.items.push(card, icon, amountText, nameText);
    });
  }

  clearItems() {
    for (const item of this.items) {
      item.destroy();
    }

    this.items = [];
  }

  getTargetY() {
    return this.panelHeight / 2 + 16;
  }

  resetPosition() {
    if (!this.container) return;

    this.container.setPosition(this.scene.scale.width / 2, this.getTargetY());
  }

  hide() {
    this.hideEvent = null;

    this.tween?.stop();

    const targetY = this.getTargetY();

    this.tween = this.scene.tweens.add({
      targets: this.container,
      alpha: 0,
      y: targetY - 8,
      duration: 300,
      ease: "Quad.easeIn",
      onComplete: () => {
        this.container.setVisible(false);
      },
    });
  }

  destroy() {
    this.hideEvent?.remove();
    this.tween?.stop();

    this.scene.scale.off("resize", this.resetPosition, this);

    this.container?.destroy(true);
  }
}
