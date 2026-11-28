/* ==========================================================================
   ROBOFORGE JUNIOR — js/workbench.js
   Build Bench UI, Prev/Next Navigation, Live Checklist, Toolbox & Diagnostics
   ========================================================================== */

(function () {
    'use strict';

    window.RoboForge = window.RoboForge || {};

    let activeSlotFilter = 'all';
    let hintIndex = 0;

    /* ----------------------------------------------------------------------
       HELPERS: CURRENT MISSION & MISSING MARKET PARTS DETECTION
    ---------------------------------------------------------------------- */
    function getCurrentMission() {
        const st = window.RoboForge.state;
        const lv = (st && st.currentLevel) || 1;
        return window.RoboForge.Missions.getMissionByLevel(lv);
    }

    function doesPartQualifyForSlot(part, slot, mission) {
        if (!part || part.slot !== slot) return false;
        const req = mission.req || {};

        if (slot === 'frame') {
            if (req.flyable && !part.flyable) return false;
            if (req.waterproof && !part.waterproof) return false;
            if (req.heatProof && !part.heatProof) return false;
            if (req.spaceGrade && !part.spaceGrade) return false;
            if (req.heavyBase && !part.heavyBase) return false;
            return true;
        }
        if (slot === 'power') {
            if (req.minVolts && part.volts < req.minVolts) return false;
            if (req.needsSolar && !part.isSolar) return false;
            return true;
        }
        if (slot === 'motor') {
            if (req.allowedMotors && !req.allowedMotors.includes(part.motorType)) return false;
            if (req.waterproof && !part.waterproof) return false;
            return true;
        }
        if (slot === 'mover') {
            if (req.allowedMovers && !req.allowedMovers.includes(part.moverType)) return false;
            if (req.waterproof && !part.waterproof) return false;
            return true;
        }
        if (slot === 'brain') {
            const needSmart = Math.max(req.minSmartLevel || 0, mission.slots.includes('sensor') ? 1 : 0);
            return (part.smartLevel || 0) >= needSmart;
        }
        if (slot === 'sensor') {
            if (req.allowedSensors && !req.allowedSensors.includes(part.sensorType)) return false;
            return true;
        }
        if (slot === 'output') {
            return (part.outputLevel || 0) >= (req.minOutputLevel || 1);
        }
        if (slot === 'fastener') {
            if (req.heatFastener && !part.heatProof) return false;
            if (req.waterproofFastener && !part.waterproof) return false;
            if (req.strongFastener && !part.strong) return false;
            if (req.noLightFastener && part.lightFastener) return false;
            return true;
        }
        return true;
    }

    /**
     * Returns an array of slot IDs for the given mission where the active child
     * does NOT yet own any qualifying part in their inventory.
     * Used to drive Smart Pulsing "Check Aisle" Dots in the Marketplace!
     */
    function getMissingSlotsForMission(mission) {
        const st = window.RoboForge.state;
        const Catalog = window.RoboForge.Catalog;
        if (!st || !mission) return [];

        const missing = [];
        mission.slots.forEach(slot => {
            const hasQualifying = st.inventory.some(partId => {
                const p = Catalog.getPart(partId);
                return doesPartQualifyForSlot(p, slot, mission);
            });
            if (!hasQualifying) missing.push(slot);
        });
        return missing;
    }

    function updateMarketNavDot() {
        const dot = document.getElementById('market-nav-dot');
        if (!dot) return;
        const mission = getCurrentMission();
        const missing = getMissingSlotsForMission(mission);
        dot.classList.toggle('hidden', missing.length === 0);
    }

    /* ----------------------------------------------------------------------
       LEVEL LOADING & PREV / NEXT NAVIGATION
    ---------------------------------------------------------------------- */
    function loadLevel(levelNum, opts) {
        const st = window.RoboForge.state;
        const Profiles = window.RoboForge.Profiles;
        const Missions = window.RoboForge.Missions;
        const safeLv = Math.max(1, Math.min(100, Number(levelNum) || 1));

        if (!Profiles.isLevelUnlocked(safeLv)) {
            if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('wrong');
            if (window.RoboForge.App) {
                window.RoboForge.App.showToast(`🔒 Finish Level ${safeLv - 1} first (or enable Free-Explore in Profiles)!`, 'amber');
            }
            return false;
        }

        if (window.RoboForge.Blueprint) window.RoboForge.Blueprint.clearFailureAnimation();
        if (window.RoboForge.Audio) window.RoboForge.Audio.stopSpeaking();

        const mission = Missions.getMissionByLevel(safeLv);
        st.currentLevel = safeLv;
        activeSlotFilter = 'all';
        hintIndex = 0;

        // Restore saved build if child already completed this mission; otherwise keep valid overlapping owned parts
        if (st.savedBuilds && st.savedBuilds[mission.id]) {
            const restored = {};
            mission.slots.forEach(s => {
                const pid = st.savedBuilds[mission.id][s];
                if (pid && st.inventory.includes(pid)) {
                    restored[s] = pid;
                }
            });
            st.currentSlots = restored;
        } else {
            const kept = {};
            const prev = st.currentSlots || {};
            mission.slots.forEach(s => {
                if (prev[s] && st.inventory.includes(prev[s])) {
                    kept[s] = prev[s];
                }
            });
            st.currentSlots = kept;
        }

        hideFeedbackAndHint();
        Profiles.save();
        render();

        if (!opts || !opts.silent) {
            if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('click');
        }
        return true;
    }

    function prevLevel() {
        const st = window.RoboForge.state;
        if (!st || st.currentLevel <= 1) return;
        loadLevel(st.currentLevel - 1);
    }

    function nextLevel() {
        const st = window.RoboForge.state;
        if (!st || st.currentLevel >= 100) return;
        loadLevel(st.currentLevel + 1);
    }

    function hideFeedbackAndHint() {
        const fb = document.getElementById('wb-feedback-box');
        if (fb) fb.classList.add('hidden');
        const hb = document.getElementById('wb-hint-box');
        if (hb) hb.classList.add('hidden');
    }

    /* ----------------------------------------------------------------------
       RENDERING THE COMPLETE BUILD BENCH
    ---------------------------------------------------------------------- */
    function render() {
        const st = window.RoboForge.state;
        const Catalog = window.RoboForge.Catalog;
        const Missions = window.RoboForge.Missions;
        const Profiles = window.RoboForge.Profiles;
        if (!st || !Catalog || !Missions) return;

        const mission = getCurrentMission();
        const eq = st.currentSlots || {};

        // Prune any part IDs no longer in inventory (e.g., after selling in Market)
        Object.keys(eq).forEach(slot => {
            if (!mission.slots.includes(slot) || !st.inventory.includes(eq[slot])) {
                delete eq[slot];
            }
        });

        // 1. Prev / Next Level Buttons
        const prevBtn = document.getElementById('wb-btn-prev-lv');
        const prevLbl = document.getElementById('wb-prev-label');
        const lvBadge = document.getElementById('wb-level-badge');
        const nextBtn = document.getElementById('wb-btn-next-lv');
        const nextLbl = document.getElementById('wb-next-label');

        if (lvBadge) {
            lvBadge.textContent = mission.isBoss ? `👑 Lv.${mission.level} BOSS` : `Level ${mission.level}`;
            lvBadge.className = mission.isBoss
                ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white font-display font-bold text-xs sm:text-sm px-3 py-1.5 rounded-xl shadow-sm'
                : 'bg-indigo-600 text-white font-display font-bold text-xs sm:text-sm px-3 py-1.5 rounded-xl shadow-sm';
        }
        if (prevBtn && prevLbl) {
            const hasPrev = mission.level > 1;
            prevBtn.disabled = !hasPrev;
            prevLbl.textContent = hasPrev ? `Lv.${mission.level - 1}` : 'Start';
        }
        if (nextBtn && nextLbl) {
            const hasNext = mission.level < 100;
            const nextUnlocked = hasNext && Profiles.isLevelUnlocked(mission.level + 1);
            nextBtn.disabled = !hasNext;
            nextLbl.textContent = !hasNext ? 'Max' : (nextUnlocked ? `Lv.${mission.level + 1}` : `🔒 Lv.${mission.level + 1}`);
        }

        // 2. Mission Header & Brief
        const headerEl = document.getElementById('wb-mission-header');
        if (headerEl) {
            const wt = mission.worldTheme;
            const isDone = Profiles.isMissionCompleted(mission.id);
            const mastery = Profiles.getToyMastery(mission.id);
            headerEl.innerHTML = `
                <div class="flex flex-wrap items-center gap-2">
                    <span class="text-2xl sm:text-3xl leading-none">${mission.emoji}</span>
                    <h1 class="font-display font-bold text-lg sm:text-2xl text-slate-800 leading-tight">${mission.title}</h1>
                    <span class="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 border border-sky-200">
                        ${wt.emoji} World ${wt.id}: ${wt.twist}
                    </span>
                    <span class="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                        🪙 +${mission.rewardCoins} &bull; ⭐ +${mission.rewardStars}
                    </span>
                    ${isDone ? `
                        <button type="button" onclick="RoboForge.Sandbox.open('${mission.id}')"
                            class="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border border-emerald-300 transition">
                            ✅ Built! Play Toy ${mastery ? '⭐'.repeat(mastery) : '🎮'}
                        </button>
                    ` : ''}
                </div>
                <p class="text-xs sm:text-sm font-bold text-slate-600 leading-snug">${mission.brief}</p>
            `;
        }

        // 3. Live Pictogram "Needs" Checklist
        const checklistEl = document.getElementById('wb-needs-checklist');
        if (checklistEl) {
            const items = Missions.getMissionChecklist(mission, eq);
            checklistEl.innerHTML = items.map(item => `
                <button type="button" onclick="RoboForge.Workbench.selectSlot('${item.slot}')"
                    class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-extrabold border-2 transition active:scale-95 ${
                        item.met
                            ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                            : 'bg-white text-slate-700 border-sky-200 hover:border-amber-400'
                    }">
                    <span>${item.met ? '✅' : item.icon}</span>
                    <span>${item.label}</span>
                </button>
            `).join('');
        }

        // 4. Live SVG Blueprint
        if (window.RoboForge.Blueprint) {
            window.RoboForge.Blueprint.renderIntoWorkbench(eq);
        }

        // 5. Quick Paint & Sticker Bar
        renderCosmeticsBar();

        // 6. Robot Parts Slots Grid
        renderSlotsGrid(mission, eq);

        // 7. Kid's Toolbox Tabs & Parts Cards
        renderToolbox(mission, eq);

        // 8. Update Market Pulsing Dot
        updateMarketNavDot();
    }

    function renderCosmeticsBar() {
        const bar = document.getElementById('wb-cosmetics-bar');
        if (!bar) return;
        const st = window.RoboForge.state;
        const Catalog = window.RoboForge.Catalog;
        const paint = Catalog.getPaint(st.equippedPaint);
        const sticker = Catalog.getSticker(st.equippedSticker);

        bar.innerHTML = `
            <div class="flex flex-wrap items-center gap-2">
                <button type="button" onclick="RoboForge.Workbench.cyclePaint()"
                    class="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded-full border border-sky-400/40 font-extrabold transition active:scale-95"
                    title="Tap to switch owned Robot Paint Coats">
                    <span class="w-3.5 h-3.5 rounded-full border border-white inline-block" style="background:${paint.hex}"></span>
                    <span>${paint.name.split(' ')[0]} Paint</span>
                </button>
                <button type="button" onclick="RoboForge.Workbench.cycleSticker()"
                    class="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded-full border border-sky-400/40 font-extrabold transition active:scale-95"
                    title="Tap to switch owned Hood Stickers">
                    <span>${sticker.preview}</span>
                    <span>${sticker.emoji ? sticker.name : 'No Sticker'}</span>
                </button>
            </div>
            <button type="button" onclick="RoboForge.Workbench.openPaintStudio()"
                class="text-amber-300 hover:text-amber-200 font-extrabold underline underline-offset-2">
                🎨 Paint Shop
            </button>
        `;
    }

    function renderSlotsGrid(mission, eq) {
        const grid = document.getElementById('wb-slots-grid');
        const countEl = document.getElementById('wb-slots-count');
        const Catalog = window.RoboForge.Catalog;
        if (!grid) return;

        const filledCount = mission.slots.filter(s => Boolean(eq[s])).length;
        if (countEl) {
            countEl.textContent = `${filledCount} / ${mission.slots.length} Equipped`;
            countEl.className = filledCount === mission.slots.length
                ? 'text-xs font-extrabold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full border border-emerald-300'
                : 'text-xs font-extrabold bg-sky-100 text-sky-800 px-2.5 py-1 rounded-full';
        }

        grid.innerHTML = mission.slots.map(slotId => {
            const meta = Catalog.SLOT_META[slotId];
            const part = Catalog.getPart(eq[slotId]);
            const isSelected = activeSlotFilter === slotId;

            if (part) {
                return `
                    <div onclick="RoboForge.Workbench.selectSlot('${slotId}')"
                        class="cursor-pointer rounded-2xl p-2.5 border-2 transition relative flex flex-col justify-between min-h-[104px] ${
                            isSelected
                                ? 'bg-indigo-50 border-indigo-500 ring-2 ring-indigo-300'
                                : 'bg-emerald-50/70 border-emerald-300 hover:border-indigo-400'
                        }">
                        <div class="flex items-center justify-between gap-1">
                            <span class="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">${meta.emoji} ${meta.short}</span>
                            <button type="button" onclick="event.stopPropagation(); RoboForge.Workbench.unequipSlot('${slotId}')"
                                class="w-5 h-5 rounded-full bg-rose-100 hover:bg-rose-200 text-rose-700 text-[11px] font-black flex items-center justify-center"
                                title="Remove ${part.name}">
                                ✕
                            </button>
                        </div>
                        <div class="text-center my-1">
                            <div class="text-2xl leading-none">${part.emoji}</div>
                            <div class="text-xs font-extrabold text-slate-800 leading-tight mt-1 line-clamp-2">${part.name}</div>
                        </div>
                    </div>
                `;
            }

            return `
                <button type="button" onclick="RoboForge.Workbench.selectSlot('${slotId}')"
                    class="rounded-2xl p-2.5 border-2 border-dashed transition flex flex-col items-center justify-center gap-1 min-h-[104px] text-center ${
                        isSelected
                            ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300'
                            : 'bg-slate-50 border-slate-300 hover:border-sky-400 hover:bg-sky-50/50'
                    }">
                    <span class="text-2xl opacity-75">${meta.emoji}</span>
                    <span class="text-xs font-extrabold text-slate-700">${meta.label}</span>
                    <span class="text-[10px] font-extrabold text-sky-600">+ Tap to Equip</span>
                </button>
            `;
        }).join('');
    }

    function renderToolbox(mission, eq) {
        const tabsEl = document.getElementById('wb-toolbox-tabs');
        const gridEl = document.getElementById('wb-toolbox-grid');
        const Catalog = window.RoboForge.Catalog;
        const st = window.RoboForge.state;
        if (!tabsEl || !gridEl) return;

        // Reset filter if current filter is not in this mission's slots
        if (activeSlotFilter !== 'all' && !mission.slots.includes(activeSlotFilter)) {
            activeSlotFilter = 'all';
        }

        // Render Filter Tabs
        const tabItems = [{ id: 'all', label: 'All Needed', emoji: '🧰' }].concat(
            mission.slots.map(s => ({
                id: s,
                label: Catalog.SLOT_META[s].short,
                emoji: Catalog.SLOT_META[s].emoji
            }))
        );

        tabsEl.innerHTML = tabItems.map(tab => {
            const active = activeSlotFilter === tab.id;
            return `
                <button type="button" onclick="RoboForge.Workbench.selectSlot('${tab.id}')"
                    class="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition ${
                        active
                            ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-sky-300'
                    }">
                    <span>${tab.emoji}</span>
                    <span>${tab.label}</span>
                </button>
            `;
        }).join('');

        // Gather owned parts matching filter & mission slots
        const ownedParts = st.inventory
            .map(id => Catalog.getPart(id))
            .filter(p => p && mission.slots.includes(p.slot))
            .filter(p => activeSlotFilter === 'all' || p.slot === activeSlotFilter);

        // Sort so parts for empty slots appear first, then by slot order
        ownedParts.sort((a, b) => {
            const aEmpty = eq[a.slot] ? 1 : 0;
            const bEmpty = eq[b.slot] ? 1 : 0;
            if (aEmpty !== bEmpty) return aEmpty - bEmpty;
            const slotDiff = Catalog.SLOT_ORDER.indexOf(a.slot) - Catalog.SLOT_ORDER.indexOf(b.slot);
            if (slotDiff !== 0) return slotDiff;
            return a.cost - b.cost;
        });

        if (ownedParts.length === 0) {
            const targetSlot = activeSlotFilter !== 'all' ? activeSlotFilter : mission.slots[0];
            const meta = Catalog.SLOT_META[targetSlot];
            gridEl.innerHTML = `
                <div class="sm:col-span-2 bg-amber-50 border-2 border-dashed border-amber-300 rounded-2xl p-5 text-center space-y-2.5">
                    <div class="text-3xl">${meta.emoji}</div>
                    <div class="font-display font-bold text-base text-slate-800">
                        You don't own any ${meta.label} parts yet!
                    </div>
                    <p class="text-xs font-bold text-slate-600">
                        Visit the Marketplace to buy a ${meta.label} with your RoboCoins!
                    </p>
                    <button type="button" onclick="RoboForge.Workbench.openMarketForSlot('${targetSlot}')"
                        class="btn-3d btn-3d-amber px-4 py-2 rounded-xl font-display font-bold text-sm inline-flex items-center gap-1.5">
                        <span>🛒</span>
                        <span>Shop ${meta.label} Aisle</span>
                    </button>
                </div>
            `;
            return;
        }

        // Check if filtered slot needs an upgraded part from market
        const missingSlots = getMissingSlotsForMission(mission);
        let upgradeNudgeHtml = '';
        if (activeSlotFilter !== 'all' && missingSlots.includes(activeSlotFilter)) {
            const meta = Catalog.SLOT_META[activeSlotFilter];
            upgradeNudgeHtml = `
                <div class="sm:col-span-2 bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-2.5 flex flex-wrap items-center justify-between gap-2">
                    <span class="text-xs font-extrabold text-indigo-900">
                        💡 Need a stronger ${meta.label} for this mission? Check the Market!
                    </span>
                    <button type="button" onclick="RoboForge.Workbench.openMarketForSlot('${activeSlotFilter}')"
                        class="btn-3d btn-3d-amber px-3 py-1 rounded-xl text-xs font-extrabold">
                        🛒 Shop ${meta.short}
                    </button>
                </div>
            `;
        }

        gridEl.innerHTML = upgradeNudgeHtml + ownedParts.map(part => {
            const isEquipped = eq[part.slot] === part.id;
            const meta = Catalog.SLOT_META[part.slot];
            return `
                <div class="rounded-2xl p-3 border-2 transition flex flex-col justify-between gap-2 ${
                    isEquipped
                        ? 'bg-emerald-50 border-emerald-400 shadow-sm'
                        : 'bg-white border-slate-200 hover:border-sky-300'
                }">
                    <div class="flex items-start justify-between gap-2">
                        <div class="flex items-center gap-2 min-w-0">
                            <div class="w-10 h-10 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-2xl shrink-0">
                                ${part.emoji}
                            </div>
                            <div class="min-w-0">
                                <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">${meta.emoji} ${meta.label}</div>
                                <div class="font-display font-bold text-sm text-slate-800 leading-tight truncate">${part.name}</div>
                            </div>
                        </div>
                        <button type="button" onclick="RoboForge.Workbench.speakPartById('${part.id}')"
                            class="w-7 h-7 rounded-full bg-violet-100 hover:bg-violet-200 text-violet-700 flex items-center justify-center text-xs shrink-0 transition"
                            title="Hear Coach Meera explain ${part.name}" aria-label="Read part details aloud">
                            🔊
                        </button>
                    </div>

                    <div class="flex flex-wrap gap-1">
                        ${Catalog.renderSpecBadgesHtml(part)}
                    </div>

                    <button type="button" onclick="RoboForge.Workbench.${isEquipped ? `unequipSlot('${part.slot}')` : `equipPart('${part.id}')`}"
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
    }

    /* ----------------------------------------------------------------------
       INTERACTIVE BUILD BENCH ACTIONS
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
        if (!st || !part || !st.inventory.includes(partId)) return;

        if (window.RoboForge.Blueprint) window.RoboForge.Blueprint.clearFailureAnimation();
        hideFeedbackAndHint();

        st.currentSlots = st.currentSlots || {};
        st.currentSlots[part.slot] = part.id;
        window.RoboForge.Profiles.save();
        render();

        if (window.RoboForge.Audio) {
            window.RoboForge.Audio.playSfx('wrench');
            // Optional friendly part announcement if voice is ON
            if (st.voiceOn) {
                window.RoboForge.Audio.speak(`Equipped ${part.name}.`, false);
            }
        }
    }

    function unequipSlot(slotId) {
        const st = window.RoboForge.state;
        if (!st || !st.currentSlots || !st.currentSlots[slotId]) return;

        if (window.RoboForge.Blueprint) window.RoboForge.Blueprint.clearFailureAnimation();
        hideFeedbackAndHint();

        delete st.currentSlots[slotId];
        window.RoboForge.Profiles.save();
        render();

        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('unequip');
    }

    function resetSlots() {
        const st = window.RoboForge.state;
        if (!st) return;

        if (window.RoboForge.Blueprint) window.RoboForge.Blueprint.clearFailureAnimation();
        hideFeedbackAndHint();

        st.currentSlots = {};
        window.RoboForge.Profiles.save();
        render();

        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('unequip');
        if (window.RoboForge.App) window.RoboForge.App.showToast('🔄 Build Bench cleared!', 'slate');
    }

    function speakPartById(partId) {
        const part = window.RoboForge.Catalog.getPart(partId);
        if (part && window.RoboForge.Audio) {
            window.RoboForge.Audio.speakPart(part);
        }
    }

    function hearMissionGoal() {
        const mission = getCurrentMission();
        if (!mission || !window.RoboForge.Audio) return;
        window.RoboForge.Audio.speak(`Level ${mission.level}: ${mission.title}. ${mission.brief}`, true);
    }

    function showHint() {
        const mission = getCurrentMission();
        const box = document.getElementById('wb-hint-box');
        const text = document.getElementById('wb-hint-text');
        if (!mission || !box || !text) return;

        const hints = mission.hints && mission.hints.length ? mission.hints : ['Check the green Needs Checklist above and shop missing parts in the Market!'];
        const chosen = hints[hintIndex % hints.length];
        hintIndex++;

        text.innerHTML = `
            <div class="text-xs uppercase tracking-wider text-amber-700 font-extrabold mb-0.5">Coach Meera's Tip (${((hintIndex - 1) % hints.length) + 1}/${hints.length})</div>
            <div>${chosen}</div>
        `;
        box.classList.remove('hidden');

        if (window.RoboForge.Audio) {
            window.RoboForge.Audio.playSfx('click');
            window.RoboForge.Audio.speak(chosen, false);
        }
    }

    function cyclePaint() {
        const st = window.RoboForge.state;
        if (!st || !st.ownedPaints || st.ownedPaints.length <= 1) {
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
        if (!st || !st.ownedStickers || st.ownedStickers.length <= 1) {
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
        if (window.RoboForge.Marketplace && window.RoboForge.Marketplace.openToDepartment) {
            window.RoboForge.Marketplace.openToDepartment('paint_studio', 'paints');
        }
        if (window.RoboForge.App) window.RoboForge.App.switchTab('marketplace');
    }

    function openMarketForSlot(slotId) {
        const meta = window.RoboForge.Catalog.SLOT_META[slotId];
        if (meta && window.RoboForge.Marketplace && window.RoboForge.Marketplace.openToDepartment) {
            window.RoboForge.Marketplace.openToDepartment(meta.dept, meta.sub);
        }
        if (window.RoboForge.App) window.RoboForge.App.switchTab('marketplace');
    }

    /* ----------------------------------------------------------------------
       TEST & BUILD ROBOT DIAGNOSTICS + VICTORY POPUP
    ---------------------------------------------------------------------- */
    function testBuild() {
        const st = window.RoboForge.state;
        const Profiles = window.RoboForge.Profiles;
        const mission = getCurrentMission();
        if (!st || !mission) return;

        const eq = st.currentSlots || {};
        const result = mission.validate(eq);

        if (!result.ok) {
            // Play 2.4s comic failure animation right on the Blueprint Pad!
            if (window.RoboForge.Blueprint) {
                window.RoboForge.Blueprint.playFailureAnimation(result.failType);
            }

            const fb = document.getElementById('wb-feedback-box');
            if (fb) {
                fb.className = 'rounded-2xl p-3.5 border-2 font-bold text-sm shadow-sm bg-rose-50 border-rose-300 text-rose-950 space-y-2 pop-in';
                fb.innerHTML = `
                    <div class="flex items-start justify-between gap-2">
                        <div class="font-display font-bold text-base text-rose-700">⚠️ ${result.title}</div>
                        <button type="button" onclick="RoboForge.Audio.speak('${(result.title + '. ' + result.message + ' ' + result.tip).replace(/'/g, '')}', true)"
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
                window.RoboForge.Audio.speak(`${result.title}. ${result.message} ${result.tip}`, false);
            }
            return;
        }

        // DIAGNOSTICS PASSED!
        if (window.RoboForge.Blueprint) window.RoboForge.Blueprint.clearFailureAnimation();
        hideFeedbackAndHint();

        const firstTime = !Profiles.isMissionCompleted(mission.id);
        if (firstTime) {
            st.completedMissions.push(mission.id);
            st.coins += mission.rewardCoins;
            st.stars += mission.rewardStars;
        }

        // Save Build-to-Play specs snapshot for the Toy Sandbox
        st.savedBuilds = st.savedBuilds || {};
        st.savedBuilds[mission.id] = Object.assign({}, eq, {
            paint: st.equippedPaint,
            sticker: st.equippedSticker
        });

        Profiles.save();
        render();

        if (window.RoboForge.Audio) {
            window.RoboForge.Audio.playSfx('victory');
            window.RoboForge.Audio.speak(`Awesome engineering! ${mission.winMsg}`, false);
        }

        showVictoryModal(mission, firstTime);
    }

    function showVictoryModal(mission, firstTime) {
        const modal = document.getElementById('victory-modal');
        if (!modal) return;

        const st = window.RoboForge.state;
        const Profiles = window.RoboForge.Profiles;

        const titleEl = document.getElementById('victory-title');
        const subEl = document.getElementById('victory-subtitle');
        const previewEl = document.getElementById('victory-robot-preview');
        const msgEl = document.getElementById('victory-msg');
        const rewardsEl = document.getElementById('victory-rewards');
        const prevBtn = document.getElementById('victory-btn-prev');
        const nextBtn = document.getElementById('victory-btn-next');

        if (titleEl) titleEl.textContent = mission.isBoss ? `👑 BOSS Robot Built!` : `${mission.emoji} ${mission.title} Ready!`;
        if (subEl) subEl.textContent = firstTime ? 'Playable Toy Permanently Unlocked in My Toy Garage!' : 'Upgraded Robot Specs Saved to My Toy Garage!';
        if (previewEl && window.RoboForge.Blueprint) {
            previewEl.innerHTML = window.RoboForge.Blueprint.renderLiveBlueprintSvg(st.currentSlots, { compact: true });
        }
        if (msgEl) msgEl.textContent = mission.winMsg;

        if (rewardsEl) {
            rewardsEl.innerHTML = firstTime
                ? `
                    <span class="bg-amber-100 text-amber-900 border-2 border-amber-300 px-3 py-1 rounded-full font-extrabold text-sm">🪙 +${mission.rewardCoins} RoboCoins</span>
                    <span class="bg-yellow-100 text-amber-900 border-2 border-yellow-300 px-3 py-1 rounded-full font-extrabold text-sm">⭐ +${mission.rewardStars} Stars</span>
                    <span class="bg-emerald-100 text-emerald-900 border-2 border-emerald-300 px-3 py-1 rounded-full font-extrabold text-sm">🎮 Toy Unlocked!</span>
                `
                : `
                    <span class="bg-emerald-100 text-emerald-900 border-2 border-emerald-300 px-3 py-1 rounded-full font-extrabold text-sm">✅ Build Upgraded &amp; Ready to Play!</span>
                `;
        }

        if (prevBtn) {
            prevBtn.disabled = mission.level <= 1;
            prevBtn.textContent = mission.level > 1 ? `◀ Lv.${mission.level - 1}` : '◀ Start';
        }
        if (nextBtn) {
            const hasNext = mission.level < 100 && Profiles.isLevelUnlocked(mission.level + 1);
            nextBtn.disabled = !hasNext;
            nextBtn.textContent = mission.level < 100 ? `Lv.${mission.level + 1} ▶` : 'Max 👑';
        }

        // Store the mission ID on the modal for Play/Prev/Next actions
        modal.dataset.missionId = mission.id;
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