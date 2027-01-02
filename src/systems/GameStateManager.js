import { GAME_STATE } from "../data/GameState.js";

export default class GameStateManager {
  constructor(scene) {
    this.scene = scene;
    this.state = GAME_STATE.RUNNING;

    // Multiple systems can independently request a pause.
    this.pauseReasons = new Set();

    // Restore systems in case the previous run ended while paused.
    this.scene.physics.resume();
    this.scene.time.paused = false;
    this.scene.tweens.resumeAll();
    this.scene.anims.resumeAll();

    this.scene.inputController?.setGameplayInputEnabled(true);
  }

  pause(reason = "manual") {
    if (this.isGameOver()) return;

    // Avoid adding the same pause reason twice.
    if (this.pauseReasons.has(reason)) return;

    this.pauseReasons.add(reason);

    // Only perform the actual pause when transitioning from running to paused.
    if (this.state === GAME_STATE.RUNNING) {
      this.state = GAME_STATE.PAUSED;

      this.scene.physics.pause();
      this.scene.gameplayTimerManager.pause();
      this.scene.gameplayTweenManager.pause();
      this.scene.anims.pauseAll();
      this.scene.inputController?.setGameplayInputEnabled(false);

      console.log("Game paused:", [...this.pauseReasons]);
    }
  }

  resume(reason = "manual") {
    if (this.isGameOver()) return;

    // Ignore requests for reasons that aren't currently active.
    if (!this.pauseReasons.has(reason)) return;

    this.pauseReasons.delete(reason);

    // Remain paused while any pause reason is still active.
    if (this.pauseReasons.size > 0) {
      console.log("Still paused:", [...this.pauseReasons]);
      return;
    }

    this.state = GAME_STATE.RUNNING;

    this.scene.physics.resume();
    this.scene.gameplayTimerManager.resume();
    this.scene.gameplayTweenManager.resume();
    this.scene.anims.resumeAll();
    this.scene.inputController?.setGameplayInputEnabled(true);

    console.log("Game resumed");
  }

  // isActionAllowed(action) {
  //   if (this.isGameOver()) return false;

  //   if (this.pauseReasons.size === 0) return true;

  //   const permissions = {
  //     "building-mode": ["building-placement", "building-confirm", "building-cancel", "hotbar"],

  //     "pause-menu": ["pause-menu"],

  //     "ui-window": ["window-close"],
  //   };

  //   for (const reason of this.pauseReasons) {
  //     const allowedActions = permissions[reason] ?? [];

  //     if (!allowedActions.includes(action)) {
  //       return false;
  //     }
  //   }

  //   return true;
  // }

  gameOver() {
    if (this.isGameOver()) return;

    this.state = GAME_STATE.GAME_OVER;
    this.pauseReasons.clear();

    this.scene.physics.pause();
    this.scene.gameplayTimerManager.pause();
    this.scene.time.paused = true;
    this.scene.tweens.pauseAll();
    this.scene.anims.pauseAll();

    this.scene.inputController?.setGameplayInputEnabled(false);
  }

  isGameOver() {
    return this.state === GAME_STATE.GAME_OVER;
  }

  isPaused() {
    return this.state === GAME_STATE.PAUSED;
  }
}
