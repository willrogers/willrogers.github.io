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

// Helper: expands [[noteOrNull, stepCount], ...] into step array using "-" sustain markers
function expandNotes(entries) {
  const out = [];
  for (const [note, steps] of entries) {
    if (!note) {
      for (let i = 0; i < steps; i++) out.push(null);
    } else {
      out.push(note);
      for (let i = 1; i < steps; i++) out.push("-");
    }
  }
  return out;
}

// Helper: encodes text (e.g. "MORSE") into authentic 3:1 dash-to-dot step pattern
const MORSE_CODE = {
  M: "--",
  O: "---",
  R: ".-.",
  S: "...",
  E: ".",
};

function buildMorseSteps(word, note, padToSteps = 48) {
  const out = [];
  for (const ch of word.toUpperCase()) {
    const code = MORSE_CODE[ch];
    if (!code) continue;
    for (const sym of code) {
      if (sym === "-") {
        out.push(note, "-", "-", null);
      } else {
        out.push(note, null);
      }
    }
    // Inter-letter gap (1 + 2 = 3 dot units)
    out.push(null, null);
  }
  while (out.length < padToSteps) out.push(null);
  return out;
}

// Helper: expands plucked arpeggio notes with a fixed step spacing (e.g. 4 steps per 6/8 eighth note)
function buildArpSteps(bars, stepSpacing = 4) {
  const out = [];
  for (const notes of bars) {
    for (const note of notes) {
      out.push(note);
      for (let i = 1; i < stepSpacing; i++) out.push(null);
    }
  }
  return out;
}

