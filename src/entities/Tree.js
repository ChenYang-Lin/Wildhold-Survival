import { TREE_STAGE } from "../data/treeStages.js";

export default class Tree extends Phaser.Physics.Arcade.Sprite {
  static FOOT_OFFSET_Y = -80;

  constructor(scene, x, y) {
    super(scene, x, y, "tree", "tree_mature");

    this.scene = scene;

    this.setOrigin(0.5, 0.5);

    this.scene.add.existing(this);
    this.scene.physics.add.existing(this, true);

    this.body.setSize(32, 32);
    this.body.setOffset(48, 160);

    // visual container.
    this.visual = scene.add.container(x, y + 80); // +80 -> moving the rotation pivot down to the tree trunk

    // visible tree inside the container.
    this.treeSprite = scene.add.image(0, -80, "tree", "tree_mature");
    this.treeSprite.setOrigin(0.5, 0.5);

    this.visual.add(this.treeSprite);

    this.isTransparent = false;

    this.alphaTween = null;
    this.shakeTween = null;
    this.fallTween = null;

    this.stage = TREE_STAGE.MATURE;
    this.isDying = false;

    this.setStage(TREE_STAGE.MATURE);

    this.setVisible(false);
    this.setDepth(this.body.bottom);
    this.visual.setDepth(this.depth);
  }

  setGridPosition(gridX, gridY) {
    this.gridX = gridX;
    this.gridY = gridY;
  }

  setStage(stage) {
    this.stage = stage;

    switch (stage) {
      case TREE_STAGE.SPROUT:
        this.hp = 0;
        this.maxHP = 0;
        this.body.enable = false;
        this.treeSprite.setFrame("tree_sprout");
        break;

      case TREE_STAGE.SAPLING:
        this.hp = 1;
        this.maxHP = 1;
        this.body.enable = true;
        this.treeSprite.setFrame("tree_sapling");
        break;

      case TREE_STAGE.YOUNG:
        this.hp = 3;
        this.maxHP = 3;
        this.body.enable = true;
        this.treeSprite.setFrame("tree_young");
        break;

      case TREE_STAGE.MATURE:
        this.hp = 5;
        this.maxHP = 5;
        this.body.enable = true;
        this.treeSprite.setFrame("tree_mature");
        break;
    }

    this.visual.setAngle(0);
    this.isDying = false;
  }

  takeDamage(amount) {
    if (this.stage === TREE_STAGE.SPROUT || this.isDying) return;

    this.hp -= amount;

    this.scene.damageTextSystem.showDamage(this.body.center.x, this.body.center.y, this.depth, amount, "#ffff44");

    if (this.hp <= 0) {
      this.die();
      return;
    }

    this.shake();
  }

  shake() {
    if (this.shakeTween) {
      this.scene.gameplayTweenManager.remove(this.shakeTween);
      this.shakeTween = null;
    }

    this.visual.setAngle(0);

    let tween;

    tween = this.scene.gameplayTweenManager.add({
      targets: this.visual,
      angle: 3,
      duration: 45,
      ease: "Sine.easeInOut",
      yoyo: true,
      repeat: 2,
      onComplete: () => {
        if (this.active && !this.isDying) {
          this.visual.setAngle(0);
        }

        if (this.shakeTween === tween) {
          this.shakeTween = null;
        }
      },
    });

    this.shakeTween = tween;
  }

  updateTransparency(player) {
    if (!this.active || this.isDying || !player?.body) return;

    const playerBody = player.body;

    // Horizontal overlap with the tree's visual canopy.
    const treeLeft = this.x - this.treeSprite.displayWidth / 2;
    const treeRight = this.x + this.treeSprite.displayWidth / 2;

    const overlapsHorizontally = playerBody.right > treeLeft && playerBody.left < treeRight;

    // The tree's visual top and trunk center.
    const treeTop = this.y - this.treeSprite.displayHeight / 2 + 32;
    const trunkY = this.body.center.y;

    // The player is behind the tree if their feet are
    // inside the tree's vertical area but above its trunk center.
    const isBehind = playerBody.bottom > treeTop && playerBody.bottom < trunkY;

    const shouldBeTransparent = overlapsHorizontally && isBehind;

    this.setTransparency(shouldBeTransparent);
  }

  setTransparency(transparent) {
    const targetAlpha = transparent ? 0.65 : 1;

    if (this.visual.alpha === targetAlpha) return;

    // Avoid restarting the fade every frame.
    if (this.isTransparent === transparent) return;

    this.isTransparent = transparent;

    // Stop only the previous alpha tween, not the shake rotation tween.
    if (this.alphaTween) {
      this.scene.gameplayTweenManager.remove(this.alphaTween);
      this.alphaTween = null;
    }

    let tween;

    tween = this.scene.gameplayTweenManager.add({
      targets: this.visual,
      alpha: targetAlpha,
      duration: 180,
      ease: "Sine.easeOut",
      onComplete: () => {
        if (this.alphaTween === tween) {
          this.alphaTween = null;
        }
      },
    });

    this.alphaTween = tween;
  }

  die() {
    if (this.isDying) return;

    this.isDying = true;

    const dropX = this.body.center.x;
    const dropY = this.body.center.y;

    let numOfDrops = 0;

    if (this.stage === TREE_STAGE.SAPLING) numOfDrops = 1;
    else if (this.stage === TREE_STAGE.YOUNG) numOfDrops = 3;
    else if (this.stage === TREE_STAGE.MATURE) numOfDrops = 5;

    this.scene.resourceManager.onTreeDestroyed(this);

    this.body.enable = false;

    // cancel tweens before creating fall tween
    if (this.shakeTween) {
      this.scene.gameplayTweenManager.remove(this.shakeTween);
      this.shakeTween = null;
    }

    if (this.alphaTween) {
      this.scene.gameplayTweenManager.remove(this.alphaTween);
      this.alphaTween = null;
    }

    this.visual.setAngle(0);

    const fallDirection = Math.random() < 0.5 ? -1 : 1;

    this.fallTween = this.scene.gameplayTweenManager.add({
      targets: this.visual,
      angle: fallDirection * 85,
      duration: 650,
      ease: "Cubic.easeIn",
      onComplete: () => {
        this.scene.mapManager.freeTile(this.gridX, this.gridY);

        for (let i = 0; i < numOfDrops; i++) {
          this.scene.resourceSystem.spawnDrop("wood", dropX + Phaser.Math.Between(-10, 10), dropY + Phaser.Math.Between(-6, 6), 1);
        }

        this.fallTween = null;
        this.destroy();
      },
    });
  }

  destroy(fromScene) {
    const manager = this.scene?.gameplayTweenManager;

    if (this.shakeTween) {
      manager?.remove(this.shakeTween);
      this.shakeTween = null;
    }

    if (this.alphaTween) {
      manager?.remove(this.alphaTween);
      this.alphaTween = null;
    }

    if (this.fallTween) {
      manager?.remove(this.fallTween);
      this.fallTween = null;
    }

    if (this.visual) {
      this.visual.destroy();
      this.visual = null;
      this.treeSprite = null;
    }

    super.destroy(fromScene);
  }
}
