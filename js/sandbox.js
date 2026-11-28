/* ==========================================================================
   ROBOFORGE JUNIOR — js/sandbox.js
   10 Playable HTML5 Canvas Mini-Games, World Mutators, Build-to-Play Specs,
   Boss Mechanics, 3-Star Toy Mastery, Smart Auto-Assist & Two-Thumb Controls
   ========================================================================== */

(function () {
    'use strict';

    window.RoboForge = window.RoboForge || {};

    let toyRaf = null;
    let activeToyMission = null;
    let activeToyId = 'glowbug';
    let activeToySpecs = null;
    let toyState = null;

    const keysHeld = {
        left: false,
        right: false,
        up: false,
        down: false,
        action: false,
        secondary: false
    };

    /* ----------------------------------------------------------------------
       MATH & CANVAS COMPATIBILITY HELPERS
    ---------------------------------------------------------------------- */
    function distToSegment(px, py, x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const lenSq = dx * dx + dy * dy;
        if (lenSq === 0) return Math.hypot(px - x1, py - y1);
        let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
        t = Math.max(0, Math.min(1, t));
        return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    }

    function drawRoundRect(ctx, x, y, w, h, r) {
        if (typeof ctx.roundRect === 'function') {
            ctx.beginPath();
            ctx.roundRect(x, y, w, h, r);
            return;
        }
        const rad = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + rad, y);
        ctx.arcTo(x + w, y, x + w, y + h, rad);
        ctx.arcTo(x + w, y + h, x, y + h, rad);
        ctx.arcTo(x, y + h, x, y, rad);
        ctx.arcTo(x, y, x + w, y, rad);
        ctx.closePath();
    }

    function playSfx(type) {
        if (window.RoboForge.Audio) {
            window.RoboForge.Audio.playSfx(type);
        }
    }

    function clearKeysHeld() {
        keysHeld.left = false;
        keysHeld.right = false;
        keysHeld.up = false;
        keysHeld.down = false;
        keysHeld.action = false;
        keysHeld.secondary = false;
        document.querySelectorAll('.touch-ctrl-btn.is-pressed').forEach(btn => {
            btn.classList.remove('is-pressed');
        });
    }

    /* ----------------------------------------------------------------------
       TRUE BUILD-TO-PLAY SPECS COMPUTATION (Reads state.savedBuilds)
    ---------------------------------------------------------------------- */
    function computeBuildSpecs(mission) {
        const st = window.RoboForge.state || {};
        const Catalog = window.RoboForge.Catalog;
        const saved = (st.savedBuilds && st.savedBuilds[mission.id]) || st.currentSlots || {};

        const power  = Catalog.getPart(saved.power);
        const mover  = Catalog.getPart(saved.mover);
        const brain  = Catalog.getPart(saved.brain);
        const output = Catalog.getPart(saved.output);
        const frame  = Catalog.getPart(saved.frame);

        const volts = power ? power.volts : 3;
        const speedMult = volts >= 24 ? 1.38 : volts >= 11.1 ? 1.24 : volts >= 9 ? 1.12 : 1.0;

        const paintObj = Catalog.getPaint(st.equippedPaint || saved.paint || 'sky_blue');
        const stickerObj = Catalog.getSticker(st.equippedSticker || saved.sticker || 'none');

        return {
            volts,
            speedMult,
            isSolar: Boolean(power && power.isSolar),
            paintHex: paintObj ? paintObj.hex : '#0EA5E9',
            paintName: paintObj ? paintObj.name : 'Sky Blue',
            stickerEmoji: stickerObj ? stickerObj.emoji : '',
            lightLevel: output ? (output.outputLevel || 1) : 1,
            smartLevel: brain ? (brain.smartLevel || 0) : 0,
            hasTreads: Boolean(mover && mover.moverType === 'treads'),
            hasIon: Boolean(mover && mover.moverType === 'ion_thruster'),
            frameName: frame ? frame.name : 'Custom Chassis'
        };
    }

    function renderSpecsBar() {
        const bar = document.getElementById('toy-specs-bar');
        if (!bar || !activeToySpecs) return;
        const sp = activeToySpecs;
        const pills = [
            `<span class="bg-amber-500/20 border border-amber-400/40 text-amber-200 px-2 py-0.5 rounded-full">⚡ ${sp.volts}V (${Math.round(sp.speedMult * 100)}% Speed)</span>`
        ];
        if (sp.hasTreads) {
            pills.push('<span class="bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 px-2 py-0.5 rounded-full">⛓️ Crater-Glide Treads</span>');
        }
        if (sp.hasIon) {
            pills.push('<span class="bg-violet-500/25 border border-violet-400/40 text-violet-200 px-2 py-0.5 rounded-full">🌌 Plasma Ion Plumes</span>');
        }
        if (sp.lightLevel >= 3) {
            pills.push('<span class="bg-yellow-500/20 border border-yellow-400/40 text-yellow-200 px-2 py-0.5 rounded-full">🔦 +45% Wide Searchlight</span>');
        }
        if (sp.smartLevel >= 1) {
            pills.push(`<span class="bg-sky-500/20 border border-sky-400/40 text-sky-200 px-2 py-0.5 rounded-full">🧠 Smart Brain Lv.${sp.smartLevel}</span>`);
        }
        pills.push(
            `<span class="inline-flex items-center gap-1 bg-slate-800 border border-slate-600 text-slate-200 px-2 py-0.5 rounded-full">` +
            `<span class="w-2.5 h-2.5 rounded-full inline-block border border-white" style="background:${sp.paintHex}"></span>` +
            `<span>${sp.stickerEmoji ? sp.stickerEmoji + ' ' : ''}${sp.paintName.split(' ')[0]}</span></span>`
        );
        bar.innerHTML = pills.join('');
    }

    function updateAutoAssistButton() {
        const btn = document.getElementById('toy-assist-btn');
        const lbl = document.getElementById('toy-assist-label');
        const st = window.RoboForge.state;
        if (!btn || !lbl || !activeToySpecs) return;

        if (activeToySpecs.smartLevel >= 1) {
            btn.classList.remove('hidden');
            const isOn = Boolean(st && st.autoAssistOn);
            lbl.textContent = isOn ? 'Auto-Assist: ON' : 'Auto-Assist: OFF';
            btn.className = isOn
                ? 'px-2.5 py-1.5 rounded-xl font-extrabold text-xs border transition flex items-center gap-1 bg-emerald-500/25 text-emerald-200 border-emerald-400/60 hover:bg-emerald-500/35'
                : 'px-2.5 py-1.5 rounded-xl font-extrabold text-xs border transition flex items-center gap-1 bg-slate-700 text-slate-300 border-slate-500 hover:bg-slate-600';
        } else {
            btn.classList.add('hidden');
        }
    }

    function toggleAutoAssist() {
        const st = window.RoboForge.state;
        if (!st || !activeToySpecs || activeToySpecs.smartLevel < 1) return;
        st.autoAssistOn = !st.autoAssistOn;
        if (window.RoboForge.Profiles) window.RoboForge.Profiles.save();
        updateAutoAssistButton();
        playSfx('click');
        if (window.RoboForge.App) {
            window.RoboForge.App.showToast(
                st.autoAssistOn ? '🧠 Smart Auto-Sensor Assist: ON!' : '🧠 Smart Auto-Sensor Assist: OFF (Manual Mode)',
                'sky'
            );
        }
    }

    /* ----------------------------------------------------------------------
       MINI-GAME SPECIFIC ACTION TRIGGERS
    ---------------------------------------------------------------------- */
    function triggerRacerLane(dir) {
        if (!toyState || toyState.won || activeToyId !== 'racer') return;
        const nextLane = Math.max(0, Math.min(2, toyState.lane + dir));
        if (nextLane !== toyState.lane) {
            toyState.lane = nextLane;
            playSfx('click');
        }
    }

    function triggerBeaconColor() {
        if (!toyState || toyState.won || activeToyId !== 'beacon') return;
        toyState.colorIdx = (toyState.colorIdx + 1) % 3;
        playSfx('click');
    }

    function triggerClawAction() {
        if (!toyState || toyState.won || activeToyId !== 'claw') return;
        if (toyState.phase !== 'idle') return;

        if (toyState.carrying) {
            const cube = toyState.carrying;
            const inBin = toyState.x >= toyState.binX - 10 && toyState.x <= toyState.binX + toyState.binW + 10;
            if (inBin) {
                cube.done = true;
                toyState.carrying = null;
                toyState.score++;
                playSfx('coin');
                updateScorePill(`Sorted: ${toyState.score} / ${toyState.goal}`);
                if (toyState.score >= toyState.goal) finishToyWin();
            } else {
                // Drop safely back onto floor where crane is
                cube.y = toyState.floorY;
                toyState.carrying = null;
                playSfx('unequip');
            }
        } else {
            toyState.phase = 'lowering';
            playSfx('wrench');
        }
    }

    function triggerRoverJump() {
        if (!toyState || toyState.won || activeToyId !== 'rover') return;
        if (toyState.onGround) {
            const wt = activeToyMission.worldTheme;
            const isLowGrav = wt && (wt.mutator === 'lowgrav' || wt.mutator === 'quantum');
            toyState.vy = isLowGrav ? -9.2 : -10.2;
            toyState.onGround = false;
            playSfx('propeller');
        }
    }

    function triggerRoverSonar() {
        if (!toyState || toyState.won || activeToyId !== 'rover') return;
        toyState.sonarR = 14;
        playSfx('sonar');
        toyState.mounds.forEach(md => {
            if (!md.found && !md.revealed && Math.abs(md.x - toyState.x) < 105) {
                md.revealed = true;
                md.popY = 26;
                playSfx('coin');
            }
        });
    }

    function triggerRescueSpray() {
        if (!toyState || toyState.won || activeToyId !== 'rescue') return;
        if (toyState.sprayCd > 0) return;
        toyState.sprayCd = 11;
        toyState.jets.push({ x: toyState.x, y: toyState.y - 24, vy: -7.6 });
        playSfx('spray');
    }

    function triggerSpacePulse() {
        if (!toyState || toyState.won || activeToyId !== 'space') return;
        if (toyState.pulseR > 18) return;
        toyState.pulseR = 16;
        playSfx('laser');

        const w = 640;
        const h = 360;
        const newSplits = [];
        toyState.asteroids = toyState.asteroids.filter(a => {
            const d = Math.hypot(a.x - toyState.x, a.y - toyState.y);
            if (d < 112) {
                if (a.isBossBig) {
                    // Boss giant asteroid splits into 2 nimble mini asteroids pushed outward
                    const ang = Math.atan2(a.y - toyState.y, a.x - toyState.x);
                    newSplits.push(
                        { x: a.x, y: a.y, vx: Math.cos(ang + 0.6) * 2.1, vy: Math.sin(ang + 0.6) * 2.1, r: 15, isBossBig: false },
                        { x: a.x, y: a.y, vx: Math.cos(ang - 0.6) * 2.1, vy: Math.sin(ang - 0.6) * 2.1, r: 15, isBossBig: false }
                    );
                    return false;
                }
                // Respawn blasted normal asteroid safely at an edge
                a.x = Math.random() < 0.5 ? -20 : w + 20;
                a.y = 30 + Math.random() * (h - 60);
                return true;
            }
            return true;
        });
        if (newSplits.length) {
            toyState.asteroids.push(...newSplits);
        }
    }

    function triggerGlowFlash() {
        if (!toyState || toyState.won || activeToyId !== 'glowbug') return;
        toyState.flashTimer = 42;
        playSfx('sonar');
    }

    function updateScorePill(text) {
        const el = document.getElementById('toy-score-pill');
        if (el) el.textContent = text;
    }

    /* ----------------------------------------------------------------------
       MINI-GAME STATE INITIALIZATION (ALL 10 GAMES)
    ---------------------------------------------------------------------- */
    function initMiniGameState(mission) {
        const w = 640;
        const h = 360;
        const goal = mission.toyGoal || 4;
        const isBoss = Boolean(mission.isBoss);
        const mode = mission.toyMode || 'glowbug';

        if (mode === 'drone') {
            const rings = [];
            for (let i = 0; i < goal; i++) {
                const rx = 120 + ((w - 190) / Math.max(1, goal - 1)) * i;
                const ry = 76 + ((i % 2 === 0) ? 0 : 120) + (Math.random() * 28 - 14);
                rings.push({ x: rx, y: ry, baseY: ry, phase: i * 1.4, got: false });
            }
            updateScorePill(`Rings: 0 / ${goal}`);
            return { x: 64, y: h * 0.52, vx: 0, vy: 0, propAngle: 0, windPhase: 0, rings, score: 0, goal, bumps: 0, won: false };
        }

        if (mode === 'racer') {
            const lanesY = [h * 0.23, h * 0.5, h * 0.77];
            const items = [];
            // Guarantee generous non-overlapping spacing between cones & trophies
            const totalItems = goal + 4;
            for (let i = 0; i < totalItems; i++) {
                const isTrophy = i < goal;
                items.push({
                    kind: isTrophy ? 'trophy' : 'cone',
                    x: w + 80 + i * 168,
                    lane: (i * 2 + (isTrophy ? 0 : 1)) % 3,
                    got: false
                });
            }
            updateScorePill(`Collected: 0 / ${goal}`);
            return {
                lane: 1, y: lanesY[1], lanesY, stripeX: 0,
                items, bumpTimer: 0, shake: 0,
                rival: isBoss ? { x: 240, lane: 0, y: lanesY[0], timer: 0 } : null,
                score: 0, goal, bumps: 0, won: false
            };
        }

        if (mode === 'beacon') {
            const palette = ['#EF4444', '#FACC15', '#22D3EE'];
            const names = ['RED', 'GOLD', 'CYAN'];
            const orbs = [];
            for (let i = 0; i < 4; i++) {
                orbs.push({
                    x: 64 + i * 165,
                    y: -30 - i * 85,
                    vy: 1.85 + (i % 2) * 0.35,
                    colorIdx: i % 3
                });
            }
            updateScorePill(`Matched: 0 / ${goal}`);
            return { x: w * 0.5, colorIdx: 0, palette, names, orbs, score: 0, goal, bumps: 0, won: false };
        }

        if (mode === 'claw') {
            const floorY = h - 38;
            const binW = 104;
            const binX = w - 132;
            const colors = ['#38BDF8', '#F59E0B', '#EC4899', '#A855F7', '#10B981', '#F97316'];
            const cubes = [];
            for (let i = 0; i < goal; i++) {
                const cx = 66 + i * Math.min(82, (binX - 110) / Math.max(1, goal));
                cubes.push({ x: cx, y: floorY, color: colors[i % colors.length], done: false });
            }
            updateScorePill(`Sorted: 0 / ${goal}`);
            return {
                x: 90, armY: 56, phase: 'idle', carrying: null,
                cubes, binX, binW, floorY,
                score: 0, goal, bumps: 0, won: false
            };
        }

        if (mode === 'submarine') {
            const bubbles = [];
            for (let i = 0; i < 16; i++) {
                bubbles.push({ x: Math.random() * w, y: Math.random() * h, r: 2.5 + Math.random() * 4.5 });
            }
            const jellies = [];
            const jCount = isBoss ? 4 : 3;
            for (let i = 0; i < jCount; i++) {
                jellies.push({ x: 175 + i * 125, baseY: 95 + (i % 2) * 115, phase: i * 1.7 });
            }
            const pearls = [];
            for (let i = 0; i < goal; i++) {
                pearls.push({
                    x: 130 + ((w - 190) / Math.max(1, goal - 1)) * i,
                    y: 66 + ((i % 2) ? 185 : 55),
                    got: false
                });
            }
            updateScorePill(`Found: 0 / ${goal}`);
            return { x: 56, y: h * 0.45, vy: 0, invuln: 0, bubbles, jellies, pearls, score: 0, goal, bumps: 0, won: false };
        }

        if (mode === 'rover') {
            const groundY = h - 56;
            const craters = [{ x: 205, w: 66 }, { x: 385, w: 72 }, { x: 535, w: 62 }];
            const mounds = [];
            // Spawn buried crystals strictly clear of crater centers!
            const safeXs = [115, 295, 465, 595, 148, 332, 495, 256];
            for (let i = 0; i < goal; i++) {
                mounds.push({
                    x: safeXs[i % safeXs.length],
                    revealed: false,
                    found: false,
                    shimmer: i * 1.1,
                    popY: 0
                });
            }
            updateScorePill(`Crystals: 0 / ${goal}`);
            return {
                x: 48, y: groundY, vy: 0, groundY, onGround: true,
                craters, mounds, sonarR: 0, slowTimer: 0, autoCd: 0,
                score: 0, goal, bumps: 0, won: false
            };
        }

        if (mode === 'linetrack') {
            const pts = [];
            for (let i = 0; i < goal; i++) {
                const px = 128 + ((w - 185) / Math.max(1, goal - 1)) * i;
                const py = i % 2 === 0 ? 92 : h - 86;
                pts.push({ x: px, y: py, done: false });
            }
            updateScorePill(`Checkpoints: 0 / ${goal}`);
            return {
                x: 42, y: h * 0.5, pts, nextIdx: 0, onTrack: true, offTicks: 0,
                score: 0, goal, bumps: 0, won: false
            };
        }

        if (mode === 'rescue') {
            const fires = [];
            const hpEach = isBoss ? 3 : 2;
            for (let i = 0; i < goal; i++) {
                fires.push({
                    x: 86 + ((w - 172) / Math.max(1, goal - 1)) * i,
                    y: 74 + (i % 2) * 48,
                    hp: hpEach,
                    out: false,
                    flicker: i * 1.3
                });
            }
            updateScorePill(`Cleared: 0 / ${goal}`);
            return {
                x: w * 0.5, y: h - 42,
                fires, jets: [], particles: [],
                sprayCd: 0, autoCd: 0,
                score: 0, goal, bumps: 0, won: false
            };
        }

        if (mode === 'space') {
            const sats = [];
            for (let i = 0; i < goal; i++) {
                sats.push({
                    x: 110 + ((w - 175) / Math.max(1, goal - 1)) * i,
                    y: 66 + ((i % 2) ? 190 : 40),
                    got: false
                });
            }
            const asteroids = [];
            const aCount = isBoss ? 4 : 3;
            for (let i = 0; i < aCount; i++) {
                asteroids.push({
                    x: 200 + i * 115,
                    y: 70 + (i % 2) * 180,
                    vx: (i % 2 === 0 ? 1.45 : -1.45),
                    vy: (i % 3 === 0 ? 1.15 : -1.15),
                    r: (isBoss && i === 0) ? 24 : 16,
                    isBossBig: isBoss && i === 0
                });
            }
            updateScorePill(`Collected: 0 / ${goal}`);
            return {
                x: 56, y: h * 0.5, knockVx: 0, knockVy: 0, invuln: 0,
                pulseR: 0, autoCd: 0, sats, asteroids,
                score: 0, goal, bumps: 0, won: false
            };
        }

        // Default: Glow-Bug Firefly Spotlight Hunt
        const targets = [];
        for (let i = 0; i < goal; i++) {
            targets.push({
                x: 135 + ((w - 195) / Math.max(1, goal - 1)) * i,
                y: 64 + ((i % 2) ? 205 : 42),
                got: false
            });
        }
        const bats = [];
        const batCount = isBoss ? 3 : (mission.level === 1 ? 1 : 2);
        for (let i = 0; i < batCount; i++) {
            bats.push({
                x: 220 + i * 145,
                y: 115 + i * 75,
                vx: (i % 2 === 0 ? 1.7 : -1.7)
            });
        }
        updateScorePill(`Found: 0 / ${goal}`);
        return {
            x: 56, y: h * 0.5, knockVx: 0, knockVy: 0, invuln: 0,
            flashTimer: 0, targets, bats,
            score: 0, goal, bumps: 0, won: false
        };
    }

    /* ----------------------------------------------------------------------
       ERGONOMIC TWO-THUMB HANDHELD CONTROLS BUILDER
       Left Thumb: Movement  |  Right Thumb: Action / Lift / Jump / Spray / Sonar
    ---------------------------------------------------------------------- */
    function bindHoldButton(btn, keyName, onPressTap) {
        if (!btn) return;
        const start = e => {
            e.preventDefault();
            btn.classList.add('is-pressed');
            if (keyName) keysHeld[keyName] = true;
            if (typeof onPressTap === 'function') onPressTap();
        };
        const end = e => {
            e.preventDefault();
            btn.classList.remove('is-pressed');
            if (keyName) keysHeld[keyName] = false;
        };
        btn.addEventListener('pointerdown', start);
        btn.addEventListener('pointerup', end);
        btn.addEventListener('pointercancel', end);
        btn.addEventListener('pointerleave', end);
    }

    function renderTwoThumbControls(mode) {
        const leftPad = document.getElementById('toy-left-pad');
        const rightPad = document.getElementById('toy-right-pad');
        const hintEl = document.getElementById('toy-controls-hint');
        if (!leftPad || !rightPad) return;

        leftPad.innerHTML = '';
        rightPad.innerHTML = '';

        const makeBtn = (label, cls) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = `touch-ctrl-btn font-display font-bold rounded-2xl select-none flex items-center justify-center ${cls}`;
            b.innerHTML = label;
            return b;
        };

        const addLR = () => {
            const wrap = document.createElement('div');
            wrap.className = 'flex items-center gap-2.5';
            const bL = makeBtn('◀', 'w-14 h-14 sm:w-16 sm:h-14 bg-sky-600 hover:bg-sky-500 text-white text-2xl border-2 border-sky-400/60');
            const bR = makeBtn('▶', 'w-14 h-14 sm:w-16 sm:h-14 bg-sky-600 hover:bg-sky-500 text-white text-2xl border-2 border-sky-400/60');
            bindHoldButton(bL, 'left');
            bindHoldButton(bR, 'right');
            wrap.append(bL, bR);
            leftPad.appendChild(wrap);
        };

        const addDPad = () => {
            const grid = document.createElement('div');
            grid.className = 'grid grid-cols-3 gap-1.5 w-[156px]';
            const sp1 = document.createElement('div');
            const bU = makeBtn('▲', 'h-12 bg-sky-600 hover:bg-sky-500 text-white text-xl border-2 border-sky-400/60');
            const sp2 = document.createElement('div');
            const bL = makeBtn('◀', 'h-12 bg-sky-600 hover:bg-sky-500 text-white text-xl border-2 border-sky-400/60');
            const bD = makeBtn('▼', 'h-12 bg-sky-600 hover:bg-sky-500 text-white text-xl border-2 border-sky-400/60');
            const bR = makeBtn('▶', 'h-12 bg-sky-600 hover:bg-sky-500 text-white text-xl border-2 border-sky-400/60');
            bindHoldButton(bU, 'up');
            bindHoldButton(bL, 'left');
            bindHoldButton(bD, 'down');
            bindHoldButton(bR, 'right');
            grid.append(sp1, bU, sp2, bL, bD, bR);
            leftPad.appendChild(grid);
        };

        if (mode === 'drone') {
            if (hintEl) hintEl.textContent = 'Left Thumb: Steer ◀ ▶  •  Right Thumb: Hold LIFT UP to fly through every Sky Ring!';
            addLR();
            const bLift = makeBtn('🚁 LIFT UP', 'px-5 h-14 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-base border-2 border-emerald-300');
            bindHoldButton(bLift, 'up');
            rightPad.appendChild(bLift);
        } else if (mode === 'racer') {
            if (hintEl) hintEl.textContent = 'Left Thumb: Switch Lanes ▲ ▼  •  Right Thumb: Hold TURBO NITRO & collect Trophies!';
            const wrap = document.createElement('div');
            wrap.className = 'flex items-center gap-2.5';
            const bU = makeBtn('▲ LANE', 'px-4 h-14 bg-sky-600 hover:bg-sky-500 text-white text-sm border-2 border-sky-400/60');
            const bD = makeBtn('▼ LANE', 'px-4 h-14 bg-sky-600 hover:bg-sky-500 text-white text-sm border-2 border-sky-400/60');
            bindHoldButton(bU, null, () => triggerRacerLane(-1));
            bindHoldButton(bD, null, () => triggerRacerLane(1));
            wrap.append(bU, bD);
            leftPad.appendChild(wrap);

            const bTurbo = makeBtn('🔥 TURBO', 'px-5 h-14 bg-amber-400 hover:bg-amber-300 text-slate-950 text-base border-2 border-amber-200');
            bindHoldButton(bTurbo, 'action');
            rightPad.appendChild(bTurbo);
        } else if (mode === 'beacon') {
            if (hintEl) hintEl.textContent = 'Left Thumb: Slide ◀ ▶  •  Right Thumb: Tap SWITCH COLOR to catch matching falling orbs!';
            addLR();
            const bCol = makeBtn('🌈 COLOR', 'px-5 h-14 bg-pink-500 hover:bg-pink-400 text-white text-base border-2 border-pink-300');
            bindHoldButton(bCol, null, triggerBeaconColor);
            rightPad.appendChild(bCol);
        } else if (mode === 'claw') {
            if (hintEl) hintEl.textContent = 'Left Thumb: Move Crane ◀ ▶  •  Right Thumb: Tap GRAB / DROP to sort cargo into the green bin!';
            addLR();
            const bGrab = makeBtn('🦾 GRAB / DROP', 'px-4 h-14 bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm sm:text-base border-2 border-amber-200');
            bindHoldButton(bGrab, null, triggerClawAction);
            rightPad.appendChild(bGrab);
        } else if (mode === 'submarine') {
            if (hintEl) hintEl.textContent = 'Left Thumb: Swim ◀ ▶  •  Right Thumb: Hold SWIM UP to dodge jellyfish & gather Pearls!';
            addLR();
            const bSwim = makeBtn('🌊 SWIM UP', 'px-5 h-14 bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-base border-2 border-cyan-200');
            bindHoldButton(bSwim, 'up');
            rightPad.appendChild(bSwim);
        } else if (mode === 'rover') {
            if (hintEl) hintEl.textContent = 'Left Thumb: Drive ◀ ▶  •  Right Thumb: JUMP craters & ping SONAR over shimmering spots!';
            addLR();
            const rWrap = document.createElement('div');
            rWrap.className = 'flex items-center gap-2';
            const bJump = makeBtn('⬆️ JUMP', 'px-3.5 h-14 bg-orange-500 hover:bg-orange-400 text-white text-sm border-2 border-orange-300');
            const bSonar = makeBtn('📡 SONAR', 'px-3.5 h-14 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm border-2 border-emerald-300');
            bindHoldButton(bJump, null, triggerRoverJump);
            bindHoldButton(bSonar, null, triggerRoverSonar);
            rWrap.append(bJump, bSonar);
            rightPad.appendChild(rWrap);
        } else if (mode === 'linetrack') {
            if (hintEl) hintEl.textContent = 'Left Thumb: Follow the glowing track through every numbered checkpoint!';
            addDPad();
            const badge = document.createElement('div');
            badge.className = 'bg-slate-900/80 border border-emerald-400/40 rounded-2xl px-3.5 py-2.5 text-center max-w-[155px]';
            badge.innerHTML = '<div class="text-xl">👁️</div><div class="text-[11px] font-extrabold text-emerald-300 leading-tight mt-0.5">Stay ON line for Green Speed Lock!</div>';
            rightPad.appendChild(badge);
        } else if (mode === 'rescue') {
            if (hintEl) hintEl.textContent = 'Left Thumb: Aim Truck ◀ ▶  •  Right Thumb: Tap/Hold SPRAY WATER to extinguish every flame!';
            addLR();
            const bSpray = makeBtn('💦 SPRAY', 'px-5 h-14 bg-sky-400 hover:bg-sky-300 text-slate-950 text-base border-2 border-sky-200');
            bindHoldButton(bSpray, 'action', triggerRescueSpray);
            rightPad.appendChild(bSpray);
        } else if (mode === 'space') {
            if (hintEl) hintEl.textContent = 'Left Thumb: Fly ◀ ▶ ▲ ▼  •  Right Thumb: Tap LASER PULSE to blast asteroids & collect Satellites!';
            addDPad();
            const bPulse = makeBtn('⚡ PULSE', 'px-5 h-14 bg-violet-500 hover:bg-violet-400 text-white text-base border-2 border-violet-300');
            bindHoldButton(bPulse, null, triggerSpacePulse);
            rightPad.appendChild(bPulse);
        } else {
            if (hintEl) hintEl.textContent = 'Left Thumb: Explore Dark Lab  •  Right Thumb: Tap FLASH BEAM to spot hiding Fireflies!';
            addDPad();
            const bFlash = makeBtn('🔦 FLASH', 'px-5 h-14 bg-amber-400 hover:bg-amber-300 text-slate-950 text-base border-2 border-amber-200');
            bindHoldButton(bFlash, null, triggerGlowFlash);
            rightPad.appendChild(bFlash);
        }
    }

    /* ----------------------------------------------------------------------
       WIN HANDLER (3-STAR MASTERY, CLEAN-RUN & BOSS BONUSES, PREV/NEXT NAV)
    ---------------------------------------------------------------------- */
    function finishToyWin() {
        if (!toyState || toyState.won || !activeToyMission) return;
        toyState.won = true;
        clearKeysHeld();

        const st = window.RoboForge.state;
        const Profiles = window.RoboForge.Profiles;
        const mission = activeToyMission;

        const earnedStars = toyState.bumps === 0 ? 3 : toyState.bumps <= 2 ? 2 : 1;
        const prevBest = Profiles.getToyMastery(mission.id);
        const isNewBest = Profiles.setToyMastery(mission.id, earnedStars);

        // Award clean-run & Boss coin bonuses!
        let bonusCoins = 0;
        if (isNewBest) {
            bonusCoins += (earnedStars - prevBest) * 15;
            if (earnedStars === 3) bonusCoins += mission.isBoss ? 50 : 25;
        } else {
            bonusCoins += 10; // Fun replay coin reward
        }

        st.coins += bonusCoins;
        if (isNewBest) st.stars += (earnedStars - prevBest);
        Profiles.save();

        playSfx('victory');
        if (window.RoboForge.Audio) {
            window.RoboForge.Audio.speak(
                earnedStars === 3
                    ? `Three stars! Amazing clean run with ${mission.title}!`
                    : `Great job! You earned ${earnedStars} stars with ${mission.title}!`,
                false
            );
        }

        // Refresh Garage & Roadmap mastery stars behind the modal
        if (window.RoboForge.Garage) window.RoboForge.Garage.render();
        if (window.RoboForge.Workbench) window.RoboForge.Workbench.render();

        // Populate Win Overlay
        const overlay = document.getElementById('toy-win-overlay');
        const starsEl = document.getElementById('toy-win-stars');
        const titleEl = document.getElementById('toy-win-title');
        const detailEl = document.getElementById('toy-win-detail');
        const bonusEl = document.getElementById('toy-win-bonus');
        const prevBtn = document.getElementById('toy-win-prev-btn');
        const nextBtn = document.getElementById('toy-win-next-btn');

        if (starsEl) {
            starsEl.innerHTML = [1, 2, 3].map(n =>
                `<span class="${n <= earnedStars ? 'text-amber-400 drop-shadow' : 'text-slate-600'}">★</span>`
            ).join('');
        }
        if (titleEl) {
            titleEl.textContent = earnedStars === 3
                ? (mission.isBoss ? '👑 3-STAR BOSS CHAMPION!' : '🌟 PERFECT 3-STAR RUN!')
                : `🎉 Mission Toy Complete!`;
        }
        if (detailEl) {
            detailEl.textContent = earnedStars === 3
                ? `Zero bumps! ${mission.title} performed like a master-engineered robot!`
                : `Awesome driving (${toyState.bumps} bump${toyState.bumps === 1 ? '' : 's'}). Replay with 0 bumps for 3 Mastery Stars!`;
        }
        if (bonusEl) {
            bonusEl.innerHTML = `
                <span class="bg-amber-400 text-slate-950 font-extrabold text-xs px-3 py-1 rounded-full">🪙 +${bonusCoins} Bonus Coins</span>
                ${isNewBest ? `<span class="bg-emerald-400 text-slate-950 font-extrabold text-xs px-3 py-1 rounded-full">⭐ New Best: ${earnedStars}/3 Stars!</span>` : ''}
            `;
        }

        if (prevBtn) {
            prevBtn.disabled = mission.level <= 1;
            prevBtn.textContent = mission.level > 1 ? `◀ Lv.${mission.level - 1}` : '◀ Start';
        }
        if (nextBtn) {
            const hasNext = mission.level < 100 && Profiles.isLevelUnlocked(mission.level + 1);
            nextBtn.disabled = !hasNext;
            nextBtn.textContent = mission.level < 100 ? `Next Lv.${mission.level + 1} ▶` : 'All 100 Done 👑';
        }

        if (overlay) overlay.classList.remove('hidden');
    }

    /* ----------------------------------------------------------------------
       60FPS HTML5 CANVAS GAME LOOP (ALL 10 MINI-GAMES + WORLD MUTATORS)
    ---------------------------------------------------------------------- */
    function startToyLoop() {
        if (toyRaf) cancelAnimationFrame(toyRaf);
        const canvas = document.getElementById('toy-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const CHAPTERS = window.RoboForge.Missions.CHAPTERS;
        let tick = 0;

        function frame() {
            const modal = document.getElementById('toy-modal');
            if (!modal || modal.classList.contains('hidden')) {
                toyRaf = null;
                return;
            }

            tick++;
            const w = canvas.width;
            const h = canvas.height;
            const st = window.RoboForge.state || {};
            const sp = activeToySpecs || { speedMult: 1, paintHex: '#0EA5E9', stickerEmoji: '', lightLevel: 1, smartLevel: 0, hasTreads: false, hasIon: false };
            const wt = (activeToyMission && activeToyMission.worldTheme) || CHAPTERS[0];
            const mut = wt.mutator || 'classic';
            const assist = Boolean(st.autoAssistOn) && sp.smartLevel >= 1;
            const isBoss = Boolean(activeToyMission && activeToyMission.isBoss);
            const chSpeed = 1 + (wt.id - 1) * 0.04;

            ctx.clearRect(0, 0, w, h);

            /* --- GAME 1: QUADCOPTER / SPACE ION DRONE FLIGHT --- */
            if (activeToyId === 'drone') {
                const grad = ctx.createLinearGradient(0, 0, 0, h);
                grad.addColorStop(0, wt.bgTop);
                grad.addColorStop(0.85, wt.bgBot);
                grad.addColorStop(1, wt.ground);
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, w, h);

                if (wt.id >= 9 || wt.id === 5 || wt.id === 8) {
                    ctx.fillStyle = wt.id === 8 ? 'rgba(251,146,60,0.65)' : 'rgba(255,255,255,0.75)';
                    for (let s = 0; s < 26; s++) {
                        ctx.fillRect((s * 71 + (wt.id === 8 ? 0 : tick * 0.2)) % w, (s * 43 - (wt.id === 8 ? tick * 0.8 : 0) + h * 10) % (h - 24), 2.5, 2.5);
                    }
                } else {
                    ctx.fillStyle = 'rgba(255,255,255,0.45)';
                    [[70, 58], [w * 0.5, 42], [w * 0.84, 72]].forEach(([cx, cy]) => {
                        const ox = (cx + tick * (mut === 'wind' || mut === 'drift' ? 0.5 : 0.15)) % (w + 60) - 30;
                        ctx.beginPath();
                        ctx.arc(ox, cy, 18, 0, Math.PI * 2);
                        ctx.arc(ox + 18, cy - 6, 22, 0, Math.PI * 2);
                        ctx.arc(ox + 36, cy, 16, 0, Math.PI * 2);
                        ctx.fill();
                    });
                }
                ctx.fillStyle = wt.ground;
                ctx.fillRect(0, h - 22, w, 22);

                if (!toyState.won) {
                    if (keysHeld.up) playSfx('propeller');
                    const lift = -0.34 * sp.speedMult;
                    const grav = mut === 'lowgrav' ? 0.085 : (assist ? 0.10 : 0.155);
                    toyState.vy += keysHeld.up ? lift : grav;
                    if (assist && !keysHeld.up) toyState.vy *= 0.94;
                    toyState.vy = Math.max(-4.6, Math.min(3.4, toyState.vy));
                    if (keysHeld.left) toyState.vx -= 0.36 * sp.speedMult;
                    if (keysHeld.right) toyState.vx += 0.36 * sp.speedMult;
                    if (isBoss || mut === 'wind' || mut === 'drift' || mut === 'quantum') {
                        toyState.windPhase += 0.035;
                        toyState.vx += Math.sin(toyState.windPhase) * (isBoss ? 0.11 : 0.07);
                    }
                    toyState.vx *= 0.91;
                    toyState.x = Math.max(30, Math.min(w - 30, toyState.x + toyState.vx));
                    toyState.y = Math.max(26, Math.min(h - 36, toyState.y + toyState.vy));
                    toyState.propAngle += keysHeld.up ? 0.78 : 0.34;
                }

                toyState.rings.forEach(r => {
                    if (r.got) return;
                    if (!toyState.won && (isBoss || mut === 'wave' || mut === 'drift' || mut === 'hyper' || mut === 'quantum')) {
                        r.phase += 0.038 * chSpeed;
                        r.y = Math.max(38, Math.min(h - 58, r.baseY + Math.sin(r.phase) * (isBoss ? 26 : 16)));
                    }
                    ctx.beginPath();
                    ctx.arc(r.x, r.y, 20, 0, Math.PI * 2);
                    ctx.strokeStyle = wt.accent;
                    ctx.lineWidth = 5;
                    ctx.stroke();
                    ctx.beginPath();
                    ctx.arc(r.x, r.y, 14, 0, Math.PI * 2);
                    ctx.strokeStyle = '#FEF08A';
                    ctx.lineWidth = 2;
                    ctx.stroke();
                    if (!toyState.won && Math.hypot(toyState.x - r.x, toyState.y - r.y) < 30) {
                        r.got = true;
                        toyState.score++;
                        playSfx('coin');
                        updateScorePill(`Rings: ${toyState.score} / ${toyState.goal}`);
                        if (toyState.score >= toyState.goal) finishToyWin();
                    }
                });

                ctx.save();
                ctx.translate(toyState.x, toyState.y);
                ctx.rotate(toyState.vx * 0.045);
                ctx.strokeStyle = wt.id >= 9 || sp.hasIon ? '#C084FC' : '#1E293B';
                ctx.lineWidth = 5;
                ctx.beginPath();
                ctx.moveTo(-26, 0);
                ctx.lineTo(26, 0);
                ctx.stroke();
                const pw = 10 + Math.abs(Math.sin(toyState.propAngle)) * 12;
                ctx.fillStyle = sp.hasIon ? '#C084FC' : wt.accent;
                ctx.fillRect(-26 - pw / 2, -10, pw, 4);
                ctx.fillRect(26 - pw / 2, -10, pw, 4);
                if (sp.hasIon && keysHeld.up) {
                    ctx.fillStyle = 'rgba(192,132,252,0.85)';
                    ctx.beginPath();
                    ctx.moveTo(-29, 4);
                    ctx.lineTo(-26, 22);
                    ctx.lineTo(-23, 4);
                    ctx.fill();
                    ctx.beginPath();
                    ctx.moveTo(23, 4);
                    ctx.lineTo(26, 22);
                    ctx.lineTo(29, 4);
                    ctx.fill();
                }
                ctx.fillStyle = sp.paintHex;
                drawRoundRect(ctx, -15, -8, 30, 16, 6);
                ctx.fill();
                ctx.strokeStyle = '#FFF';
                ctx.lineWidth = 2;
                ctx.stroke();
                if (sp.stickerEmoji) {
                    ctx.font = '11px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(sp.stickerEmoji, 0, 1);
                }
                ctx.restore();
            }

            /* --- GAME 2: 3-LANE TURBO HIGHWAY RACER --- */
            else if (activeToyId === 'racer') {
                const baseSpd = (keysHeld.action ? 5.9 : 3.6) * sp.speedMult * chSpeed;
                const spd = toyState.bumpTimer > 0 ? baseSpd * 0.48 : baseSpd;
                if (keysHeld.action && !toyState.won) playSfx('turbo');

                ctx.save();
                if (toyState.shake > 0) {
                    ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
                    toyState.shake--;
                }
                ctx.fillStyle = wt.ground;
                ctx.fillRect(0, 0, w, h);
                ctx.fillStyle = wt.bgTop;
                ctx.fillRect(0, h * 0.1, w, h * 0.8);
                ctx.fillStyle = wt.accent;
                ctx.fillRect(0, h * 0.1, w, 5);
                ctx.fillRect(0, h * 0.9 - 5, w, 5);

                if (!toyState.won) toyState.stripeX = (toyState.stripeX - spd) % 48;
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 3;
                ctx.setLineDash([24, 24]);
                ctx.lineDashOffset = -toyState.stripeX;
                [h * 0.37, h * 0.63].forEach(ly => {
                    ctx.beginPath();
                    ctx.moveTo(0, ly);
                    ctx.lineTo(w, ly);
                    ctx.stroke();
                });
                ctx.setLineDash([]);

                const targetY = toyState.lanesY[toyState.lane];
                toyState.y += (targetY - toyState.y) * 0.25;
                if (toyState.bumpTimer > 0) toyState.bumpTimer--;

                const carX = 78;
                let dangerAhead = false;
                toyState.items.forEach(it => {
                    if (it.got) return;
                    if (!toyState.won) {
                        it.x -= spd;
                        if (it.x < -30) {
                            const maxX = Math.max(w + 60, ...toyState.items.map(o => o.got ? 0 : o.x));
                            it.x = maxX + 150;
                            it.lane = Math.floor(Math.random() * 3);
                        }
                    }
                    const iy = toyState.lanesY[it.lane];
                    if (assist && it.kind === 'cone' && it.lane === toyState.lane && it.x > carX && it.x < carX + 165) {
                        dangerAhead = true;
                    }
                    ctx.font = '26px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(it.kind === 'trophy' ? (wt.id === 1 ? '🏆' : wt.targetIcon) : (wt.id === 1 ? '🚧' : wt.hazardIcon), it.x, iy);
                    if (!toyState.won && Math.abs(it.x - carX) < 28 && Math.abs(iy - toyState.y) < 26) {
                        if (it.kind === 'trophy') {
                            it.got = true;
                            toyState.score++;
                            playSfx('coin');
                            updateScorePill(`Collected: ${toyState.score} / ${toyState.goal}`);
                            if (toyState.score >= toyState.goal) finishToyWin();
                        } else {
                            const maxX = Math.max(w + 80, ...toyState.items.map(o => o.got ? 0 : o.x));
                            it.x = maxX + 150;
                            toyState.bumpTimer = 30;
                            toyState.shake = 12;
                            toyState.bumps++;
                            playSfx('wrong');
                        }
                    }
                });

                if (toyState.rival) {
                    const rv = toyState.rival;
                    if (!toyState.won) {
                        rv.timer++;
                        if (rv.timer % 75 === 0) rv.lane = (rv.lane + 1) % 3;
                        rv.y += (toyState.lanesY[rv.lane] - rv.y) * 0.14;
                        rv.x = Math.max(95, Math.min(w - 50, rv.x + (keysHeld.action ? -0.9 : 0.35)));
                    }
                    ctx.fillStyle = '#7C3AED';
                    drawRoundRect(ctx, rv.x - 22, rv.y - 14, 44, 28, 8);
                    ctx.fill();
                    ctx.strokeStyle = '#FACC15';
                    ctx.lineWidth = 2.5;
                    ctx.stroke();
                    ctx.font = '15px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText('👑', rv.x, rv.y);
                }

                if (dangerAhead) {
                    ctx.fillStyle = '#FDE047';
                    ctx.font = 'bold 12px Nunito, sans-serif';
                    ctx.textAlign = 'center';
                    ctx.fillText('🧠 SWITCH LANE!', carX + 52, toyState.y - 24);
                }

                ctx.save();
                ctx.translate(carX, toyState.y);
                ctx.fillStyle = toyState.bumpTimer > 0 ? '#94A3B8' : sp.paintHex;
                drawRoundRect(ctx, -24, -15, 48, 30, 8);
                ctx.fill();
                ctx.strokeStyle = '#FFF';
                ctx.lineWidth = 2.5;
                ctx.stroke();
                ctx.fillStyle = '#BAE6FD';
                ctx.fillRect(5, -10, 11, 20);
                if (sp.stickerEmoji) {
                    ctx.font = '13px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(sp.stickerEmoji, -6, 0);
                }
                if (keysHeld.action) {
                    ctx.fillStyle = '#FDE047';
                    ctx.beginPath();
                    ctx.moveTo(-24, -7);
                    ctx.lineTo(-46, 0);
                    ctx.lineTo(-24, 7);
                    ctx.fill();
                }
                ctx.restore();
                ctx.restore();
            }

            /* --- GAME 3: RAINBOW RGB COLOR-MATCH CATCHER --- */
            else if (activeToyId === 'beacon') {
                const bg = ctx.createLinearGradient(0, 0, 0, h);
                bg.addColorStop(0, wt.bgTop);
                bg.addColorStop(1, wt.bgBot);
                ctx.fillStyle = bg;
                ctx.fillRect(0, 0, w, h);

                if (!toyState.won) {
                    const moveSpd = 5.0 * sp.speedMult;
                    if (keysHeld.left) toyState.x = Math.max(32, toyState.x - moveSpd);
                    if (keysHeld.right) toyState.x = Math.min(w - 32, toyState.x + moveSpd);
                }

                const botY = h - 42;
                const activeColor = toyState.palette[toyState.colorIdx];
                const beam = ctx.createLinearGradient(toyState.x, botY, toyState.x, botY - 125);
                beam.addColorStop(0, activeColor + '88');
                beam.addColorStop(1, activeColor + '00');
                ctx.fillStyle = beam;
                ctx.beginPath();
                ctx.moveTo(toyState.x - 22, botY - 10);
                ctx.lineTo(toyState.x - 48, botY - 125);
                ctx.lineTo(toyState.x + 48, botY - 125);
                ctx.lineTo(toyState.x + 22, botY - 10);
                ctx.fill();

                toyState.orbs.forEach((o, idx) => {
                    if (!toyState.won) {
                        o.y += o.vy * chSpeed;
                        if (mut === 'wind' || mut === 'wave' || mut === 'drift' || mut === 'quantum') {
                            o.x = Math.max(28, Math.min(w - 28, o.x + Math.sin(tick * 0.05 + idx) * 1.3));
                        }
                        if (o.y > h + 20) {
                            o.y = -25;
                            o.x = 36 + Math.random() * (w - 72);
                            o.colorIdx = Math.floor(Math.random() * 3);
                        }
                    }
                    if (assist && o.colorIdx === toyState.colorIdx && o.y > 0) {
                        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
                        ctx.setLineDash([4, 4]);
                        ctx.lineWidth = 2;
                        ctx.beginPath();
                        ctx.moveTo(o.x, o.y);
                        ctx.lineTo(o.x, botY);
                        ctx.stroke();
                        ctx.setLineDash([]);
                    }
                    ctx.fillStyle = toyState.palette[o.colorIdx];
                    ctx.beginPath();
                    ctx.arc(o.x, o.y, 15, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.strokeStyle = '#FFF';
                    ctx.lineWidth = 2.5;
                    ctx.stroke();

                    if (!toyState.won && Math.hypot(o.x - toyState.x, o.y - (botY - 12)) < 34) {
                        if (o.colorIdx === toyState.colorIdx) {
                            toyState.score++;
                            playSfx('coin');
                            updateScorePill(`Matched: ${toyState.score} / ${toyState.goal}`);
                            if (toyState.score >= toyState.goal) finishToyWin();
                        } else {
                            toyState.bumps++;
                            playSfx('wrong');
                        }
                        o.y = -30;
                        o.x = 36 + Math.random() * (w - 72);
                        o.colorIdx = Math.floor(Math.random() * 3);
                    }
                });

                ctx.fillStyle = activeColor;
                drawRoundRect(ctx, toyState.x - 28, botY - 14, 56, 28, 10);
                ctx.fill();
                ctx.strokeStyle = sp.paintHex;
                ctx.lineWidth = 3.5;
                ctx.stroke();
                ctx.fillStyle = '#0F172A';
                ctx.font = 'bold 11px Nunito, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(toyState.names[toyState.colorIdx], toyState.x, botY);
            }

            /* --- GAME 4: ROBO-CLAW / MAGNETIC CRANE --- */
            else if (activeToyId === 'claw') {
                const cg = ctx.createLinearGradient(0, 0, 0, h);
                cg.addColorStop(0, wt.id === 1 ? '#F8FAFC' : wt.bgTop);
                cg.addColorStop(1, wt.id === 1 ? '#E2E8F0' : wt.bgBot);
                ctx.fillStyle = cg;
                ctx.fillRect(0, 0, w, h);
                ctx.fillStyle = '#334155';
                ctx.fillRect(0, 18, w, 12);
                ctx.fillStyle = wt.ground;
                ctx.fillRect(0, h - 20, w, 20);

                if (!toyState.won && (mut === 'conveyor' || mut === 'hyper' || mut === 'quantum' || isBoss)) {
                    toyState.binX = Math.round((w - 138) + Math.sin(tick * 0.03) * 34);
                }

                ctx.fillStyle = '#D1FAE5';
                ctx.strokeStyle = '#10B981';
                ctx.lineWidth = 4;
                ctx.fillRect(toyState.binX, h - 78, toyState.binW, 58);
                ctx.strokeRect(toyState.binX, h - 78, toyState.binW, 58);
                ctx.fillStyle = '#047857';
                ctx.font = 'bold 12px Nunito, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('DROP BIN', toyState.binX + toyState.binW / 2, h - 44);

                if (!toyState.won) {
                    const spd = 4.4 * sp.speedMult;
                    if (toyState.phase === 'idle') {
                        if (keysHeld.left) toyState.x = Math.max(30, toyState.x - spd);
                        if (keysHeld.right) toyState.x = Math.min(w - 30, toyState.x + spd);
                    } else if (toyState.phase === 'lowering') {
                        toyState.armY += 5.4;
                        for (let i = 0; i < toyState.cubes.length; i++) {
                            const cube = toyState.cubes[i];
                            if (!cube.done && Math.abs(cube.x - toyState.x) < 28 && toyState.armY >= cube.y - 20) {
                                toyState.carrying = cube;
                                playSfx('wrench');
                                toyState.phase = 'raising';
                                break;
                            }
                        }
                        if (toyState.armY >= h - 44) toyState.phase = 'raising';
                    } else if (toyState.phase === 'raising') {
                        toyState.armY -= 5.4;
                        if (toyState.armY <= 56) {
                            toyState.armY = 56;
                            toyState.phase = 'idle';
                        }
                    }
                    if (toyState.carrying) {
                        toyState.carrying.x = toyState.x;
                        toyState.carrying.y = toyState.armY + 20;
                    }
                }

                if (assist && !toyState.carrying) {
                    ctx.strokeStyle = 'rgba(56,189,248,0.45)';
                    ctx.setLineDash([5, 5]);
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(toyState.x, toyState.armY + 12);
                    ctx.lineTo(toyState.x, h - 22);
                    ctx.stroke();
                    ctx.setLineDash([]);
                }

                toyState.cubes.forEach(cube => {
                    if (cube.done) return;
                    ctx.fillStyle = cube.color;
                    drawRoundRect(ctx, cube.x - 14, cube.y - 14, 28, 28, 6);
                    ctx.fill();
                    ctx.strokeStyle = '#FFF';
                    ctx.lineWidth = 2;
                    ctx.stroke();
                    ctx.font = '14px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(wt.targetIcon, cube.x, cube.y);
                });

                ctx.fillStyle = sp.paintHex;
                ctx.fillRect(toyState.x - 20, 13, 40, 22);
                if (sp.stickerEmoji) {
                    ctx.font = '13px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(sp.stickerEmoji, toyState.x, 24);
                }
                ctx.strokeStyle = '#94A3B8';
                ctx.lineWidth = 5;
                ctx.beginPath();
                ctx.moveTo(toyState.x, 35);
                ctx.lineTo(toyState.x, toyState.armY);
                ctx.stroke();
                ctx.strokeStyle = wt.accent;
                ctx.lineWidth = 4;
                const spread = toyState.carrying ? 12 : 20;
                ctx.beginPath();
                ctx.moveTo(toyState.x, toyState.armY);
                ctx.lineTo(toyState.x - spread, toyState.armY + 18);
                ctx.moveTo(toyState.x, toyState.armY);
                ctx.lineTo(toyState.x + spread, toyState.armY + 18);
                ctx.stroke();
            }

            /* --- GAME 5: OCEAN SUBMARINE BUOYANCY DIVE --- */
            else if (activeToyId === 'submarine') {
                const sg = ctx.createLinearGradient(0, 0, 0, h);
                sg.addColorStop(0, wt.id === 1 ? '#0284C7' : wt.bgTop);
                sg.addColorStop(1, wt.id === 1 ? '#082F49' : wt.bgBot);
                ctx.fillStyle = sg;
                ctx.fillRect(0, 0, w, h);
                ctx.fillStyle = wt.ground;
                ctx.fillRect(0, h - 18, w, 18);

                ctx.fillStyle = 'rgba(224,242,254,0.35)';
                toyState.bubbles.forEach(b => {
                    b.y -= 0.9 * chSpeed;
                    if (b.y < 0) b.y = h;
                    ctx.beginPath();
                    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
                    ctx.fill();
                });

                if (toyState.invuln > 0) toyState.invuln--;
                if (!toyState.won) {
                    const grav = mut === 'lowgrav' ? 0.08 : (assist ? 0.09 : 0.14);
                    toyState.vy += keysHeld.up ? (-0.32 * sp.speedMult) : grav;
                    if (assist && !keysHeld.up) toyState.vy *= 0.93;
                    toyState.vy = Math.max(-3.8, Math.min(3.0, toyState.vy));
                    if (keysHeld.left) toyState.x = Math.max(28, toyState.x - 3.6 * sp.speedMult);
                    if (keysHeld.right) toyState.x = Math.min(w - 28, toyState.x + 3.6 * sp.speedMult);
                    if (mut === 'wave' || mut === 'drift') toyState.y += Math.sin(tick * 0.04) * 0.5;
                    toyState.y = Math.max(26, Math.min(h - 34, toyState.y + toyState.vy));
                }

                toyState.jellies.forEach(j => {
                    j.phase += (isBoss ? 0.055 : 0.038) * chSpeed;
                    const jy = j.baseY + Math.sin(j.phase) * 34;
                    ctx.font = '26px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(wt.id === 1 ? '🪼' : wt.hazardIcon, j.x, jy);
                    if (!toyState.won && toyState.invuln <= 0 && Math.hypot(toyState.x - j.x, toyState.y - jy) < 26) {
                        toyState.x = Math.max(28, toyState.x - 24);
                        toyState.invuln = 60;
                        toyState.bumps++;
                        playSfx('splash');
                    }
                });

                toyState.pearls.forEach(p => {
                    if (p.got) return;
                    ctx.font = '24px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(wt.pearlIcon, p.x, p.y);
                    if (!toyState.won && Math.hypot(toyState.x - p.x, toyState.y - p.y) < 28) {
                        p.got = true;
                        toyState.score++;
                        playSfx('coin');
                        updateScorePill(`Found: ${toyState.score} / ${toyState.goal}`);
                        if (toyState.score >= toyState.goal) finishToyWin();
                    }
                });

                ctx.globalAlpha = (toyState.invuln > 0 && Math.floor(toyState.invuln / 5) % 2 === 0) ? 0.45 : 1;
                ctx.fillStyle = sp.paintHex;
                ctx.beginPath();
                ctx.ellipse(toyState.x, toyState.y, 24, 14, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#FFF';
                ctx.lineWidth = 2.5;
                ctx.stroke();
                ctx.fillStyle = '#BAE6FD';
                ctx.beginPath();
                ctx.arc(toyState.x + 8, toyState.y, 6, 0, Math.PI * 2);
                ctx.fill();
                if (sp.stickerEmoji) {
                    ctx.font = '12px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(sp.stickerEmoji, toyState.x - 7, toyState.y);
                }
                ctx.globalAlpha = 1;
            }

            /* --- GAME 6: CRATER-JUMPER & REAL SONAR DISCOVERY --- */
            else if (activeToyId === 'rover') {
                const mg = ctx.createLinearGradient(0, 0, 0, h);
                mg.addColorStop(0, wt.id === 1 ? '#431407' : wt.bgTop);
                mg.addColorStop(1, wt.id === 1 ? '#9A3412' : wt.bgBot);
                ctx.fillStyle = mg;
                ctx.fillRect(0, 0, w, h);
                ctx.fillStyle = wt.id === 1 ? '#EA580C' : wt.ground;
                ctx.fillRect(0, toyState.groundY + 14, w, h);

                toyState.craters.forEach(cr => {
                    ctx.fillStyle = '#0F172A';
                    ctx.beginPath();
                    ctx.ellipse(cr.x, toyState.groundY + 18, cr.w / 2, 10, 0, 0, Math.PI * 2);
                    ctx.fill();
                });

                if (toyState.slowTimer > 0) toyState.slowTimer--;
                if (toyState.autoCd > 0) toyState.autoCd--;

                if (!toyState.won) {
                    const spd = (toyState.slowTimer > 0 ? 1.8 : 4.0) * sp.speedMult;
                    if (keysHeld.left) toyState.x = Math.max(26, toyState.x - spd);
                    if (keysHeld.right) toyState.x = Math.min(w - 26, toyState.x + spd);
                    toyState.vy += (mut === 'lowgrav' || mut === 'quantum') ? 0.28 : 0.42;
                    toyState.y += toyState.vy;
                    if (toyState.y >= toyState.groundY) {
                        toyState.y = toyState.groundY;
                        toyState.vy = 0;
                        toyState.onGround = true;
                    }
                    if (!sp.hasTreads && toyState.onGround && toyState.slowTimer <= 0 && toyState.craters.some(cr => Math.abs(toyState.x - cr.x) < cr.w * 0.45)) {
                        toyState.vy = -4.2;
                        toyState.onGround = false;
                        toyState.slowTimer = 36;
                        toyState.bumps++;
                        playSfx('wrong');
                    }
                    if (assist && toyState.autoCd <= 0 && toyState.mounds.some(md => !md.revealed && Math.abs(md.x - toyState.x) < 88)) {
                        triggerRoverSonar();
                        toyState.autoCd = 55;
                    }
                }

                if (toyState.sonarR > 0) {
                    toyState.sonarR += 4.2;
                    ctx.strokeStyle = `rgba(52,211,153,${Math.max(0, 1 - toyState.sonarR / 100)})`;
                    ctx.lineWidth = 3.5;
                    ctx.beginPath();
                    ctx.arc(toyState.x, toyState.y, toyState.sonarR, 0, Math.PI * 2);
                    ctx.stroke();
                    if (toyState.sonarR > 100) toyState.sonarR = 0;
                }

                toyState.mounds.forEach(md => {
                    if (md.found) return;
                    md.shimmer += 0.08;
                    if (!md.revealed) {
                        ctx.fillStyle = `rgba(253,224,71,${0.25 + Math.sin(md.shimmer) * 0.18})`;
                        ctx.beginPath();
                        ctx.ellipse(md.x, toyState.groundY + 12, 14, 5, 0, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.fillStyle = '#FDBA74';
                        ctx.font = 'bold 11px Nunito, sans-serif';
                        ctx.textAlign = 'center';
                        ctx.fillText('📡?', md.x, toyState.groundY - 2);
                    } else {
                        if (md.popY > 0) md.popY *= 0.88;
                        const gy = toyState.groundY - 4 - md.popY;
                        ctx.font = '24px sans-serif';
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        ctx.fillText(wt.gemIcon, md.x, gy);
                        if (!toyState.won && Math.abs(toyState.x - md.x) < 34) {
                            md.found = true;
                            toyState.score++;
                            playSfx('coin');
                            updateScorePill(`Crystals: ${toyState.score} / ${toyState.goal}`);
                            if (toyState.score >= toyState.goal) finishToyWin();
                        }
                    }
                });

                ctx.fillStyle = sp.paintHex;
                drawRoundRect(ctx, toyState.x - 20, toyState.y - 16, 40, 22, 6);
                ctx.fill();
                ctx.strokeStyle = '#FFF';
                ctx.lineWidth = 2;
                ctx.stroke();
                if (sp.stickerEmoji) {
                    ctx.font = '12px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(sp.stickerEmoji, toyState.x, toyState.y - 5);
                }
                if (sp.hasTreads) {
                    ctx.fillStyle = '#0F172A';
                    drawRoundRect(ctx, toyState.x - 22, toyState.y + 4, 44, 11, 5);
                    ctx.fill();
                    ctx.strokeStyle = '#F59E0B';
                    ctx.lineWidth = 2;
                    ctx.stroke();
                } else {
                    ctx.fillStyle = '#0F172A';
                    ctx.beginPath();
                    ctx.arc(toyState.x - 12, toyState.y + 8, 8, 0, Math.PI * 2);
                    ctx.arc(toyState.x + 12, toyState.y + 8, 8, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            /* --- GAME 7: SMART IR LINE-TRACK CIRCUIT --- */
            else if (activeToyId === 'linetrack') {
                const darkFloor = wt.id >= 8 || wt.id === 3 || wt.id === 4;
                ctx.fillStyle = darkFloor ? wt.bgTop : '#ECFDF5';
                ctx.fillRect(0, 0, w, h);

                const nodes = [{ x: 38, y: h * 0.5 }, ...toyState.pts];
                ctx.strokeStyle = wt.track;
                ctx.lineWidth = 16;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.beginPath();
                ctx.moveTo(nodes[0].x, nodes[0].y);
                for (let i = 1; i < nodes.length; i++) ctx.lineTo(nodes[i].x, nodes[i].y);
                ctx.stroke();

                let minD = 999;
                for (let i = 0; i < nodes.length - 1; i++) {
                    const d = distToSegment(toyState.x, toyState.y, nodes[i].x, nodes[i].y, nodes[i + 1].x, nodes[i + 1].y);
                    if (d < minD) minD = d;
                }
                toyState.onTrack = minD <= 24;
                if (!toyState.onTrack && !toyState.won) {
                    toyState.offTicks++;
                    if (toyState.offTicks === 45) {
                        toyState.bumps++;
                        toyState.offTicks = 0;
                    }
                }

                if (!toyState.won) {
                    const spd = (toyState.onTrack ? 4.3 : 2.0) * sp.speedMult;
                    if (keysHeld.left) toyState.x = Math.max(22, toyState.x - spd);
                    if (keysHeld.right) toyState.x = Math.min(w - 22, toyState.x + spd);
                    if (keysHeld.up) toyState.y = Math.max(22, toyState.y - spd);
                    if (keysHeld.down) toyState.y = Math.min(h - 22, toyState.y + spd);
                    if (assist && !toyState.onTrack && toyState.pts[toyState.nextIdx]) {
                        const tgt = toyState.pts[toyState.nextIdx];
                        const ang = Math.atan2(tgt.y - toyState.y, tgt.x - toyState.x);
                        toyState.x += Math.cos(ang) * 0.9;
                        toyState.y += Math.sin(ang) * 0.9;
                    }
                }

                toyState.pts.forEach((pt, idx) => {
                    const isNext = idx === toyState.nextIdx;
                    ctx.fillStyle = pt.done ? '#059669' : isNext ? wt.accent : '#94A3B8';
                    ctx.beginPath();
                    ctx.arc(pt.x, pt.y, isNext ? 18 : 14, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#0F172A';
                    ctx.font = 'bold 13px Nunito, sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(pt.done ? '✓' : String(idx + 1), pt.x, pt.y);
                    if (!toyState.won && isNext && Math.hypot(toyState.x - pt.x, toyState.y - pt.y) < 28) {
                        pt.done = true;
                        toyState.nextIdx++;
                        toyState.score++;
                        playSfx('coin');
                        updateScorePill(`Checkpoints: ${toyState.score} / ${toyState.goal}`);
                        if (toyState.score >= toyState.goal) finishToyWin();
                    }
                });

                ctx.fillStyle = toyState.onTrack ? (darkFloor ? '#34D399' : '#047857') : '#F59E0B';
                ctx.font = 'bold 12px Nunito, sans-serif';
                ctx.textAlign = 'left';
                ctx.fillText(toyState.onTrack ? `✅ IR Sensor Locked ON ${wt.name} Track!` : '📡 Off Track — Return to Colored Line!', 14, 22);

                ctx.fillStyle = sp.paintHex;
                ctx.beginPath();
                ctx.arc(toyState.x, toyState.y, 17, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = toyState.onTrack ? '#34D399' : '#F43F5E';
                ctx.lineWidth = 3.5;
                ctx.stroke();
                ctx.font = '16px sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(sp.stickerEmoji || '👁️', toyState.x, toyState.y);
            }

            /* --- GAME 8: FIRE-RESCUE WATER-CANNON --- */
            else if (activeToyId === 'rescue') {
                const rBg = ctx.createLinearGradient(0, 0, 0, h);
                rBg.addColorStop(0, wt.bgTop);
                rBg.addColorStop(1, wt.bgBot);
                ctx.fillStyle = rBg;
                ctx.fillRect(0, 0, w, h);

                ctx.fillStyle = 'rgba(15,23,42,0.52)';
                drawRoundRect(ctx, 26, 26, w - 52, h - 102, 8);
                ctx.fill();
                ctx.fillStyle = wt.ground;
                ctx.fillRect(0, h - 22, w, 22);
                ctx.fillStyle = 'rgba(253,224,71,0.22)';
                for (let wx = 44; wx < w - 64; wx += 44) {
                    ctx.fillRect(wx, 48, 22, 26);
                    ctx.fillRect(wx, 92, 22, 26);
                }

                if (toyState.sprayCd > 0) toyState.sprayCd--;
                if (toyState.autoCd > 0) toyState.autoCd--;
                if (!toyState.won) {
                    const spd = 4.8 * sp.speedMult;
                    if (keysHeld.left) toyState.x = Math.max(32, toyState.x - spd);
                    if (keysHeld.right) toyState.x = Math.min(w - 32, toyState.x + spd);
                    if (keysHeld.action) triggerRescueSpray();
                    if (assist && toyState.autoCd <= 0 && toyState.fires.some(f => !f.out && Math.abs(f.x - toyState.x) < 22)) {
                        triggerRescueSpray();
                        toyState.autoCd = 22;
                    }
                }

                toyState.jets = toyState.jets.filter(j => j.y > 0);
                toyState.jets.forEach(j => {
                    j.y += j.vy;
                    ctx.fillStyle = '#38BDF8';
                    ctx.beginPath();
                    ctx.ellipse(j.x, j.y, 6, 11, 0, 0, Math.PI * 2);
                    ctx.fill();
                    toyState.fires.forEach(f => {
                        if (!f.out && Math.hypot(j.x - f.x, j.y - f.y) < 28) {
                            j.y = -99;
                            f.hp--;
                            for (let p = 0; p < 6; p++) {
                                toyState.particles.push({
                                    x: f.x, y: f.y,
                                    vx: (Math.random() - 0.5) * 4,
                                    vy: -1 - Math.random() * 2.5,
                                    col: f.hp <= 0 ? '#E2E8F0' : '#38BDF8',
                                    life: 24
                                });
                            }
                            if (f.hp <= 0) {
                                f.out = true;
                                toyState.score++;
                                playSfx('coin');
                                updateScorePill(`Cleared: ${toyState.score} / ${toyState.goal}`);
                                if (toyState.score >= toyState.goal) finishToyWin();
                            } else {
                                playSfx('splash');
                            }
                        }
                    });
                });

                toyState.particles = toyState.particles.filter(p => p.life > 0);
                toyState.particles.forEach(p => {
                    p.x += p.vx;
                    p.y += p.vy;
                    p.life--;
                    ctx.globalAlpha = p.life / 24;
                    ctx.fillStyle = p.col;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.globalAlpha = 1;
                });

                toyState.fires.forEach((f, idx) => {
                    if (f.out) {
                        ctx.font = '20px sans-serif';
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        ctx.fillText('✅', f.x, f.y);
                        return;
                    }
                    if (!toyState.won && (mut === 'ember' || mut === 'wind' || mut === 'quantum' || isBoss)) {
                        f.x = Math.max(46, Math.min(w - 46, f.x + Math.sin(tick * 0.04 + idx) * 0.9));
                    }
                    f.flicker += 0.22;
                    ctx.font = `${(isBoss ? 30 : 25) + Math.sin(f.flicker) * 4}px sans-serif`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(wt.fireIcon, f.x, f.y);
                });

                ctx.fillStyle = sp.paintHex;
                drawRoundRect(ctx, toyState.x - 24, toyState.y - 12, 48, 26, 8);
                ctx.fill();
                ctx.strokeStyle = '#FFF';
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.fillStyle = '#38BDF8';
                ctx.fillRect(toyState.x - 5, toyState.y - 22, 10, 12);
                if (sp.stickerEmoji) {
                    ctx.font = '13px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(sp.stickerEmoji, toyState.x, toyState.y + 1);
                }
            }

            /* --- GAME 9: ASTRO SPACE SATELLITE & ASTEROID BLASTER --- */
            else if (activeToyId === 'space') {
                const spg = ctx.createLinearGradient(0, 0, 0, h);
                spg.addColorStop(0, wt.bgTop);
                spg.addColorStop(1, '#090D1F');
                ctx.fillStyle = spg;
                ctx.fillRect(0, 0, w, h);
                ctx.fillStyle = '#FFF';
                for (let s = 0; s < 32; s++) ctx.fillRect((s * 73) % w, (s * 41) % h, 2, 2);

                if (toyState.invuln > 0) toyState.invuln--;
                if (toyState.autoCd > 0) toyState.autoCd--;

                if (!toyState.won) {
                    const spd = 4.0 * sp.speedMult;
                    if (keysHeld.left) toyState.x -= spd;
                    if (keysHeld.right) toyState.x += spd;
                    if (keysHeld.up) toyState.y -= spd;
                    if (keysHeld.down) toyState.y += spd;
                    toyState.x = Math.max(24, Math.min(w - 24, toyState.x + toyState.knockVx));
                    toyState.y = Math.max(24, Math.min(h - 24, toyState.y + toyState.knockVy));
                    toyState.knockVx *= 0.85;
                    toyState.knockVy *= 0.85;
                    if (assist && toyState.autoCd <= 0 && toyState.asteroids.some(a => Math.hypot(a.x - toyState.x, a.y - toyState.y) < 78)) {
                        triggerSpacePulse();
                        toyState.autoCd = 70;
                    }
                }

                if (toyState.pulseR > 0) {
                    toyState.pulseR += 5.5;
                    ctx.strokeStyle = `rgba(192,132,252,${Math.max(0, 1 - toyState.pulseR / 112)})`;
                    ctx.lineWidth = 4;
                    ctx.beginPath();
                    ctx.arc(toyState.x, toyState.y, toyState.pulseR, 0, Math.PI * 2);
                    ctx.stroke();
                    if (toyState.pulseR > 112) toyState.pulseR = 0;
                }

                toyState.asteroids.forEach(a => {
                    if (!toyState.won) {
                        a.x += a.vx * chSpeed;
                        a.y += a.vy * chSpeed;
                        if (a.x < -30) a.x = w + 25;
                        if (a.x > w + 30) a.x = -25;
                        if (a.y < -30) a.y = h + 25;
                        if (a.y > h + 30) a.y = -25;
                    }
                    ctx.font = `${a.isBossBig ? 34 : 24}px sans-serif`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(wt.id === 1 ? '☄️' : wt.hazardIcon, a.x, a.y);
                    if (!toyState.won && toyState.invuln <= 0 && Math.hypot(a.x - toyState.x, a.y - toyState.y) < a.r + 14) {
                        const ang = Math.atan2(toyState.y - a.y, toyState.x - a.x);
                        toyState.knockVx = Math.cos(ang) * 7.5;
                        toyState.knockVy = Math.sin(ang) * 7.5;
                        toyState.invuln = 72;
                        toyState.bumps++;
                        playSfx('wrong');
                    }
                });

                toyState.sats.forEach(s => {
                    if (s.got) return;
                    ctx.font = '24px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(wt.satIcon, s.x, s.y);
                    if (!toyState.won && Math.hypot(s.x - toyState.x, s.y - toyState.y) < 28) {
                        s.got = true;
                        toyState.score++;
                        playSfx('coin');
                        updateScorePill(`Collected: ${toyState.score} / ${toyState.goal}`);
                        if (toyState.score >= toyState.goal) finishToyWin();
                    }
                });

                ctx.globalAlpha = (toyState.invuln > 0 && Math.floor(toyState.invuln / 5) % 2 === 0) ? 0.45 : 1;
                ctx.fillStyle = sp.paintHex;
                ctx.beginPath();
                ctx.arc(toyState.x, toyState.y, 17, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = toyState.invuln > 0 ? '#38BDF8' : '#FFF';
                ctx.lineWidth = 2.5;
                ctx.stroke();
                ctx.font = '18px sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(sp.stickerEmoji || '🚀', toyState.x, toyState.y);
                ctx.globalAlpha = 1;
            }

            /* --- GAME 10: GLOW-BUG SPOTLIGHT HUNT --- */
            else {
                ctx.fillStyle = wt.bgTop;
                ctx.fillRect(0, 0, w, h);
                if (toyState.invuln > 0) toyState.invuln--;
                if (toyState.flashTimer > 0) toyState.flashTimer--;

                if (!toyState.won) {
                    const spd = 3.8 * sp.speedMult;
                    if (keysHeld.left) toyState.x -= spd;
                    if (keysHeld.right) toyState.x += spd;
                    if (keysHeld.up) toyState.y -= spd;
                    if (keysHeld.down) toyState.y += spd;
                    toyState.x = Math.max(24, Math.min(w - 24, toyState.x + toyState.knockVx));
                    toyState.y = Math.max(24, Math.min(h - 24, toyState.y + toyState.knockVy));
                    toyState.knockVx *= 0.85;
                    toyState.knockVy *= 0.85;
                }

                const baseBeamR = sp.lightLevel >= 3 ? 145 : 100;
                const beamR = toyState.flashTimer > 0 ? baseBeamR + 75 : baseBeamR;
                const glowCol = sp.lightLevel >= 4 ? 'rgba(56,189,248,0.65)' : sp.lightLevel === 2 ? 'rgba(244,114,182,0.6)' : 'rgba(253,224,71,0.62)';
                const glow = ctx.createRadialGradient(toyState.x, toyState.y, 10, toyState.x, toyState.y, beamR);
                glow.addColorStop(0, glowCol);
                glow.addColorStop(1, 'rgba(253,224,71,0)');
                ctx.fillStyle = glow;
                ctx.beginPath();
                ctx.arc(toyState.x, toyState.y, beamR, 0, Math.PI * 2);
                ctx.fill();

                (toyState.bats || []).forEach(b => {
                    if (!toyState.won) {
                        b.x += b.vx * chSpeed;
                        if (b.x < 24 || b.x > w - 24) b.vx *= -1;
                    }
                    ctx.font = '22px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(wt.hazardIcon, b.x, b.y);
                    if (!toyState.won && toyState.invuln <= 0 && Math.hypot(b.x - toyState.x, b.y - toyState.y) < 26) {
                        const ang = Math.atan2(toyState.y - b.y, toyState.x - b.x);
                        toyState.knockVx = Math.cos(ang) * 7.5;
                        toyState.knockVy = Math.sin(ang) * 7.5;
                        toyState.invuln = 72;
                        toyState.bumps++;
                        playSfx('wrong');
                    }
                });

                toyState.targets.forEach((t, idx) => {
                    if (t.got) return;
                    if (!toyState.won && (mut === 'turbo_targets' || mut === 'quantum' || isBoss)) {
                        t.y = Math.max(30, Math.min(h - 30, t.y + Math.sin(tick * 0.06 + idx) * 0.8));
                    }
                    const dist = Math.hypot(toyState.x - t.x, toyState.y - t.y);
                    ctx.globalAlpha = dist < beamR + 15 ? 1 : 0.22;
                    ctx.fillStyle = wt.accent;
                    ctx.beginPath();
                    ctx.arc(t.x, t.y, 10, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.globalAlpha = 1;
                    if (!toyState.won && dist < 28) {
                        t.got = true;
                        toyState.score++;
                        playSfx('coin');
                        updateScorePill(`Found: ${toyState.score} / ${toyState.goal}`);
                        if (toyState.score >= toyState.goal) finishToyWin();
                    }
                });

                ctx.globalAlpha = (toyState.invuln > 0 && Math.floor(toyState.invuln / 5) % 2 === 0) ? 0.45 : 1;
                ctx.fillStyle = sp.paintHex;
                ctx.beginPath();
                ctx.arc(toyState.x, toyState.y, 18, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = toyState.invuln > 0 ? '#38BDF8' : '#FFF';
                ctx.lineWidth = 3;
                ctx.stroke();
                ctx.font = '19px sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(sp.stickerEmoji || (activeToyMission ? activeToyMission.emoji : '🔦'), toyState.x, toyState.y);
                ctx.globalAlpha = 1;
            }

            /* Compact World & Physics Twist Watermark inside Canvas */
            ctx.fillStyle = 'rgba(15,23,42,0.58)';
            drawRoundRect(ctx, w - 152, 8, 144, 22, 8);
            ctx.fill();
            ctx.fillStyle = '#FDE047';
            ctx.font = 'bold 10.5px Nunito, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`${wt.emoji} W${wt.id}: ${wt.twist}`, w - 80, 19);

            toyRaf = requestAnimationFrame(frame);
        }

        toyRaf = requestAnimationFrame(frame);
    }

    /* ----------------------------------------------------------------------
       KEYBOARD CONTROLS (ACTIVE ONLY WHILE SANDBOX MODAL IS OPEN)
    ---------------------------------------------------------------------- */
    function isSandboxOpen() {
        const modal = document.getElementById('toy-modal');
        return Boolean(modal && !modal.classList.contains('hidden'));
    }

    function handleKeyDown(e) {
        if (!isSandboxOpen()) return;
        const k = e.key;

        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(k)) {
            e.preventDefault();
        }

        if (k === 'ArrowLeft' || k === 'a' || k === 'A') keysHeld.left = true;
        if (k === 'ArrowRight' || k === 'd' || k === 'D') keysHeld.right = true;
        if (k === 'ArrowUp' || k === 'w' || k === 'W') {
            if (activeToyId === 'racer' && !e.repeat) {
                triggerRacerLane(-1);
            } else if (activeToyId === 'rover' && !e.repeat) {
                triggerRoverJump();
            } else {
                keysHeld.up = true;
            }
        }
        if (k === 'ArrowDown' || k === 's' || k === 'S') {
            if (activeToyId === 'racer' && !e.repeat) {
                triggerRacerLane(1);
            } else {
                keysHeld.down = true;
            }
        }
        if (k === ' ' || k === 'Enter' || k === 'Shift') {
            keysHeld.action = true;
            if (!e.repeat) {
                if (activeToyId === 'beacon') triggerBeaconColor();
                else if (activeToyId === 'claw') triggerClawAction();
                else if (activeToyId === 'rover') triggerRoverSonar();
                else if (activeToyId === 'rescue') triggerRescueSpray();
                else if (activeToyId === 'space') triggerSpacePulse();
                else if (activeToyId === 'glowbug') triggerGlowFlash();
                else if (activeToyId === 'drone' || activeToyId === 'submarine') keysHeld.up = true;
            }
        }
        if ((k === 'e' || k === 'E' || k === 'x' || k === 'X') && !e.repeat) {
            if (activeToyId === 'rover') triggerRoverSonar();
        }
    }

    function handleKeyUp(e) {
        const k = e.key;
        if (k === 'ArrowLeft' || k === 'a' || k === 'A') keysHeld.left = false;
        if (k === 'ArrowRight' || k === 'd' || k === 'D') keysHeld.right = false;
        if (k === 'ArrowUp' || k === 'w' || k === 'W') keysHeld.up = false;
        if (k === 'ArrowDown' || k === 's' || k === 'S') keysHeld.down = false;
        if (k === ' ' || k === 'Enter' || k === 'Shift') {
            keysHeld.action = false;
            if (activeToyId === 'drone' || activeToyId === 'submarine') keysHeld.up = false;
        }
    }

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', clearKeysHeld);

    /* ----------------------------------------------------------------------
       PUBLIC MODAL LIFECYCLE & PREV/NEXT LEVEL FLOW
    ---------------------------------------------------------------------- */
    function open(missionId) {
        const Missions = window.RoboForge.Missions;
        const modal = document.getElementById('toy-modal');
        if (!Missions || !modal) return;

        // Close victory modal if open
        const vic = document.getElementById('victory-modal');
        if (vic) vic.classList.add('hidden');

        activeToyMission = Missions.getMissionById(missionId);
        activeToyId = activeToyMission.toyMode || 'glowbug';
        activeToySpecs = computeBuildSpecs(activeToyMission);
        clearKeysHeld();

        const emojiEl = document.getElementById('toy-modal-emoji');
        const titleEl = document.getElementById('toy-modal-title');
        const worldEl = document.getElementById('toy-world-pill');
        const winOv = document.getElementById('toy-win-overlay');

        if (emojiEl) emojiEl.textContent = activeToyMission.emoji;
        if (titleEl) titleEl.textContent = `Lv.${activeToyMission.level}: ${activeToyMission.title}`;
        if (worldEl) {
            const wt = activeToyMission.worldTheme;
            worldEl.textContent = `${wt.emoji} World ${wt.id}: ${wt.twist}`;
        }
        if (winOv) winOv.classList.add('hidden');

        renderSpecsBar();
        updateAutoAssistButton();
        renderTwoThumbControls(activeToyId);
        toyState = initMiniGameState(activeToyMission);

        modal.classList.remove('hidden');
        playSfx('click');
        startToyLoop();
    }

    function restart() {
        if (!activeToyMission) return;
        clearKeysHeld();
        const winOv = document.getElementById('toy-win-overlay');
        if (winOv) winOv.classList.add('hidden');
        activeToySpecs = computeBuildSpecs(activeToyMission);
        renderSpecsBar();
        toyState = initMiniGameState(activeToyMission);
        playSfx('click');
        startToyLoop();
    }

    function close() {
        if (toyRaf) {
            cancelAnimationFrame(toyRaf);
            toyRaf = null;
        }
        clearKeysHeld();
        const modal = document.getElementById('toy-modal');
        if (modal) modal.classList.add('hidden');
        const winOv = document.getElementById('toy-win-overlay');
        if (winOv) winOv.classList.add('hidden');
    }

    function prevLevelFromSandbox() {
        if (!activeToyMission || activeToyMission.level <= 1) return;
        const targetLv = activeToyMission.level - 1;
        close();
        if (window.RoboForge.Workbench) {
            window.RoboForge.Workbench.loadLevel(targetLv);
        }
        if (window.RoboForge.App) {
            window.RoboForge.App.switchTab('workbench');
        }
    }

    function nextLevelFromSandbox() {
        if (!activeToyMission || activeToyMission.level >= 100) return;
        const targetLv = activeToyMission.level + 1;
        if (!window.RoboForge.Profiles.isLevelUnlocked(targetLv)) return;
        close();
        if (window.RoboForge.Workbench) {
            window.RoboForge.Workbench.loadLevel(targetLv);
        }
        if (window.RoboForge.App) {
            window.RoboForge.App.switchTab('workbench');
        }
    }

    window.RoboForge.Sandbox = {
        open,
        restart,
        close,
        toggleAutoAssist,
        prevLevelFromSandbox,
        nextLevelFromSandbox
    };
})();