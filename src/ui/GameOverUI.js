export default class GameOverUI {
  constructor(scene) {
    this.scene = scene;
    this.visible = false;

    this.container = scene.add.container(0, 0);
    this.container.setScrollFactor(0);
    this.container.setDepth(10000);

    // Dark background
    this.overlay = scene.add.rectangle(0, 0, 0, 0, 0x000000, 0.75);
    this.overlay.setOrigin(0.5);

    // Game over message
    this.messageText = scene.add.text(0, 0, "", {
      fontFamily: "Inter",
      fontSize: "32px",
      fontStyle: "bold",
      color: "#ffdfbd",
      align: "center",
      stroke: "#24150e",
      strokeThickness: 5,
    });
    this.messageText.setOrigin(0.5);

    // Restart button
    this.buttonGroup = scene.add.container(0, 0);

    const shadow = scene.add.rectangle(0, 5, 264, 80, 0x17130e);

    this.buttonFrame = scene.add.rectangle(0, 0, 260, 76, 0x51331f);
    this.buttonFrame.setStrokeStyle(4, 0x2b1b12);

    this.buttonFace = scene.add.rectangle(0, 0, 244, 60, 0x80512f);
    this.buttonFace.setStrokeStyle(2, 0xc49a5a);

    const highlight = scene.add.rectangle(0, -23, 220, 3, 0xb9854b);

    this.restartText = scene.add.text(0, 0, "RESTART", {
      fontFamily: "Inter",
      fontSize: "26px",
      fontStyle: "bold",
      color: "#fff0d2",
      stroke: "#382316",
      strokeThickness: 5,
    });
    this.restartText.setOrigin(0.5);

    this.buttonGroup.add([shadow, this.buttonFrame, this.buttonFace, highlight, this.restartText]);

    // Invisible interaction area (separate from the UI container)
    this.buttonHitArea = scene.add.zone(0, 0, 260, 76);

    this.buttonHitArea.setOrigin(0.5).setScrollFactor(0).setDepth(10001).setInteractive({ useHandCursor: true });

    this.buttonHitArea.on("pointerover", () => {
      this.buttonFace.setFillStyle(0x98663c);
    });

    this.buttonHitArea.on("pointerout", () => {
      this.buttonFace.setFillStyle(0x80512f);
    });

    this.buttonHitArea.on("pointerdown", () => {
      this.restartGame();
    });
    this.container.add([this.overlay, this.messageText, this.buttonGroup]);

    this.layout();

    scene.scale.on("resize", this.layout, this);

    scene.events.once("shutdown", () => {
      scene.scale.off("resize", this.layout, this);
    });

    this.container.setVisible(false);
    this.buttonHitArea.disableInteractive();
  }

  showGameOverScreen(message) {
    if (this.visible) return;

    this.visible = true;

    this.messageText.setText(message);
    this.layout();

    this.container.setVisible(true);
    this.buttonHitArea.setVisible(true);
    this.buttonHitArea.setInteractive({ useHandCursor: true });
  }

  layout() {
    const camera = this.scene.cameras.main;
    const width = camera.width;
    const height = camera.height;

    const centerX = camera.centerX;
    const centerY = camera.centerY;

    this.container.setPosition(centerX, centerY);

    this.overlay.setSize(width, height);

    this.messageText.setPosition(0, -height * 0.12);

    const buttonY = height * 0.1;

    this.buttonGroup.setPosition(0, buttonY);

    // The interaction zone is outside the container,
    // so use screen coordinates.
    this.buttonHitArea.setPosition(centerX, centerY + buttonY);
  }

  restartGame() {
    if (!this.visible) return;

    console.log("restart game");

    this.visible = false;
    this.buttonHitArea.disableInteractive();

    this.scene.scene.restart();
  }
}
