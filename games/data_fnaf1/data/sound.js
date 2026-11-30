class SoundSystem {
    constructor() {
        this.ctx = null;
        this.jumpsAudio = new Audio();
        this.jumpsAudio.src = 'data/jumps.mp3';
        this.jumpsAudio.volume = 1.0;
        this.hasCustomJumpscare = false;

        this.jumpsAudio.addEventListener('canplaythrough', () => {
            this.hasCustomJumpscare = true;
        });
        this.jumpsAudio.addEventListener('error', () => {
            this.hasCustomJumpscare = false;
        });
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    playClick() {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(400, this.ctx.currentTime + 0.05);
        gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.05);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.05);
    }

    playDoor() {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(150, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.5, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.2);
    }

    playLight() {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(120, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.08);
    }

    playStatic(duration = 0.15) {
        if (!this.ctx) return;
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
        noise.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start();
    }

    playJumpscare() {
        if (this.hasCustomJumpscare) {
            this.jumpsAudio.currentTime = 0;
            this.jumpsAudio.play().catch(e => {
                this.playSyntheticBassJumpscare();
            });
            return;
        }
        this.playSyntheticBassJumpscare();
    }

    playSyntheticBassJumpscare() {
        if (!this.ctx) return;

        const t = this.ctx.currentTime;
        const masterGain = this.ctx.createGain();
        masterGain.gain.setValueAtTime(4.5, t);

        const bassFilter = this.ctx.createBiquadFilter();
        bassFilter.type = 'lowshelf';
        bassFilter.frequency.setValueAtTime(150, t);
        bassFilter.gain.setValueAtTime(25, t);

        const subOsc = this.ctx.createOscillator();
        subOsc.type = 'sawtooth';
        subOsc.frequency.setValueAtTime(160, t);
        subOsc.frequency.exponentialRampToValueAtTime(35, t + 0.9);

        const screech1 = this.ctx.createOscillator();
        const screech2 = this.ctx.createOscillator();
        screech1.type = 'sawtooth';
        screech2.type = 'square';

        screech1.frequency.setValueAtTime(200, t);
        screech1.frequency.exponentialRampToValueAtTime(2200, t + 0.04);
        screech1.frequency.linearRampToValueAtTime(300, t + 1.2);

        screech2.frequency.setValueAtTime(150, t);
        screech2.frequency.exponentialRampToValueAtTime(1800, t + 0.05);
        screech2.frequency.linearRampToValueAtTime(180, t + 1.2);

        const bufferSize = this.ctx.sampleRate * 1.2;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const noiseData = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            noiseData[i] = (Math.random() * 2 - 1);
        }
        const noiseNode = this.ctx.createBufferSource();
        noiseNode.buffer = buffer;

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(2.5, t);
        noiseGain.gain.exponentialRampToValueAtTime(0.01, t + 1.2);

        const oscGain = this.ctx.createGain();
        oscGain.gain.setValueAtTime(3.0, t);
        oscGain.gain.exponentialRampToValueAtTime(0.01, t + 1.2);

        subOsc.connect(bassFilter);
        screech1.connect(oscGain);
        screech2.connect(oscGain);
        noiseNode.connect(noiseGain);

        bassFilter.connect(masterGain);
        oscGain.connect(masterGain);
        noiseGain.connect(masterGain);
        masterGain.connect(this.ctx.destination);

        subOsc.start(t);
        screech1.start(t);
        screech2.start(t);
        noiseNode.start(t);

        subOsc.stop(t + 1.2);
        screech1.stop(t + 1.2);
        screech2.stop(t + 1.2);
        noiseNode.stop(t + 1.2);
    }
    
    playWin() {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(261.63, this.ctx.currentTime);
        osc.frequency.setValueAtTime(329.63, this.ctx.currentTime + 0.2);
        osc.frequency.setValueAtTime(392.00, this.ctx.currentTime + 0.4);
        osc.frequency.setValueAtTime(523.25, this.ctx.currentTime + 0.6);

        gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 1.2);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 1.2);
    }
}

const sounds = new SoundSystem();