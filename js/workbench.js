/* ==========================================================================
   ROBOFORGE JUNIOR — js/workbench.js
   Robot Build Bench UI, Prev/Next Level Navigation, Live Needs Checklist,
   Toolbox Filtering, Cosmetics Switcher & STEM Diagnostic Victory Flow
   ========================================================================== */

(function () {
    'use strict';

    window.RoboForge = window.RoboForge || {};

    let activeSlotFilter = 'all';
    let hintIndex = 0;
    let lastFeedbackSpeech = '';

    /* ----------------------------------------------------------------------
       HELPERS: ACTIVE MISSION & MISSING SLOT DETECTION (FOR CHECK AISLE DOTS)
    ---------------------------------------------------------------------- */
    function getActiveMission() {
        const st = window.RoboForge.state;
        const lv = (st && st.currentLevel) || 1;
        return window.RoboForge.Missions.getMissionByLevel(lv);
    }

    function partSatisfiesSlotReq(slot, part, req) {
        if (!part || part.slot !== slot) return false;
        const r = req || {};

        if (slot === 'frame') {
            if (r.flyable && !part.flyable) return false;
            if (r.waterproof && !part.waterproof) return false;
            if (r.heatProof && !part.heatProof) return false;
            if (r.spaceGrade && !part.spaceGrade) return false;
            if (r.heavyBase && !part.heavyBase) return false;
            return true;
        }
        if (slot === 'power') {
            if (r.minVolts && (part.volts || 0) < r.minVolts) return false;
            if (r.needsSolar && !part.isSolar) return false;
            return true;
        }
        if (slot === 'motor') {
            if (r.allowedMotors && !r.allowedMotors.includes(part.motorType)) return false;
            if (r.waterproof && !part.waterproof) return false;
            return true;
        }
        if (slot === 'mover') {
            if (r.allowedMovers && !r.allowedMovers.includes(part.moverType)) return false;
            if (r.waterproof && !part.waterproof) return false;
            return true;
        }
        if (slot === 'output') {
            if (r.minOutputLevel && (part.outputLevel || 0) < r.minOutputLevel) return false;
            return true;
        }
        if (slot === 'brain') {
            if (r.minSmartLevel && (part.smartLevel || 0) < r.minSmartLevel) return false;
            return true;
        }
        if (slot === 'sensor') {
            if (r.allowedSensors && !r.allowedSensors.includes(part.sensorType)) return false;
            return true;
        }
        if (slot === 'fastener') {
            if (r.heatFastener && !part.heatProof) return false;
            if (r.waterproofFastener && !part.waterproof) return false;
            if (r.strongFastener && !part.strong) return false;
            if (r.noLightFastener && part.lightFastener) return false;
            return true;
        }
        return true;
    }

    function getMissingSlotsForMission(mission) {
        const st = window.RoboForge.state;
        const Catalog = window.RoboForge.Catalog;
        if (!st || !Catalog || !mission) return [];

        const missing = [];
        const ownedParts = (st.inventory || []).map(id => Catalog.getPart(id)).filter(Boolean);

        mission.slots.forEach(slot => {
            const hasValidPart = ownedParts.some(p => partSatisfiesSlotReq(slot, p, mission.req));
            if (!hasValidPart) {
                missing.push(slot);
            }
        });

        return missing;
    }

    function updateMarketNavDot() {
        const dot = document.getElementById('market-nav-dot');
        if (!dot) return;
        const mission = getActiveMission();
        const missing = getMissingSlotsForMission(mission);
        dot.classList.toggle('hidden', missing.length === 0);
    }

    function cleanSlotsForMission(mission) {
        const st = window.RoboForge.state;
        if (!st || !mission) return {};
        st.currentSlots = st.currentSlots || {};
        const cleaned = {};
        mission.slots.forEach(slot => {
            const pid = st.currentSlots[slot];
            if (pid && st.inventory.includes(pid)) {
                cleaned[slot] = pid;
            }
        });
        st.currentSlots = cleaned;
        return cleaned;
    }

    /* ----------------------------------------------------------------------
       LEVEL LOADING & PREV / NEXT NAVIGATION
    ---------------------------------------------------------------------- */
    function loadLevel(levelNum) {
        const st = window.RoboForge.state;
        const Profiles = window.RoboForge.Profiles;
        const Missions = window.RoboForge.Missions;
        if (!st || !Profiles || !Missions) return false;

        const targetLv = Math.max(1, Math.min(100, Number(levelNum) || 1));
        if (!Profiles.isLevelUnlocked(targetLv)) {
            if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('wrong');
            if (window.RoboForge.App) {
                window.RoboForge.App.showToast(`🔒 Complete Lv.${targetLv - 1} first (or enable Free-Explore in Profiles)!`, 'amber');
            }
            return false;
        }

        const mission = Missions.getMissionByLevel(targetLv);
        st.currentLevel = targetLv;

        // If previously built, restore saved build; otherwise retain owned parts fitting the new mission's slots
        const saved = st.savedBuilds && st.savedBuilds[mission.id];
        if (saved && typeof saved === 'object') {
            const restored = {};
            mission.slots.forEach(slot => {
                if (saved[slot] && st.inventory.includes(saved[slot])) {
                    restored[slot] = saved[slot];
                }
            });
            st.currentSlots = restored;
        } else {
            cleanSlotsForMission(mission);
        }

        activeSlotFilter = 'all';
        hintIndex = 0;
        lastFeedbackSpeech = '';

        hideFeedbackBox();
        hideHintBox();
        if (window.RoboForge.Blueprint) window.RoboForge.Blueprint.clearFailureAnimation();
        if (window.RoboForge.Audio) window.RoboForge.Audio.stopSpeaking();

        Profiles.save();
        render();
        if (window.RoboForge.Marketplace) window.RoboForge.Marketplace.render();
        return true;
    }

    function prevLevel() {
        const st = window.RoboForge.state;
        if (!st || st.currentLevel <= 1) return;
        if (loadLevel(st.currentLevel - 1) && window.RoboForge.Audio) {
            window.RoboForge.Audio.playSfx('click');
        }
    }

    function nextLevel() {
        const st = window.RoboForge.state;
        if (!st || st.currentLevel >= 100) return;
        if (loadLevel(st.currentLevel + 1) && window.RoboForge.Audio) {
            window.RoboForge.Audio.playSfx('click');
        }
    }

    /* ----------------------------------------------------------------------
       MAIN WORKBENCH RENDER
    ---------------------------------------------------------------------- */
    function render() {
        const st = window.RoboForge.state;
        const Missions = window.RoboForge.Missions;
        const Profiles = window.RoboForge.Profiles;
        const Blueprint = window.RoboForge.Blueprint;
        if (!st || !Missions || !Profiles) return;

        const mission = getActiveMission();
        const equipped = cleanSlotsForMission(mission);

        if (activeSlotFilter !== 'all' && !mission.slots.includes(activeSlotFilter)) {
            activeSlotFilter = 'all';
        }

        renderTopNavButtons(mission, Profiles);
        renderMissionHeader(mission, Profiles);
        renderNeedsChecklist(mission, equipped);
        renderSlotsGrid(mission, equipped);
        renderToolboxTabs(mission, equipped);
        renderToolboxGrid(mission, equipped);
        renderCosmeticsBar();
        updateMarketNavDot();

        if (Blueprint) {
            Blueprint.renderIntoWorkbench(equipped);
        }
    }

    function renderTopNavButtons(mission, Profiles) {
        const prevBtn = document.getElementById('wb-btn-prev-lv');
        const prevLbl = document.getElementById('wb-prev-label');
        const lvBadge = document.getElementById('wb-level-badge');
        const nextBtn = document.getElementById('wb-btn-next-lv');
        const nextLbl = document.getElementById('wb-next-label');

        if (prevBtn) prevBtn.disabled = mission.level <= 1;
        if (prevLbl) prevLbl.textContent = mission.level > 1 ? `Lv.${mission.level - 1}` : 'Start';
        if (lvBadge) {
            lvBadge.textContent = mission.isBoss
                ? `👑 Level ${mission.level} BOSS`
                : `Level ${mission.level} / 100`;
            lvBadge.className = mission.isBoss
                ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white font-display font-bold text-xs sm:text-sm px-3 py-1.5 rounded-xl shadow-sm'
                : 'bg-indigo-600 text-white font-display font-bold text-xs sm:text-sm px-3 py-1.5 rounded-xl shadow-sm';
        }

        const canNext = mission.level < 100 && Profiles.isLevelUnlocked(mission.level + 1);
        if (nextBtn) nextBtn.disabled = !canNext;
        if (nextLbl) {
            nextLbl.textContent = mission.level < 100
                ? (canNext ? `Lv.${mission.level + 1}` : `🔒 Lv.${mission.level + 1}`)
                : 'Max';
        }
    }

    function renderMissionHeader(mission, Profiles) {
        const headerEl = document.getElementById('wb-mission-header');
        if (!headerEl) return;

        const completed = Profiles.isMissionCompleted(mission.id);
        const modeLabel = window.RoboForge.Missions.GAME_MODE_LABELS[mission.toyMode] || mission.toyMode;
        const wt = mission.worldTheme;

        headerEl.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2.5">
                    <span class="text-3xl leading-none">${mission.emoji}</span>
                    <div>
                        <h1 class="font-display font-bold text-lg sm:text-xl text-slate-800 leading-tight">
                            ${mission.title}
                        </h1>
                        <div class="flex flex-wrap items-center gap-1.5 mt-0.5 text-xs font-extrabold">
                            <span class="bg-sky-100 text-sky-800 px-2 py-0.5 rounded-full">${wt.emoji} W${wt.id}: ${wt.name}</span>
                            <span class="bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full">🎮 ${modeLabel}</span>
                            <span class="bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">🪙 +${mission.rewardCoins} &bull; ⭐ +${mission.rewardStars}</span>
                            ${completed ? '<span class="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">✅ Built!</span>' : ''}
                        </div>
                    </div>
                </div>
                ${completed ? `
                    <button type="button" onclick="RoboForge.Sandbox.open('${mission.id}')"
                        class="btn-3d btn-3d-emerald px-3.5 py-1.5 rounded-xl font-display font-bold text-xs sm:text-sm">
                        🎮 Play Toy
                    </button>
                ` : ''}
            </div>
            <p class="text-xs sm:text-sm font-bold text-slate-600 leading-relaxed pt-1">
                ${mission.brief}
            </p>
        `;
    }

    function renderNeedsChecklist(mission, equipped) {
        const listEl = document.getElementById('wb-needs-checklist');
        if (!listEl) return;

        const checklist = window.RoboForge.Missions.getMissionChecklist(mission, equipped);
        listEl.innerHTML = checklist.map(item => `
            <button type="button" onclick="RoboForge.Workbench.selectSlot('${item.slot}')"
                class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-extrabold border transition active:scale-95 ${
                    item.met
                        ? 'bg-emerald-100 text-emerald-900 border-emerald-300 shadow-xs'
                        : 'bg-white text-slate-700 border-sky-200 hover:border-indigo-400'
                }">
                <span>${item.met ? '✅' : item.icon}</span>
                <span>${item.label}</span>
            </button>
        `).join('');
    }

    function renderSlotsGrid(mission, equipped) {
        const gridEl = document.getElementById('wb-slots-grid');
        const countEl = document.getElementById('wb-slots-count');
        const Catalog = window.RoboForge.Catalog;
        if (!gridEl || !Catalog) return;

        const equippedCount = mission.slots.filter(s => Boolean(equipped[s])).length;
        if (countEl) {
            countEl.textContent = `${equippedCount} / ${mission.slots.length} Equipped`;
            countEl.className = equippedCount === mission.slots.length
                ? 'text-xs font-extrabold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full'
                : 'text-xs font-extrabold bg-sky-100 text-sky-800 px-2.5 py-1 rounded-full';
        }

        const missingSlots = getMissingSlotsForMission(mission);

        gridEl.innerHTML = mission.slots.map(slotId => {
            const meta = Catalog.SLOT_META[slotId];
            const part = Catalog.getPart(equipped[slotId]);
            const isSelected = activeSlotFilter === slotId;
            const needsMarket = missingSlots.includes(slotId);

            return `
                <div class="relative rounded-2xl p-2.5 border-2 transition flex flex-col justify-between gap-1.5 ${
                    isSelected
                        ? 'bg-indigo-50 border-indigo-500 ring-2 ring-indigo-200'
                        : part
                            ? 'bg-emerald-50/70 border-emerald-300 hover:border-emerald-400'
                            : 'bg-slate-50 border-dashed border-slate-300 hover:border-sky-400'
                }">
                    <button type="button" onclick="RoboForge.Workbench.selectSlot('${slotId}')"
                        class="text-left w-full focus:outline-none">
                        <div class="flex items-center justify-between gap-1">
                            <span class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                                ${meta.emoji} ${meta.label}
                            </span>
                            ${part ? '<span class="text-xs">✅</span>' : needsMarket ? '<span class="w-2 h-2 rounded-full bg-amber-400 aisle-pulse-dot" title="Check Marketplace!"></span>' : ''}
                        </div>

                        ${part ? `
                            <div class="flex items-center gap-1.5 mt-1.5">
                                <span class="text-xl leading-none">${part.emoji}</span>
                                <span class="font-display font-bold text-xs text-slate-800 leading-tight line-clamp-2">${part.name}</span>
                            </div>
                        ` : `
                            <div class="mt-2 py-1 text-center text-[11px] font-extrabold text-slate-400">
                                + Tap to Pick
                            </div>
                        `}
                    </button>

                    ${part ? `
                        <button type="button" onclick="RoboForge.Workbench.unequipSlot('${slotId}')"
                            class="w-full py-0.5 rounded-lg bg-white/90 hover:bg-rose-50 text-rose-600 border border-rose-200 text-[10px] font-extrabold transition">
                            Remove
                        </button>
                    ` : needsMarket ? `
                        <button type="button" onclick="RoboForge.Workbench.openMarketForSlot('${slotId}')"
                            class="w-full py-0.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-[10px] font-extrabold transition">
                            🛒 Shop ${meta.short}
                        </button>
                    ` : ''}
                </div>
            `;
        }).join('');
    }

    function renderToolboxTabs(mission, equipped) {
        const tabsEl = document.getElementById('wb-toolbox-tabs');
        const Catalog = window.RoboForge.Catalog;
        if (!tabsEl || !Catalog) return;

        const tabs = [
            { id: 'all', label: 'All Needed', emoji: '🧰' },
            ...mission.slots.map(s => {
                const m = Catalog.SLOT_META[s];
                return { id: s, label: m.short, emoji: m.emoji, done: Boolean(equipped[s]) };
            })
        ];

        tabsEl.innerHTML = tabs.map(t => {
            const active = activeSlotFilter === t.id;
            return `
                <button type="button" onclick="RoboForge.Workbench.selectSlot('${t.id}')"
                    class="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition ${
                        active
                            ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm'
                            : t.done
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:border-emerald-400'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-sky-300'
                    }">
                    <span>${t.emoji}</span>
                    <span>${t.label}</span>
                    ${t.done ? '<span class="text-[10px]">✓</span>' : ''}
                </button>
            `;
        }).join('');
    }

    function renderToolboxGrid(mission, equipped) {
        const gridEl = document.getElementById('wb-toolbox-grid');
        const st = window.RoboForge.state;
        const Catalog = window.RoboForge.Catalog;
        if (!gridEl || !st || !Catalog) return;

        const targetSlots = activeSlotFilter === 'all' ? mission.slots : [activeSlotFilter];
        const ownedParts = (st.inventory || [])
            .map(id => Catalog.getPart(id))
            .filter(p => p && targetSlots.includes(p.slot))
            .sort((a, b) => {
                const slotDiff = mission.slots.indexOf(a.slot) - mission.slots.indexOf(b.slot);
                return slotDiff !== 0 ? slotDiff : a.cost - b.cost;
            });

        if (ownedParts.length === 0) {
            const slotMeta = activeSlotFilter !== 'all' ? Catalog.SLOT_META[activeSlotFilter] : null;
            gridEl.innerHTML = `
                <div class="col-span-full bg-amber-50 border-2 border-dashed border-amber-300 rounded-2xl p-5 text-center space-y-2.5">
                    <div class="text-3xl">${slotMeta ? slotMeta.emoji : '🛒'}</div>
                    <div class="font-display font-bold text-base text-amber-950">
                        No ${slotMeta ? slotMeta.label : 'matching'} parts in your Toolbox yet!
                    </div>
                    <p class="text-xs font-bold text-amber-900">
                        Visit the Marketplace to buy parts with your RoboCoins!
                    </p>
                    <button type="button" onclick="${slotMeta ? `RoboForge.Workbench.openMarketForSlot('${slotMeta.id}')` : `RoboForge.App.switchTab('marketplace')`}"
                        class="btn-3d btn-3d-amber px-4 py-2 rounded-xl font-display font-bold text-xs sm:text-sm">
                        🛒 Go to ${slotMeta ? slotMeta.label + ' Aisle' : 'Marketplace'}
                    </button>
                </div>
            `;
            return;
        }

        const cardsHtml = ownedParts.map(part => {
            const isEquipped = equipped[part.slot] === part.id;
            const meta = Catalog.SLOT_META[part.slot];
            return `
                <div class="rounded-2xl p-3 border-2 transition flex flex-col justify-between gap-2 ${
                    isEquipped
                        ? 'bg-emerald-50 border-emerald-400 shadow-sm'
                        : 'bg-white border-sky-100 hover:border-sky-300'
                }">
                    <div class="space-y-1.5">
                        <div class="flex items-start justify-between gap-1.5">
                            <div class="flex items-center gap-2 min-w-0">
                                <span class="text-2xl leading-none shrink-0">${part.emoji}</span>
                                <div class="min-w-0">
                                    <div class="font-display font-bold text-sm text-slate-800 leading-tight truncate">${part.name}</div>
                                    <div class="text-[10px] font-extrabold text-slate-400 uppercase">${meta.emoji} ${meta.label}</div>
                                </div>
                            </div>
                            <button type="button" onclick="RoboForge.Workbench.speakPartById('${part.id}')"
                                class="w-7 h-7 rounded-full bg-violet-100 hover:bg-violet-200 text-violet-700 flex items-center justify-center text-xs shrink-0 transition"
                                title="Hear Coach Meera explain ${part.name}" aria-label="Hear part info">
                                🔊
                            </button>
                        </div>

                        <div class="flex flex-wrap gap-1">
                            ${Catalog.renderSpecBadgesHtml(part)}
                        </div>
                    </div>

                    <button type="button" onclick="${isEquipped ? `RoboForge.Workbench.unequipSlot('${part.slot}')` : `RoboForge.Workbench.equipPart('${part.id}')`}"
                        class="w-full py-1.5 px-3 rounded-xl font-extrabold text-xs transition ${
                            isEquipped
                                ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                                : 'btn-3d btn-3d-primary'
                        }">
                        ${isEquipped ? '✅ Equipped (Tap to Remove)' : '🔧 Equip Part'}
                    </button>
                </div>
            `;
        }).join('');

        // If viewing a specific slot that still needs an upgraded part from the Market, show a helpful shortcut card
        const missingSlots = getMissingSlotsForMission(mission);
        let shopPromptHtml = '';
        if (activeSlotFilter !== 'all' && missingSlots.includes(activeSlotFilter)) {
            const meta = Catalog.SLOT_META[activeSlotFilter];
            shopPromptHtml = `
                <div class="col-span-full bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2">
                    <span class="text-xs font-extrabold text-indigo-900">
                        🧭 Need a stronger ${meta.label} for Lv.${mission.level}? Check the Marketplace aisle!
                    </span>
                    <button type="button" onclick="RoboForge.Workbench.openMarketForSlot('${activeSlotFilter}')"
                        class="btn-3d btn-3d-amber px-3 py-1.5 rounded-xl text-xs font-extrabold">
                        🛒 Shop ${meta.label}
                    </button>
                </div>
            `;
        }

        gridEl.innerHTML = cardsHtml + shopPromptHtml;
    }

    function renderCosmeticsBar() {
        const bar = document.getElementById('wb-cosmetics-bar');
        const st = window.RoboForge.state;
        const Catalog = window.RoboForge.Catalog;
        if (!bar || !st || !Catalog) return;

        const paint = Catalog.getPaint(st.equippedPaint);
        const sticker = Catalog.getSticker(st.equippedSticker);

        bar.innerHTML = `
            <div class="flex flex-wrap items-center gap-1.5">
                <button type="button" onclick="RoboForge.Workbench.cyclePaint()"
                    class="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-sky-400/40 px-2.5 py-1 rounded-xl font-extrabold transition"
                    title="Cycle owned Paint Coats">
                    <span class="w-3 h-3 rounded-full border border-white inline-block" style="background:${paint.hex}"></span>
                    <span>${paint.name.split(' ')[0]}</span>
                </button>
                <button type="button" onclick="RoboForge.Workbench.cycleSticker()"
                    class="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 border border-sky-400/40 px-2.5 py-1 rounded-xl font-extrabold transition"
                    title="Cycle owned Hood Stickers">
                    <span>${sticker.preview}</span>
                    <span>${sticker.id === 'none' ? 'Sticker' : sticker.name.split(' ')[0]}</span>
                </button>
            </div>
            <button type="button" onclick="RoboForge.Workbench.openPaintStudio()"
                class="bg-pink-500/85 hover:bg-pink-500 text-white px-2.5 py-1 rounded-xl font-extrabold transition">
                🎨 Paint Shop
            </button>
        `;
    }

    /* ----------------------------------------------------------------------
       EQUIP, UNEQUIP, RESET & COSMETICS INTERACTIONS
    ---------------------------------------------------------------------- */
    function selectSlot(slotId) {
        activeSlotFilter = slotId || 'all';
        render();
        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('click');
    }

    function equipPart(partId) {
        const st = window.RoboForge.state;
        const Catalog = window.RoboForge.Catalog;
        const part = Catalog.getPart(partId);
        if (!st || !part || !st.inventory.includes(part.id)) return;

        st.currentSlots = st.currentSlots || {};
        st.currentSlots[part.slot] = part.id;

        if (window.RoboForge.Blueprint) window.RoboForge.Blueprint.clearFailureAnimation();
        hideFeedbackBox();

        window.RoboForge.Profiles.save();
        render();
        if (window.RoboForge.Marketplace) window.RoboForge.Marketplace.render();

        if (window.RoboForge.Audio) {
            window.RoboForge.Audio.playSfx('wrench');
            if (st.voiceOn) {
                window.RoboForge.Audio.speak(`Equipped ${part.name}`, false);
            }
        }
    }

    function unequipSlot(slotId) {
        const st = window.RoboForge.state;
        if (!st || !st.currentSlots || !st.currentSlots[slotId]) return;

        delete st.currentSlots[slotId];
        if (window.RoboForge.Blueprint) window.RoboForge.Blueprint.clearFailureAnimation();
        hideFeedbackBox();

        window.RoboForge.Profiles.save();
        render();
        if (window.RoboForge.Marketplace) window.RoboForge.Marketplace.render();

        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('unequip');
    }

    function resetSlots() {
        const st = window.RoboForge.state;
        if (!st) return;

        st.currentSlots = {};
        if (window.RoboForge.Blueprint) window.RoboForge.Blueprint.clearFailureAnimation();
        hideFeedbackBox();

        window.RoboForge.Profiles.save();
        render();
        if (window.RoboForge.Marketplace) window.RoboForge.Marketplace.render();

        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('unequip');
        if (window.RoboForge.App) window.RoboForge.App.showToast('🔄 Cleared all robot parts on the Build Bench.', 'slate');
    }

    function cyclePaint() {
        const st = window.RoboForge.state;
        if (!st || !st.ownedPaints || !st.ownedPaints.length) return;
        if (st.ownedPaints.length === 1) {
            openPaintStudio();
            return;
        }
        const idx = st.ownedPaints.indexOf(st.equippedPaint);
        st.equippedPaint = st.ownedPaints[(idx + 1) % st.ownedPaints.length];
        window.RoboForge.Profiles.save();
        render();
        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('click');
    }

    function cycleSticker() {
        const st = window.RoboForge.state;
        if (!st || !st.ownedStickers || !st.ownedStickers.length) return;
        if (st.ownedStickers.length === 1) {
            openPaintStudio();
            return;
        }
        const idx = st.ownedStickers.indexOf(st.equippedSticker);
        st.equippedSticker = st.ownedStickers[(idx + 1) % st.ownedStickers.length];
        window.RoboForge.Profiles.save();
        render();
        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('click');
    }

    function openPaintStudio() {
        if (window.RoboForge.Marketplace) {
            window.RoboForge.Marketplace.openToDepartment('paint_studio', 'paints');
        }
        if (window.RoboForge.App) {
            window.RoboForge.App.switchTab('marketplace');
        }
    }

    function openMarketForSlot(slotId) {
        const meta = window.RoboForge.Catalog.SLOT_META[slotId];
        if (meta && window.RoboForge.Marketplace) {
            window.RoboForge.Marketplace.openToDepartment(meta.dept, meta.sub);
        }
        if (window.RoboForge.App) {
            window.RoboForge.App.switchTab('marketplace');
        }
    }

    /* ----------------------------------------------------------------------
       COACH MEERA VOICE & HINTS
    ---------------------------------------------------------------------- */
    function speakPartById(partId) {
        const part = window.RoboForge.Catalog.getPart(partId);
        if (part && window.RoboForge.Audio) {
            window.RoboForge.Audio.speakPart(part);
        }
    }

    function hearMissionGoal() {
        const mission = getActiveMission();
        if (!mission || !window.RoboForge.Audio) return;
        window.RoboForge.Audio.speak(`Level ${mission.level}: ${mission.title}. ${mission.brief}`, true);
    }

    function hearLastFeedback() {
        if (lastFeedbackSpeech && window.RoboForge.Audio) {
            window.RoboForge.Audio.speak(lastFeedbackSpeech, true);
        }
    }

    function hideHintBox() {
        const box = document.getElementById('wb-hint-box');
        if (box) box.classList.add('hidden');
    }

    function showHint() {
        const mission = getActiveMission();
        const box = document.getElementById('wb-hint-box');
        const txt = document.getElementById('wb-hint-text');
        if (!mission || !box || !txt) return;

        const hints = mission.hints && mission.hints.length ? mission.hints : ['Check the green Needs Checklist above!'];
        const currentHint = hints[hintIndex % hints.length];
        const hintNum = (hintIndex % hints.length) + 1;
        hintIndex++;

        txt.innerHTML = `<span class="text-amber-700 font-extrabold">Coach Meera Hint (${hintNum}/${hints.length}):</span> ${currentHint}`;
        box.classList.remove('hidden');

        if (window.RoboForge.Audio) {
            window.RoboForge.Audio.playSfx('click');
            window.RoboForge.Audio.speak(currentHint, false);
        }
    }

    function hideFeedbackBox() {
        const fb = document.getElementById('wb-feedback-box');
        if (fb) {
            fb.classList.add('hidden');
            fb.innerHTML = '';
        }
    }

    /* ----------------------------------------------------------------------
       TEST & BUILD ROBOT (STEM DIAGNOSTICS + VICTORY POPUP)
    ---------------------------------------------------------------------- */
    function testBuild() {
        const st = window.RoboForge.state;
        const Profiles = window.RoboForge.Profiles;
        const mission = getActiveMission();
        if (!st || !Profiles || !mission) return;

        const equipped = cleanSlotsForMission(mission);
        const result = mission.validate(equipped);

        if (!result.ok) {
            // Play 2.4s comic failure animation right on the Blueprint Pad!
            if (window.RoboForge.Blueprint) {
                window.RoboForge.Blueprint.playFailureAnimation(result.failType);
            }

            lastFeedbackSpeech = `${result.title}. ${result.message} ${result.tip}`;

            const fb = document.getElementById('wb-feedback-box');
            if (fb) {
                fb.className = 'rounded-2xl p-3.5 border-2 font-bold text-sm shadow-sm bg-rose-50 border-rose-300 text-rose-950 space-y-2 pop-in';
                fb.innerHTML = `
                    <div class="flex items-start justify-between gap-2">
                        <div class="font-display font-bold text-base text-rose-700">⚠️ ${result.title}</div>
                        <button type="button" onclick="RoboForge.Workbench.hearLastFeedback()"
                            class="shrink-0 bg-white border border-rose-200 px-2 py-0.5 rounded-full text-xs font-extrabold text-rose-700 hover:bg-rose-100">
                            🔊 Hear
                        </button>
                    </div>
                    <p class="text-slate-700">${result.message}</p>
                    <div class="bg-amber-50 border border-amber-200 rounded-xl p-2 text-xs text-amber-950">
                        💡 <strong>Fix It:</strong> ${result.tip}
                    </div>
                `;
                fb.classList.remove('hidden');
            }

            if (window.RoboForge.Audio) {
                window.RoboForge.Audio.speak(lastFeedbackSpeech, false);
            }
            return;
        }

        // DIAGNOSTICS PASSED!
        if (window.RoboForge.Blueprint) window.RoboForge.Blueprint.clearFailureAnimation();
        hideFeedbackBox();

        const isFirstCompletion = !Profiles.isMissionCompleted(mission.id);

        // Save exact robot build snapshot (with paint & sticker) for True Build-to-Play & Garage
        st.savedBuilds = st.savedBuilds || {};
        st.savedBuilds[mission.id] = Object.assign({}, equipped, {
            paint: st.equippedPaint || 'sky_blue',
            sticker: st.equippedSticker || 'none'
        });

        if (isFirstCompletion) {
            st.completedMissions.push(mission.id);
            st.coins += mission.rewardCoins;
            st.stars += mission.rewardStars;
        }

        Profiles.save();
        render();
        if (window.RoboForge.Marketplace) window.RoboForge.Marketplace.render();
        if (window.RoboForge.Garage) window.RoboForge.Garage.render();

        if (window.RoboForge.Audio) {
            window.RoboForge.Audio.playSfx('victory');
            window.RoboForge.Audio.speak(`Awesome! ${mission.title} passed diagnostics! ${mission.winMsg}`, false);
        }

        openVictoryModal(mission, equipped, isFirstCompletion);
    }

    function openVictoryModal(mission, equipped, isFirstCompletion) {
        const modal = document.getElementById('victory-modal');
        if (!modal) return;

        modal.dataset.missionId = mission.id;

        const titleEl = document.getElementById('victory-title');
        const subEl = document.getElementById('victory-subtitle');
        const prevBox = document.getElementById('victory-robot-preview');
        const msgEl = document.getElementById('victory-msg');
        const rewEl = document.getElementById('victory-rewards');
        const btnPrev = document.getElementById('victory-btn-prev');
        const btnNext = document.getElementById('victory-btn-next');

        if (titleEl) {
            titleEl.textContent = mission.isBoss
                ? `👑 BOSS Robot Complete!`
                : `Lv.${mission.level} Robot Ready!`;
        }
        if (subEl) {
            subEl.textContent = isFirstCompletion
                ? `${mission.title} is now permanently unlocked in My Toy Garage!`
                : `Upgraded ${mission.title} saved to My Toy Garage!`;
        }
        if (prevBox && window.RoboForge.Blueprint) {
            prevBox.innerHTML = window.RoboForge.Blueprint.renderLiveBlueprintSvg(equipped, { compact: true });
        }
        if (msgEl) {
            msgEl.textContent = mission.winMsg;
        }
        if (rewEl) {
            if (isFirstCompletion) {
                rewEl.innerHTML = `
                    <span class="bg-amber-100 text-amber-900 border-2 border-amber-300 px-3 py-1 rounded-full font-extrabold text-sm">🪙 +${mission.rewardCoins} RoboCoins</span>
                    <span class="bg-yellow-100 text-amber-900 border-2 border-yellow-300 px-3 py-1 rounded-full font-extrabold text-sm">⭐ +${mission.rewardStars} Stars</span>
                    <span class="bg-emerald-100 text-emerald-800 border-2 border-emerald-300 px-3 py-1 rounded-full font-extrabold text-sm">🎮 Toy Unlocked!</span>
                `;
            } else {
                rewEl.innerHTML = `
                    <span class="bg-emerald-100 text-emerald-800 border-2 border-emerald-300 px-3 py-1 rounded-full font-extrabold text-sm">✅ Robot Build Upgraded &amp; Saved!</span>
                `;
            }
        }

        if (btnPrev) {
            btnPrev.disabled = mission.level <= 1;
            btnPrev.textContent = mission.level > 1 ? `◀ Lv.${mission.level - 1}` : '◀ Start';
        }
        if (btnNext) {
            const hasNext = mission.level < 100 && window.RoboForge.Profiles.isLevelUnlocked(mission.level + 1);
            btnNext.disabled = !hasNext;
            btnNext.textContent = mission.level < 100 ? `Lv.${mission.level + 1} ▶` : '100/100 👑';
        }

        modal.classList.remove('hidden');
    }

    function init() {
        render();
    }

    window.RoboForge.Workbench = {
        init,
        render,
        loadLevel,
        prevLevel,
        nextLevel,
        selectSlot,
        equipPart,
        unequipSlot,
        resetSlots,
        speakPartById,
        hearMissionGoal,
        hearLastFeedback,
        showHint,
        testBuild,
        cyclePaint,
        cycleSticker,
        openPaintStudio,
        openMarketForSlot,
        getMissingSlotsForMission,
        updateMarketNavDot
    };
})();