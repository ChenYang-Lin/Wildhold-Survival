import { BUILDINGS } from "../data/buildings.js";
import { HUD_CONFIG } from "../data/hudConfig.js";
import { POTIONS } from "../data/potions.js";
import { RESOURCES } from "../data/resources.js";

export default class HotbarUI {
  constructor(scene) {
    this.scene = scene;

    this.dock = this.scene.add.graphics().setScrollFactor(0).setDepth(9990);

    this.dockHighlight = this.scene.add.graphics().setScrollFactor(0).setDepth(9991);

    this.isMobile = scene.sys.game.device.input.touch;

    this.config = this.isMobile ? HUD_CONFIG.mobile : HUD_CONFIG.desktop;

    this.panelWidth = this.config.panelWidth;
    this.panelHeight = this.config.panelHeight;

    this.slotWidth = this.config.slotWidth;
    this.slotHeight = this.config.slotHeight;

    this.slotSpacing = this.config.slotSpacing;

    this.panelPadding = this.config.panelPadding;
    this.viewportPadding = this.config.viewportPadding;

    this.slots = [];

    //
    this.viewportLeft = 0;
    this.viewportRight = 0;
    this.viewportWidth = 0;

    // HotBar scroll
    this.scrollOffset = 0;

    this.hotbarPointerId = null;
    this.hotbarDragStartX = 0;
    this.hotbarStartScrollOffset = 0;
    this.hotbarDragging = false;

    this.hotbarDragThreshold = 8;

    this.viewportMask = this.scene.make
      .graphics({
        x: 0,
        y: 0,
        add: false,
      })
      .setScrollFactor(0);

    this.resetUIPosition();
    this.setupDragScrolling();
    this.refresh();
  }

