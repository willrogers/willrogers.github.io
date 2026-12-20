// Pure Web Audio API 8-bit chiptune synthesizer & music sequencer

const NOTE_FREQ = {
  C2: 65.41,
  D2: 73.42,
  Eb2: 77.78,
  E2: 82.41,
  F2: 87.31,
  Fs2: 92.5,
  G2: 98.0,
  Ab2: 103.83,
  A2: 110.0,
  Bb2: 116.54,
  B2: 123.47,
  C3: 130.81,
  Cs3: 138.59,
  D3: 146.83,
  Eb3: 155.56,
  E3: 164.81,
  F3: 174.61,
  Fs3: 185.0,
  G3: 196.0,
  Ab3: 207.65,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  Cs4: 277.18,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  Ab4: 415.3,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  Cs5: 554.37,
  D5: 587.33,
  Eb5: 622.25,
  E5: 659.25,
  F5: 698.46,
  Fs5: 739.99,
  G5: 783.99,
  Ab5: 830.61,
  A5: 880.0,
  Bb5: 932.33,
  B5: 987.77,
  C6: 1046.5,
  E6: 1318.51,
};

// Original NES-inspired melodies (each step = 1/8th note)
const TRACKS = {
  overworld: {
    tempo: 168,
    lead: [
      "E5",
      "E5",
      null,
      "E5",
      null,
      "C5",
      "E5",
      null,
      "G5",
      null,
      null,
      null,
      "G4",
      null,
      null,
      null,
      "C5",
      null,
      null,
      "G4",
      null,
      null,
      "E4",
      null,
      null,
      "A4",
      null,
      "B4",
      null,
      "Bb4",
      "A4",
      null,
      "G4",
      "E5",
      "G5",
      "A5",
      null,
      "F5",
      "G5",
      null,
      "E5",
      null,
      "C5",
      "D5",
      "B4",
      null,
      null,
      null,
      "C5",
      null,
      "E5",
      "G5",
      "A5",
      null,
      "F5",
      "G5",
      "E5",
      "C5",
      "D5",
      "B4",
      "C5",
      null,
      null,
      null,
    ],
    bass: [
      "C3",
      null,
      "G3",
      null,
      "C3",
      null,
      "E3",
      null,
      "G3",
      null,
      "D3",
      null,
      "G2",
      null,
      "B2",
      null,
      "C3",
      null,
      "E3",
      null,
      "G3",
      null,
      "C3",
      null,
      "F3",
      null,
      "C3",
      null,
      "G3",
      null,
      "F3",
      null,
      "E3",
      null,
      "G3",
      null,
      "F3",
      null,
      "A3",
      null,
      "C3",
      null,
      "E3",
      null,
      "G2",
      null,
      "B2",
      null,
      "C3",
      null,
      "G3",
      null,
      "F3",
      null,
      "A3",
      null,
      "G3",
      null,
      "G2",
      null,
      "C3",
      null,
      "G2",
      null,
    ],
  },
  underground: {
    tempo: 152,
    lead: [
      "C4",
      "C5",
      "A3",
      "A4",
      "Bb3",
      "Bb4",
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      "C4",
      "C5",
      "A3",
      "A4",
      "Bb3",
      "Bb4",
      null,
      null,
      null,
      null,
      "Eb4",
      "D4",
      "C4",
      null,
      null,
      null,
      "F3",
      "F4",
      "D3",
      "D4",
      "Eb3",
      "Eb4",
      null,
      null,
      null,
      null,
      null,
      null,
      "G4",
      "Fs4",
      "F4",
      "Eb4",
      "C4",
      "Eb4",
      "G4",
      "Bb4",
      "A4",
      "G4",
      "Eb4",
      "D4",
      "C4",
      null,
      null,
      null,
      null,
      null,
      null,
      null,
    ],
    bass: [
      "C2",
      null,
      "C3",
      null,
      "Eb2",
      null,
      "G2",
      null,
      "C2",
      null,
      "G2",
      null,
      "Bb2",
      null,
      "G2",
      null,
      "C2",
      null,
      "C3",
      null,
      "Eb2",
      null,
      "G2",
      null,
      "Ab2",
      null,
      "G2",
      null,
      "C2",
      null,
      null,
      null,
      "F2",
      null,
      "F3",
      null,
      "Ab2",
      null,
      "C3",
      null,
      "G2",
      null,
      "B2",
      null,
      "D3",
      null,
      "G2",
      null,
      "C2",
      null,
      "Eb2",
      null,
      "F2",
      null,
      "G2",
      null,
      "C2",
      null,
      "G2",
      null,
      "C2",
      null,
      null,
      null,
    ],
  },
  fortress: {
    tempo: 176,
    lead: [
      "D5",
      null,
      "F5",
      "A5",
      "G5",
      null,
      "E5",
      "C5",
      "D5",
      null,
      "A4",
      "D5",
      "F5",
      "E5",
      "D5",
      null,
      "Bb4",
      null,
      "D5",
      "F5",
      "E5",
      null,
      "C5",
      "G4",
      "A4",
      null,
      "Cs5",
      "E5",
      "A5",
      null,
      null,
      null,
      "D5",
      "F5",
      "A5",
      "Bb5",
      "A5",
      "G5",
      "F5",
      "E5",
      "F5",
      "D5",
      "A4",
      "F5",
      "E5",
      null,
      "Cs5",
      null,
      "D5",
      "A4",
      "Bb4",
      "C5",
      "D5",
      "E5",
      "F5",
      "G5",
      "A5",
      null,
      "E5",
      null,
      "D5",
      null,
      null,
      null,
    ],
    bass: [
      "D3",
      "D3",
      "A2",
      "D3",
      "C3",
      "C3",
      "G2",
      "C3",
      "D3",
      "D3",
      "F3",
      "D3",
      "A2",
      "A2",
      "D3",
      "A2",
      "Bb2",
      "Bb2",
      "F2",
      "Bb2",
      "C3",
      "C3",
      "G2",
      "C3",
      "A2",
      "A2",
      "E3",
      "A2",
      "A2",
      "G2",
      "F2",
      "E2",
      "D3",
      "D3",
      "F3",
      "D3",
      "G2",
      "G2",
      "Bb2",
      "G2",
      "D3",
      "D3",
      "A2",
      "D3",
      "A2",
      "A2",
      "Cs3",
      "A2",
      "Bb2",
      "Bb2",
      "C3",
      "C3",
      "D3",
      "D3",
      "G2",
      "G2",
      "A2",
      "A2",
      "A2",
      "E2",
      "D2",
      null,
      "D3",
      null,
    ],
  },
  city: {
    tempo: 164,
    lead: [
      "G4",
      "C5",
      "E5",
      null,
      "G5",
      "E5",
      "D5",
      "C5",
      "A4",
      "C5",
      "F5",
      null,
      "E5",
      "D5",
      "C5",
      null,
      "D5",
      "F5",
      "A5",
      null,
      "G5",
      "F5",
      "E5",
      "D5",
      "E5",
      "G5",
      "C6",
      null,
      "G5",
      null,
      null,
      null,
      "E5",
      "G5",
      "A5",
      "G5",
      "F5",
      "E5",
      "D5",
      "C5",
      "D5",
      "F5",
      "G5",
      "F5",
      "E5",
      "D5",
      "C5",
      "B4",
      "C5",
      "E5",
      "G5",
      null,
      "A5",
      "G5",
      "E5",
      "D5",
      "C5",
      null,
      "G4",
      null,
      "C5",
      null,
      null,
      null,
    ],
    bass: [
      "C3",
      null,
      "G3",
      null,
      "C3",
      null,
      "G3",
      null,
      "F3",
      null,
      "C3",
      null,
      "F3",
      null,
      "C3",
      null,
      "D3",
      null,
      "A3",
      null,
      "G3",
      null,
      "B2",
      null,
      "C3",
      null,
      "E3",
      null,
      "G3",
      null,
      "G2",
      null,
      "C3",
      null,
      "E3",
      null,
      "A2",
      null,
      "C3",
      null,
      "D3",
      null,
      "F3",
      null,
      "G2",
      null,
      "B2",
      null,
      "C3",
      null,
      "E3",
      null,
      "F3",
      null,
      "G3",
      null,
      "C3",
      null,
      "G2",
      null,
      "C3",
      null,
      null,
      null,
    ],
  },
  star: {
    tempo: 210,
    lead: [
      "C5",
      "C5",
      "C5",
      null,
      "C5",
      "G4",
      "C5",
      null,
      "B4",
      "B4",
      "B4",
      null,
      "B4",
      "G4",
      "B4",
      null,
      "C5",
      "E5",
      "G5",
      "C6",
      "G5",
      "E5",
      "C5",
      "G4",
      "B4",
      "D5",
      "G5",
      "B5",
      "G5",
      "D5",
      "B4",
      "G4",
    ],
    bass: [
      "C3",
      null,
      "G3",
      null,
      "C3",
      null,
      "G3",
      null,
      "G2",
      null,
      "D3",
      null,
      "G2",
      null,
      "D3",
      null,
      "C3",
      null,
      "E3",
      null,
      "G3",
      null,
      "C3",
      null,
      "G2",
      null,
      "B2",
      null,
      "D3",
      null,
      "G2",
      null,
    ],
  },
};

