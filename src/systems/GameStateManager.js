import { GAME_STATE } from "../data/GameState.js";

export default class GameStateManager {
  constructor(scene) {
    this.scene = scene;
    this.state = GAME_STATE.RUNNING;

    // Restore systems in case the previous run ended while paused.
    this.scene.physics.resume();
    this.scene.time.paused = false;
    this.scene.tweens.resumeAll();
    this.scene.anims.resumeAll();
  }

  pause() {
    if (this.state !== GAME_STATE.RUNNING) return;

    this.state = GAME_STATE.PAUSED;
    this.scene.physics.pause();
  }

  resume() {
    if (this.state !== GAME_STATE.PAUSED) return;

    this.state = GAME_STATE.RUNNING;
    this.scene.physics.resume();
  }

  gameOver() {
    if (this.isGameOver()) return;

    this.state = GAME_STATE.GAME_OVER;

    // Stop physics immediately.
    this.scene.physics.pause();

    // Stop scene timers and delayed calls.
    this.scene.time.paused = true;

    // Stop active tweens and animations.
    this.scene.tweens.pauseAll();
    this.scene.anims.pauseAll();
  }

  isGameOver() {
    return this.state === GAME_STATE.GAME_OVER;
  }

  isPaused() {
    return this.state === GAME_STATE.PAUSED;
  }
}
