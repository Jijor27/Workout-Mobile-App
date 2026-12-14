class SystemFeedbackEngine {
  private ctx: AudioContext | null = null;
  private soundEnabled = true;
  private hapticsEnabled = true;

  public configure(soundEnabled: boolean, hapticsEnabled: boolean): void {
    this.soundEnabled = soundEnabled;
    this.hapticsEnabled = hapticsEnabled;
  }

  private getAudioContext(): AudioContext | null {
    if (!this.soundEnabled || typeof window === 'undefined') {
      return null;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!AudioCtx) return null;

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }

    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.06,
    delay = 0,
    endFreq?: number
  ): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
      }

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + duration + 0.02);
    } catch {
      // Fail gracefully if Web Audio is blocked
    }
  }

  public vibrate(pattern: number | number[]): void {
    if (!this.hapticsEnabled || typeof navigator === 'undefined') return;
    if (typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore unsupported vibration calls
      }
    }
  }

  public playClick(): void {
    this.tone(960, 0.05, 'triangle', 0.04, 0, 1320);
    this.vibrate(10);
  }

  public playSelect(): void {
    this.tone(720, 0.07, 'sine', 0.055, 0, 1180);
    this.vibrate(14);
  }

  public playSystemVerify(): void {
    this.tone(640, 0.08, 'sine', 0.06, 0);
    this.tone(960, 0.1, 'triangle', 0.06, 0.07);
    this.tone(1440, 0.16, 'sine', 0.065, 0.15);
    this.vibrate([18, 25, 30]);
  }

  public playSetHit(): void {
    this.tone(420, 0.07, 'sawtooth', 0.04, 0, 680);
    this.tone(1040, 0.11, 'triangle', 0.055, 0.04);
    this.vibrate([20, 25, 35]);
  }

  public playTimerDone(): void {
    this.tone(880, 0.11, 'sine', 0.075, 0);
    this.tone(880, 0.11, 'sine', 0.075, 0.15);
    this.tone(1320, 0.22, 'triangle', 0.085, 0.3);
    this.vibrate([70, 50, 70, 50, 130]);
  }

  public playLevelUp(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      this.tone(freq, 0.2, 'triangle', 0.07, i * 0.075);
    });
    this.vibrate([30, 40, 60, 40, 110]);
  }

  public playArise(): void {
    this.tone(98, 0.72, 'sawtooth', 0.085, 0, 48);
    this.tone(146.83, 0.68, 'sine', 0.075, 0.07, 73.42);
    this.tone(659.25, 0.55, 'triangle', 0.05, 0.22, 440);
    this.vibrate([45, 55, 140]);
  }

  public playAlert(): void {
    this.tone(310, 0.14, 'sawtooth', 0.065, 0, 230);
    this.tone(310, 0.15, 'sawtooth', 0.065, 0.18, 210);
    this.vibrate([45, 45, 45]);
  }
}

export const feedbackEngine = new SystemFeedbackEngine();
