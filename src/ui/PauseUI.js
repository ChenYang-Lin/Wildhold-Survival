export default class PauseUI {
  constructor(scene) {
    this.scene = scene;
    this.visible = false;

    this.container = scene.add.container(0, 0);
    this.container.setScrollFactor(0);
    this.container.setDepth(15000);

    // Full-screen dark overlay.
    this.overlay = scene.add.rectangle(0, 0, 0, 0, 0x000000, 0.7);
    this.overlay.setInteractive();
    this.overlay.isUI = true;

    // Pause title.
    this.titleText = scene.add
      .text(0, 0, "PAUSED", {
        fontFamily: "Inter",
        fontSize: "32px",
        fontStyle: "bold",
        color: "#ffdfbd",
        stroke: "#24150e",
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    // Resume button.
    this.resumeGroup = scene.add.container(0, 0);

    const shadow = scene.add.rectangle(0, 5, 264, 80, 0x17130e);

    this.buttonFrame = scene.add.rectangle(0, 0, 260, 76, 0x51331f);
    this.buttonFrame.setStrokeStyle(4, 0x2b1b12);

    this.buttonFace = scene.add.rectangle(0, 0, 244, 60, 0x80512f);
    this.buttonFace.setStrokeStyle(2, 0xc49a5a);

    const highlight = scene.add.rectangle(0, -23, 220, 3, 0xb9854b);

    this.resumeText = scene.add
      .text(0, 0, "RESUME", {
        fontFamily: "Inter",
        fontSize: "26px",
        fontStyle: "bold",
        color: "#fff0d2",
        stroke: "#382316",
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    this.resumeGroup.add([shadow, this.buttonFrame, this.buttonFace, highlight, this.resumeText]);

    // Separate interaction zone.
    this.resumeHitArea = scene.add.zone(0, 0, 260, 76);
    this.resumeHitArea.setOrigin(0.5).setScrollFactor(0).setDepth(15001).setInteractive({ useHandCursor: true });

    this.resumeHitArea.isUI = true;

    this.resumeHitArea.on("pointerover", () => {
      this.buttonFace.setFillStyle(0x98663c);
    });

    this.resumeHitArea.on("pointerout", () => {
      this.buttonFace.setFillStyle(0x80512f);
    });

    this.resumeHitArea.on("pointerdown", (pointer, localX, localY, event) => {
      event.stopPropagation();
      this.hide();
    });

    this.container.add([this.overlay, this.titleText, this.resumeGroup]);

    this.layout();

    this.container.setVisible(false);
    this.resumeHitArea.setVisible(false);

    scene.scale.on("resize", this.layout, this);

    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }

  show() {
    if (this.visible || this.scene.gameStateManager.isGameOver()) return;

    // Don't open another menu during an existing pause.
    if (this.scene.gameStateManager.isPaused()) return;

    this.visible = true;

    this.scene.gameStateManager.pause("pause-menu");

    this.container.setVisible(true);
    this.resumeHitArea.setVisible(true);
  }

  hide() {
    if (!this.visible) return;

    this.visible = false;

    this.container.setVisible(false);
    this.resumeHitArea.setVisible(false);

    this.scene.gameStateManager.resume("pause-menu");
  }

  layout() {
    const camera = this.scene.cameras.main;
    const width = camera.width;
    const height = camera.height;

    const centerX = camera.centerX;
    const centerY = camera.centerY;

    this.container.setPosition(centerX, centerY);

    this.overlay.setSize(width, height);

    this.titleText.setPosition(0, -height * 0.12);

    const buttonY = height * 0.1;

    this.resumeGroup.setPosition(0, buttonY);
    this.resumeHitArea.setPosition(centerX, centerY + buttonY);
  }

  destroy() {
    this.scene.scale.off("resize", this.layout, this);

    this.resumeHitArea?.destroy();
    this.container?.destroy();
  }
}
