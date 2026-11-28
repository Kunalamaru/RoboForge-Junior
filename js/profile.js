/* ==========================================================================
   ROBOFORGE JUNIOR — js/profiles.js
   Multi-Child localStorage Profiles, v1 Auto-Migration & Active State
   ========================================================================== */

(function () {
    'use strict';

    window.RoboForge = window.RoboForge || {};

    const STORAGE_KEY_V2 = 'roboforge_junior_profiles_v2';
    const STORAGE_KEY_V1 = 'roboforge_junior_save_v1';
    const AVATAR_OPTIONS = ['👧', '👦', '🤖', '🚀', '🦖', '🦄', '🐱', '🦊'];

    let store = {
        version: 2,
        activeId: null,
        profiles: []
    };

    // Modal UI local state (inline safe confirmations — never uses alert/confirm)
    let editingProfileId = null;
    let selectedFormAvatar = '🤖';
    let pendingConfirm = null; // { type: 'reset' | 'delete', id: string }

    /* ----------------------------------------------------------------------
       DEFAULT PROFILE FACTORY & SANITIZER
    ---------------------------------------------------------------------- */
    function getStarterPartIds() {
        const Catalog = window.RoboForge.Catalog;
        if (Catalog && Array.isArray(Catalog.STARTER_PART_IDS)) {
            return Catalog.STARTER_PART_IDS.slice();
        }
        return ['plastic_frame', 'snap_clips', 'rubber_wheels', 'bat_3v', 'mini_dc', 'led_gold', 'toggle_switch'];
    }

    function generateId() {
        return 'kid_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
    }

    function createDefaultProfile(name, avatar) {
        return {
            id: generateId(),
            name: (name || 'Junior').trim().slice(0, 20) || 'Junior',
            avatar: AVATAR_OPTIONS.includes(avatar) ? avatar : '🤖',
            coins: 0,
            stars: 0,
            inventory: getStarterPartIds(),
            completedMissions: [],
            savedBuilds: {},
            toyMastery: {},
            ownedPaints: ['sky_blue'],
            equippedPaint: 'sky_blue',
            ownedStickers: ['none'],
            equippedSticker: 'none',
            freeExplore: false,
            currentLevel: 1,
            currentSlots: {},
            autoAssistOn: true,
            soundOn: true,
            voiceOn: true,
            createdAt: Date.now()
        };
    }

    function sanitizeProfile(raw) {
        const base = createDefaultProfile(raw && raw.name, raw && raw.avatar);
        if (!raw || typeof raw !== 'object') return base;

        const starterIds = getStarterPartIds();
        const invSet = new Set(starterIds);
        if (Array.isArray(raw.inventory)) {
            raw.inventory.forEach(id => {
                if (typeof id === 'string' && id) invSet.add(id);
            });
        }

        const paintsSet = new Set(['sky_blue']);
        if (Array.isArray(raw.ownedPaints)) {
            raw.ownedPaints.forEach(p => { if (typeof p === 'string' && p) paintsSet.add(p); });
        }

        const stickersSet = new Set(['none']);
        if (Array.isArray(raw.ownedStickers)) {
            raw.ownedStickers.forEach(s => { if (typeof s === 'string' && s) stickersSet.add(s); });
        }

        const completedSet = new Set();
        if (Array.isArray(raw.completedMissions)) {
            raw.completedMissions.forEach(m => { if (typeof m === 'string' && m) completedSet.add(m); });
        }

        const safeLevel = Math.max(1, Math.min(100, Number(raw.currentLevel) || 1));

        return {
            id: typeof raw.id === 'string' && raw.id ? raw.id : base.id,
            name: (typeof raw.name === 'string' && raw.name.trim()) ? raw.name.trim().slice(0, 20) : base.name,
            avatar: AVATAR_OPTIONS.includes(raw.avatar) ? raw.avatar : base.avatar,
            coins: Math.max(0, Math.floor(Number(raw.coins) || 0)),
            stars: Math.max(0, Math.floor(Number(raw.stars) || 0)),
            inventory: Array.from(invSet),
            completedMissions: Array.from(completedSet),
            savedBuilds: (raw.savedBuilds && typeof raw.savedBuilds === 'object') ? Object.assign({}, raw.savedBuilds) : {},
            toyMastery: (raw.toyMastery && typeof raw.toyMastery === 'object') ? Object.assign({}, raw.toyMastery) : {},
            ownedPaints: Array.from(paintsSet),
            equippedPaint: paintsSet.has(raw.equippedPaint) ? raw.equippedPaint : 'sky_blue',
            ownedStickers: Array.from(stickersSet),
            equippedSticker: stickersSet.has(raw.equippedSticker) ? raw.equippedSticker : 'none',
            freeExplore: Boolean(raw.freeExplore),
            currentLevel: safeLevel,
            currentSlots: (raw.currentSlots && typeof raw.currentSlots === 'object') ? Object.assign({}, raw.currentSlots) : {},
            autoAssistOn: raw.autoAssistOn !== undefined ? Boolean(raw.autoAssistOn) : true,
            soundOn: raw.soundOn !== undefined ? Boolean(raw.soundOn) : true,
            voiceOn: raw.voiceOn !== undefined ? Boolean(raw.voiceOn) : true,
            createdAt: Number(raw.createdAt) || Date.now()
        };
    }

    /* ----------------------------------------------------------------------
       LOAD, LEGACY V1 MIGRATION & SAVE
    ---------------------------------------------------------------------- */
    function loadStore() {
        try {
            const rawV2 = localStorage.getItem(STORAGE_KEY_V2);
            if (rawV2) {
                const parsed = JSON.parse(rawV2);
                if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
                    store.profiles = parsed.profiles.map(sanitizeProfile);
                    const hasActive = store.profiles.some(p => p.id === parsed.activeId);
                    store.activeId = hasActive ? parsed.activeId : store.profiles[0].id;
                    syncActiveStateReference();
                    return;
                }
            }
        } catch (err) {
            console.warn('RoboForge: Could not parse v2 profiles store, checking legacy save.', err);
        }

        // Auto-migrate from legacy roboforge_junior_save_v1 if present
        try {
            const rawV1 = localStorage.getItem(STORAGE_KEY_V1);
            if (rawV1) {
                const legacy = JSON.parse(rawV1);
                if (legacy && typeof legacy === 'object') {
                    const migrated = sanitizeProfile({
                        name: legacy.name || 'Junior',
                        avatar: legacy.avatar || '🤖',
                        coins: legacy.coins,
                        stars: legacy.stars,
                        inventory: legacy.inventory || legacy.ownedParts,
                        completedMissions: legacy.completedMissions || legacy.completed,
                        savedBuilds: legacy.savedBuilds,
                        toyMastery: legacy.toyMastery || legacy.mastery,
                        ownedPaints: legacy.ownedPaints,
                        equippedPaint: legacy.equippedPaint || legacy.paint,
                        ownedStickers: legacy.ownedStickers,
                        equippedSticker: legacy.equippedSticker || legacy.sticker,
                        freeExplore: legacy.freeExplore,
                        currentLevel: legacy.currentLevel || 1,
                        currentSlots: legacy.currentSlots || legacy.equipped || {}
                    });
                    store.profiles = [migrated];
                    store.activeId = migrated.id;
                    syncActiveStateReference();
                    save();
                    return;
                }
            }
        } catch (err) {
            console.warn('RoboForge: Legacy v1 migration skipped.', err);
        }

        // Fresh install default child profile
        const starter = createDefaultProfile('Junior', '🤖');
        store.profiles = [starter];
        store.activeId = starter.id;
        syncActiveStateReference();
        save();
    }

    function getActiveProfile() {
        let active = store.profiles.find(p => p.id === store.activeId);
        if (!active) {
            if (!store.profiles.length) {
                store.profiles.push(createDefaultProfile('Junior', '🤖'));
            }
            active = store.profiles[0];
            store.activeId = active.id;
        }
        return active;
    }

    function syncActiveStateReference() {
        window.RoboForge.state = getActiveProfile();
    }

    function save() {
        syncActiveStateReference();
        try {
            localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(store));
        } catch (err) {
            console.warn('RoboForge: localStorage save failed (quota or private mode).', err);
        }
        updateHud();
    }

    /* ----------------------------------------------------------------------
       PROGRESS & INVENTORY HELPERS
    ---------------------------------------------------------------------- */
    function getHighestUnlockedLevel() {
        const st = getActiveProfile();
        if (st.freeExplore) return 100;
        let maxCompleted = 0;
        st.completedMissions.forEach(id => {
            const num = parseInt(String(id).replace(/^lv/, ''), 10);
            if (!isNaN(num) && num > maxCompleted) maxCompleted = num;
        });
        return Math.min(100, maxCompleted + 1);
    }

    function isLevelUnlocked(level) {
        const st = getActiveProfile();
        if (st.freeExplore) return true;
        return Number(level) <= getHighestUnlockedLevel();
    }

    function isMissionCompleted(missionId) {
        const st = getActiveProfile();
        return st.completedMissions.includes(missionId);
    }

    function hasPart(partId) {
        const st = getActiveProfile();
        return st.inventory.includes(partId);
    }

    function addPart(partId) {
        const st = getActiveProfile();
        if (!st.inventory.includes(partId)) {
            st.inventory.push(partId);
            save();
        }
    }

    function removePart(partId) {
        const st = getActiveProfile();
        const Catalog = window.RoboForge.Catalog;
        const part = Catalog && Catalog.getPart(partId);
        if (part && part.starter) return false;

        st.inventory = st.inventory.filter(id => id !== partId);
        // Unequip from current bench if equipped
        if (st.currentSlots) {
            Object.keys(st.currentSlots).forEach(slot => {
                if (st.currentSlots[slot] === partId) {
                    delete st.currentSlots[slot];
                }
            });
        }
        save();
        return true;
    }

    function getToyMastery(missionId) {
        const st = getActiveProfile();
        return Number((st.toyMastery && st.toyMastery[missionId]) || 0);
    }

    function setToyMastery(missionId, stars) {
        const st = getActiveProfile();
        const clamped = Math.max(1, Math.min(3, Math.floor(Number(stars) || 1)));
        const prev = getToyMastery(missionId);
        if (clamped > prev) {
            st.toyMastery[missionId] = clamped;
            save();
            return true;
        }
        return false;
    }

    /* ----------------------------------------------------------------------
       HUD & HEADER SYNCHRONIZATION
    ---------------------------------------------------------------------- */
    function updateHud() {
        const st = getActiveProfile();
        const setTxt = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.textContent = String(val);
        };

        setTxt('hud-avatar', st.avatar);
        setTxt('hud-profile-name', st.name);
        setTxt('hud-coins', st.coins);
        setTxt('hud-stars', st.stars);
        setTxt('hud-progress', `${st.completedMissions.length}/100`);
        setTxt('nav-active-lv', `Lv.${st.currentLevel}`);
        setTxt('nav-garage-count', st.completedMissions.length);

        const sfxBtn = document.getElementById('btn-toggle-sfx');
        if (sfxBtn) {
            sfxBtn.textContent = st.soundOn ? '🔊' : '🔇';
            sfxBtn.setAttribute('aria-pressed', st.soundOn ? 'true' : 'false');
        }

        const voiceBtn = document.getElementById('btn-toggle-voice');
        if (voiceBtn) {
            voiceBtn.textContent = st.voiceOn ? '🗣️' : '🤫';
            voiceBtn.setAttribute('aria-pressed', st.voiceOn ? 'true' : 'false');
        }

        const freePill = document.getElementById('missions-free-explore-pill');
        if (freePill) {
            freePill.classList.toggle('hidden', !st.freeExplore);
        }

        const toggleInput = document.getElementById('profile-free-explore-toggle');
        if (toggleInput) {
            toggleInput.checked = Boolean(st.freeExplore);
        }
    }

    /* ----------------------------------------------------------------------
       PROFILE MODAL UI & ACTIONS
    ---------------------------------------------------------------------- */
    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function openModal() {
        const modal = document.getElementById('profile-modal');
        if (!modal) return;
        pendingConfirm = null;
        cancelForm();
        renderProfileList();
        updateHud();
        modal.classList.remove('hidden');
        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('click');
    }

    function closeModal() {
        const modal = document.getElementById('profile-modal');
        if (modal) modal.classList.add('hidden');
        pendingConfirm = null;
        cancelForm();
    }

    function renderProfileList() {
        const container = document.getElementById('profile-list');
        if (!container) return;

        const activeId = store.activeId;
        const canDelete = store.profiles.length > 1;

        container.innerHTML = store.profiles.map(p => {
            const isActive = p.id === activeId;
            const isConfirmingReset = pendingConfirm && pendingConfirm.type === 'reset' && pendingConfirm.id === p.id;
            const isConfirmingDelete = pendingConfirm && pendingConfirm.type === 'delete' && pendingConfirm.id === p.id;

            let actionAreaHtml = '';
            if (isConfirmingReset) {
                actionAreaHtml = `
                    <div class="flex flex-wrap items-center gap-1.5 mt-2 pt-2 border-t border-amber-200 bg-amber-50 -mx-3 -mb-3 px-3 py-2 rounded-b-2xl">
                        <span class="text-xs font-extrabold text-amber-900 mr-auto">Reset ${escapeHtml(p.name)}'s coins &amp; progress to Lv.1?</span>
                        <button type="button" onclick="RoboForge.Profiles.confirmResetProfile('${p.id}')"
                            class="btn-3d btn-3d-rose px-2.5 py-1 rounded-lg text-xs font-extrabold">Yes, Reset</button>
                        <button type="button" onclick="RoboForge.Profiles.cancelActionConfirm()"
                            class="btn-3d btn-3d-slate px-2.5 py-1 rounded-lg text-xs font-extrabold">Cancel</button>
                    </div>
                `;
            } else if (isConfirmingDelete) {
                actionAreaHtml = `
                    <div class="flex flex-wrap items-center gap-1.5 mt-2 pt-2 border-t border-rose-200 bg-rose-50 -mx-3 -mb-3 px-3 py-2 rounded-b-2xl">
                        <span class="text-xs font-extrabold text-rose-900 mr-auto">Delete ${escapeHtml(p.name)}'s profile permanently?</span>
                        <button type="button" onclick="RoboForge.Profiles.confirmDeleteProfile('${p.id}')"
                            class="btn-3d btn-3d-rose px-2.5 py-1 rounded-lg text-xs font-extrabold">Yes, Delete</button>
                        <button type="button" onclick="RoboForge.Profiles.cancelActionConfirm()"
                            class="btn-3d btn-3d-slate px-2.5 py-1 rounded-lg text-xs font-extrabold">Cancel</button>
                    </div>
                `;
            }

            return `
                <div class="rounded-2xl p-3 border-2 transition ${isActive ? 'bg-indigo-50/90 border-indigo-400 shadow-sm' : 'bg-white border-slate-200 hover:border-sky-300'}">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <button type="button" onclick="RoboForge.Profiles.switchProfile('${p.id}')"
                            class="flex items-center gap-3 text-left flex-1 min-w-[160px] focus:outline-none">
                            <div class="w-11 h-11 rounded-2xl ${isActive ? 'bg-indigo-500 text-white' : 'bg-sky-100 text-slate-800'} flex items-center justify-center text-2xl shrink-0 shadow-sm">
                                ${p.avatar}
                            </div>
                            <div class="min-w-0">
                                <div class="font-display font-bold text-base text-slate-800 flex items-center gap-1.5">
                                    <span class="truncate">${escapeHtml(p.name)}</span>
                                    ${isActive ? '<span class="bg-emerald-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">Active</span>' : ''}
                                </div>
                                <div class="text-xs font-bold text-slate-500 flex flex-wrap items-center gap-2 mt-0.5">
                                    <span>🪙 ${p.coins}</span>
                                    <span>⭐ ${p.stars}</span>
                                    <span>🏆 ${p.completedMissions.length}/100</span>
                                    <span>🔧 Lv.${p.currentLevel}</span>
                                </div>
                            </div>
                        </button>

                        <div class="flex items-center gap-1.5 shrink-0">
                            ${!isActive ? `
                                <button type="button" onclick="RoboForge.Profiles.switchProfile('${p.id}')"
                                    class="btn-3d btn-3d-primary px-2.5 py-1.5 rounded-xl text-xs font-extrabold">
                                    Switch
                                </button>
                            ` : ''}
                            <button type="button" onclick="RoboForge.Profiles.showEditForm('${p.id}')"
                                class="btn-3d btn-3d-slate px-2.5 py-1.5 rounded-xl text-xs font-extrabold" title="Rename / Change Avatar">
                                ✏️
                            </button>
                            <button type="button" onclick="RoboForge.Profiles.requestResetProfile('${p.id}')"
                                class="btn-3d btn-3d-amber px-2.5 py-1.5 rounded-xl text-xs font-extrabold" title="Reset Progress">
                                🔄
                            </button>
                            ${canDelete ? `
                                <button type="button" onclick="RoboForge.Profiles.requestDeleteProfile('${p.id}')"
                                    class="btn-3d btn-3d-rose px-2.5 py-1.5 rounded-xl text-xs font-extrabold" title="Delete Profile">
                                    🗑️
                                </button>
                            ` : ''}
                        </div>
                    </div>
                    ${actionAreaHtml}
                </div>
            `;
        }).join('');
    }

    function renderAvatarPicker() {
        const picker = document.getElementById('profile-avatar-picker');
        if (!picker) return;
        picker.innerHTML = AVATAR_OPTIONS.map(av => {
            const active = av === selectedFormAvatar;
            return `
                <button type="button" onclick="RoboForge.Profiles.selectAvatar('${av}')"
                    class="h-10 rounded-xl text-xl flex items-center justify-center border-2 transition ${active ? 'bg-indigo-600 border-indigo-700 scale-105 shadow-md' : 'bg-white border-indigo-200 hover:border-indigo-400'}">
                    ${av}
                </button>
            `;
        }).join('');
    }

    function selectAvatar(emoji) {
        if (!AVATAR_OPTIONS.includes(emoji)) return;
        selectedFormAvatar = emoji;
        renderAvatarPicker();
        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('click');
    }

    function showAddForm() {
        editingProfileId = null;
        selectedFormAvatar = AVATAR_OPTIONS[store.profiles.length % AVATAR_OPTIONS.length];
        pendingConfirm = null;

        const section = document.getElementById('profile-form-section');
        const title = document.getElementById('profile-form-title');
        const input = document.getElementById('profile-name-input');

        if (title) title.textContent = 'Create New Child Profile';
        if (input) {
            input.value = '';
            setTimeout(() => input.focus(), 50);
        }
        renderAvatarPicker();
        if (section) section.classList.remove('hidden');
        renderProfileList();
    }

    function showEditForm(profileId) {
        const target = store.profiles.find(p => p.id === profileId);
        if (!target) return;

        editingProfileId = target.id;
        selectedFormAvatar = target.avatar;
        pendingConfirm = null;

        const section = document.getElementById('profile-form-section');
        const title = document.getElementById('profile-form-title');
        const input = document.getElementById('profile-name-input');

        if (title) title.textContent = `Edit ${target.name}'s Profile`;
        if (input) {
            input.value = target.name;
            setTimeout(() => input.focus(), 50);
        }
        renderAvatarPicker();
        if (section) section.classList.remove('hidden');
        renderProfileList();
    }

    function cancelForm() {
        editingProfileId = null;
        const section = document.getElementById('profile-form-section');
        if (section) section.classList.add('hidden');
    }

    function submitForm() {
        const input = document.getElementById('profile-name-input');
        const rawName = input ? input.value.trim() : '';
        const finalName = rawName.slice(0, 20) || `Engineer ${store.profiles.length + 1}`;

        if (editingProfileId) {
            const target = store.profiles.find(p => p.id === editingProfileId);
            if (target) {
                target.name = finalName;
                target.avatar = selectedFormAvatar;
            }
            save();
            notifyAppRefresh();
            showFriendlyToast(`Saved ${finalName}'s profile! ${selectedFormAvatar}`, 'emerald');
        } else {
            const newProfile = createDefaultProfile(finalName, selectedFormAvatar);
            store.profiles.push(newProfile);
            store.activeId = newProfile.id;
            save();
            notifyAppRefresh();
            showFriendlyToast(`Welcome, ${finalName}! ${selectedFormAvatar}`, 'emerald');
        }

        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('coin');
        cancelForm();
        renderProfileList();
    }

    function switchProfile(profileId) {
        if (store.activeId === profileId) {
            closeModal();
            return;
        }
        const exists = store.profiles.some(p => p.id === profileId);
        if (!exists) return;

        store.activeId = profileId;
        pendingConfirm = null;
        save();
        notifyAppRefresh();
        renderProfileList();
        const active = getActiveProfile();
        showFriendlyToast(`Switched to ${active.avatar} ${active.name}!`, 'sky');
        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('coin');
    }

    function requestResetProfile(profileId) {
        pendingConfirm = { type: 'reset', id: profileId };
        renderProfileList();
    }

    function confirmResetProfile(profileId) {
        const idx = store.profiles.findIndex(p => p.id === profileId);
        if (idx === -1) return;

        const old = store.profiles[idx];
        const fresh = createDefaultProfile(old.name, old.avatar);
        fresh.id = old.id;
        fresh.soundOn = old.soundOn;
        fresh.voiceOn = old.voiceOn;
        store.profiles[idx] = fresh;

        pendingConfirm = null;
        save();
        notifyAppRefresh();
        renderProfileList();
        showFriendlyToast(`Reset ${fresh.name}'s progress to Level 1!`, 'amber');
        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('click');
    }

    function requestDeleteProfile(profileId) {
        if (store.profiles.length <= 1) return;
        pendingConfirm = { type: 'delete', id: profileId };
        renderProfileList();
    }

    function confirmDeleteProfile(profileId) {
        if (store.profiles.length <= 1) return;
        const target = store.profiles.find(p => p.id === profileId);
        store.profiles = store.profiles.filter(p => p.id !== profileId);

        if (store.activeId === profileId) {
            store.activeId = store.profiles[0].id;
        }
        pendingConfirm = null;
        save();
        notifyAppRefresh();
        renderProfileList();
        showFriendlyToast(`Deleted ${target ? target.name : 'profile'}.`, 'slate');
    }

    function cancelActionConfirm() {
        pendingConfirm = null;
        renderProfileList();
    }

    function toggleFreeExplore(enabled) {
        const st = getActiveProfile();
        st.freeExplore = Boolean(enabled);
        save();
        notifyAppRefresh();
        showFriendlyToast(
            st.freeExplore ? '🔓 Free-Explore ON: All 100 Levels Unlocked!' : '🔒 Progressive Mode: Unlock levels as you build!',
            'violet'
        );
        if (window.RoboForge.Audio) window.RoboForge.Audio.playSfx('click');
    }

    function notifyAppRefresh() {
        if (window.RoboForge.App && typeof window.RoboForge.App.refreshAll === 'function') {
            window.RoboForge.App.refreshAll();
        }
    }

    function showFriendlyToast(msg, tone) {
        if (window.RoboForge.App && typeof window.RoboForge.App.showToast === 'function') {
            window.RoboForge.App.showToast(msg, tone);
        }
    }

    function init() {
        loadStore();
        updateHud();
    }

    // Initialize immediately so window.RoboForge.state is always ready for downstream modules
    loadStore();

    window.RoboForge.Profiles = {
        AVATAR_OPTIONS,
        init,
        save,
        getActiveProfile,
        getHighestUnlockedLevel,
        isLevelUnlocked,
        isMissionCompleted,
        hasPart,
        addPart,
        removePart,
        getToyMastery,
        setToyMastery,
        updateHud,
        openModal,
        closeModal,
        renderProfileList,
        showAddForm,
        showEditForm,
        cancelForm,
        selectAvatar,
        submitForm,
        switchProfile,
        requestResetProfile,
        confirmResetProfile,
        requestDeleteProfile,
        confirmDeleteProfile,
        cancelActionConfirm,
        toggleFreeExplore
    };
})();