// Original & traditional 8-bit chiptune tracks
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
  // Oxford (2-1): Inspector Morse — 6/8 with eighth-note pulse at 132 BPM (dotted-quarter half-time feel), brisk M-O-R-S-E telegraph + guitar arpeggio + oboe/violin melody
  oxford: {
    tempo: 132, // 132 BPM eighth-note pulse (8 steps/eighth => 48 steps per 6/8 bar = 2.73s; Morse dot = 56.8ms, dash = 170.5ms)
    stepsPerBeat: 8,
    leadType: "sawtooth",
    leadFilter: 1100,
    leadVibrato: 4.5,
    leadVolume: 0.14,
    leadAttack: 0.04,
    bassAttack: 0.04,
    arpFilter: 1350,
    arpDurSteps: 9.5,
    morse: [
      ...buildMorseSteps("MORSE", "E5", 48), // Bar 1: exposed brisk M-O-R-S-E (~2.6s)
      ...new Array(96).fill(null), // Bars 2-3: opening melody breathes
      ...buildMorseSteps("MORSE", "E5", 48), // Bar 4: M-O-R-S-E under Fmaj7
      ...new Array(144).fill(null), // Bars 5-7: cadence & soaring climb
      ...buildMorseSteps("MORSE", "E5", 48), // Bar 8: M-O-R-S-E returns
      ...new Array(144).fill(null), // Bars 9-11: lament & resolution
      ...buildMorseSteps("MORSE", "E5", 48), // Bar 12: echoing M-O-R-S-E coda
    ],
    arp: buildArpSteps(
      [
        ["A3", "E4", "B3", "C4", "E4", "B3"], // Bar 1: Am(add9)
        ["A3", "E4", "B3", "C4", "E4", "B3"], // Bar 2: Am(add9)
        ["G3", "D4", "B3", "E4", "D4", "B3"], // Bar 3: G6
        ["F3", "C4", "A3", "E4", "C4", "A3"], // Bar 4: Fmaj7
        ["E3", "B3", "A3", "Ab3", "B3", "E4"], // Bar 5: Esus4 -> E
        ["A3", "E4", "B3", "C4", "E4", "B3"], // Bar 6: Am(add9)
        ["D3", "A3", "E4", "F4", "A3", "E4"], // Bar 7: Dm9
        ["F3", "C4", "A3", "D3", "A3", "F3"], // Bar 8: Fmaj7 -> Dm
        ["E3", "B3", "D4", "Ab3", "B3", "D4"], // Bar 9: E7
        ["A3", "E4", "C4", "F3", "C4", "A3"], // Bar 10: Am -> F
        ["D3", "A3", "F3", "E3", "B3", "Ab3"], // Bar 11: Dm -> E7
        ["A3", "E4", "B3", "C4", "E4", "B3"], // Bar 12: Am(add9)
      ],
      8,
    ),
    lead: expandNotes([
      // Bar 1: exposed M-O-R-S-E telegraph + 132-BPM eighth-note guitar arpeggio, pickup on beat 6
      [null, 40],
      ["E4", 8],
      // Bars 2-5: haunting lyrical 6/8 solo oboe/violin theme
      ["A4", 24],
      ["B4", 8],
      ["C5", 8],
      ["B4", 8],
      ["A4", 24],
      ["G4", 16],
      ["E4", 8],
      ["F4", 24],
      ["A4", 8],
      ["G4", 8],
      ["F4", 8],
      ["E4", 40],
      [null, 8],
      // Bars 6-9: soaring dramatic answer
      ["A4", 16],
      ["B4", 8],
      ["C5", 16],
      ["D5", 8],
      ["E5", 24],
      ["F5", 8],
      ["E5", 8],
      ["D5", 8],
      ["C5", 24],
      ["B4", 8],
      ["A4", 8],
      ["C5", 8],
      ["B4", 32],
      ["Ab4", 8],
      ["B4", 8],
      // Bars 10-12: poignant descending lament & A-minor resolution over Morse coda
      ["E5", 24],
      ["D5", 8],
      ["C5", 8],
      ["B4", 8],
      ["A4", 16],
      ["B4", 8],
      ["Ab4", 16],
      ["B4", 8],
      ["A4", 32],
      [null, 16],
    ]),
    bass: expandNotes([
      ["A2", 48],
      ["A2", 48],
      ["G2", 48],
      ["F2", 48],
      ["E2", 48],
      ["A2", 48],
      ["D2", 48],
      ["F2", 24],
      ["D2", 24],
      ["E2", 48],
      ["A2", 24],
      ["F2", 24],
      ["D2", 24],
      ["E2", 24],
      ["A2", 48],
    ]),
  },
  // London (2-2): God Save the King (stately 3/4, 6 eighth-note steps per bar with smooth sustains)
  london: {
    tempo: 108,
    lead: expandNotes([
      ["G4", 2],
      ["G4", 2],
      ["A4", 2],
      ["Fs4", 3],
      ["G4", 1],
      ["A4", 2],
      ["B4", 2],
      ["B4", 2],
      ["C5", 2],
      ["B4", 3],
      ["A4", 1],
      ["G4", 2],
      ["A4", 2],
      ["G4", 2],
      ["Fs4", 2],
      ["G4", 5],
      [null, 1],
      ["D5", 2],
      ["D5", 2],
      ["D5", 2],
      ["D5", 3],
      ["C5", 1],
      ["B4", 2],
      ["C5", 2],
      ["C5", 2],
      ["C5", 2],
      ["C5", 3],
      ["B4", 1],
      ["A4", 2],
      ["B4", 2],
      ["C5", 1],
      ["B4", 1],
      ["A4", 1],
      ["G4", 1],
      ["B4", 3],
      ["C5", 1],
      ["D5", 2],
      ["E5", 1],
      ["C5", 1],
      ["B4", 2],
      ["A4", 2],
      ["G4", 5],
      [null, 1],
    ]),
    bass: expandNotes([
      ["G2", 2],
      ["D3", 2],
      ["C3", 2],
      ["D2", 2],
      ["A2", 2],
      ["D3", 2],
      ["G2", 2],
      ["D3", 2],
      ["C3", 2],
      ["G2", 2],
      ["D3", 2],
      ["E3", 2],
      ["C3", 2],
      ["D3", 2],
      ["D2", 2],
      ["G2", 4],
      ["D3", 2],
      ["G2", 2],
      ["B2", 2],
      ["D3", 2],
      ["G2", 2],
      ["D3", 2],
      ["G2", 2],
      ["C3", 2],
      ["G2", 2],
      ["C3", 2],
      ["D3", 2],
      ["A2", 2],
      ["D2", 2],
      ["G2", 2],
      ["A2", 2],
      ["B2", 2],
      ["G2", 2],
      ["A2", 2],
      ["B2", 2],
      ["C3", 2],
      ["D3", 2],
      ["D2", 2],
      ["G2", 4],
      [null, 2],
    ]),
  },
  // Paris (2-3): La Marseillaise (rousing 4/4 march with sustained phrasing)
  paris: {
    tempo: 132,
    lead: expandNotes([
      [null, 6],
      ["D4", 1],
      ["D4", 1],
      ["G4", 2],
      ["G4", 2],
      ["A4", 2],
      ["A4", 2],
      ["D5", 3],
      ["B4", 1],
      ["G4", 1],
      ["G4", 1],
      ["B4", 1],
      ["G4", 1],
      ["E4", 2],
      ["C5", 3],
      ["A4", 1],
      ["Fs4", 2],
      ["G4", 5],
      [null, 1],
      ["G4", 1],
      ["A4", 1],
      ["B4", 2],
      ["B4", 2],
      ["B4", 2],
      ["C5", 1],
      ["B4", 1],
      ["B4", 2],
      ["A4", 3],
      [null, 1],
      ["A4", 1],
      ["B4", 1],
      ["C5", 2],
      ["C5", 2],
      ["C5", 2],
      ["D5", 1],
      ["C5", 1],
      ["B4", 5],
      [null, 1],
      ["D5", 1],
      ["D5", 1],
      ["D5", 2],
      ["B4", 1],
      ["G4", 1],
      ["D5", 2],
      ["B4", 1],
      ["G4", 1],
      ["D4", 5],
      [null, 1],
      ["D4", 1],
      ["G4", 1],
      ["G4", 4],
      ["A4", 4],
      ["B4", 2],
      ["C5", 2],
      ["D5", 2],
      ["C5", 1],
      ["B4", 1],
      ["A4", 2],
      ["B4", 2],
      ["C5", 2],
      ["A4", 1],
      ["Fs4", 1],
      ["G4", 6],
      [null, 2],
    ]),
    bass: expandNotes([
      [null, 6],
      ["D2", 1],
      ["D2", 1],
      ["G2", 2],
      ["D3", 2],
      ["D2", 2],
      ["A2", 2],
      ["G2", 2],
      ["B2", 2],
      ["D3", 2],
      ["B2", 2],
      ["C3", 2],
      ["E3", 2],
      ["D3", 2],
      ["D2", 2],
      ["G2", 2],
      ["D3", 2],
      ["G2", 4],
      ["G2", 2],
      ["D3", 2],
      ["G2", 2],
      ["B2", 2],
      ["D2", 2],
      ["A2", 2],
      ["D3", 2],
      ["A2", 2],
      ["D2", 2],
      ["A2", 2],
      ["D3", 2],
      ["Fs2", 2],
      ["G2", 2],
      ["D3", 2],
      ["G2", 2],
      ["D3", 2],
      ["G2", 2],
      ["B2", 2],
      ["G2", 2],
      ["B2", 2],
      ["D2", 2],
      ["A2", 2],
      ["D2", 4],
      ["G2", 2],
      ["D3", 2],
      ["D2", 2],
      ["A2", 2],
      ["G2", 2],
      ["A2", 2],
      ["B2", 2],
      ["G2", 2],
      ["C3", 2],
      ["G2", 2],
      ["D3", 2],
      ["D2", 2],
      ["G2", 6],
      [null, 2],
    ]),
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
      sustain = false,
      filterFreq = null,
      vibrato = 0,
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

    let lfo = null;
    if (vibrato > 0 && duration > 0.22) {
      lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(5.2, now);
      lfoGain.gain.setValueAtTime(vibrato, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(now + 0.08);
      lfo.stop(now + duration + 0.02);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + attack);
    if (sustain) {
      const release = Math.min(0.035, duration * 0.25);
      const holdUntil = Math.max(now + attack, now + duration - release);
      gain.gain.setValueAtTime(volume, holdUntil);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    } else {
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    }

    if (filterFreq) {
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(filterFreq, now);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }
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

  _countHoldSteps(arr, startIdx) {
    let steps = 1;
    for (let i = 1; i < arr.length; i++) {
      if (arr[(startIdx + i) % arr.length] === "-") {
        steps += 1;
      } else {
        break;
      }
    }
    return steps;
  }

  _scheduleMusic() {
    if (!this.ctx || this.ctx.state !== "running" || !this._currentTrack) {
      return;
    }
    const track = TRACKS[this._currentTrack];
    const tempo = this._hurry ? track.tempo * 1.25 : track.tempo;
    const stepsPerBeat = track.stepsPerBeat || 2;
    const stepDuration = 60 / tempo / stepsPerBeat;

    if (this._nextNoteTime < this.ctx.currentTime) {
      this._nextNoteTime = this.ctx.currentTime + 0.02;
    }

    while (this._nextNoteTime < this.ctx.currentTime + 0.14) {
      const idx = this._stepIndex % track.lead.length;
      const leadNote = track.lead[idx];
      const bassIdx = this._stepIndex % track.bass.length;
      const bassNote = track.bass[bassIdx];

      if (!this.muted) {
        if (leadNote && leadNote !== "-" && NOTE_FREQ[leadNote]) {
          const hold = this._countHoldSteps(track.lead, idx);
          const dur =
            hold > 1 ? stepDuration * (hold - 0.1) : stepDuration * 0.78;
          this._tone(NOTE_FREQ[leadNote], dur, {
            type: track.leadType || "square",
            volume:
              track.leadVolume ?? (track.leadType === "triangle" ? 0.22 : 0.12),
            startTime: this._nextNoteTime,
            attack: track.leadAttack ?? 0.004,
            sustain: hold > 1,
            filterFreq: track.leadFilter ?? null,
            vibrato: track.leadVibrato ?? 0,
          });
        }
        if (bassNote && bassNote !== "-" && NOTE_FREQ[bassNote]) {
          const hold = this._countHoldSteps(track.bass, bassIdx);
          const dur =
            hold > 1 ? stepDuration * (hold - 0.08) : stepDuration * 0.85;
          this._tone(NOTE_FREQ[bassNote], dur, {
            type: "triangle",
            volume: 0.16,
            startTime: this._nextNoteTime,
            attack: track.bassAttack ?? 0.004,
            sustain: hold > 1,
          });
        }
        if (track.arp) {
          const aIdx = this._stepIndex % track.arp.length;
          const aNote = track.arp[aIdx];
          if (aNote && aNote !== "-" && NOTE_FREQ[aNote]) {
            this._tone(
              NOTE_FREQ[aNote],
              stepDuration * (track.arpDurSteps ?? 5.2),
              {
                type: "triangle",
                volume: 0.13,
                startTime: this._nextNoteTime,
                attack: 0.008,
                filterFreq: track.arpFilter ?? null,
              },
            );
          }
        }
        if (track.morse) {
          const mIdx = this._stepIndex % track.morse.length;
          const mNote = track.morse[mIdx];
          if (mNote && mNote !== "-" && NOTE_FREQ[mNote]) {
            const hold = this._countHoldSteps(track.morse, mIdx);
            const dur =
              hold > 1 ? stepDuration * (hold - 0.1) : stepDuration * 0.85;
            this._tone(NOTE_FREQ[mNote], dur, {
              type: "sine",
              volume: 0.18,
              startTime: this._nextNoteTime,
              attack: 0.005,
              sustain: true,
            });
          }
        }
      }

      this._nextNoteTime += stepDuration;
      this._stepIndex += 1;
    }
  }
}
