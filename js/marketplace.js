/* ==========================================================================
   ROBOFORGE JUNIOR — js/marketplace.js
   3-Tier Marketplace (Department -> Sub-Section -> Equipment),
   100%/90% Curiosity-Friendly Buyback Refunds, Smart Check-Aisle Dots &
   Robot Paint Coats / Hood Stickers Studio
   ========================================================================== */

(function () {
    'use strict';

    window.RoboForge = window.RoboForge || {};

    let activeDeptId = 'hardware';
    let activeSubId = 'frames';

    /* ----------------------------------------------------------------------
       HELPERS: REFUND RATE, ACTIVE MISSION & CHECK-AISLE GUIDANCE
    ---------------------------------------------------------------------- */
    function getRefundRate() {
        const st = window.RoboForge.state;
        const lv = (st && st.currentLevel) || 1;
        // 100% full refund in World 1 (Levels 1-10); 90% refund in Worlds 2-10
        return lv <= 10 ? 1.0 : 0.9;
    }

    function getSellValue(part) {
        if (!part || part.starter || part.cost <= 0) return 0;
        const rate = getRefundRate();
        return rate >= 1 ? part.cost : Math.floor(part.cost * rate);
    }

    function getActiveMission() {
        const st = window.RoboForge.state;
        const lv = (st && st.currentLevel) || 1;
        return window.RoboForge.Missions.getMissionByLevel(lv);
    }

    function getMissingSlots() {
        const mission = getActiveMission();
        if (window.RoboForge.Workbench && window.RoboForge.Workbench.getMissingSlotsForMission) {
            return window.RoboForge.Workbench.getMissingSlotsForMission(mission);
        }
        return [];
    }

    function getDepartment(deptId) {
        const list = window.RoboForge.Catalog.MARKET_HIERARCHY;
        return list.find(d => d.id === deptId) || list[0];
    }

    function getSubSection(dept, subId) {
        if (!dept || !dept.subs || !dept.subs.length) return null;
        return dept.subs.find(s => s.id === subId) || dept.subs[0];
    }

    /* ----------------------------------------------------------------------
       NAVIGATION HELPERS (CALLED FROM WORKBENCH OR MARKET TABS)
    ---------------------------------------------------------------------- */
    function openToDepartment(deptId, subId) {
        const dept = getDepartment(deptId);
        activeDeptId = dept.id;
        const sub = getSubSection(dept, subId);
        activeSubId = sub ? sub.id : dept.subs[0].id;
        render();
    }

    function selectDept(deptId) {
        const dept = getDepartment(deptId);
        activeDeptId = dept.id;

        // Smart convenience: if this department has a sub-section with a missing slot, open that sub-section first
        const missingSlots = getMissingSlots();
        const neededSub = dept.subs.find(s => s.slot && missingSlots.includes(s.slot));
        activeSubId = neededSub ? neededSub.id : dept.subs[0].id;

        render();
        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('click');
    }

    function selectSub(subId) {
        const dept = getDepartment(activeDeptId);
        const sub = getSubSection(dept, subId);
        if (sub) activeSubId = sub.id;
        render();
        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('click');
    }

    /* ----------------------------------------------------------------------
       RENDERING THE 3-TIER MARKETPLACE
    ---------------------------------------------------------------------- */
    function render() {
        const st = window.RoboForge.state;
        const Catalog = window.RoboForge.Catalog;
        if (!st || !Catalog) return;

        const mission = getActiveMission();
        const missingSlots = getMissingSlots();
        const dept = getDepartment(activeDeptId);
        activeDeptId = dept.id;
        const sub = getSubSection(dept, activeSubId);
        activeSubId = sub ? sub.id : dept.subs[0].id;

        renderRefundBanner();
        renderMissionGuideBanner(mission, missingSlots);
        renderDeptTabs(missingSlots);
        renderSubTabs(dept, missingSlots);

        if (dept.isCosmetic) {
            renderCosmeticItems(sub);
        } else {
            renderEquipmentItems(sub, mission);
        }

        if (window.RoboForge.Workbench && window.RoboForge.Workbench.updateMarketNavDot) {
            window.RoboForge.Workbench.updateMarketNavDot();
        }
    }

    function renderRefundBanner() {
        const el = document.getElementById('market-refund-banner');
        if (!el) return;
        const rate = getRefundRate();
        if (rate >= 1) {
            el.className = 'text-xs sm:text-sm font-bold text-emerald-700 bg-emerald-50 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-200';
            el.innerHTML = '<span>♻️</span><span>World 1 Kid-Friendly Guarantee: <strong>100% Full Coin Refunds</strong> when selling parts back!</span>';
        } else {
            el.className = 'text-xs sm:text-sm font-bold text-sky-800 bg-sky-50 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-sky-200';
            el.innerHTML = '<span>♻️</span><span>Engineer Buyback Active: Get <strong>90% Coin Refunds</strong> whenever you sell parts back!</span>';
        }
    }

    function renderMissionGuideBanner(mission, missingSlots) {
        const el = document.getElementById('market-mission-banner');
        if (!el || !mission) return;
        const Catalog = window.RoboForge.Catalog;

        if (missingSlots.length === 0) {
            el.className = 'bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-3 text-xs sm:text-sm font-bold text-emerald-900 flex flex-wrap items-center justify-between gap-2';
            el.innerHTML = `
                <div class="flex items-center gap-2">
                    <span class="text-lg">✅</span>
                    <span>You already own parts for every slot of <strong>Lv.${mission.level}: ${mission.title}</strong>! Feel free to browse upgrades or Paint &amp; Stickers!</span>
                </div>
                <button type="button" onclick="RoboForge.App.switchTab('workbench')"
                    class="btn-3d btn-3d-emerald px-3 py-1.5 rounded-xl text-xs font-extrabold">
                    🔧 Build Lv.${mission.level}
                </button>
            `;
            return;
        }

        const missingPills = missingSlots.map(slotId => {
            const meta = Catalog.SLOT_META[slotId];
            return `
                <button type="button" onclick="RoboForge.Marketplace.openToDepartment('${meta.dept}', '${meta.sub}')"
                    class="inline-flex items-center gap-1 bg-white hover:bg-amber-50 text-indigo-900 border-2 border-amber-400 px-2.5 py-0.5 rounded-full text-xs font-extrabold transition active:scale-95">
                    <span class="w-2 h-2 rounded-full bg-amber-400 aisle-pulse-dot inline-block"></span>
                    <span>${meta.emoji} ${meta.label}</span>
                </button>
            `;
        }).join('');

        el.className = 'bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-3 text-xs sm:text-sm font-bold text-indigo-900 flex flex-wrap items-center justify-between gap-2';
        el.innerHTML = `
            <div class="flex flex-wrap items-center gap-2">
                <span>🧭 <strong>Lv.${mission.level} Shopping Guide:</strong> Follow the pulsing dots to check aisles for:</span>
                <div class="flex flex-wrap gap-1.5">${missingPills}</div>
            </div>
            <span class="text-xs font-extrabold bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-1 rounded-full">
                🪙 Your Coins: ${window.RoboForge.state.coins}
            </span>
        `;
    }

    function renderDeptTabs(missingSlots) {
        const container = document.getElementById('market-dept-tabs');
        if (!container) return;
        const depts = window.RoboForge.Catalog.MARKET_HIERARCHY;

        container.innerHTML = depts.map(d => {
            const isActive = d.id === activeDeptId;
            const hasMissing = !d.isCosmetic && d.subs.some(s => s.slot && missingSlots.includes(s.slot));

            return `
                <button type="button" onclick="RoboForge.Marketplace.selectDept('${d.id}')"
                    class="relative text-left rounded-2xl p-3 sm:p-3.5 border-2 transition focus:outline-none ${
                        isActive
                            ? `bg-gradient-to-br ${d.color} text-white border-white/40 shadow-md scale-[1.01]`
                            : 'bg-white text-slate-800 border-sky-100 hover:border-sky-300 shadow-sm'
                    }">
                    ${hasMissing ? `
                        <span class="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                            isActive ? 'bg-amber-300 text-slate-900' : 'bg-amber-100 text-amber-900 border border-amber-300'
                        }">
                            <span class="w-2 h-2 rounded-full bg-amber-500 aisle-pulse-dot inline-block"></span>
                            <span>Check Aisle</span>
                        </span>
                    ` : ''}
                    <div class="text-2xl sm:text-3xl leading-none mb-1.5">${d.emoji}</div>
                    <div class="font-display font-bold text-sm sm:text-base leading-tight">${d.name}</div>
                    <div class="text-[11px] font-bold mt-0.5 leading-snug ${isActive ? 'text-white/90' : 'text-slate-500'}">
                        ${d.desc}
                    </div>
                </button>
            `;
        }).join('');
    }

    function renderSubTabs(dept, missingSlots) {
        const container = document.getElementById('market-sub-tabs');
        if (!container || !dept) return;

        container.innerHTML = dept.subs.map(s => {
            const isActive = s.id === activeSubId;
            const hasMissing = s.slot && missingSlots.includes(s.slot);

            return `
                <button type="button" onclick="RoboForge.Marketplace.selectSub('${s.id}')"
                    class="relative inline-flex items-center gap-2 px-4 py-2 rounded-2xl font-display font-bold text-xs sm:text-sm border-2 transition ${
                        isActive
                            ? 'bg-slate-800 text-white border-slate-900 shadow-sm'
                            : 'bg-white text-slate-700 border-sky-200 hover:border-indigo-400'
                    }">
                    <span>${s.emoji}</span>
                    <span>${s.name}</span>
                    ${hasMissing ? `
                        <span class="inline-flex items-center gap-1 bg-amber-300 text-slate-900 text-[10px] font-extrabold px-1.5 py-0.5 rounded-full">
                            <span class="w-1.5 h-1.5 rounded-full bg-amber-600 aisle-pulse-dot inline-block"></span>
                            <span>Check</span>
                        </span>
                    ` : ''}
                </button>
            `;
        }).join('');
    }

    /* ----------------------------------------------------------------------
       TIER 3A: ROBOTICS EQUIPMENT CARDS
    ---------------------------------------------------------------------- */
    function renderEquipmentItems(sub, mission) {
        const grid = document.getElementById('market-items-grid');
        if (!grid || !sub) return;

        const st = window.RoboForge.state;
        const Catalog = window.RoboForge.Catalog;
        const parts = Catalog.getPartsBySub(sub.id).slice().sort((a, b) => a.cost - b.cost);

        grid.innerHTML = parts.map(part => {
            const owned = st.inventory.includes(part.id);
            const canAfford = st.coins >= part.cost;
            const sellVal = getSellValue(part);
            const isEquippedOnBench = Boolean(st.currentSlots && st.currentSlots[part.slot] === part.id);
            const fitsActiveMission = Boolean(mission && mission.slots.includes(part.slot));

            let actionButtonsHtml = '';
            if (owned) {
                actionButtonsHtml = `
                    <div class="flex flex-wrap items-center gap-2 pt-1">
                        ${fitsActiveMission ? `
                            <button type="button" onclick="RoboForge.Marketplace.equipFromMarket('${part.id}')"
                                class="flex-1 py-2 px-3 rounded-xl font-extrabold text-xs transition ${
                                    isEquippedOnBench
                                        ? 'bg-emerald-500 text-white cursor-default'
                                        : 'btn-3d btn-3d-primary'
                                }">
                                ${isEquippedOnBench ? '✅ Equipped on Bench' : '🔧 Equip on Bench'}
                            </button>
                        ` : `
                            <div class="flex-1 py-2 px-3 rounded-xl bg-emerald-100 text-emerald-800 font-extrabold text-xs text-center border border-emerald-200">
                                ✅ Owned in Toolbox
                            </div>
                        `}
                        ${!part.starter && sellVal > 0 ? `
                            <button type="button" onclick="RoboForge.Marketplace.sellPart('${part.id}')"
                                class="btn-3d btn-3d-slate py-2 px-3 rounded-xl font-extrabold text-xs whitespace-nowrap"
                                title="Sell back for ${Math.round(getRefundRate() * 100)}% coin refund">
                                ♻️ Sell +🪙${sellVal}
                            </button>
                        ` : ''}
                    </div>
                `;
            } else {
                actionButtonsHtml = `
                    <button type="button" onclick="RoboForge.Marketplace.buyPart('${part.id}')"
                        ${!canAfford ? 'disabled' : ''}
                        class="w-full py-2.5 px-4 rounded-xl font-display font-bold text-sm transition flex items-center justify-center gap-1.5 ${
                            canAfford
                                ? 'btn-3d btn-3d-emerald'
                                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        }">
                        <span>${canAfford ? '🛒 Buy Part' : '🔒 Need More Coins'}</span>
                        <span class="bg-black/15 px-2 py-0.5 rounded-full text-xs">🪙 ${part.cost}</span>
                    </button>
                `;
            }

            return `
                <article class="bg-white rounded-3xl p-4 border-2 shadow-sm flex flex-col justify-between gap-3 transition ${
                    owned ? 'border-emerald-300 bg-emerald-50/20' : 'border-sky-100 hover:border-sky-300'
                }">
                    <div class="space-y-2.5">
                        <!-- Header Row -->
                        <div class="flex items-start justify-between gap-2">
                            <div class="flex items-center gap-3 min-w-0">
                                <div class="w-12 h-12 rounded-2xl bg-sky-50 border-2 border-sky-100 flex items-center justify-center text-3xl shrink-0">
                                    ${part.emoji}
                                </div>
                                <div class="min-w-0">
                                    <h3 class="font-display font-bold text-base text-slate-800 leading-tight">${part.name}</h3>
                                    <div class="text-xs font-extrabold mt-0.5 ${owned ? 'text-emerald-700' : 'text-amber-700'}">
                                        ${part.starter ? '🆓 Free Starter Part' : (owned ? '✅ In My Toolbox' : `🪙 ${part.cost} RoboCoins`)}
                                    </div>
                                </div>
                            </div>

                            <button type="button" onclick="RoboForge.Marketplace.speakPart('${part.id}')"
                                class="w-8 h-8 rounded-full bg-violet-100 hover:bg-violet-200 text-violet-700 flex items-center justify-center text-sm shrink-0 transition"
                                title="Hear Coach Meera explain ${part.name}" aria-label="Read part description aloud">
                                🔊
                            </button>
                        </div>

                        <!-- Crisp Visual Spec Badges (Minimal Reading for Age 5-6) -->
                        <div class="flex flex-wrap gap-1.5">
                            ${Catalog.renderSpecBadgesHtml(part)}
                        </div>

                        <!-- Kid-Friendly Explanation -->
                        <p class="text-xs font-bold text-slate-600 leading-relaxed">
                            ${part.desc}
                        </p>
                    </div>

                    ${actionButtonsHtml}
                </article>
            `;
        }).join('');
    }

    /* ----------------------------------------------------------------------
       TIER 3B: ROBOT PAINT COATS & HOOD STICKERS STUDIO
    ---------------------------------------------------------------------- */
    function renderCosmeticItems(sub) {
        const grid = document.getElementById('market-items-grid');
        if (!grid || !sub) return;

        const st = window.RoboForge.state;
        const Catalog = window.RoboForge.Catalog;

        if (sub.cosmeticType === 'paint') {
            grid.innerHTML = Catalog.PAINT_COATS.map(paint => {
                const owned = st.ownedPaints.includes(paint.id);
                const equipped = st.equippedPaint === paint.id;
                const canAfford = st.coins >= paint.cost;

                return `
                    <article class="bg-white rounded-3xl p-4 border-2 shadow-sm flex flex-col justify-between gap-3 ${
                        equipped ? 'border-pink-400 ring-2 ring-pink-200' : owned ? 'border-emerald-300' : 'border-sky-100'
                    }">
                        <div class="space-y-3">
                            <div class="h-20 rounded-2xl border-2 border-white shadow-inner flex items-center justify-center relative overflow-hidden"
                                style="background: linear-gradient(135deg, ${paint.hex} 0%, ${paint.accent} 100%);">
                                <span class="text-4xl drop-shadow">🤖</span>
                                ${equipped ? '<span class="absolute top-2 right-2 bg-slate-900/80 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">✨ ACTIVE</span>' : ''}
                            </div>
                            <div>
                                <h3 class="font-display font-bold text-base text-slate-800">${paint.name}</h3>
                                <p class="text-xs font-bold text-slate-600 mt-0.5">${paint.desc}</p>
                            </div>
                        </div>

                        ${owned ? `
                            <button type="button" onclick="RoboForge.Marketplace.equipPaint('${paint.id}')"
                                class="w-full py-2.5 px-4 rounded-xl font-display font-bold text-sm transition ${
                                    equipped ? 'bg-pink-500 text-white cursor-default' : 'btn-3d btn-3d-primary'
                                }">
                                ${equipped ? '🎨 Currently Painted!' : '🖌️ Apply Paint Coat'}
                            </button>
                        ` : `
                            <button type="button" onclick="RoboForge.Marketplace.buyPaint('${paint.id}')"
                                ${!canAfford ? 'disabled' : ''}
                                class="w-full py-2.5 px-4 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-1.5 ${
                                    canAfford ? 'btn-3d btn-3d-emerald' : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                                }">
                                <span>${canAfford ? '🎨 Unlock Paint' : '🔒 Need More Coins'}</span>
                                <span class="bg-black/15 px-2 py-0.5 rounded-full text-xs">🪙 ${paint.cost}</span>
                            </button>
                        `}
                    </article>
                `;
            }).join('');
            return;
        }

        // Hood Stickers
        grid.innerHTML = Catalog.HOOD_STICKERS.map(sticker => {
            const owned = st.ownedStickers.includes(sticker.id);
            const equipped = st.equippedSticker === sticker.id;
            const canAfford = st.coins >= sticker.cost;

            return `
                <article class="bg-white rounded-3xl p-4 border-2 shadow-sm flex flex-col justify-between gap-3 ${
                    equipped ? 'border-pink-400 ring-2 ring-pink-200' : owned ? 'border-emerald-300' : 'border-sky-100'
                }">
                    <div class="space-y-3">
                        <div class="h-20 rounded-2xl bg-slate-900 border-2 border-sky-400/40 flex items-center justify-center relative">
                            <span class="text-5xl drop-shadow">${sticker.preview}</span>
                            ${equipped ? '<span class="absolute top-2 right-2 bg-pink-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">✨ ON HOOD</span>' : ''}
                        </div>
                        <div>
                            <h3 class="font-display font-bold text-base text-slate-800">${sticker.name}</h3>
                            <p class="text-xs font-bold text-slate-600 mt-0.5">${sticker.desc}</p>
                        </div>
                    </div>

                    ${owned ? `
                        <button type="button" onclick="RoboForge.Marketplace.equipSticker('${sticker.id}')"
                            class="w-full py-2.5 px-4 rounded-xl font-display font-bold text-sm transition ${
                                equipped ? 'bg-pink-500 text-white cursor-default' : 'btn-3d btn-3d-primary'
                            }">
                            ${equipped ? '✨ Stuck on Hood!' : '✨ Stick on Robot'}
                        </button>
                    ` : `
                        <button type="button" onclick="RoboForge.Marketplace.buySticker('${sticker.id}')"
                            ${!canAfford ? 'disabled' : ''}
                            class="w-full py-2.5 px-4 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-1.5 ${
                                canAfford ? 'btn-3d btn-3d-emerald' : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                            }">
                            <span>${canAfford ? '✨ Unlock Sticker' : '🔒 Need More Coins'}</span>
                            <span class="bg-black/15 px-2 py-0.5 rounded-full text-xs">🪙 ${sticker.cost}</span>
                        </button>
                    `}
                </article>
            `;
        }).join('');
    }

    /* ----------------------------------------------------------------------
       BUY, SELL & COSMETIC ACTIONS
    ---------------------------------------------------------------------- */
    function buyPart(partId) {
        const st = window.RoboForge.state;
        const Catalog = window.RoboForge.Catalog;
        const Profiles = window.RoboForge.Profiles;
        const part = Catalog.getPart(partId);
        if (!st || !part || st.inventory.includes(part.id)) return;

        if (st.coins < part.cost) {
            if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('wrong');
            if (window.RoboForge.App) window.RoboForge.App.showToast(`Need ${part.cost - st.coins} more RoboCoins!`, 'amber');
            return;
        }

        st.coins -= part.cost;
        st.inventory.push(part.id);

        // Helpful auto-equip if the active mission needs this slot and the slot is currently empty
        const mission = getActiveMission();
        let autoEquipped = false;
        if (mission && mission.slots.includes(part.slot) && (!st.currentSlots || !st.currentSlots[part.slot])) {
            st.currentSlots = st.currentSlots || {};
            st.currentSlots[part.slot] = part.id;
            autoEquipped = true;
        }

        Profiles.save();
        render();
        if (window.RoboForge.Workbench) window.RoboForge.Workbench.render();

        if (window.RoboForge.Audio) {
            window.RoboForge.Audio.playSfx('coin');
            if (st.voiceOn) {
                window.RoboForge.Audio.speak(`Bought ${part.name}!`, false);
            }
        }
        if (window.RoboForge.App) {
            window.RoboForge.App.showToast(
                autoEquipped
                    ? `🛒 Bought & equipped ${part.emoji} ${part.name}!`
                    : `🛒 Bought ${part.emoji} ${part.name}! Added to Toolbox!`,
                'emerald'
            );
        }
    }

    function sellPart(partId) {
        const st = window.RoboForge.state;
        const Catalog = window.RoboForge.Catalog;
        const Profiles = window.RoboForge.Profiles;
        const part = Catalog.getPart(partId);
        if (!st || !part || part.starter || !st.inventory.includes(part.id)) return;

        const refund = getSellValue(part);
        st.coins += refund;
        Profiles.removePart(part.id); // Saves & unequips if currently on bench

        render();
        if (window.RoboForge.Workbench) window.RoboForge.Workbench.render();

        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('coin');
        if (window.RoboForge.App) {
            const pct = Math.round(getRefundRate() * 100);
            window.RoboForge.App.showToast(`♻️ Sold ${part.name} for +🪙${refund} (${pct}% refund)!`, 'sky');
        }
    }

    function equipFromMarket(partId) {
        const st = window.RoboForge.state;
        const part = window.RoboForge.Catalog.getPart(partId);
        if (!st || !part || !st.inventory.includes(part.id)) return;

        st.currentSlots = st.currentSlots || {};
        st.currentSlots[part.slot] = part.id;
        window.RoboForge.Profiles.save();
        render();
        if (window.RoboForge.Workbench) window.RoboForge.Workbench.render();

        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('wrench');
        if (window.RoboForge.App) {
            window.RoboForge.App.showToast(`🔧 Equipped ${part.emoji} ${part.name} on your Build Bench!`, 'emerald');
        }
    }

    function buyPaint(paintId) {
        const st = window.RoboForge.state;
        const paint = window.RoboForge.Catalog.getPaint(paintId);
        if (!st || !paint || st.ownedPaints.includes(paint.id)) return;
        if (st.coins < paint.cost) return;

        st.coins -= paint.cost;
        st.ownedPaints.push(paint.id);
        st.equippedPaint = paint.id;
        window.RoboForge.Profiles.save();
        render();
        if (window.RoboForge.Workbench) window.RoboForge.Workbench.render();

        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('coin');
        if (window.RoboForge.App) window.RoboForge.App.showToast(`🎨 Unlocked & applied ${paint.name}!`, 'emerald');
    }

    function equipPaint(paintId) {
        const st = window.RoboForge.state;
        if (!st || !st.ownedPaints.includes(paintId)) return;
        st.equippedPaint = paintId;
        window.RoboForge.Profiles.save();
        render();
        if (window.RoboForge.Workbench) window.RoboForge.Workbench.render();

        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('click');
        const paint = window.RoboForge.Catalog.getPaint(paintId);
        if (window.RoboForge.App) window.RoboForge.App.showToast(`🖌️ Painted robot ${paint.name}!`, 'sky');
    }

    function buySticker(stickerId) {
        const st = window.RoboForge.state;
        const sticker = window.RoboForge.Catalog.getSticker(stickerId);
        if (!st || !sticker || st.ownedStickers.includes(sticker.id)) return;
        if (st.coins < sticker.cost) return;

        st.coins -= sticker.cost;
        st.ownedStickers.push(sticker.id);
        st.equippedSticker = sticker.id;
        window.RoboForge.Profiles.save();
        render();
        if (window.RoboForge.Workbench) window.RoboForge.Workbench.render();

        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('coin');
        if (window.RoboForge.App) window.RoboForge.App.showToast(`✨ Unlocked & applied ${sticker.name} sticker!`, 'emerald');
    }

    function equipSticker(stickerId) {
        const st = window.RoboForge.state;
        if (!st || !st.ownedStickers.includes(stickerId)) return;
        st.equippedSticker = stickerId;
        window.RoboForge.Profiles.save();
        render();
        if (window.RoboForge.Workbench) window.RoboForge.Workbench.render();

        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('click');
        const sticker = window.RoboForge.Catalog.getSticker(stickerId);
        if (window.RoboForge.App) window.RoboForge.App.showToast(`✨ Applied ${sticker.name} on hood!`, 'sky');
    }

    function speakPart(partId) {
        const part = window.RoboForge.Catalog.getPart(partId);
        if (part && window.RoboForge.Audio) {
            window.RoboForge.Audio.speakPart(part);
        }
    }

    function init() {
        render();
    }

    window.RoboForge.Marketplace = {
        init,
        render,
        openToDepartment,
        selectDept,
        selectSub,
        buyPart,
        sellPart,
        equipFromMarket,
        buyPaint,
        equipPaint,
        buySticker,
        equipSticker,
        speakPart
    };
})();