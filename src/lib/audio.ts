// Web Audio API procedural romantic music generator and audio controller

class RomanticAudioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying: boolean = false;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private timerId: number | null = null;
  private volume: number = 0.6;
  private audioElement: HTMLAudioElement | null = null;
  private useSyntheticMelody: boolean = false;

  private notes = [
    261.63, // C4
    293.66, // D4
    329.63, // E4
    392.0,  // G4
    440.0,  // A4
    523.25, // C5
    587.33, // D5
    659.25, // E5
  ];

  // Romantic chord progression arpeggio pattern
  private chordProgression = [
    [261.63, 329.63, 392.0, 523.25], // C major
    [220.0, 261.63, 329.63, 440.0],  // A minor
    [174.61, 220.0, 261.63, 349.23], // F major
    [196.0, 246.94, 293.66, 392.0],  // G major
  ];

  private currentStep = 0;

  private initContext() {
    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);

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
          this.audioElement.loop = true;
          this.audioElement.volume = this.volume;

          // Connect audio element to Web Audio analyser if possible
          if (this.ctx && this.masterGain) {
            try {
              const source = this.ctx.createMediaElementSource(this.audioElement);
              source.connect(this.masterGain);
            } catch {
              // MediaElementSource fallback
            }
          }
        }

        await this.audioElement.play();
        this.isPlaying = true;
        this.useSyntheticMelody = false;
        return true;
      } catch {
        // If file not found or failed, smoothly fallback to our soothing synthetic romantic piano
        this.useSyntheticMelody = true;
        this.startSyntheticMelody();
        this.isPlaying = true;
        return true;
      }
    } else {
      this.useSyntheticMelody = true;
      this.startSyntheticMelody();
      this.isPlaying = true;
      return true;
    }
  }

  private startSyntheticMelody() {
    if (!this.ctx || !this.masterGain) return;
    if (this.timerId !== null) return;

    this.currentStep = 0;
    const tempo = 450; // ms per note

    const playNextNote = () => {
      if (!this.isPlaying || !this.ctx || !this.masterGain) return;

      const chordIndex = Math.floor(this.currentStep / 4) % this.chordProgression.length;
      const noteIndex = this.currentStep % 4;
      const freq = this.chordProgression[chordIndex][noteIndex];

      this.playTone(freq, 1.4);

      // Add gentle octave bell overtone
      if (noteIndex === 0 || noteIndex === 2) {
        this.playTone(freq * 2, 2.0, 0.15, "triangle");
      }

      this.currentStep++;
      this.timerId = window.setTimeout(playNextNote, tempo);
    };

    playNextNote();
  }

  private playTone(freq: number, duration: number, gainMultiplier = 0.25, type: OscillatorType = "sine") {
    if (!this.ctx || !this.masterGain) return;

    try {
      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      const now = this.ctx.currentTime;
      noteGain.gain.setValueAtTime(0, now);
      noteGain.gain.linearRampToValueAtTime(this.volume * gainMultiplier, now + 0.08);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(noteGain);
      noteGain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // Ignore audio synthesis errors on cleanup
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
}

export const romanticAudio = typeof window !== "undefined" ? new RomanticAudioEngine() : null;
