// audio.js - Sistema de audio sintetizado para juego estilo FNAF 1 (Web Audio API)

class FnafAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isMuted = false;

    // Nodos continuos (loops)
    this.fanOsc = null;
    this.fanGain = null;
    this.lightOsc = null;
    this.lightGain = null;
    this.staticNode = null;
    this.staticGain = null;
    this.musicBoxTimer = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.7;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMute(mute) {
    this.isMuted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(mute ? 0 : 0.7, this.ctx.currentTime);
    }
  }

  toggleMute() {
    this.setMute(!this.isMuted);
    return this.isMuted;
  }

  // Crea un buffer de ruido blanco reutilizable
  createNoiseBuffer(duration = 2) {
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  // 1. Ventilador de oficina (sonido ambiente continuo)
  startFan() {
    this.init();
    if (this.fanOsc) return;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(3);
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 140;

    this.fanGain = this.ctx.createGain();
    this.fanGain.gain.value = 0.18;

    noise.connect(filter);
    filter.connect(this.fanGain);
    this.fanGain.connect(this.masterGain);

    noise.start();
    this.fanOsc = noise;
  }

  stopFan() {
    if (this.fanOsc) {
      try { this.fanOsc.stop(); } catch (e) {}
      this.fanOsc.disconnect();
      this.fanOsc = null;
    }
  }

  // 2. Golpe metálico pesado de puerta (abrir / cerrar)
  playDoor() {
    this.init();
    const now = this.ctx.currentTime;

    // Impacto grave
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.28);

    gain.gain.setValueAtTime(0.6, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.31);

    // Fricción metálica
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(0.25);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 850;
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.25, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(now);
  }

  // 3. Zumbido eléctrico de luz del pasillo
  setHallLight(active) {
    this.init();
    if (active) {
      if (this.lightOsc) return;
      this.lightOsc = this.ctx.createOscillator();
      this.lightOsc.type = 'sawtooth';
      this.lightOsc.frequency.value = 60;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 220;

      this.lightGain = this.ctx.createGain();
      this.lightGain.gain.value = 0.12;

      this.lightOsc.connect(filter);
      filter.connect(this.lightGain);
      this.lightGain.connect(this.masterGain);
      this.lightOsc.start();
    } else if (this.lightOsc) {
      try { this.lightOsc.stop(); } catch (e) {}
      this.lightOsc.disconnect();
      this.lightOsc = null;
    }
  }

  // 4. Botón bloqueado (cuando hay un animatrónico en la puerta o sin energía)
  playErrorBeep() {
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(150, now);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  // 5. Subir/bajar monitor y cambiar cámara
  playMonitorToggle(opening = true) {
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(opening ? 220 : 480, now);
    osc.frequency.exponentialRampToValueAtTime(opening ? 520 : 180, now + 0.16);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  playCamBlip() {
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(920, now);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  // 6. Estática de cámaras
  setStatic(active, volume = 0.08) {
    this.init();
    if (active) {
      if (this.staticNode) return;
      this.staticNode = this.ctx.createBufferSource();
      this.staticNode.buffer = this.createNoiseBuffer(2);
      this.staticNode.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1800;

      this.staticGain = this.ctx.createGain();
      this.staticGain.gain.value = volume;

      this.staticNode.connect(filter);
      filter.connect(this.staticGain);
      this.staticGain.connect(this.masterGain);
      this.staticNode.start();
    } else if (this.staticNode) {
      try { this.staticNode.stop(); } catch (e) {}
      this.staticNode.disconnect();
      this.staticNode = null;
    }
  }

  // 7. Caja musical (Marcha del Toreador cuando se acaba la energía)
  startPowerOutMusic() {
    this.init();
    this.stopAllLoops();
    const notes = [
      { f: 392.00, d: 0.35 }, { f: 440.00, d: 0.35 }, { f: 392.00, d: 0.35 },
      { f: 329.63, d: 0.55 }, { f: 261.63, d: 0.35 }, { f: 329.63, d: 0.35 },
      { f: 293.66, d: 0.70 }, { f: 329.63, d: 0.35 }, { f: 349.23, d: 0.35 },
      { f: 392.00, d: 0.35 }, { f: 329.63, d: 0.35 }, { f: 261.63, d: 0.70 }
    ];
    let idx = 0;
    const playNext = () => {
      const n = notes[idx % notes.length];
      this.playMusicBoxNote(n.f, n.d, 0.25);
      idx++;
      this.musicBoxTimer = setTimeout(playNext, n.d * 1000);
    };
    playNext();
  }

  stopPowerOutMusic() {
    if (this.musicBoxTimer) {
      clearTimeout(this.musicBoxTimer);
      this.musicBoxTimer = null;
    }
  }

  // 8. Jumpscare (grito distorsionado)
  playJumpscare() {
    this.init();
    this.stopAllLoops();
    const now = this.ctx.currentTime;

    [190, 245, 310, 420].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = i % 2 === 0 ? 'sawtooth' : 'square';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 1.45, now + 0.15);
      osc.frequency.linearRampToValueAtTime(freq * 0.75, now + 0.95);

      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.05);
    });
  }

  // Nota auxiliar estilo caja musical / campana metálica
  playMusicBoxNote(freq, duration = 0.4, volume = 0.25, delay = 0) {
    const startTime = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.value = 0.22;

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration + 0.35);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + duration + 0.4);
    overtone.stop(startTime + duration + 0.4);
  }

  // 9. SECUENCIA DE VICTORIA 6:00 AM (Campanadas + Melodía alegre + Vítores)
  playVictory6AM() {
    this.init();
    this.stopAllLoops();

    // Parte A: 4 campanadas de reloj (Westminster chimes)
    const chimes = [
      { f: 659.25, t: 0.0, d: 0.55 }, // E5
      { f: 523.25, t: 0.6, d: 0.55 }, // C5
      { f: 587.33, t: 1.2, d: 0.55 }, // D5
      { f: 392.00, t: 1.8, d: 1.10 }  // G4
    ];
    chimes.forEach(c => this.playMusicBoxNote(c.f, c.d, 0.34, c.t));

    // Parte B: Melodía alegre estilo caja musical / carrusel (a partir del seg 3.0)
    const melody = [
      { f: 523.25, t: 3.10, d: 0.25 }, // C5
      { f: 659.25, t: 3.38, d: 0.25 }, // E5
      { f: 783.99, t: 3.66, d: 0.35 }, // G5
      { f: 1046.50, t: 4.05, d: 0.45 }, // C6
      { f: 880.00, t: 4.55, d: 0.25 }, // A5
      { f: 1046.50, t: 4.83, d: 0.45 }, // C6
      { f: 783.99, t: 5.35, d: 0.35 }, // G5
      { f: 659.25, t: 5.73, d: 0.25 }, // E5
      { f: 523.25, t: 6.01, d: 0.70 }  // C5
    ];
    melody.forEach(n => this.playMusicBoxNote(n.f, n.d, 0.28, n.t));

    // Parte C: un breve murmullo de celebración al final
    const now = this.ctx.currentTime + 6.85;
    [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);

      gain.gain.setValueAtTime(0.001, now + i * 0.08);
      gain.gain.linearRampToValueAtTime(0.18, now + i * 0.08 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + i * 0.08);
      osc.stop(now + 0.95);
    });
  }

  // Detiene todos los sonidos continuos y temporizadores del juego
  stopAllLoops() {
    this.stopFan();
    this.setHallLight(false);
    this.setStatic(false);
    this.stopPowerOutMusic();
  }
}

// Disponible tanto en navegadores como al cargar el archivo desde un módulo
if (typeof window !== 'undefined') {
  window.FnafAudio = FnafAudio;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = FnafAudio;
}
