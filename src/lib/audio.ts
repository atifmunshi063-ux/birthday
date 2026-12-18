// Web Audio API procedural romantic music generator and sound effect engine

class RomanticAudioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying: boolean = false;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private timerId: number | null = null;
  private volume: number = 0.6;
  private audioElement: HTMLAudioElement | null = null;
  private useSyntheticMelody: boolean = false;
  private onEndedListeners: Set<() => void> = new Set();

  public onEnded(listener: () => void): () => void {
    this.onEndedListeners.add(listener);
    return () => {
      this.onEndedListeners.delete(listener);
    };
  }

  private notifyEnded() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.audioElement) {
      this.audioElement.currentTime = 0;
    }
    this.onEndedListeners.forEach((cb) => cb());
  }

  // Romantic chord progression arpeggio pattern in D major / F# minor
  private chordProgression = [
    [293.66, 369.99, 440.0, 587.33], // D major
    [246.94, 293.66, 369.99, 493.88], // B minor
    [220.0, 277.18, 329.63, 440.0],  // A major
    [185.0, 220.0, 293.66, 369.99],  // F# minor
    [196.0, 246.94, 293.66, 392.0],  // G major
    [220.0, 277.18, 369.99, 440.0],  // A sus / maj
  ];

  private currentStep = 0;

  private initContext() {
    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
      this.sfxGain.connect(this.ctx.destination);

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
  }

  public async play(audioSrc?: string): Promise<boolean> {
    this.initContext();
    if (!this.ctx) return false;

    if (this.ctx.state === "suspended") {
      await this.ctx.resume();
    }

    if (audioSrc && audioSrc.trim() !== "") {
      try {
        if (!this.audioElement) {
          this.audioElement = new Audio(audioSrc);
          this.audioElement.loop = false;
          this.audioElement.volume = this.volume;
          this.audioElement.addEventListener("ended", () => {
            this.notifyEnded();
          });

          if (this.ctx && this.masterGain) {
            try {
              const source = this.ctx.createMediaElementSource(this.audioElement);
              source.connect(this.masterGain);
            } catch {
              // Browser may limit media elements to single source
            }
          }
        }

        await this.audioElement.play();
        this.isPlaying = true;
        this.useSyntheticMelody = false;
        return true;
      } catch {
        // Fallback to synthetic romantic piano
        this.useSyntheticMelody = true;
        this.isPlaying = true;
        this.startSyntheticMelody();
        return true;
      }
    } else {
      this.useSyntheticMelody = true;
      this.isPlaying = true;
      this.startSyntheticMelody();
      return true;
    }
  }

  private startSyntheticMelody() {
    if (!this.ctx || !this.masterGain) return;
    if (this.timerId !== null) return;

    this.currentStep = 0;
    const tempo = 480; // ms per note
    const totalSteps = this.chordProgression.length * 4;

    const playNextNote = () => {
      if (!this.isPlaying || !this.ctx || !this.masterGain) return;

      if (this.currentStep >= totalSteps) {
        this.notifyEnded();
        return;
      }

      const chordIndex = Math.floor(this.currentStep / 4);
      const noteIndex = this.currentStep % 4;
      const freq = this.chordProgression[chordIndex][noteIndex];

      this.playTone(freq, 1.6);

      // Add delicate upper harmonic chime on downbeats
      if (noteIndex === 0 || noteIndex === 2) {
        this.playTone(freq * 2, 2.2, 0.12, "triangle");
      }

      this.currentStep++;
      this.timerId = window.setTimeout(playNextNote, tempo);
    };

    playNextNote();
  }

  private playTone(
    freq: number,
    duration: number,
    gainMultiplier = 0.22,
    type: OscillatorType = "sine"
  ) {
    if (!this.ctx || !this.masterGain) return;

    try {
      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      const now = this.ctx.currentTime;
      noteGain.gain.setValueAtTime(0, now);
      noteGain.gain.linearRampToValueAtTime(this.volume * gainMultiplier, now + 0.09);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(noteGain);
      noteGain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // Audio cleanup
    }
  }

  public pause() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.audioElement) {
      this.audioElement.pause();
    }
  }

  public toggle(audioSrc?: string): boolean {
    if (this.isPlaying) {
      this.pause();
      return false;
    } else {
      this.play(audioSrc);
      return true;
    }
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
    if (this.audioElement) {
      this.audioElement.volume = this.volume;
    }
  }

  public getVisualizerData(): Uint8Array {
    if (!this.analyser) {
      return new Uint8Array(16);
    }
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    return data;
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  // --- INTERACTIVE ROMANTIC SOUND EFFECTS ---

  public playUnlockChime() {
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    if (this.ctx.state === "suspended") this.ctx.resume();

    const now = this.ctx.currentTime;
    const chords = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6 harp arpeggio
    chords.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.12);

      gain.gain.setValueAtTime(0, now + idx * 0.12);
      gain.gain.linearRampToValueAtTime(0.2, now + idx * 0.12 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.12 + 1.2);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 1.2);
    });
  }

  public playCandleBlowPuff() {
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    if (this.ctx.state === "suspended") this.ctx.resume();

    const now = this.ctx.currentTime;

    // Gentle magical sparkle
    [880, 1174.66, 1318.51].forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);

      gain.gain.setValueAtTime(0, now + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.18, now + idx * 0.08 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.9);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.9);
    });
  }

  public playWhisperChime() {
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    if (this.ctx.state === "suspended") this.ctx.resume();

    const now = this.ctx.currentTime;
    [659.25, 783.99, 987.77].forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.07);

      gain.gain.setValueAtTime(0, now + idx * 0.07);
      gain.gain.linearRampToValueAtTime(0.15, now + idx * 0.07 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.07 + 0.8);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.8);
    });
  }

  public playWaxSealSound() {
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    if (this.ctx.state === "suspended") this.ctx.resume();

    const now = this.ctx.currentTime;
    // Delicate bell chime
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.4);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.6);
  }

  public playGiftFanfare() {
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    if (this.ctx.state === "suspended") this.ctx.resume();

    const now = this.ctx.currentTime;
    const notes = [440, 554.37, 659.25, 880, 1108.73]; // A major triumphant flourish
    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);

      gain.gain.setValueAtTime(0, now + idx * 0.09);
      gain.gain.linearRampToValueAtTime(0.22, now + idx * 0.09 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.09 + 1.4);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 1.4);
    });
  }

  public playButtonFeedback() {
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    if (this.ctx.state === "suspended") this.ctx.resume();

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.045);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.045);
  }

  public playPaperRustle() {
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    if (this.ctx.state === "suspended") this.ctx.resume();

    const now = this.ctx.currentTime;
    // Acoustic paper friction simulation using layered noise burst
    [520, 780, 1040].forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.03);

      gain.gain.setValueAtTime(0.06, now + idx * 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.03 + 0.18);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(now + idx * 0.03);
      osc.stop(now + idx * 0.03 + 0.18);
    });
  }

  public playCinematicSweep() {
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    if (this.ctx.state === "suspended") this.ctx.resume();

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.9);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 1.2);
  }

  public playBoxOpenSound() {
    this.initContext();
    if (!this.ctx || !this.sfxGain) return;
    if (this.ctx.state === "suspended") this.ctx.resume();

    const now = this.ctx.currentTime;
    [392, 523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);

      gain.gain.setValueAtTime(0, now + idx * 0.06);
      gain.gain.linearRampToValueAtTime(0.16, now + idx * 0.06 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 0.8);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.8);
    });
  }
}

export const romanticAudio = typeof window !== "undefined" ? new RomanticAudioEngine() : null;
