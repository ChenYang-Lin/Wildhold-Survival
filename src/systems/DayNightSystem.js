export default class DayNightSystem {
  constructor(scene) {
    this.scene = scene;

    this.started = false; // Start day/night system after the player comepleted Beginner Tutorial.

    this.day = 1;

    this.isNight = false;

    this.dayDuration = 12000;
    this.nightDuration = 60000;
    // this.dayDuration = 10000;
    // this.nightDuration = 10000;

    this.dayNightText = scene.add.text(250, 20, "", { fontSize: "18px", color: "#ffffff" }).setScrollFactor(0).setDepth(10000); // prettier-ignore
  }

  startCycle() {
    if (this.started) return;

    this.started = true;
    this.isNight = false;
    this.timer = this.dayDuration;

    console.log("Day/night cycle started");
  }

  startNight() {
    this.isNight = true;

    this.scene.buildingInteractionSystem?.disableManagement();

    this.scene.hotbarUI.refresh();

    this.timer = this.nightDuration;

    this.scene.tweens.add({
      targets: this.scene.lightingSystem,
      darknessAlpha: 0.85,
      visionRadius: 200,
      glowAlpha: 0.3,
      duration: 1000,
      ease: "Sine.easeInOut",
    });

    this.scene.gameStateManager.pause();

    this.scene.overlayMessageUI.show(`Night ${this.day}`, "Protect your tent.\nSurvive the night.");

    this.scene.time.delayedCall(3000, () => {
      this.scene.overlayMessageUI.hide();
      this.scene.gameStateManager.resume();
      this.scene.waveManager.startWave();
    });

    this.scene.resourceManager.advanceDay();
    console.log("Night started");
  }

  startDay() {
    this.isNight = false;
    this.scene.hotbarUI.refresh();

    this.day++;
    this.timer = this.dayDuration;

    this.scene.tweens.add({
      targets: this.scene.lightingSystem,
      darknessAlpha: 0,
      visionRadius: 1000,
      glowAlpha: 0,
      duration: 1000,
      ease: "Sine.easeInOut",
    });

    this.retreatEnemies();

    this.scene.chestSystem.advanceDay();

    this.scene.questSystem.onSurviveNight();

    console.log("Day started");
  }

  retreatEnemies() {
    const enemies = this.scene.combatSystem.getEnemies().getChildren();

    enemies.forEach((enemy) => {
      enemy.enterRetreat();
    });
  }

  update(delta) {
    if (!this.started) {
      this.dayNightText.setText("Day 1\nWaiting for survival phase");
      return;
    }

    this.timer -= delta;
    const seconds = Math.floor(this.timer / 1000);

    this.dayNightText.setText(`${this.isNight ? "Night" : "Day"} ${this.day}\nEnds in ${seconds}s`);
    if (this.timer <= 0) {
      this.isNight ? this.startDay() : this.startNight();
    }
  }
}
