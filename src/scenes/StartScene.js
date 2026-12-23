export default class StartScene extends Phaser.Scene {
  constructor() {
    super({ key: "StartScene" });
  }

  create() {
    // Title logo
    this.title = this.add.image(0, 0, "game_title");

    // Play Button
    this.buttonGroup = this.add.container(0, 0);

    // Shadow
    const shadow = this.add.rectangle(0, 5, 264, 80, 0x17130e);

    // Outer wooden frame
    this.buttonFrame = this.add.rectangle(0, 0, 260, 76, 0x51331f);
    this.buttonFrame.setStrokeStyle(4, 0x2b1b12);

    // Inner wooden surface
    this.buttonFace = this.add.rectangle(0, 0, 244, 60, 0x80512f);
    this.buttonFace.setStrokeStyle(2, 0xc49a5a);

    // Top wooden highlight
    const highlight = this.add.rectangle(0, -23, 220, 3, 0xb9854b);

    // Decorative nails
    const leftNail = this.add.circle(-116, 0, 4, 0xd1ad70);
    const rightNail = this.add.circle(116, 0, 4, 0xd1ad70);

    // Button text
    this.playText = this.add.text(0, 0, "PLAY", {
      fontFamily: "Inter",
      fontSize: "30px",
      fontStyle: "bold",
      color: "#fff0d2",
      stroke: "#382316",
      strokeThickness: 5,
    });

    this.playText.setOrigin(0.5);

    this.buttonGroup.add([shadow, this.buttonFrame, this.buttonFace, highlight, leftNail, rightNail, this.playText]);

    // Invisible interaction area
    this.buttonHitArea = this.add.zone(0, 0, 260, 76);
    this.buttonHitArea.setInteractive({ useHandCursor: true });

    this.buttonHitArea.on("pointerover", () => {
      this.buttonFace.setFillStyle(0x98663c);
    });

    this.buttonHitArea.on("pointerout", () => {
      this.buttonFace.setFillStyle(0x80512f);
    });

    this.buttonHitArea.on("pointerdown", () => {
      this.startGame();
    });

    // Initial layout
    this.layout();

    // Responsive layout
    this.scale.on("resize", this.layout, this);

    this.events.once("shutdown", () => {
      this.scale.off("resize", this.layout, this);
    });
  }

  layout() {
    const width = this.scale.width;
    const height = this.scale.height;

    // Title logo
    const isMobileLandscape = height <= 500;

    const titleWidth = isMobileLandscape ? Math.min(width * 0.55, 500) : Math.min(width * 0.75, 760);

    const titleHeight = titleWidth / (1689 / 540);

    this.title.setDisplaySize(titleWidth, titleHeight);
    this.title.setPosition(width / 2, height * 0.38);

    // Play button
    const buttonY = height * 0.72;

    this.buttonGroup.setPosition(width / 2, buttonY);
    this.buttonHitArea.setPosition(width / 2, buttonY);
  }

  startGame() {
    this.scene.start("GameScene");
  }
}
