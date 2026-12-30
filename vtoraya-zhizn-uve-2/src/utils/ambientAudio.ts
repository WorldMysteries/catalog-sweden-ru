class NordicAmbienceEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private tickTimer: number | null = null;
  private isPlaying = false;
  private volume = 0.35;

  public start(vol = this.volume): boolean {
    if (this.isPlaying) {
      this.setVolume(vol);
      return true;
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return false;

      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(
        Math.max(0.001, vol * 0.22),
        ctx.currentTime + 1.1
      );
      master.connect(ctx.destination);
      this.masterGain = master;

      // Soft pink-ish filtered snow breeze & cozy room hush
      const bufferLength = ctx.sampleRate * 4;
      const buffer = ctx.createBuffer(1, bufferLength, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0,
        b1 = 0,
        b2 = 0,
        b3 = 0,
        b4 = 0,
        b5 = 0,
        b6 = 0;
      for (let i = 0; i < bufferLength; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
        b6 = white * 0.115926;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(420, ctx.currentTime);

      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.setValueAtTime(65, ctx.currentTime);

      // Subtle wind swell LFO
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(0.09, ctx.currentTime);
      lfoGain.gain.setValueAtTime(140, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(lowpass.frequency);
      lfo.start();

      source.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(master);
      source.start();
      this.noiseSource = source;

      // Gentle wooden wall clock tick (like Sonja's kitchen clock)
      let tickToggle = false;
      this.tickTimer = window.setInterval(() => {
        if (!this.ctx || !this.masterGain || !this.isPlaying) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(tickToggle ? 860 : 690, now);
        tickToggle = !tickToggle;
        env.gain.setValueAtTime(0.0001, now);
        env.gain.exponentialRampToValueAtTime(0.032, now + 0.004);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
        osc.connect(env);
        env.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.055);
      }, 1000);

      this.isPlaying = true;
      return true;
    } catch {
      return false;
    }
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.tickTimer !== null) {
      window.clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
    if (this.ctx && this.masterGain) {
      try {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.0001, now, 0.12);
      } catch {
        // Ignore audio teardown issues
      }
    }
    const ctxRef = this.ctx;
    const srcRef = this.noiseSource;
    this.ctx = null;
    this.masterGain = null;
    this.noiseSource = null;

    window.setTimeout(() => {
      try {
        srcRef?.stop();
        ctxRef?.close();
      } catch {
        // Already stopped
      }
    }, 320);
  }

  public setVolume(vol: number): void {
    this.volume = vol;
    if (this.ctx && this.masterGain && this.isPlaying) {
      this.masterGain.gain.setTargetAtTime(
        Math.max(0.0001, vol * 0.22),
        this.ctx.currentTime,
        0.08
      );
    }
  }

  public getPlaying(): boolean {
    return this.isPlaying;
  }
}

export const nordicAmbience = new NordicAmbienceEngine();