  createSlot() {
    const shadow = this.scene.add
      .rectangle(0, 4, this.slotWidth + 4, this.slotHeight + 4, 0x000000, 0.45)
      .setScrollFactor(0)
      .setDepth(9999);

    const costBackground = this.scene.add.rectangle(0, 0, 50, 16, 0x000000, 0.35).setScrollFactor(0).setDepth(10002);

    const background = this.scene.add.rectangle(0, 0, this.slotWidth, this.slotHeight, 0x252525).setScrollFactor(0).setDepth(10000).setInteractive({
      useHandCursor: true,
    });

    background.isUI = true;

    const iconFrame = this.scene.add.rectangle(0, 0, 40, 40, 0x15191e, 0.9).setStrokeStyle(1, 0x454c55, 0.9).setScrollFactor(0).setDepth(10001);

    const nameText = this.scene.add
      .text(0, 0, "", {
        fontSize: "12px",
        fontFamily: "Arial, sans-serif",
        fontStyle: "bold",
        color: "#ffffff",
        align: "center",
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(10003)
      .setResolution(2);

    const icon = this.scene.add.image(0, 0, "").setScrollFactor(0).setDepth(10001);

    const resourceCosts = [];

    const slot = {
      shadow,
      background,
      iconFrame,
      nameText,
      icon,
      costBackground,
      resourceCosts,

      width: this.slotWidth,

      costTotalWidth: 0,
      costHeight: 16,

      itemIndex: -1,
      itemId: null,
    };

    this.applyViewportMask(slot);

    return slot;
  }

  getDockHeight() {
    return this.panelHeight;
  }

  getItemWidth() {
    return this.slotWidth;
  }

  getContentWidth() {
    if (this.slots.length === 0) {
      return 0;
    }

    let width = 0;
    let activeSlotCount = 0;

    for (const slot of this.slots) {
      if (slot.itemIndex === -1) continue;

      if (activeSlotCount > 0) {
        width += this.slotSpacing;
      }

      width += slot.width;
      activeSlotCount++;
    }

    return width;
  }

  getMaxScrollOffset() {
    return Math.max(0, this.getContentWidth() - this.viewportWidth);
  }

  clampScrollOffset() {
    this.scrollOffset = Phaser.Math.Clamp(this.scrollOffset, 0, this.getMaxScrollOffset());
  }

  getSlotAtPointer(pointer) {
    for (const slot of this.slots) {
      if (!slot.background.visible) continue;
      if (slot.itemIndex === -1) continue;

      const bounds = slot.background.getBounds();

      if (bounds.contains(pointer.x, pointer.y)) {
        return slot;
      }
    }

    return null;
  }

  setupDragScrolling() {
    this.scene.input.on("pointerdown", (pointer) => {
      if (!this.isPointerInViewport(pointer)) return;

      this.hotbarPointerId = pointer.id;
      this.hotbarDragStartX = pointer.x;
      this.hotbarStartScrollOffset = this.scrollOffset;
      this.hotbarDragging = false;
    });

    this.scene.input.on("pointermove", (pointer) => {
      if (pointer.id !== this.hotbarPointerId) return;

      const dx = pointer.x - this.hotbarDragStartX;

      if (!this.hotbarDragging) {
        if (Math.abs(dx) < this.hotbarDragThreshold) {
          return;
        }

        this.hotbarDragging = true;
      }

      this.scrollOffset = this.hotbarStartScrollOffset - dx;
      this.clampScrollOffset();
      this.layoutSlots();
    });

    this.scene.input.on("pointerup", (pointer) => {
      if (pointer.id !== this.hotbarPointerId) return;

      if (!this.hotbarDragging) {
        const slot = this.getSlotAtPointer(pointer);

        if (slot && slot.itemIndex !== -1 && slot.itemId) {
          this.playSlotPress(slot);
          this.scene.hotbarSystem.activateItem(slot.itemId);
        }
      }

      this.hotbarPointerId = null;
      this.hotbarDragging = false;
    });
  }

  isPointerInViewport(pointer) {
    const y = this.getY();

    const top = y - this.panelHeight / 2;
    const bottom = y + this.panelHeight / 2;

    return pointer.x >= this.viewportLeft && pointer.x <= this.viewportRight && pointer.y >= top && pointer.y <= bottom;
  }

  playSlotPress(slot) {
    this.scene.tweens.killTweensOf(slot.background);
    this.scene.tweens.killTweensOf(slot.iconFrame);
    this.scene.tweens.killTweensOf(slot.icon);

    slot.background.setScale(1);
    slot.iconFrame.setScale(1);
    slot.icon.setScale(slot.icon.scaleX, slot.icon.scaleY);

    this.scene.tweens.add({
      targets: [slot.background, slot.iconFrame, slot.icon],
      scaleX: 0.94,
      scaleY: 0.94,
      duration: 60,
      yoyo: true,
      ease: "Quad.easeOut",
    });
  }

  prepareResourceCosts(slot, cost) {
    const resources = Object.entries(cost);

    while (slot.resourceCosts.length < resources.length) {
      slot.resourceCosts.push(this.createResourceCost());
    }

    const entries = [];

    for (let i = 0; i < resources.length; i++) {
      const [resourceId, requiredAmount] = resources[i];

      const resourceData = RESOURCES[resourceId];

      if (!resourceData) {
        continue;
      }

      const inventoryItem = this.scene.inventorySystem.inventory.find((item) => item?.id === resourceId);

      const currentAmount = inventoryItem?.amount ?? 0;

      const entry = slot.resourceCosts[i];

      const canAfford = currentAmount >= requiredAmount;

      entry.icon.setTexture(resourceData.icon).setDisplaySize(12, 12).setVisible(true);

      entry.text
        .setText(`${requiredAmount}`)
        .setColor(canAfford ? "#ffffff" : "#ff5555")
        .setVisible(true);

      entries.push({
        entry,
        textWidth: entry.text.width,
      });
    }

    for (let i = resources.length; i < slot.resourceCosts.length; i++) {
      slot.resourceCosts[i].icon.setVisible(false);
      slot.resourceCosts[i].text.setVisible(false);
    }

    if (entries.length === 0) {
      slot.costBackground.setVisible(false);
      slot.costTotalWidth = 0;
      return 0;
    }

    const iconSize = 12;
    const gap = 2;
    const spacing = 6;
    const padding = 8;

    let contentWidth = 0;

    for (const item of entries) {
      contentWidth += iconSize + gap + item.textWidth;
    }

    contentWidth += spacing * (entries.length - 1);

    const costWidth = contentWidth + padding;

    slot.costTotalWidth = costWidth;
    slot.costHeight = 16;

    slot.costBackground.setSize(Math.max(costWidth, 38), 16).setVisible(true);

    return costWidth;
  }

  removeSlot(slot) {
    slot.shadow.destroy();
    slot.background.destroy();
    slot.iconFrame.destroy();
    slot.nameText.destroy();
    slot.icon.destroy();
    slot.costBackground.destroy();

    for (const entry of slot.resourceCosts) {
      entry.icon.destroy();
      entry.text.destroy();
    }
  }

  refresh() {
    const items = this.scene.hotbarSystem.getItems();

    while (this.slots.length > items.length) {
      const slot = this.slots.pop();

      this.removeSlot(slot);
    }

    while (this.slots.length < items.length) {
      this.slots.push(this.createSlot());
    }

    // Determine each slot's width
    for (let slotIndex = 0; slotIndex < items.length; slotIndex++) {
      const slot = this.slots[slotIndex];

      slot.itemIndex = slotIndex;
      slot.itemId = items[slotIndex];

      const itemData = this.scene.hotbarSystem.getItemData(slot.itemId);

      // Always reset to the base width first.
      slot.width = this.slotWidth;

      // Measure item name
      const itemName = itemData?.name ?? "";

      slot.nameText
        .setFontSize(this.isMobile ? "12px" : "10px")
        .setText(itemName)
        .setResolution(2);

      const nameWidth = slot.nameText.width;

      // Add horizontal padding around the name.
      const requiredNameWidth = nameWidth + 12;

      let requiredWidth = Math.max(this.slotWidth, requiredNameWidth);

      if (itemData?.cost) {
        const costWidth = this.prepareResourceCosts(slot, itemData.cost);

        requiredWidth = Math.max(requiredWidth, costWidth + 12);
      }

      slot.width = requiredWidth;
    }

    this.layoutSlots();
  }

  updateResourceCosts(slot, cost, x, y) {
    const resources = Object.entries(cost);

    while (slot.resourceCosts.length < resources.length) {
      slot.resourceCosts.push(this.createResourceCost());
    }

    const entries = [];

    for (let i = 0; i < resources.length; i++) {
      const [resourceId, requiredAmount] = resources[i];

      const resourceData = RESOURCES[resourceId];

      if (!resourceData) {
        continue;
      }

      const inventoryItem = this.scene.inventorySystem.inventory.find((item) => item?.id === resourceId);

      const currentAmount = inventoryItem?.amount ?? 0;

      const entry = slot.resourceCosts[i];

      const canAfford = currentAmount >= requiredAmount;

      entry.icon.setTexture(resourceData.icon).setDisplaySize(12, 12).setVisible(true);

      entry.text
        .setText(`${requiredAmount}`)
        .setColor(canAfford ? "#ffffff" : "#ff5555")
        .setVisible(true);

      entries.push({
        entry,
        textWidth: entry.text.width,
      });
    }

    for (let i = resources.length; i < slot.resourceCosts.length; i++) {
      slot.resourceCosts[i].icon.setVisible(false);
      slot.resourceCosts[i].text.setVisible(false);
    }

    if (entries.length === 0) {
      slot.costBackground.setVisible(false);
      slot.costTotalWidth = 0;
      return 0;
    }

    const iconSize = 12;
    const gap = 2;
    const spacing = 6;
    const padding = 8;

    let contentWidth = 0;

    for (const item of entries) {
      contentWidth += iconSize + gap + item.textWidth;
    }

    contentWidth += spacing * (entries.length - 1);

    const costWidth = contentWidth + padding;

    slot.costTotalWidth = costWidth;
    slot.costHeight = 16;

    slot.costBackground.setSize(Math.max(costWidth, 38), 16).setPosition(x, y).setVisible(true);

    let currentX = x - contentWidth / 2;

    for (const item of entries) {
      const { entry, textWidth } = item;

      entry.icon.setPosition(currentX + iconSize / 2, y);

      entry.text.setPosition(currentX + iconSize + gap, y);

      currentX += iconSize + gap + textWidth + spacing;
    }

    return costWidth;
  }

  getCenterX() {
    return this.scene.scale.width / 2;
  }

  getY() {
    return this.scene.scale.height - (this.isMobile ? 60 : 90);
  }

  createResourceCost() {
    const icon = this.scene.add.image(0, 0, "").setScrollFactor(0).setDepth(10002);

    const text = this.scene.add
      .text(0, 0, "", {
        fontFamily: "Arial",
        fontSize: "11px",
        color: "#ffffff",
        shadow: {
          offsetX: 1,
          offsetY: 1,
          color: "#000000",
          blur: 0,
          stroke: true,
          fill: true,
        },
      })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(10002);

    const mask = this.viewportMask.createGeometryMask();

    icon.setMask(mask);
    text.setMask(mask);

    return {
      icon,
      text,
    };
  }

  setSlotIcon(slot, itemData, x, y) {
    if (!itemData) {
      slot.icon.setVisible(false);
      return;
    }

    const maxIconWidth = 28;
    const maxIconHeight = 28;

    const scale = Math.min(maxIconWidth / itemData.spriteWidth, maxIconHeight / itemData.spriteHeight);

    slot.icon
      .setTexture(itemData.icon)
      .setPosition(x, y + 2)
      .setScale(scale)
      .setVisible(true);
  }

  layoutSlots() {
    this.clampScrollOffset();

    const contentWidth = this.getContentWidth();
    const y = this.getY();

    let currentX;

    if (contentWidth <= this.viewportWidth) {
      currentX = this.viewportLeft + (this.viewportWidth - contentWidth) / 2;
    } else {
      currentX = this.viewportLeft - this.scrollOffset;
    }

    for (const slot of this.slots) {
      if (slot.itemIndex === -1) {
        continue;
      }

      const width = slot.width;
      const height = this.slotHeight;
      const x = currentX + width / 2;

      slot.background.setPosition(x, y).setSize(width, height).setVisible(true);

      slot.iconFrame
        .setPosition(x, y + 2)
        .setSize(36, 36)
        .setVisible(true);

      slot.shadow
        .setPosition(x, y + 3)
        .setSize(width + 4, height + 4)
        .setVisible(true);

      slot.nameText.setPosition(Math.round(x), Math.round(y - height / 2 + 12));

      // Restore item icon rendering
      const itemData = this.scene.hotbarSystem.getItemData(slot.itemId);

      this.setSlotIcon(slot, itemData, x, y);

      // Reposition existing resource-cost UI
      if (slot.costBackground.visible) {
        const costY = y + height / 2 - 9;

        slot.costBackground.setPosition(x, costY);

        const contentWidth = slot.costTotalWidth - 8;
        let costX = x - contentWidth / 2;

        const iconSize = 12;
        const gap = 2;
        const spacing = 6;

        for (const resourceCost of slot.resourceCosts) {
          if (!resourceCost.icon.visible && !resourceCost.text.visible) {
            continue;
          }

          const textWidth = resourceCost.text.width;

          resourceCost.icon.setPosition(costX + iconSize / 2, costY);

          resourceCost.text.setPosition(costX + iconSize + gap, costY);

          costX += iconSize + gap + textWidth + spacing;
        }
      }

      currentX += width + this.slotSpacing;
    }
  }

  applyViewportMask(slot) {
    const mask = this.viewportMask.createGeometryMask();

    slot.shadow.setMask(mask);
    slot.background.setMask(mask);
    slot.iconFrame.setMask(mask);
    slot.nameText.setMask(mask);
    slot.icon.setMask(mask);
    slot.costBackground.setMask(mask);

    for (const entry of slot.resourceCosts) {
      entry.icon.setMask(mask);
      entry.text.setMask(mask);
    }
  }

  updateViewportMask() {
    this.viewportMask.clear();

    this.viewportMask.fillStyle(0xffffff);

    const y = this.getY();

    this.viewportMask.fillRect(this.viewportLeft, y - this.panelHeight / 2, this.viewportWidth, this.panelHeight);
  }

  updateDock() {
    const centerX = this.getCenterX();
    const y = this.getY();

    const leftEdge = centerX - this.panelWidth / 2;

    const rightEdge = centerX + this.panelWidth / 2;

    const width = this.panelWidth;
    const height = this.panelHeight;

    this.dock.clear();

    this.dock.fillStyle(0x11161b, 0.5).fillRoundedRect(leftEdge, y - height / 2, width, height, 18);

    this.dock.lineStyle(1, 0x4a5159, 0.9).strokeRoundedRect(leftEdge, y - height / 2, width, height, 18);

    this.dockHighlight.clear();

    this.dockHighlight.lineStyle(1, 0x242a31, 0.5).strokeRoundedRect(leftEdge + 3, y - height / 2 + 3, width - 6, height - 6, 15);
  }

  resetUIPosition() {
    const centerX = this.getCenterX();

    const y = this.getY();

    const panelLeft = centerX - this.panelWidth / 2;
    const panelRight = centerX + this.panelWidth / 2;

    this.viewportLeft = panelLeft + this.panelPadding;
    this.viewportRight = panelRight - this.panelPadding;

    this.viewportWidth = Math.max(0, this.viewportRight - this.viewportLeft);

    this.updateViewportMask();
    this.updateDock();
    this.layoutSlots();
  }
}
