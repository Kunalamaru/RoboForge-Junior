/* ==========================================================================
   ROBOFORGE JUNIOR — js/app.js
   Master Tab Router, Modal Handlers, Toast Notifications & App Bootstrap
   ========================================================================== */

(function () {
    'use strict';

    window.RoboForge = window.RoboForge || {};

    let currentTab = 'missions';
    const TAB_IDS = ['missions', 'workbench', 'marketplace', 'garage'];

    const TOAST_TONES = {
        emerald: 'bg-emerald-600 text-white border-emerald-300',
        sky:     'bg-sky-600 text-white border-sky-300',
        amber:   'bg-amber-400 text-slate-950 border-amber-200',
        violet:  'bg-violet-600 text-white border-violet-300',
        rose:    'bg-rose-600 text-white border-rose-300',
        slate:   'bg-slate-800 text-white border-slate-500'
    };

    /* ----------------------------------------------------------------------
       TAB SWITCHING (PAUSES INACTIVE TIMERS, ANIMATIONS & CANVAS)
    ---------------------------------------------------------------------- */
    function switchTab(tabId) {
        const nextTab = TAB_IDS.includes(tabId) ? tabId : 'missions';
        currentTab = nextTab;

        // Safely pause/clean up active animations or speech when leaving views
        if (window.RoboForge.Blueprint && nextTab !== 'workbench') {
            window.RoboForge.Blueprint.clearFailureAnimation();
        }
        if (window.RoboForge.Sandbox) {
            window.RoboForge.Sandbox.close();
        }
        if (window.RoboForge.Audio) {
            window.RoboForge.Audio.stopSpeaking();
        }

        // Toggle section visibility & active button state
        TAB_IDS.forEach(id => {
            const viewEl = document.getElementById('view-' + id);
            const btnEl = document.getElementById('tab-btn-' + id);
            const isActive = id === nextTab;

            if (viewEl) viewEl.classList.toggle('hidden', !isActive);
            if (btnEl) {
                btnEl.classList.toggle('active', isActive);
                btnEl.setAttribute('aria-current', isActive ? 'page' : 'false');
            }
        });

        // Re-render the newly active tab so data is always fresh
        if (nextTab === 'missions' && window.RoboForge.Garage) {
            window.RoboForge.Garage.renderMissionsRoadmap();
        } else if (nextTab === 'workbench' && window.RoboForge.Workbench) {
            window.RoboForge.Workbench.render();
        } else if (nextTab === 'marketplace' && window.RoboForge.Marketplace) {
            window.RoboForge.Marketplace.render();
        } else if (nextTab === 'garage' && window.RoboForge.Garage) {
            window.RoboForge.Garage.renderGarage();
        }

        // Smooth scroll back near top on mobile devices
        if (window.scrollY > 120) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    /* ----------------------------------------------------------------------
       VICTORY MODAL HANDLERS (PLAY TOY, PREV LEVEL, NEXT LEVEL, CLOSE)
    ---------------------------------------------------------------------- */
    function closeVictoryModal() {
        const modal = document.getElementById('victory-modal');
        if (modal) modal.classList.add('hidden');
        if (window.RoboForge.Audio) window.RoboForge.Audio.stopSpeaking();
    }

    function playFromVictory() {
        const modal = document.getElementById('victory-modal');
        const missionId = modal && modal.dataset.missionId;
        closeVictoryModal();
        if (missionId && window.RoboForge.Sandbox) {
            window.RoboForge.Sandbox.open(missionId);
        }
    }

    function prevFromVictory() {
        const modal = document.getElementById('victory-modal');
        const missionId = modal && modal.dataset.missionId;
        const m = missionId ? window.RoboForge.Missions.getMissionById(missionId) : null;
        closeVictoryModal();
        if (m && m.level > 1 && window.RoboForge.Workbench) {
            window.RoboForge.Workbench.loadLevel(m.level - 1);
            switchTab('workbench');
        }
    }

    function nextFromVictory() {
        const modal = document.getElementById('victory-modal');
        const missionId = modal && modal.dataset.missionId;
        const m = missionId ? window.RoboForge.Missions.getMissionById(missionId) : null;
        closeVictoryModal();
        if (m && m.level < 100 && window.RoboForge.Workbench) {
            window.RoboForge.Workbench.loadLevel(m.level + 1);
            switchTab('workbench');
        }
    }

    /* ----------------------------------------------------------------------
       FLOATING TOAST NOTIFICATIONS (REPLACES ALL BROWSER ALERTS)
    ---------------------------------------------------------------------- */
    function showToast(message, tone) {
        const container = document.getElementById('toast-container');
        if (!container || !message) return;

        // Limit simultaneous stacked toasts so mobile screens stay clean
        while (container.children.length >= 3) {
            container.removeChild(container.firstChild);
        }

        const toast = document.createElement('div');
        const toneCls = TOAST_TONES[tone] || TOAST_TONES.slate;
        toast.className = `toast-item pointer-events-auto px-4 py-2.5 rounded-2xl border-2 shadow-lg font-extrabold text-xs sm:text-sm text-center ${toneCls}`;
        toast.textContent = String(message);
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(8px)';
            setTimeout(() => {
                if (toast.parentNode) toast.parentNode.removeChild(toast);
            }, 260);
        }, 2800);
    }

    /* ----------------------------------------------------------------------
       GLOBAL REFRESH (CALLED AFTER PROFILE SWITCH / RESET / FREE-EXPLORE)
    ---------------------------------------------------------------------- */
    function refreshAll() {
        if (window.RoboForge.Profiles) window.RoboForge.Profiles.updateHud();
        if (window.RoboForge.Workbench) window.RoboForge.Workbench.render();
        if (window.RoboForge.Marketplace) window.RoboForge.Marketplace.render();
        if (window.RoboForge.Garage) window.RoboForge.Garage.render();
    }

    /* ----------------------------------------------------------------------
       KEYBOARD ESCAPE & BACKDROP CLICK MODAL CLOSING
    ---------------------------------------------------------------------- */
    function bindGlobalModalEvents() {
        document.addEventListener('keydown', e => {
            if (e.key !== 'Escape') return;

            const toyModal = document.getElementById('toy-modal');
            if (toyModal && !toyModal.classList.contains('hidden')) {
                if (window.RoboForge.Sandbox) window.RoboForge.Sandbox.close();
                return;
            }

            const vicModal = document.getElementById('victory-modal');
            if (vicModal && !vicModal.classList.contains('hidden')) {
                closeVictoryModal();
                return;
            }

            const profModal = document.getElementById('profile-modal');
            if (profModal && !profModal.classList.contains('hidden')) {
                if (window.RoboForge.Profiles) window.RoboForge.Profiles.closeModal();
            }
        });

        // Allow closing Victory & Profile modals by clicking dimmed backdrop
        ['victory-modal', 'profile-modal'].forEach(modalId => {
            const el = document.getElementById(modalId);
            if (!el) return;
            el.addEventListener('click', e => {
                if (e.target !== el) return;
                if (modalId === 'victory-modal') closeVictoryModal();
                if (modalId === 'profile-modal' && window.RoboForge.Profiles) {
                    window.RoboForge.Profiles.closeModal();
                }
            });
        });

        // Submit profile form on Enter inside name input
        const nameInput = document.getElementById('profile-name-input');
        if (nameInput) {
            nameInput.addEventListener('keydown', e => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    if (window.RoboForge.Profiles) window.RoboForge.Profiles.submitForm();
                }
            });
        }
    }

    /* ----------------------------------------------------------------------
       APPLICATION BOOTSTRAP
    ---------------------------------------------------------------------- */
    function bootstrap() {
        try {
            if (window.RoboForge.Profiles) window.RoboForge.Profiles.init();
            if (window.RoboForge.Workbench) window.RoboForge.Workbench.init();
            if (window.RoboForge.Marketplace) window.RoboForge.Marketplace.init();
            if (window.RoboForge.Garage) window.RoboForge.Garage.init();

            bindGlobalModalEvents();

            // Start new kids directly on Level 1 Build Bench so they can build right away;
            // returning kids who have built at least 1 robot open on the Missions Roadmap
            const st = window.RoboForge.state;
            const startTab = (st && st.completedMissions && st.completedMissions.length > 0)
                ? 'missions'
                : 'workbench';
            switchTab(startTab);
        } catch (err) {
            console.error('RoboForge Junior bootstrap error:', err);
            showToast('Oops! Refresh the page to reload RoboForge Junior.', 'rose');
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootstrap);
    } else {
        bootstrap();
    }

    window.RoboForge.App = {
        getCurrentTab: () => currentTab,
        switchTab,
        closeVictoryModal,
        playFromVictory,
        prevFromVictory,
        nextFromVictory,
        showToast,
        refreshAll
    };
})();