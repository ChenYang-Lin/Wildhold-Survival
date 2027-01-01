export default class BaseWindow {
  constructor(scene, title, html) {
    this.scene = scene;
    this.title = title;
    this.visible = false;
    this.destroyed = false;

    if (!this.scene.openBaseWindows) {
      this.scene.openBaseWindows = new Set();
      this.scene.baseWindowPreviousInputEnabled = undefined;
    }

    // Create a normal HTML element.
    this.element = document.createElement("div");

    this.element.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
    });

    this.element.addEventListener("pointerup", (event) => {
      event.stopPropagation();
    });

    this.element.addEventListener("click", (event) => {
      event.stopPropagation();
    });

    // Add the window content.
    this.element.innerHTML = html;

    // Position the window independently of Phaser.
    Object.assign(this.element.style, {
      position: "fixed",
      left: "50%",
      top: "50%",
      transform: "translate(-50%, -50%)",
      zIndex: "10000",
      display: "none",
      pointerEvents: "auto",
    });

    // Add the window to the webpage.
    document.body.appendChild(this.element);

    // Clean up when the Phaser scene shuts down.
    this.scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }

  setVisible(visible) {
    if (this.destroyed || this.visible === visible) return;

    if (visible) {
      const isFirstWindow = this.scene.openBaseWindows.size === 0;

      this.scene.openBaseWindows.add(this);

      // Only the first open window acquires the shared pause.
      if (isFirstWindow) {
        this.scene.baseWindowPreviousInputEnabled = this.scene.input.enabled;

        this.scene.input.enabled = false;
        this.scene.gameStateManager.pause("ui-window");
      }
    } else {
      this.scene.openBaseWindows.delete(this);

      // Only the last closing window releases the shared pause.
      if (this.scene.openBaseWindows.size === 0) {
        const previousInputEnabled = this.scene.baseWindowPreviousInputEnabled;

        if (previousInputEnabled !== undefined) {
          this.scene.input.enabled = previousInputEnabled;
        }

        this.scene.baseWindowPreviousInputEnabled = undefined;

        this.scene.gameStateManager.resume("ui-window");
      }
    }

    this.visible = visible;
    this.element.style.display = visible ? "flex" : "none";
  }

  show() {
    this.setVisible(true);
  }

  hide() {
    this.setVisible(false);
  }

  destroy() {
    if (this.destroyed) return;

    this.destroyed = true;

    this.scene.events.off(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);

    this.scene.openBaseWindows?.delete(this);

    if (this.scene.openBaseWindows?.size === 0) {
      this.scene.baseWindowPreviousInputEnabled = undefined;
    }

    this.element.remove();
    this.element = null;
  }
}
