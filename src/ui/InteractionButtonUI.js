export default class InteractionButtonUI {
  constructor(scene) {
    this.scene = scene;

    this.button = scene.add.circle(0, 0, 43, 0x4c7845).setInteractive().setScrollFactor(0).setDepth(10000).setVisible(false);

    this.text = scene.add
      .text(0, 0, "OPEN", {
        fontSize: "16px",
        color: "#ffffff",
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(10001)
      .setVisible(false);

    this.button.isUI = true;

    this.setVisible(false);
    this.resetPosition();
  }

  setVisible(visible) {
    this.button.setVisible(visible);
    this.text.setVisible(visible);
  }

  resetPosition() {
    const w = this.scene.scale.width;
    const h = Math.min(this.scene.scale.height, window.innerHeight);

    // Left of the attack button.
    const x = w - 280;
    const y = h - 110;

    this.button.setPosition(x, y);
    this.text.setPosition(x, y);
  }

  destroy() {
    this.button.destroy();
    this.text.destroy();
  }
}
