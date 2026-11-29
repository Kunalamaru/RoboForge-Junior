/* ==========================================================================
   ROBOFORGE JUNIOR — js/audio.js
   Lazy-Loaded Tone.js Robotics Foley Synthesizer + Coach Meera Web Speech API
   ========================================================================== */

(function () {
    'use strict';

    window.RoboForge = window.RoboForge || {};

    let initialized = false;
    let synths = null;
    let lastPlayTimes = {};
    let preferredVoice = null;

    // Cooldowns (ms) prevent rapid canvas frame calls from overloading Tone.js
    const SFX_COOLDOWNS = {
        propeller: 145,
        turbo:     180,
        spray:     110,
        wrench:    60,
        click:     45,
        coin:      60,
        wrong:     120,
        laser:     90,
        sonar:     140,
        splash:    100
    };

    /* ----------------------------------------------------------------------
       LAZY TONE.JS SYNTHESIS SETUP (Safe Offline & Mobile Autoplay Friendly)
    ---------------------------------------------------------------------- */
    function isSoundEnabled() {
        return !(window.RoboForge.state && window.RoboForge.state.soundOn === false);
    }

    function isVoiceEnabled() {
        return !(window.RoboForge.state && window.RoboForge.state.voiceOn === false);
    }

    function ensureAudioReady() {
        if (typeof window.Tone === 'undefined') return false;
        try {
            if (window.Tone.context && window.Tone.context.state !== 'running') {
                window.Tone.start().catch(() => {});
            }
            if (initialized && synths) return true;

            const Tone = window.Tone;

            // Polyphonic bright synth for chimes, victory fanfare, coins & clicks
            const chime = new Tone.PolySynth(Tone.Synth, {
                maxPolyphony: 8,
                oscillator: { type: 'triangle' },
                envelope: { attack: 0.008, decay: 0.14, sustain: 0.08, release: 0.25 }
            }).toDestination();
            chime.volume.value = -8;

            // Metallic ratchet / wrench click synth
            const ratchet = new Tone.PolySynth(Tone.Synth, {
                maxPolyphony: 4,
                oscillator: { type: 'square' },
                envelope: { attack: 0.002, decay: 0.045, sustain: 0, release: 0.03 }
            }).toDestination();
            ratchet.volume.value = -14;

            // Filtered noise for water-cannon spray, splash, heat sizzle & electric crackle
            const noiseFilter = new Tone.Filter(1800, 'bandpass').toDestination();
            const noise = new Tone.NoiseSynth({
                noise: { type: 'white' },
                envelope: { attack: 0.005, decay: 0.14, sustain: 0, release: 0.08 }
            }).connect(noiseFilter);
            noise.volume.value = -12;

            // Low sawtooth / membrane synth for engine turbo, rotor whir, thud & wrong buzz
            const bass = new Tone.MembraneSynth({
                pitchDecay: 0.06,
                octaves: 3,
                envelope: { attack: 0.005, decay: 0.18, sustain: 0, release: 0.12 }
            }).toDestination();
            bass.volume.value = -10;

            // Sci-fi laser & sonar sweep synth
            const sweep = new Tone.Synth({
                oscillator: { type: 'sine' },
                envelope: { attack: 0.005, decay: 0.2, sustain: 0.05, release: 0.2 }
            }).toDestination();
            sweep.volume.value = -9;

            synths = { chime, ratchet, noise, noiseFilter, bass, sweep };
            initialized = true;
            return true;
        } catch (err) {
            console.warn('RoboForge Audio init skipped:', err);
            return false;
        }
    }

    /* ----------------------------------------------------------------------
       SYNTHESIZED ROBOTICS FOLEY SFX ENGINE
    ---------------------------------------------------------------------- */
    function playSfx(type) {
        if (!isSoundEnabled()) return;

        const nowMs = Date.now();
        const cd = SFX_COOLDOWNS[type] || 30;
        if (lastPlayTimes[type] && (nowMs - lastPlayTimes[type]) < cd) {
            return;
        }
        lastPlayTimes[type] = nowMs;

        if (!ensureAudioReady()) return;

        try {
            const Tone = window.Tone;
            const t = Tone.now() + 0.005;

            switch (type) {
                case 'wrench':
                    // Crisp 2-click mechanical ratchet snap
                    synths.ratchet.triggerAttackRelease('C5', '32n', t);
                    synths.ratchet.triggerAttackRelease('G5', '32n', t + 0.055);
                    break;

                case 'click':
                    synths.chime.triggerAttackRelease('E5', '32n', t);
                    break;

                case 'unequip':
                    synths.chime.triggerAttackRelease('C5', '32n', t);
                    synths.chime.triggerAttackRelease('A4', '32n', t + 0.04);
                    break;

                case 'coin':
                    synths.chime.triggerAttackRelease('B5', '16n', t);
                    synths.chime.triggerAttackRelease('E6', '8n', t + 0.075);
                    break;

                case 'victory':
                    synths.chime.triggerAttackRelease('C5', '16n', t);
                    synths.chime.triggerAttackRelease('E5', '16n', t + 0.09);
                    synths.chime.triggerAttackRelease('G5', '16n', t + 0.18);
                    synths.chime.triggerAttackRelease(['C6', 'E6'], '4n', t + 0.28);
                    break;

                case 'zap':
                    // Electric short-circuit spark buzz
                    synths.noiseFilter.frequency.setValueAtTime(3200, t);
                    synths.noise.triggerAttackRelease('16n', t);
                    synths.ratchet.triggerAttackRelease('A3', '32n', t);
                    synths.ratchet.triggerAttackRelease('D#3', '16n', t + 0.05);
                    synths.ratchet.triggerAttackRelease('G#2', '16n', t + 0.11);
                    break;

                case 'splash':
                    // Water splash + bubble bloop
                    synths.noiseFilter.frequency.setValueAtTime(1100, t);
                    synths.noise.triggerAttackRelease('8n', t);
                    synths.sweep.triggerAttackRelease(260, '16n', t);
                    synths.sweep.frequency.setValueAtTime(260, t);
                    synths.sweep.frequency.exponentialRampToValueAtTime(640, t + 0.14);
                    break;

                case 'spray':
                    // Pressurized water-cannon jet hiss
                    synths.noiseFilter.frequency.setValueAtTime(2400, t);
                    synths.noise.triggerAttackRelease('16n', t);
                    break;

                case 'propeller':
                    // Soft rhythmic quadcopter rotor chop
                    synths.bass.triggerAttackRelease('C2', '32n', t);
                    synths.noiseFilter.frequency.setValueAtTime(620, t);
                    synths.noise.triggerAttackRelease('32n', t);
                    break;

                case 'turbo':
                    // Rising nitro racer engine rev
                    synths.bass.triggerAttackRelease('G2', '16n', t);
                    synths.chime.triggerAttackRelease('D4', '32n', t + 0.04);
                    break;

                case 'laser':
                    // Sci-fi space asteroid blaster pulse
                    synths.sweep.triggerAttackRelease('C6', '16n', t);
                    synths.sweep.frequency.setValueAtTime(1046, t);
                    synths.sweep.frequency.exponentialRampToValueAtTime(240, t + 0.14);
                    break;

                case 'sonar':
                    // Clean ultrasonic / submarine radar ping
                    synths.chime.triggerAttackRelease('A5', '8n', t);
                    synths.chime.triggerAttackRelease('E6', '16n', t + 0.11);
                    break;

                case 'pop':
                    // Popping snap-clips flying off
                    synths.bass.triggerAttackRelease('E3', '32n', t);
                    synths.chime.triggerAttackRelease('G4', '32n', t + 0.06);
                    synths.chime.triggerAttackRelease('B4', '32n', t + 0.13);
                    break;

                case 'thud':
                    // Heavy robot hopping and thudding back down
                    synths.bass.triggerAttackRelease('A1', '8n', t);
                    synths.bass.triggerAttackRelease('F1', '8n', t + 0.22);
                    break;

                case 'heat':
                    // Thermal lava sizzle
                    synths.noiseFilter.frequency.setValueAtTime(4200, t);
                    synths.noise.triggerAttackRelease('8n', t);
                    break;

                case 'wrong':
                default:
                    synths.ratchet.triggerAttackRelease('E3', '16n', t);
                    synths.ratchet.triggerAttackRelease('C3', '8n', t + 0.09);
                    break;
            }
        } catch (err) {
            // Silently swallow scheduling collisions to keep gameplay 60fps smooth
        }
    }

    /* ----------------------------------------------------------------------
       COACH MEERA VOICE NARRATION (Web Speech API — Soft Female Voice)
    ---------------------------------------------------------------------- */
    function pickCoachMeeraVoice() {
        if (typeof window.speechSynthesis === 'undefined') return null;
        try {
            const voices = window.speechSynthesis.getVoices() || [];
            if (!voices.length) return null;

            const english = voices.filter(v => /^en/i.test(v.lang));
            const pool = english.length ? english : voices;

            const preferredNames = [
                'Google UK English Female',
                'Google US English',
                'Samantha',
                'Victoria',
                'Karen',
                'Moira',
                'Tessa',
                'Microsoft Zira',
                'Microsoft Aria',
                'Microsoft Neerja',
                'Microsoft Heera',
                'Female'
            ];

            for (let i = 0; i < preferredNames.length; i++) {
                const needle = preferredNames[i].toLowerCase();
                const found = pool.find(v => v.name.toLowerCase().includes(needle));
                if (found) {
                    preferredVoice = found;
                    return found;
                }
            }

            preferredVoice = pool[0];
            return preferredVoice;
        } catch (err) {
            return null;
        }
    }

    if (typeof window.speechSynthesis !== 'undefined' && typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
        window.speechSynthesis.onvoiceschanged = pickCoachMeeraVoice;
    }

    function cleanSpeechText(text) {
        return String(text || '')
            // Remove common emoji / pictograph ranges so speech sounds natural for kids
            .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ' ')
            .replace(/→/g, ' then ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function stopSpeaking() {
        if (typeof window.speechSynthesis === 'undefined') return;
        try {
            window.speechSynthesis.cancel();
        } catch (err) {}
    }

    function speak(text, force) {
        if (!force && !isVoiceEnabled()) return;
        if (typeof window.speechSynthesis === 'undefined') return;

        const cleaned = cleanSpeechText(text);
        if (!cleaned) return;

        try {
            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(cleaned);
            const voice = preferredVoice || pickCoachMeeraVoice();
            if (voice) utter.voice = voice;
            utter.lang = (voice && voice.lang) || 'en-US';
            utter.pitch = 1.12;
            utter.rate = 0.96;
            utter.volume = 0.95;
            window.speechSynthesis.speak(utter);
        } catch (err) {
            // Safe fallback if browser blocks speech synthesis
        }
    }

    function speakPart(part) {
        if (!part) return;
        const badgeSummary = (part.badges || []).map(b => b.text).join(', ');
        const text = `${part.name}. ${badgeSummary ? badgeSummary + '. ' : ''}${part.desc || ''}`;
        speak(text, true);
    }

    /* ----------------------------------------------------------------------
       HUD TOGGLE HANDLERS
    ---------------------------------------------------------------------- */
    function toggleSound() {
        const st = window.RoboForge.state;
        if (!st) return;
        st.soundOn = !st.soundOn;
        if (window.RoboForge.Profiles) window.RoboForge.Profiles.save();
        if (st.soundOn) {
            playSfx('coin');
        }
        if (window.RoboForge.App && window.RoboForge.App.showToast) {
            window.RoboForge.App.showToast(st.soundOn ? '🔊 Sound Effects ON' : '🔇 Sound Effects Muted', 'sky');
        }
    }

    function toggleVoice() {
        const st = window.RoboForge.state;
        if (!st) return;
        st.voiceOn = !st.voiceOn;
        if (window.RoboForge.Profiles) window.RoboForge.Profiles.save();
        if (st.voiceOn) {
            speak('Hi! I am Coach Meera. Let us build awesome robots together!', true);
        } else {
            stopSpeaking();
        }
        if (window.RoboForge.App && window.RoboForge.App.showToast) {
            window.RoboForge.App.showToast(st.voiceOn ? '🗣️ Coach Meera Voice ON' : '🤫 Coach Meera Voice OFF', 'violet');
        }
    }

    window.RoboForge.Audio = {
        playSfx,
        speak,
        speakPart,
        stopSpeaking,
        toggleSound,
        toggleVoice
    };
})();