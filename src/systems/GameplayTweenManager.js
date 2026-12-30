export default class GameplayTweenManager {
  constructor(scene) {
    this.scene = scene;
    this.tweens = new Set();
    this.paused = false;
  }

  add(config) {
    const originalOnComplete = config.onComplete;
    let tween;

    tween = this.scene.tweens.add({
      ...config,

      onComplete: (...args) => {
        try {
          originalOnComplete?.apply(config.callbackScope ?? tween, args);
        } finally {
          this.tweens.delete(tween);
        }
      },
    });

    this.tweens.add(tween);

    if (this.paused) {
      tween.pause();
    }

    return tween;
  }

  pause() {
    if (this.paused) return;

    this.paused = true;

    this.tweens.forEach((tween) => {
      tween.pause();
    });
  }

  resume() {
    if (!this.paused) return;

    this.paused = false;

    this.tweens.forEach((tween) => {
      tween.resume();
    });
  }

  remove(tween) {
    if (!tween) return;

    tween.stop();
    this.tweens.delete(tween);
  }

  destroy() {
    this.tweens.forEach((tween) => {
      tween.stop();
    });

    this.tweens.clear();
    this.paused = false;
  }
}
