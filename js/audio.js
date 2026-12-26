// /js/audio.js

class SoundManager {
    constructor() {
        this.ctx = null;
        this.volumes = {
            master: 0.8,
            sfx: 0.8,
            plush: 1.0
        };

        this.fanNodes = null;
        this.lightNodes = null;
        this.staticNodes = null;
        this.musicBoxInterval = null;
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    setVolume(type, value) {
        this.volumes[type] = Math.max(0, Math.min(1, value));
        if (this.fanNodes && this.fanNodes.gain) {
            this.fanNodes.gain.gain.setTargetAtTime(0.08 * this.volumes.master * this.volumes.sfx, this.ctx.currentTime, 0.05);
        }
        if (this.lightNodes && this.lightNodes.gain) {
            this.lightNodes.gain.gain.setTargetAtTime(0.06 * this.volumes.master * this.volumes.sfx, this.ctx.currentTime, 0.05);
        }
        if (this.staticNodes && this.staticNodes.gain) {
            this.staticNodes.gain.gain.setTargetAtTime(0.07 * this.volumes.master * this.volumes.sfx, this.ctx.currentTime, 0.05);
        }
    }

    createNoiseBuffer(duration = 2) {
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        return buffer;
    }

    playPlushSqueak() {
        this.init();
        const now = this.ctx.currentTime;
        const vol = 0.25 * this.volumes.master * this.volumes.plush;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(1400, now);
        osc.frequency.exponentialRampToValueAtTime(2800, now + 0.07);
        osc.frequency.exponentialRampToValueAtTime(1900, now + 0.16);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(vol, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.19);
    }

    toggleFan(turnOn) {
        this.init();
        if (turnOn) {
            if (this.fanNodes) return;
            const noise = this.ctx.createBufferSource();
            noise.buffer = this.createNoiseBuffer(3);
            noise.loop = true;

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 180;

            const gain = this.ctx.createGain();
            const vol = 0.08 * this.volumes.master * this.volumes.sfx;
            gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(vol, this.ctx.currentTime + 0.4);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);

            noise.start();
            this.fanNodes = { noise, gain };
        } else {
            if (!this.fanNodes) return;
            const { noise, gain } = this.fanNodes;
            gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.15);
            setTimeout(() => {
                try { noise.stop(); noise.disconnect(); } catch (e) {}
            }, 500);
            this.fanNodes = null;
        }
    }

    playDoor() {
        this.init();
        const now = this.ctx.currentTime;
        const vol = 0.35 * this.volumes.master * this.volumes.sfx;

        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(38, now + 0.25);

        oscGain.gain.setValueAtTime(vol, now);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

        osc.connect(oscGain);
        oscGain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);

        const noise = this.ctx.createBufferSource();
        noise.buffer = this.createNoiseBuffer(0.25);
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 900;

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(vol * 0.5, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(this.ctx.destination);
        noise.start(now);
    }

    toggleLightSound(turnOn) {
        this.init();
        if (turnOn) {
            if (this.lightNodes) return;
            const osc = this.ctx.createOscillator();
            osc.type = 'sawtooth';
            osc.frequency.value = 60;

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 240;

            const gain = this.ctx.createGain();
            gain.gain.value = 0.06 * this.volumes.master * this.volumes.sfx;

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            this.lightNodes = { osc, gain };
        } else {
            if (!this.lightNodes) return;
            try {
                this.lightNodes.osc.stop();
                this.lightNodes.osc.disconnect();
            } catch (e) {}
            this.lightNodes = null;
        }
    }

    playCameraFlip(opening) {
        this.init();
        const now = this.ctx.currentTime;
        const vol = 0.2 * this.volumes.master * this.volumes.sfx;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(opening ? 300 : 600, now);
        osc.frequency.exponentialRampToValueAtTime(opening ? 700 : 250, now + 0.12);

        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.14);

        this.toggleCameraStatic(opening);
    }

    toggleCameraStatic(active) {
        if (active) {
            if (this.staticNodes) return;
            const noise = this.ctx.createBufferSource();
            noise.buffer = this.createNoiseBuffer(2);
            noise.loop = true;

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = 1800;

            const gain = this.ctx.createGain();
            gain.gain.value = 0.07 * this.volumes.master * this.volumes.sfx;

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);
            noise.start();
            this.staticNodes = { noise, gain };
        } else {
            if (!this.staticNodes) return;
            try {
                this.staticNodes.noise.stop();
                this.staticNodes.noise.disconnect();
            } catch (e) {}
            this.staticNodes = null;
        }
    }

    playRedButton() {
        this.init();
        const now = this.ctx.currentTime;
        const vol = 0.3 * this.volumes.master * this.volumes.sfx;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(180, now + 0.08);

        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.1);
    }

    playFoxyKnock() {
        this.init();
        const vol = 0.45 * this.volumes.master * this.volumes.sfx;

        [0, 0.25, 0.5].forEach((delay) => {
            const now = this.ctx.currentTime + delay;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(110, now);
            osc.frequency.exponentialRampToValueAtTime(30, now + 0.18);

            gain.gain.setValueAtTime(vol, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.21);
        });
    }

    playPowerOutage() {
        this.init();
        this.stopAllContinuous();
        const now = this.ctx.currentTime;
        const vol = 0.3 * this.volumes.master * this.volumes.sfx;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(25, now + 1.5);

        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 1.65);
    }

    playToreadorMarch() {
        this.init();
        this.stopToreadorMarch();

        const melody = [
            { f: 392.00, d: 0.4 },
            { f: 440.00, d: 0.2 },
            { f: 392.00, d: 0.4 },
            { f: 329.63, d: 0.4 },
            { f: 329.63, d: 0.4 },
            { f: 329.63, d: 0.2 },
            { f: 349.23, d: 0.2 },
            { f: 392.00, d: 0.4 },
            { f: 329.63, d: 0.4 },
            { f: 392.00, d: 0.2 },
            { f: 440.00, d: 0.8 }
        ];

        let step = 0;
        const playNextNote = () => {
            if (step >= melody.length) step = 0;
            const note = melody[step];
            const now = this.ctx.currentTime;
            const vol = 0.22 * this.volumes.master * this.volumes.sfx;

            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(note.f, now);

            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(vol, now + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, now + note.d + 0.15);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + note.d + 0.16);

            step++;
            this.musicBoxInterval = setTimeout(playNextNote, note.d * 1000);
        };

        playNextNote();
    }

    stopToreadorMarch() {
        if (this.musicBoxInterval) {
            clearTimeout(this.musicBoxInterval);
            this.musicBoxInterval = null;
        }
    }

    playJumpscare() {
        this.init();
        this.stopAllContinuous();
        const now = this.ctx.currentTime;
        const vol = 0.4 * this.volumes.master * this.volumes.sfx;

        [180, 235, 310, 440].forEach((freq) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, now);
            osc.frequency.linearRampToValueAtTime(freq * 1.4, now + 0.1);
            osc.frequency.linearRampToValueAtTime(freq * 0.7, now + 0.8);

            gain.gain.setValueAtTime(vol * 0.4, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.95);
        });
    }

    stopAllContinuous() {
        this.toggleFan(false);
        this.toggleLightSound(false);
        this.toggleCameraStatic(false);
        this.stopToreadorMarch();
    }
}

const soundManager = new SoundManager();