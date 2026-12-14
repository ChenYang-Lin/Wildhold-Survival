export default class InteractionButtonUI {
  constructor(scene, mode) {
    this.scene = scene;
    this.mode = mode;

    const isMobile = mode === "mobile";

    // Main interaction background.
    this.button = scene.add
      .rectangle(0, 0, isMobile ? 145 : 270, isMobile ? 48 : 60, 0x1d2b22, 0.96)
      .setStrokeStyle(2, 0x83a96b)
      .setScrollFactor(0)
      .setDepth(10000);

    this.button.isUI = true;

    if (isMobile) {
      this.button.setInteractive();
    }

    // Target icon.
    this.icon = scene.add
      .image(0, 0, "chest", "chest_0")
      .setDisplaySize(isMobile ? 24 : 32, isMobile ? 24 : 32)
      .setScrollFactor(0)
      .setDepth(10001);

    // PC keyboard keycap.
    if (!isMobile) {
      this.keyBackground = scene.add.rectangle(0, 0, 34, 34, 0x344b38, 1).setStrokeStyle(1, 0xa5c58d).setScrollFactor(0).setDepth(10001);

      this.keyText = scene.add
        .text(0, 0, "E", {
          fontSize: "18px",
          color: "#ffffff",
          fontStyle: "bold",
        })
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setDepth(10002);
    }

    // Action label.
    this.text = scene.add
      .text(0, 0, "", {
        fontSize: isMobile ? "15px" : "17px",
        color: "#ffffff",
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(10002)
      .setResolution(2);

    this.setVisible(false);
    this.resetPosition();
  }

  setTarget(target) {
    const icon = target.interactionIcon ?? {
      texture: "chest",
      frame: "chest_0",
    };

    this.icon.setTexture(icon.texture, icon.frame);

    const label = target.interactionLabel ?? "INTERACT";
    this.text.setText(label);

    this.setVisible(true);
  }

  clearTarget() {
    this.setVisible(false);
  }

  setVisible(visible) {
    this.button.setVisible(visible);
    this.icon.setVisible(visible);
    this.text.setVisible(visible);

    this.keyBackground?.setVisible(visible);
    this.keyText?.setVisible(visible);
  }

  resetPosition() {
    const width = this.scene.scale.width;
    const height = Math.min(this.scene.scale.height, window.innerHeight);

    if (this.mode === "mobile") {
      const hotbar = this.scene.hotbarUI;

      if (hotbar) {
        const hotbarTop = hotbar.getY() - hotbar.getDockHeight() / 2;

        const x = hotbar.getCenterX();
        const y = hotbarTop - 40;

        this.button.setPosition(x, y);
        this.icon.setPosition(Math.round(x - 42), Math.round(y));
        this.text.setPosition(Math.round(x + 17), Math.round(y));
      } else {
        // Fallback during initial UI creation.
        const x = width / 2;
        const y = height - 150;

        this.button.setPosition(x, y);
        this.icon.setPosition(Math.round(x - 42), Math.round(y));
        this.text.setPosition(Math.round(x + 17), Math.round(y));
      }
    } else {
      // PC: keep the existing top-center position.
      const x = width / 2;
      const y = 85;

      this.button.setPosition(x, y);
      this.icon.setPosition(x - 95, y);
      this.keyBackground.setPosition(x - 35, y);
      this.keyText.setPosition(x - 35, y);
      this.text.setPosition(x + 65, y);
    }
  }

  destroy() {
    this.button?.destroy();
    this.icon?.destroy();
    this.text?.destroy();

    this.keyBackground?.destroy();
    this.keyText?.destroy();
  }
}
