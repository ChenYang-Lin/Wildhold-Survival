export default class GameplayTimerManager {
  constructor(scene) {
    this.scene = scene;
    this.timers = new Set();
    this.paused = false;
  }

  addEvent(config) {
    const originalCallback = config.callback;
    let timer;

    timer = this.scene.time.addEvent({
      ...config,

      callback: (...args) => {
        try {
          originalCallback?.apply(config.callbackScope ?? timer, args);
        } finally {
          // Remove completed one-shot and repeating timers.
          if (!timer.loop && timer.repeatCount <= 0) {
            this.timers.delete(timer);
          }
        }
      },
    });

    this.timers.add(timer);

    if (this.paused) {
      timer.paused = true;
    }

    return timer;
  }

  delayedCall(delay, callback, args = [], callbackScope) {
    return this.addEvent({
      delay,
      callback,
      args,
      callbackScope,
    });
  }

  pause() {
    if (this.paused) return;

    this.paused = true;

    this.timers.forEach((timer) => {
      timer.paused = true;
    });
  }

  resume() {
    if (!this.paused) return;

    this.paused = false;

    this.timers.forEach((timer) => {
      timer.paused = false;
    });
  }

  remove(timer) {
    if (!timer) return;

    timer.remove();
    this.timers.delete(timer);
  }

  destroy() {
    this.timers.forEach((timer) => {
      timer.remove();
    });

    this.timers.clear();
  }
}
