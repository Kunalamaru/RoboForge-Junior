/* ==========================================================================
   ROBOFORGE JUNIOR — js/garage.js
   10-World Missions Roadmap (Levels 1–100) & My Toy Garage (3-Star Mastery)
   ========================================================================== */

(function () {
    'use strict';

    window.RoboForge = window.RoboForge || {};

    let selectedChapterId = 1;
    let garageStatusFilter = 'all'; // 'all' | 'unlocked' | 'locked' | 'mastered' | 'boss'
    let garageWorldFilter = 'all';  // 'all' | '1'..'10'

    /* ----------------------------------------------------------------------
       INITIALIZATION & GLOBAL RENDER
    ---------------------------------------------------------------------- */
    function init() {
        const st = window.RoboForge.state;
        if (st && st.currentLevel) {
            selectedChapterId = Math.ceil(st.currentLevel / 10);
        }
        populateGarageWorldSelect();
        render();
    }

    function render() {
        renderMissionsRoadmap();
        renderGarage();
    }

    /* ----------------------------------------------------------------------
       VIEW 1: 10-WORLD MISSIONS ROADMAP
    ---------------------------------------------------------------------- */
    function selectChapter(chId) {
        selectedChapterId = Math.max(1, Math.min(10, Number(chId) || 1));
        renderMissionsRoadmap();
        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('click');
    }

    function startMission(levelNum) {
        if (!window.RoboForge.Workbench) return;
        const loaded = window.RoboForge.Workbench.loadLevel(levelNum);
        if (loaded && window.RoboForge.App) {
            window.RoboForge.App.switchTab('workbench');
        }
    }

    function renderMissionsRoadmap() {
        const st = window.RoboForge.state;
        const Missions = window.RoboForge.Missions;
        const Profiles = window.RoboForge.Profiles;
        if (!st || !Missions || !Profiles) return;

        // 1. Global Progress Bar & Continue Button
        const doneCount = st.completedMissions.length;
        const progBar = document.getElementById('missions-progress-bar');
        if (progBar) {
            progBar.style.width = `${Math.min(100, doneCount)}%`;
        }
        const jumpLbl = document.getElementById('btn-jump-current-label');
        if (jumpLbl) {
            jumpLbl.textContent = `Continue Lv.${st.currentLevel}`;
        }

        // 2. 10-World Selector Strip
        const chBar = document.getElementById('chapter-selector-bar');
        if (chBar) {
            chBar.innerHTML = Missions.CHAPTERS.map(ch => {
                const isSelected = ch.id === selectedChapterId;
                const worldMissions = Missions.ALL_MISSIONS.slice(ch.startLv - 1, ch.endLv);
                const worldDone = worldMissions.filter(m => Profiles.isMissionCompleted(m.id)).length;
                const worldUnlocked = Profiles.isLevelUnlocked(ch.startLv);

                return `
                    <button type="button" onclick="RoboForge.Garage.selectChapter(${ch.id})"
                        class="shrink-0 text-left rounded-2xl px-3.5 py-2.5 border-2 transition min-w-[144px] ${
                            isSelected
                                ? 'bg-indigo-600 text-white border-indigo-700 shadow-md scale-[1.02]'
                                : worldUnlocked
                                    ? 'bg-white text-slate-800 border-sky-100 hover:border-sky-300 shadow-sm'
                                    : 'bg-slate-100 text-slate-500 border-slate-200 hover:border-slate-300'
                        }">
                        <div class="flex items-center justify-between gap-1.5">
                            <span class="text-xl leading-none">${ch.emoji}</span>
                            <span class="text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                                isSelected
                                    ? 'bg-white/20 text-white'
                                    : worldDone === 10
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-sky-100 text-sky-800'
                            }">
                                ${worldDone}/10
                            </span>
                        </div>
                        <div class="font-display font-bold text-xs sm:text-sm mt-1 truncate">W${ch.id}: ${ch.name}</div>
                        <div class="text-[10px] font-bold ${isSelected ? 'text-indigo-100' : 'text-slate-400'}">
                            Lv.${ch.startLv}–${ch.endLv} &bull; ${ch.age}
                        </div>
                    </button>
                `;
            }).join('');
        }

        // 3. Selected World Hero Banner
        const ch = Missions.getChapter(selectedChapterId);
        const heroEl = document.getElementById('chapter-hero-banner');
        const chMissions = Missions.ALL_MISSIONS.slice(ch.startLv - 1, ch.endLv);
        const chDone = chMissions.filter(m => Profiles.isMissionCompleted(m.id)).length;
        const chMastery = chMissions.reduce((acc, m) => acc + Profiles.getToyMastery(m.id), 0);

        if (heroEl) {
            heroEl.style.background = `linear-gradient(135deg, ${ch.bgTop} 0%, ${ch.bgBot} 100%)`;
            heroEl.innerHTML = `
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div class="space-y-1.5">
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="text-3xl sm:text-4xl leading-none">${ch.emoji}</span>
                            <div>
                                <div class="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                                    World ${ch.id} of 10 &bull; Levels ${ch.startLv}–${ch.endLv} &bull; ${ch.age}
                                </div>
                                <h2 class="font-display font-bold text-2xl sm:text-3xl leading-tight">${ch.name}</h2>
                            </div>
                        </div>
                        <p class="text-sm text-white/90 font-semibold max-w-2xl">${ch.desc}</p>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 shrink-0">
                        <span class="bg-white/15 border border-white/25 px-3 py-1.5 rounded-2xl text-xs font-extrabold">
                            Physics Twist: ${ch.twist}
                        </span>
                        <span class="bg-emerald-500/30 border border-emerald-300/50 px-3 py-1.5 rounded-2xl text-xs font-extrabold">
                            🏆 Built: ${chDone} / 10
                        </span>
                        <span class="bg-amber-400/25 border border-amber-300/50 px-3 py-1.5 rounded-2xl text-xs font-extrabold">
                            ⭐ Mastery: ${chMastery} / 30
                        </span>
                    </div>
                </div>
            `;
        }

        // 4. 10 Missions Grid for Selected World
        const gridEl = document.getElementById('missions-grid');
        if (!gridEl) return;

        gridEl.innerHTML = chMissions.map(m => {
            const unlocked = Profiles.isLevelUnlocked(m.level);
            const completed = Profiles.isMissionCompleted(m.id);
            const isCurrent = st.currentLevel === m.level;
            const mastery = Profiles.getToyMastery(m.id);
            const modeLabel = Missions.GAME_MODE_LABELS[m.toyMode] || m.toyMode;

            return `
                <article class="rounded-3xl p-4 border-2 transition flex flex-col justify-between gap-3 ${
                    m.isBoss
                        ? 'bg-gradient-to-b from-amber-50 to-orange-50/70 border-amber-400 shadow-md'
                        : isCurrent
                            ? 'bg-white border-indigo-400 ring-2 ring-indigo-200 shadow-md'
                            : completed
                                ? 'bg-white border-emerald-300 shadow-sm'
                                : unlocked
                                    ? 'bg-white border-sky-200 shadow-sm hover:border-sky-400'
                                    : 'bg-slate-100/90 border-slate-200 opacity-80'
                }">
                    <div class="space-y-2">
                        <!-- Top Row -->
                        <div class="flex items-center justify-between gap-2">
                            <span class="text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
                                m.isBoss
                                    ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white'
                                    : completed
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : isCurrent
                                            ? 'bg-indigo-600 text-white'
                                            : 'bg-sky-100 text-sky-800'
                            }">
                                ${m.isBoss ? `👑 Lv.${m.level} BOSS` : `Level ${m.level}`}
                            </span>

                            <span class="text-xs font-extrabold ${completed ? 'text-emerald-700' : unlocked ? 'text-amber-700' : 'text-slate-400'}">
                                ${completed ? `✅ Built ${mastery ? '⭐'.repeat(mastery) : ''}` : unlocked ? `🪙 +${m.rewardCoins}` : '🔒 Locked'}
                            </span>
                        </div>

                        <!-- Icon & Title -->
                        <div class="flex items-start gap-2.5">
                            <div class="w-11 h-11 rounded-2xl ${m.isBoss ? 'bg-amber-200/80' : 'bg-sky-50'} border border-sky-100 flex items-center justify-center text-2xl shrink-0">
                                ${unlocked ? m.emoji : '🔒'}
                            </div>
                            <div class="min-w-0">
                                <h3 class="font-display font-bold text-base text-slate-800 leading-tight">${m.title}</h3>
                                <div class="text-[11px] font-extrabold text-indigo-600 mt-0.5">
                                    🎮 ${modeLabel}
                                </div>
                            </div>
                        </div>

                        <p class="text-xs font-bold text-slate-600 line-clamp-2 leading-snug">
                            ${m.brief}
                        </p>

                        <!-- Required Slot Icons Preview -->
                        <div class="flex flex-wrap gap-1 pt-0.5">
                            ${m.slots.map(s => {
                                const meta = window.RoboForge.Catalog.SLOT_META[s];
                                return `<span class="text-[10px] font-extrabold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-md border border-slate-200" title="${meta.label}">${meta.emoji}</span>`;
                            }).join('')}
                        </div>
                    </div>

                    <!-- Action Buttons -->
                    <div class="flex items-center gap-2 pt-1">
                        ${unlocked ? `
                            <button type="button" onclick="RoboForge.Garage.startMission(${m.level})"
                                class="flex-1 py-2 px-3 rounded-xl font-display font-bold text-xs sm:text-sm ${
                                    isCurrent
                                        ? 'btn-3d btn-3d-primary'
                                        : completed
                                            ? 'btn-3d btn-3d-slate'
                                            : 'btn-3d btn-3d-emerald'
                                }">
                                ${completed ? '🔧 Rebuild' : (isCurrent ? '🔧 Continue' : '🔧 Build')}
                            </button>
                            ${completed ? `
                                <button type="button" onclick="RoboForge.Sandbox.open('${m.id}')"
                                    class="btn-3d btn-3d-emerald py-2 px-3 rounded-xl font-display font-bold text-xs sm:text-sm">
                                    🎮 Play
                                </button>
                            ` : ''}
                        ` : `
                            <button type="button" disabled
                                class="w-full py-2 px-3 rounded-xl bg-slate-200 text-slate-500 font-extrabold text-xs cursor-not-allowed">
                                🔒 Finish Lv.${m.level - 1} to Unlock
                            </button>
                        `}
                    </div>
                </article>
            `;
        }).join('');
    }

    /* ----------------------------------------------------------------------
       VIEW 4: MY TOY GARAGE (ALL 100 PLAYABLE TOYS & 3-STAR MASTERY)
    ---------------------------------------------------------------------- */
    function populateGarageWorldSelect() {
        const select = document.getElementById('garage-world-select');
        const Missions = window.RoboForge.Missions;
        if (!select || !Missions) return;

        select.innerHTML = '<option value="all">All 10 Worlds (100 Toys)</option>' +
            Missions.CHAPTERS.map(ch =>
                `<option value="${ch.id}">W${ch.id}: ${ch.emoji} ${ch.name} (Lv.${ch.startLv}–${ch.endLv})</option>`
            ).join('');
        select.value = garageWorldFilter;
    }

    function setGarageStatusFilter(status) {
        garageStatusFilter = status || 'all';
        renderGarage();
        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('click');
    }

    function setGarageWorldFilter(worldVal) {
        garageWorldFilter = worldVal || 'all';
        renderGarage();
        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('click');
    }

    function renderGarage() {
        const st = window.RoboForge.state;
        const Missions = window.RoboForge.Missions;
        const Profiles = window.RoboForge.Profiles;
        const Blueprint = window.RoboForge.Blueprint;
        if (!st || !Missions || !Profiles) return;

        // 1. Header Stats Pills
        const unlockedCount = st.completedMissions.length;
        const totalMastery = Missions.ALL_MISSIONS.reduce((sum, m) => sum + Profiles.getToyMastery(m.id), 0);
        const threeStarCount = Missions.ALL_MISSIONS.filter(m => Profiles.getToyMastery(m.id) >= 3).length;

        const statsEl = document.getElementById('garage-stats-pills');
        if (statsEl) {
            statsEl.innerHTML = `
                <div class="bg-white/20 border border-white/30 px-3.5 py-2 rounded-2xl text-center">
                    <div class="text-lg font-display font-bold leading-none">${unlockedCount}/100</div>
                    <div class="text-[11px] font-bold text-emerald-50 mt-0.5">Toys Built</div>
                </div>
                <div class="bg-white/20 border border-white/30 px-3.5 py-2 rounded-2xl text-center">
                    <div class="text-lg font-display font-bold leading-none">⭐ ${totalMastery}/300</div>
                    <div class="text-[11px] font-bold text-emerald-50 mt-0.5">Mastery Stars</div>
                </div>
                <div class="bg-white/20 border border-white/30 px-3.5 py-2 rounded-2xl text-center">
                    <div class="text-lg font-display font-bold leading-none">👑 ${threeStarCount}</div>
                    <div class="text-[11px] font-bold text-emerald-50 mt-0.5">3-Star Aces</div>
                </div>
            `;
        }

        // 2. Status Filter Buttons
        const statusEl = document.getElementById('garage-status-filters');
        if (statusEl) {
            const filters = [
                { id: 'all',      label: 'All Toys',  emoji: '🤖' },
                { id: 'unlocked', label: `Unlocked (${unlockedCount})`, emoji: '🎮' },
                { id: 'mastered', label: `3-Star (${threeStarCount})`,  emoji: '⭐' },
                { id: 'boss',     label: '10 Bosses', emoji: '👑' },
                { id: 'locked',   label: 'Not Built', emoji: '🔒' }
            ];
            statusEl.innerHTML = filters.map(f => {
                const active = garageStatusFilter === f.id;
                return `
                    <button type="button" onclick="RoboForge.Garage.setGarageStatusFilter('${f.id}')"
                        class="px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition ${
                            active
                                ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-300'
                        }">
                        ${f.emoji} ${f.label}
                    </button>
                `;
            }).join('');
        }

        // 3. Filter Missions List
        let items = Missions.ALL_MISSIONS.slice();
        if (garageWorldFilter !== 'all') {
            const wNum = Number(garageWorldFilter);
            items = items.filter(m => m.chapter === wNum);
        }
        if (garageStatusFilter === 'unlocked') {
            items = items.filter(m => Profiles.isMissionCompleted(m.id));
        } else if (garageStatusFilter === 'locked') {
            items = items.filter(m => !Profiles.isMissionCompleted(m.id));
        } else if (garageStatusFilter === 'mastered') {
            items = items.filter(m => Profiles.getToyMastery(m.id) >= 3);
        } else if (garageStatusFilter === 'boss') {
            items = items.filter(m => m.isBoss);
        }

        const gridEl = document.getElementById('garage-grid');
        if (!gridEl) return;

        if (items.length === 0) {
            gridEl.innerHTML = `
                <div class="col-span-full bg-white rounded-3xl p-8 border-2 border-dashed border-sky-200 text-center space-y-3">
                    <div class="text-5xl float-slow">🤖</div>
                    <h3 class="font-display font-bold text-xl text-slate-800">No toys in this filter yet!</h3>
                    <p class="text-sm font-bold text-slate-500 max-w-md mx-auto">
                        Head to the Build Bench to engineer your next robot and unlock its playable toy permanently in your garage!
                    </p>
                    <button type="button" onclick="RoboForge.App.switchTab('workbench')"
                        class="btn-3d btn-3d-primary px-5 py-2.5 rounded-2xl font-display font-bold text-sm">
                        🔧 Go to Build Bench (Lv.${st.currentLevel})
                    </button>
                </div>
            `;
            return;
        }

        gridEl.innerHTML = items.map(m => {
            const unlocked = Profiles.isMissionCompleted(m.id);
            const canBuildNow = Profiles.isLevelUnlocked(m.level);
            const mastery = Profiles.getToyMastery(m.id);
            const saved = st.savedBuilds && st.savedBuilds[m.id];
            const modeLabel = Missions.GAME_MODE_LABELS[m.toyMode] || m.toyMode;
            const starsHtml = [1, 2, 3].map(n =>
                `<span class="${n <= mastery ? 'text-amber-400 drop-shadow-sm' : 'text-slate-300'}">★</span>`
            ).join('');

            const previewHtml = unlocked && saved && Blueprint
                ? `<div class="h-32 rounded-2xl blueprint-grid border-2 border-sky-900/50 p-1.5 flex items-center justify-center relative overflow-hidden">
                        ${Blueprint.renderLiveBlueprintSvg(saved, { compact: true, paintId: saved.paint || st.equippedPaint, stickerId: saved.sticker || st.equippedSticker })}
                        <span class="absolute top-1.5 left-1.5 bg-slate-900/80 text-sky-200 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                            ${m.worldTheme.emoji} W${m.chapter}
                        </span>
                        ${m.isBoss ? '<span class="absolute top-1.5 right-1.5 bg-amber-400 text-slate-950 text-[10px] font-extrabold px-2 py-0.5 rounded-full">👑 BOSS</span>' : ''}
                   </div>`
                : `<div class="h-32 rounded-2xl bg-slate-100 border-2 border-dashed border-slate-300 flex flex-col items-center justify-center gap-1 text-slate-400 relative">
                        <span class="text-4xl ${unlocked ? '' : 'opacity-40 grayscale'}">${m.emoji}</span>
                        <span class="text-[11px] font-extrabold">${unlocked ? 'Ready to Play!' : `Build Lv.${m.level} to Unlock`}</span>
                        <span class="absolute top-1.5 left-1.5 bg-slate-200 text-slate-600 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                            ${m.worldTheme.emoji} W${m.chapter}
                        </span>
                   </div>`;

            return `
                <article class="bg-white rounded-3xl p-3.5 border-2 shadow-sm flex flex-col justify-between gap-3 transition ${
                    unlocked
                        ? (m.isBoss ? 'border-amber-400 hover:shadow-md' : 'border-emerald-300 hover:shadow-md')
                        : 'border-slate-200 opacity-85'
                }">
                    <div class="space-y-2.5">
                        ${previewHtml}

                        <div>
                            <div class="flex items-center justify-between gap-1">
                                <span class="text-[11px] font-extrabold text-indigo-600">Lv.${m.level} &bull; ${modeLabel}</span>
                                <span class="text-base tracking-tight leading-none" title="Toy Mastery: ${mastery}/3 Stars">${starsHtml}</span>
                            </div>
                            <h3 class="font-display font-bold text-base text-slate-800 leading-tight mt-0.5 truncate">${m.title}</h3>
                        </div>
                    </div>

                    ${unlocked ? `
                        <div class="flex items-center gap-2">
                            <button type="button" onclick="RoboForge.Sandbox.open('${m.id}')"
                                class="flex-1 btn-3d btn-3d-emerald py-2 px-3 rounded-xl font-display font-bold text-sm">
                                🎮 Play Toy!
                            </button>
                            <button type="button" onclick="RoboForge.Garage.startMission(${m.level})"
                                class="btn-3d btn-3d-slate py-2 px-3 rounded-xl font-extrabold text-xs" title="Upgrade / Customize Robot">
                                🔧
                            </button>
                        </div>
                    ` : canBuildNow ? `
                        <button type="button" onclick="RoboForge.Garage.startMission(${m.level})"
                            class="w-full btn-3d btn-3d-primary py-2 px-3 rounded-xl font-display font-bold text-xs sm:text-sm">
                            🔧 Build Lv.${m.level} Now
                        </button>
                    ` : `
                        <button type="button" disabled
                            class="w-full py-2 px-3 rounded-xl bg-slate-200 text-slate-500 font-extrabold text-xs cursor-not-allowed">
                            🔒 Unlock Lv.${m.level} First
                        </button>
                    `}
                </article>
            `;
        }).join('');
    }

    window.RoboForge.Garage = {
        init,
        render,
        renderMissionsRoadmap,
        renderGarage,
        selectChapter,
        startMission,
        setGarageStatusFilter,
        setGarageWorldFilter
    };
})();