export class RetroAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.noiseBuffer = null;
    this.muted = false;

    this._musicTimer = null;
    this._currentTrack = null;
    this._stepIndex = 0;
    this._nextNoteTime = 0;
    this._hurry = false;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.25;
        this.masterGain.connect(this.ctx.destination);
        this.noiseBuffer = this._createNoiseBuffer();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  _createNoiseBuffer() {
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * 0.25);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(
        this.muted ? 0 : 0.25,
        this.ctx.currentTime,
      );
    }
    return this.muted;
  }

  setHurry(isHurry) {
    this._hurry = isHurry;
  }

  _tone(
    freq,
    duration,
    {
      type = "square",
      volume = 0.28,
      startTime = null,
      endFreq = null,
      attack = 0.004,
    } = {},
  ) {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = startTime ?? this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, endFreq),
        now + duration,
      );
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + duration + 0.015);
  }

  _noise(
    duration,
    { volume = 0.25, filterFreq = 1200, startTime = null } = {},
  ) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted)
      return;
    const now = startTime ?? this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    src.start(now);
    src.stop(now + duration + 0.01);
  }

  // --- Sound Effects ---

  jumpSmall() {
    this._tone(210, 0.16, { type: "square", volume: 0.24, endFreq: 620 });
  }

  jumpBig() {
    this._tone(140, 0.2, { type: "square", volume: 0.26, endFreq: 480 });
  }

  coin() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(NOTE_FREQ.B5, 0.075, { startTime: t, volume: 0.26 });
    this._tone(NOTE_FREQ.E6, 0.26, { startTime: t + 0.075, volume: 0.26 });
  }

  bump() {
    this._tone(130, 0.09, { type: "triangle", volume: 0.4, endFreq: 55 });
  }

  brickBreak() {
    this._noise(0.14, { volume: 0.35, filterFreq: 900 });
    this._tone(180, 0.12, { type: "square", volume: 0.22, endFreq: 60 });
  }

  powerupAppear() {
    if (!this.ctx) return;
    const notes = [262, 330, 392, 523, 659];
    const t = this.ctx.currentTime;
    notes.forEach((n, i) => {
      this._tone(n, 0.06, { startTime: t + i * 0.055, volume: 0.22 });
    });
  }

  powerupCollect() {
    if (!this.ctx) return;
    const notes = [
      NOTE_FREQ.C4,
      NOTE_FREQ.E4,
      NOTE_FREQ.G4,
      NOTE_FREQ.C5,
      NOTE_FREQ.E5,
      NOTE_FREQ.G5,
      NOTE_FREQ.C6,
    ];
    const t = this.ctx.currentTime;
    notes.forEach((n, i) => {
      this._tone(n, 0.07, { startTime: t + i * 0.05, volume: 0.25 });
    });
  }

  oneUp() {
    if (!this.ctx) return;
    const notes = [
      NOTE_FREQ.E5,
      NOTE_FREQ.G5,
      NOTE_FREQ.E6,
      NOTE_FREQ.C6,
      NOTE_FREQ.D5 * 2,
      NOTE_FREQ.G5 * 2,
    ];
    const t = this.ctx.currentTime;
    notes.forEach((n, i) => {
      this._tone(n, 0.09, { startTime: t + i * 0.08, volume: 0.26 });
    });
  }

  fireball() {
    this._tone(780, 0.08, { type: "square", volume: 0.2, endFreq: 190 });
  }

  stomp() {
    this._tone(420, 0.09, { type: "square", volume: 0.25, endFreq: 140 });
  }

  kick() {
    this._tone(280, 0.08, { type: "triangle", volume: 0.35, endFreq: 95 });
  }

  hurt() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(440, 0.09, { startTime: t, endFreq: 260, volume: 0.26 });
    this._tone(330, 0.09, { startTime: t + 0.09, endFreq: 190, volume: 0.26 });
    this._tone(240, 0.14, { startTime: t + 0.18, endFreq: 110, volume: 0.26 });
  }

  die() {
    this.stopMusic();
    if (!this.ctx) return;
    const notes = [
      [NOTE_FREQ.B4, 0.1],
      [NOTE_FREQ.F5, 0.14],
      [null, 0.06],
      [NOTE_FREQ.F5, 0.1],
      [NOTE_FREQ.F5, 0.1],
      [NOTE_FREQ.E5, 0.12],
      [NOTE_FREQ.D5, 0.12],
      [NOTE_FREQ.C5, 0.28],
    ];
    let t = this.ctx.currentTime + 0.05;
    for (const [freq, dur] of notes) {
      if (freq) {
        this._tone(freq, dur * 0.95, { startTime: t, volume: 0.26 });
      }
      t += dur;
    }
  }

  flagpole() {
    this.stopMusic();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(740, 0.45, { startTime: t, endFreq: 260, volume: 0.24 });
  }

  stageClear() {
    if (!this.ctx) return;
    const melody = [
      [NOTE_FREQ.G4, 0.09],
      [NOTE_FREQ.C5, 0.09],
      [NOTE_FREQ.E5, 0.09],
      [NOTE_FREQ.G5, 0.12],
      [NOTE_FREQ.E5, 0.1],
      [NOTE_FREQ.G5, 0.34],
      [NOTE_FREQ.Ab4, 0.09],
      [NOTE_FREQ.C5, 0.09],
      [NOTE_FREQ.Eb5, 0.09],
      [NOTE_FREQ.Ab5, 0.12],
      [NOTE_FREQ.Eb5, 0.1],
      [NOTE_FREQ.Ab5, 0.34],
      [NOTE_FREQ.Bb4, 0.09],
      [NOTE_FREQ.D5, 0.09],
      [NOTE_FREQ.F5, 0.09],
      [NOTE_FREQ.Bb5, 0.14],
      [NOTE_FREQ.C6, 0.48],
    ];
    let t = this.ctx.currentTime + 0.05;
    for (const [freq, dur] of melody) {
      this._tone(freq, dur * 0.92, { startTime: t, volume: 0.24 });
      t += dur;
    }
  }

  gameOver() {
    this.stopMusic();
    if (!this.ctx) return;
    const notes = [
      [NOTE_FREQ.C5, 0.22],
      [NOTE_FREQ.G4, 0.22],
      [NOTE_FREQ.E4, 0.28],
      [NOTE_FREQ.A4, 0.16],
      [NOTE_FREQ.B4, 0.16],
      [NOTE_FREQ.A4, 0.16],
      [NOTE_FREQ.Ab4, 0.24],
      [NOTE_FREQ.Bb4, 0.24],
      [NOTE_FREQ.Ab4, 0.24],
      [NOTE_FREQ.G4, 0.55],
    ];
    let t = this.ctx.currentTime + 0.05;
    for (const [freq, dur] of notes) {
      this._tone(freq, dur * 0.92, {
        startTime: t,
        type: "triangle",
        volume: 0.32,
      });
      t += dur;
    }
  }

  // --- Background Music Sequencer ---

  startMusic(trackName) {
    if (!TRACKS[trackName]) return;
    if (this._currentTrack === trackName && this._musicTimer !== null) return;
    this.stopMusic();
    this._currentTrack = trackName;
    this._stepIndex = 0;
    if (this.ctx) {
      this._nextNoteTime = this.ctx.currentTime + 0.05;
    }
    this._musicTimer = window.setInterval(() => this._scheduleMusic(), 30);
  }

  stopMusic() {
    if (this._musicTimer !== null) {
      clearInterval(this._musicTimer);
      this._musicTimer = null;
    }
    this._currentTrack = null;
  }

  _scheduleMusic() {
    if (!this.ctx || this.ctx.state !== "running" || !this._currentTrack) {
      return;
    }
    const track = TRACKS[this._currentTrack];
    const tempo = this._hurry ? track.tempo * 1.25 : track.tempo;
    const stepDuration = 60 / tempo / 2; // eighth note

    if (this._nextNoteTime < this.ctx.currentTime) {
      this._nextNoteTime = this.ctx.currentTime + 0.02;
    }

    while (this._nextNoteTime < this.ctx.currentTime + 0.14) {
      const idx = this._stepIndex % track.lead.length;
      const leadNote = track.lead[idx];
      const bassNote = track.bass[idx % track.bass.length];

      if (!this.muted) {
        if (leadNote && NOTE_FREQ[leadNote]) {
          this._tone(NOTE_FREQ[leadNote], stepDuration * 0.78, {
            type: "square",
            volume: 0.12,
            startTime: this._nextNoteTime,
          });
        }
        if (bassNote && NOTE_FREQ[bassNote]) {
          this._tone(NOTE_FREQ[bassNote], stepDuration * 0.85, {
            type: "triangle",
            volume: 0.18,
            startTime: this._nextNoteTime,
          });
        }
      }

      this._nextNoteTime += stepDuration;
      this._stepIndex += 1;
    }
  }
}
