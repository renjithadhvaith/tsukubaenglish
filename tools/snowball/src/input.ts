export interface SteerState {
  x: number; // -1..1 (left/right)
  z: number; // -1..1 (up/down in world Z: -1 = north toward Mt. Tsukuba, +1 = south)
  active: boolean;
}

export class InputController {
  private keys = new Set<string>();
  private pointerActive = false;
  private pointerId: number | null = null;
  private originX = 0;
  private originY = 0;
  private currX = 0;
  private currY = 0;
  private readonly maxDragRadius = 70;

  private canvas: HTMLCanvasElement;
  private dragIndicator: HTMLElement | null;
  private dragBase: HTMLElement | null;
  private dragKnob: HTMLElement | null;
  private onFirstGesture?: () => void;
  private gestureFired = false;

  constructor(canvas: HTMLCanvasElement, onFirstGesture?: () => void) {
    this.canvas = canvas;
    this.onFirstGesture = onFirstGesture;
    this.dragIndicator = document.getElementById('drag-indicator');
    this.dragBase = document.getElementById('drag-base');
    this.dragKnob = document.getElementById('drag-knob');

    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);

    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
  }

  private fireGesture(): void {
    if (!this.gestureFired) {
      this.gestureFired = true;
      this.onFirstGesture?.();
    }
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    this.fireGesture();
    if (
      e.code === 'ArrowUp' ||
      e.code === 'ArrowDown' ||
      e.code === 'ArrowLeft' ||
      e.code === 'ArrowRight' ||
      e.code === 'Space'
    ) {
      e.preventDefault();
    }
    this.keys.add(e.code);
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private handleBlur = (): void => {
    this.keys.clear();
    this.endPointer();
  };

  private handlePointerDown = (e: PointerEvent): void => {
    this.fireGesture();
    if (this.pointerActive) return;
    this.pointerActive = true;
    this.pointerId = e.pointerId;
    this.originX = e.clientX;
    this.originY = e.clientY;
    this.currX = e.clientX;
    this.currY = e.clientY;
    this.updateDragIndicator(true);
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (!this.pointerActive || e.pointerId !== this.pointerId) return;
    this.currX = e.clientX;
    this.currY = e.clientY;

    // Gentle recentering if the player drags far across the screen so quick reversals feel effortless
    const dx = this.currX - this.originX;
    const dy = this.currY - this.originY;
    const dist = Math.hypot(dx, dy);
    const followRadius = this.maxDragRadius * 1.45;
    if (dist > followRadius) {
      const pull = (dist - followRadius) / dist;
      this.originX += dx * pull;
      this.originY += dy * pull;
    }

    this.updateDragIndicator(true);
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (!this.pointerActive || e.pointerId !== this.pointerId) return;
    this.endPointer();
  };

  private endPointer(): void {
    this.pointerActive = false;
    this.pointerId = null;
    this.updateDragIndicator(false);
  }

  public hideDragIndicator(): void {
    this.updateDragIndicator(false);
  }

  private updateDragIndicator(show: boolean): void {
    if (!this.dragIndicator || !this.dragBase || !this.dragKnob) return;
    if (!show) {
      this.dragIndicator.style.display = 'none';
      return;
    }
    const dx = this.currX - this.originX;
    const dy = this.currY - this.originY;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, this.maxDragRadius);
    const nx = dist > 0.01 ? (dx / dist) * clamped : 0;
    const ny = dist > 0.01 ? (dy / dist) * clamped : 0;

    this.dragIndicator.style.display = 'block';
    this.dragBase.style.left = `${this.originX}px`;
    this.dragBase.style.top = `${this.originY}px`;
    this.dragKnob.style.left = `${this.originX + nx}px`;
    this.dragKnob.style.top = `${this.originY + ny}px`;
  }

  public getSteer(): SteerState {
    let sx = 0;
    let sz = 0;

    // 1. Keyboard (Arrows + WASD)
    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) sx -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) sx += 1;
    if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) sz -= 1;
    if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) sz += 1;

    // 2. Touch / Mouse drag-to-tilt anywhere
    if (this.pointerActive) {
      const dx = this.currX - this.originX;
      const dy = this.currY - this.originY;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        const mag = Math.min(1, (dist - 6) / (this.maxDragRadius - 6));
        sx += (dx / dist) * mag;
        sz += (dy / dist) * mag;
      }
    }

    // 3. Hardware Gamepad (left stick + D-pad)
    try {
      const pads = navigator.getGamepads?.();
      if (pads) {
        for (const pad of pads) {
          if (!pad) continue;
          const ax0 = pad.axes[0] ?? 0;
          const ax1 = pad.axes[1] ?? 0;
          if (Math.abs(ax0) > 0.18) sx += ax0;
          if (Math.abs(ax1) > 0.18) sz += ax1;
          if (pad.buttons[14]?.pressed) sx -= 1;
          if (pad.buttons[15]?.pressed) sx += 1;
          if (pad.buttons[12]?.pressed) sz -= 1;
          if (pad.buttons[13]?.pressed) sz += 1;
        }
      }
    } catch {
      // Gamepad API may be unavailable in restricted contexts
    }

    const len = Math.hypot(sx, sz);
    if (len > 1) {
      sx /= len;
      sz /= len;
    }
    return { x: sx, z: sz, active: len > 0.04 };
  }

  public dispose(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);
  }
}
