export default class Chest extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, zoneId, gridX, gridY) {
    super(scene, x, y, "chest", "chest_0");

    this.scene = scene;
    this.zoneId = zoneId;
    this.gridX = gridX;
    this.gridY = gridY;

    this.opened = false;

    this.removeTimer = null;

    this.interactionLabel = "OPEN";

    this.interactionLabel = "OPEN CHEST";
    this.interactionIcon = {
      texture: "chest",
      frame: "chest_0",
    };

    scene.add.existing(this);
    scene.physics.add.existing(this, true);

    // Physical collision: only the bottom half of the chest.
    this.body.setSize(64, 32);
    this.body.setOffset(0, 32);

    // Interaction sensor: a separate circular detection area.
    this.interactionZone = scene.add.zone(x, y, 96, 64);
    scene.physics.add.existing(this.interactionZone, true);

    this.interactionZone.body.setCircle(48);
    this.interactionZone.chest = this;

    // Register this sensor so GameScene can detect overlaps.
    scene.chestInteractionZones.add(this.interactionZone);

    this.setDepth(y);
  }

  open() {
    if (this.opened) return false;

    this.opened = true;

    // Prevent further interactions with this chest.
    this.interactionZone.body.enable = false;

    this.play("chest_open");

    this.once("animationcomplete", () => {
      this.removeTimer = this.scene.gameplayTimerManager.delayedCall(3000, () => {
        this.removeTimer = null;

        if (this.active) {
          this.scene.chestSystem.removeChest(this);
        }
      });
    });

    return true;
  }

  destroy(fromScene) {
    if (this.removeTimer) {
      this.scene.gameplayTimerManager.remove(this.removeTimer);
      this.removeTimer = null;
    }

    if (this.interactionZone) {
      this.scene.chestInteractionZones.remove(this.interactionZone, false, false);

      this.interactionZone.destroy();
      this.interactionZone = null;
    }

    super.destroy(fromScene);
  }
}
