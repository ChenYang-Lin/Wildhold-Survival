export default class InteractionSystem {
  constructor(scene) {
    this.scene = scene;
    this.currentTarget = null;
  }

  handleOverlap(player, sensor) {
    const chest = sensor.chest;

    if (!chest || !chest.active || chest.opened) return;

    // Avoid refreshing the UI if the target hasn't changed.
    if (this.currentTarget === chest) return;

    // If another target is already selected, prefer the closest one.
    if (this.currentTarget) {
      const currentDistance = Phaser.Math.Distance.Between(player.x, player.y, this.currentTarget.x, this.currentTarget.y);

      const newDistance = Phaser.Math.Distance.Between(player.x, player.y, chest.x, chest.y);

      if (newDistance >= currentDistance) return;
    }

    this.currentTarget = chest;

    this.scene.inputController.interactionButtonUI?.setTarget(chest);
  }

  update() {
    const input = this.scene.inputController.state;

    // Check whether the player has left the current interaction zone.
    if (this.currentTarget) {
      const chest = this.currentTarget;
      const sensor = chest.interactionZone;

      const stillOverlapping = chest.active && !chest.opened && sensor?.body?.enable && this.scene.physics.overlap(this.scene.player, sensor);

      if (!stillOverlapping) {
        this.clearTarget();
      }
    }

    // Process interaction input.
    if (input.interactionPressed && this.currentTarget) {
      const chest = this.currentTarget;

      if (this.scene.chestSystem.openChest(chest)) {
        this.clearTarget();
      }
    }
  }

  clearTarget() {
    this.currentTarget = null;

    this.scene.inputController.interactionButtonUI?.clearTarget();
  }
}
