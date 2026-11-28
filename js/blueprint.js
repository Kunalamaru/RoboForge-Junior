/* ==========================================================================
   ROBOFORGE JUNIOR — js/blueprint.js
   Live SVG Robot Blueprint Renderer & 2.4s Animated Failure Physics Engine
   ========================================================================== */

(function () {
    'use strict';

    window.RoboForge = window.RoboForge || {};

    let activeFailTimer = null;

    const FAIL_CLASSES = [
        'bp-fail-overvoltage',
        'bp-fail-weak_fastener',
        'bp-fail-too_heavy_flight',
        'bp-fail-water_leak',
        'bp-fail-heat_melt',
        'bp-fail-undervoltage',
        'bp-fail-motor_mismatch',
        'bp-fail-brain_mismatch',
        'bp-fail-missing_part',
        'bp-fail-generic'
    ];

    /* ----------------------------------------------------------------------
       SVG PART LAYER BUILDERS
    ---------------------------------------------------------------------- */
    function renderMoversLayer(mover, frameStyle) {
        if (!mover) return '';
        const t = mover.moverType;

        if (t === 'floor_wheel') {
            return `
                <g class="bp-mover-floor-wheels">
                    <rect x="88" y="168" width="184" height="8" rx="4" fill="#64748B" stroke="#E2E8F0" stroke-width="1.5"/>
                    <!-- Left Wheel -->
                    <rect x="78" y="148" width="28" height="46" rx="10" fill="#0F172A" stroke="#94A3B8" stroke-width="2.5"/>
                    <rect x="85" y="156" width="14" height="30" rx="5" fill="#38BDF8"/>
                    <!-- Right Wheel -->
                    <rect x="254" y="148" width="28" height="46" rx="10" fill="#0F172A" stroke="#94A3B8" stroke-width="2.5"/>
                    <rect x="261" y="156" width="14" height="30" rx="5" fill="#38BDF8"/>
                    <!-- Front/Rear Mini Caster Accents -->
                    <circle cx="118" cy="186" r="14" fill="#0F172A" stroke="#CBD5E1" stroke-width="2.5"/>
                    <circle cx="118" cy="186" r="6" fill="#38BDF8"/>
                    <circle cx="242" cy="186" r="14" fill="#0F172A" stroke="#CBD5E1" stroke-width="2.5"/>
                    <circle cx="242" cy="186" r="6" fill="#38BDF8"/>
                </g>
            `;
        }

        if (t === 'offroad_wheel') {
            return `
                <g class="bp-mover-offroad">
                    <rect x="82" y="176" width="196" height="10" rx="5" fill="#475569" stroke="#CBD5E1" stroke-width="1.5"/>
                    <!-- Left Big Knobby Tire -->
                    <circle cx="108" cy="184" r="28" fill="#0F172A" stroke="#F97316" stroke-width="4" stroke-dasharray="7 5"/>
                    <circle cx="108" cy="184" r="18" fill="#1E293B" stroke="#94A3B8" stroke-width="2"/>
                    <circle cx="108" cy="184" r="8" fill="#F59E0B"/>
                    <!-- Right Big Knobby Tire -->
                    <circle cx="252" cy="184" r="28" fill="#0F172A" stroke="#F97316" stroke-width="4" stroke-dasharray="7 5"/>
                    <circle cx="252" cy="184" r="18" fill="#1E293B" stroke="#94A3B8" stroke-width="2"/>
                    <circle cx="252" cy="184" r="8" fill="#F59E0B"/>
                </g>
            `;
        }

        if (t === 'treads') {
            return `
                <g class="bp-mover-treads">
                    <rect x="76" y="168" width="208" height="36" rx="18" fill="#0F172A" stroke="#F59E0B" stroke-width="4" stroke-dasharray="10 4"/>
                    <rect x="86" y="176" width="188" height="20" rx="10" fill="#1E293B" stroke="#64748B" stroke-width="2"/>
                    <circle cx="102" cy="186" r="9" fill="#F59E0B" stroke="#FFF" stroke-width="1.5"/>
                    <circle cx="141" cy="186" r="7" fill="#94A3B8"/>
                    <circle cx="180" cy="186" r="7" fill="#94A3B8"/>
                    <circle cx="219" cy="186" r="7" fill="#94A3B8"/>
                    <circle cx="258" cy="186" r="9" fill="#F59E0B" stroke="#FFF" stroke-width="1.5"/>
                </g>
            `;
        }

        if (t === 'water_thruster') {
            return `
                <g class="bp-mover-water">
                    <!-- Left & Right Hydro-Jet Pods -->
                    <rect x="52" y="128" width="38" height="22" rx="8" fill="#0284C7" stroke="#BAE6FD" stroke-width="2"/>
                    <rect x="270" y="128" width="38" height="22" rx="8" fill="#0284C7" stroke="#BAE6FD" stroke-width="2"/>
                    <!-- Spinning Hydro Blades -->
                    <ellipse cx="48" cy="139" rx="5" ry="13" fill="#38BDF8" stroke="#E0F2FE" stroke-width="1.5"/>
                    <ellipse cx="312" cy="139" rx="5" ry="13" fill="#38BDF8" stroke="#E0F2FE" stroke-width="1.5"/>
                    <!-- Bubbles -->
                    <circle cx="32" cy="134" r="4" fill="none" stroke="#7DD3FC" stroke-width="1.5"/>
                    <circle cx="26" cy="147" r="3" fill="none" stroke="#7DD3FC" stroke-width="1.5"/>
                    <circle cx="328" cy="134" r="4" fill="none" stroke="#7DD3FC" stroke-width="1.5"/>
                    <circle cx="334" cy="147" r="3" fill="none" stroke="#7DD3FC" stroke-width="1.5"/>
                </g>
            `;
        }

        if (t === 'claw') {
            return `
                <g class="bp-mover-claw">
                    <!-- Articulated Crane Arm on Right -->
                    <path d="M 244 128 L 288 88 L 308 108" fill="none" stroke="#94A3B8" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M 244 128 L 288 88 L 308 108" fill="none" stroke="#F59E0B" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
                    <circle cx="288" cy="88" r="7" fill="#F59E0B" stroke="#FFF" stroke-width="2"/>
                    <!-- Twin Servo Claw Fingers -->
                    <path d="M 308 108 L 328 100 L 336 116" fill="none" stroke="#E2E8F0" stroke-width="5" stroke-linecap="round"/>
                    <path d="M 308 108 L 314 130 L 330 130" fill="none" stroke="#E2E8F0" stroke-width="5" stroke-linecap="round"/>
                    <circle cx="308" cy="108" r="6" fill="#0EA5E9" stroke="#FFF" stroke-width="1.5"/>
                </g>
            `;
        }

        if (t === 'mag_gripper') {
            return `
                <g class="bp-mover-magnet">
                    <!-- Heavy Factory Boom -->
                    <path d="M 242 126 L 286 78 L 312 96" fill="none" stroke="#475569" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
                    <circle cx="286" cy="78" r="8" fill="#8B5CF6" stroke="#FFF" stroke-width="2"/>
                    <!-- U-Shaped Electromagnet -->
                    <path d="M 302 96 L 302 124 A 15 15 0 0 0 332 124 L 332 96" fill="none" stroke="#EF4444" stroke-width="8" stroke-linecap="round"/>
                    <rect x="298" y="118" width="8" height="10" fill="#CBD5E1"/>
                    <rect x="328" y="118" width="8" height="10" fill="#CBD5E1"/>
                    <!-- Magnetic Field Arcs -->
                    <path d="M 302 138 Q 317 152 332 138" fill="none" stroke="#38BDF8" stroke-width="2.5" stroke-dasharray="4 3"/>
                    <path d="M 296 146 Q 317 165 338 146" fill="none" stroke="#A78BFA" stroke-width="2" stroke-dasharray="4 3"/>
                </g>
            `;
        }

        if (t === 'propeller' || t === 'ion_thruster') {
            const isIon = t === 'ion_thruster';
            const glowCol = isIon ? '#C084FC' : '#38BDF8';
            const bladeCol = isIon ? '#E879F9' : '#FACC15';
            const mounts = frameStyle === 'drone_x' || frameStyle === 'aerospace'
                ? [[68, 86], [292, 86], [82, 186], [278, 186]]
                : [[74, 92], [286, 92], [74, 178], [286, 178]];

            return `
                <g class="bp-mover-flight">
                    <!-- Support Booms if non-drone chassis -->
                    ${frameStyle !== 'drone_x' ? `
                        <line x1="120" y1="120" x2="${mounts[0][0]}" y2="${mounts[0][1]}" stroke="#64748B" stroke-width="6" stroke-linecap="round"/>
                        <line x1="240" y1="120" x2="${mounts[1][0]}" y2="${mounts[1][1]}" stroke="#64748B" stroke-width="6" stroke-linecap="round"/>
                        <line x1="120" y1="162" x2="${mounts[2][0]}" y2="${mounts[2][1]}" stroke="#64748B" stroke-width="6" stroke-linecap="round"/>
                        <line x1="240" y1="162" x2="${mounts[3][0]}" y2="${mounts[3][1]}" stroke="#64748B" stroke-width="6" stroke-linecap="round"/>
                    ` : ''}
                    ${mounts.map(([mx, my]) => `
                        <g>
                            ${isIon ? `
                                <polygon points="${mx - 9},${my + 6} ${mx},${my + 32} ${mx + 9},${my + 6}" fill="url(#bpIonGrad)" opacity="0.88"/>
                                <circle cx="${mx}" cy="${my}" r="22" fill="rgba(192,132,252,0.16)" stroke="${glowCol}" stroke-width="2.5" stroke-dasharray="6 4"/>
                                <circle cx="${mx}" cy="${my}" r="11" fill="#312E81" stroke="#22D3EE" stroke-width="2"/>
                                <circle cx="${mx}" cy="${my}" r="4.5" fill="#E879F9"/>
                            ` : `
                                <ellipse cx="${mx}" cy="${my}" rx="28" ry="10" fill="rgba(56,189,248,0.18)" stroke="${glowCol}" stroke-width="2" stroke-dasharray="8 4"/>
                                <line x1="${mx - 24}" y1="${my}" x2="${mx + 24}" y2="${my}" stroke="${bladeCol}" stroke-width="4.5" stroke-linecap="round"/>
                                <circle cx="${mx}" cy="${my}" r="6" fill="#1E293B" stroke="#FFF" stroke-width="1.5"/>
                            `}
                        </g>
                    `).join('')}
                </g>
            `;
        }

        return '';
    }

    function renderFrameLayer(frame, paint) {
        const fill = paint ? paint.hex : '#0EA5E9';
        const accent = paint ? paint.accent : '#BAE6FD';

        if (!frame) {
            return `
                <g class="bp-frame-empty">
                    <rect x="96" y="96" width="168" height="86" rx="22" fill="rgba(56,189,248,0.08)" stroke="#38BDF8" stroke-width="2.5" stroke-dasharray="8 6"/>
                    <text x="180" y="136" text-anchor="middle" fill="#7DD3FC" font-size="14" font-weight="800" font-family="Nunito, sans-serif">🏗️ Equip a Frame</text>
                    <text x="180" y="156" text-anchor="middle" fill="#94A3B8" font-size="11" font-weight="700" font-family="Nunito, sans-serif">Pick any chassis from your Toolbox</text>
                </g>
            `;
        }

        const st = frame.frameStyle;

        if (st === 'boat') {
            return `
                <g class="bp-frame-boat">
                    <!-- Buoyant Waterproof Submarine / Boat Hull -->
                    <path d="M 76 138 Q 76 102 128 96 L 232 96 Q 284 102 284 138 Q 272 184 224 186 L 136 186 Q 88 184 76 138 Z"
                        fill="${fill}" stroke="#E0F2FE" stroke-width="3.5"/>
                    <path d="M 86 146 L 274 146" stroke="${accent}" stroke-width="5" stroke-linecap="round" opacity="0.7"/>
                    <circle cx="122" cy="134" r="10" fill="#0C4A6E" stroke="#BAE6FD" stroke-width="2.5"/>
                    <circle cx="238" cy="134" r="10" fill="#0C4A6E" stroke="#BAE6FD" stroke-width="2.5"/>
                </g>
            `;
        }

        if (st === 'metal') {
            return `
                <g class="bp-frame-metal">
                    <!-- Heavy Steel Rover Chassis -->
                    <polygon points="104,96 256,96 276,118 276,166 256,182 104,182 84,166 84,118"
                        fill="${fill}" stroke="#CBD5E1" stroke-width="4"/>
                    <rect x="98" y="106" width="164" height="66" rx="8" fill="rgba(15,23,42,0.22)" stroke="${accent}" stroke-width="2"/>
                    <!-- Steel Bumper Bars -->
                    <rect x="76" y="126" width="10" height="32" rx="3" fill="#94A3B8"/>
                    <rect x="274" y="126" width="10" height="32" rx="3" fill="#94A3B8"/>
                </g>
            `;
        }

        if (st === 'drone_x') {
            return `
                <g class="bp-frame-drone">
                    <!-- Carbon Fiber X-Arms -->
                    <line x1="68" y1="86" x2="278" y2="186" stroke="#1E293B" stroke-width="14" stroke-linecap="round"/>
                    <line x1="292" y1="86" x2="82" y2="186" stroke="#1E293B" stroke-width="14" stroke-linecap="round"/>
                    <line x1="68" y1="86" x2="278" y2="186" stroke="#64748B" stroke-width="3" stroke-dasharray="6 4"/>
                    <line x1="292" y1="86" x2="82" y2="186" stroke="#64748B" stroke-width="3" stroke-dasharray="6 4"/>
                    <!-- Featherweight Central Pod -->
                    <rect x="122" y="102" width="116" height="68" rx="22" fill="${fill}" stroke="#F8FAFC" stroke-width="3.5"/>
                    <rect x="134" y="112" width="92" height="48" rx="14" fill="rgba(15,23,42,0.2)" stroke="${accent}" stroke-width="1.8"/>
                </g>
            `;
        }

        if (st === 'titanium') {
            return `
                <g class="bp-frame-titanium">
                    <!-- Armored Volcano Heat-Shield Frame -->
                    <polygon points="110,92 250,92 282,138 250,184 110,184 78,138"
                        fill="${fill}" stroke="#F97316" stroke-width="4.5"/>
                    <polygon points="118,102 242,102 268,138 242,174 118,174 92,138"
                        fill="rgba(15,23,42,0.28)" stroke="#FDBA74" stroke-width="2"/>
                    <!-- Thermal Vents -->
                    <line x1="106" y1="130" x2="122" y2="130" stroke="#FDBA74" stroke-width="3" stroke-linecap="round"/>
                    <line x1="106" y1="142" x2="122" y2="142" stroke="#FDBA74" stroke-width="3" stroke-linecap="round"/>
                    <line x1="238" y1="130" x2="254" y2="130" stroke="#FDBA74" stroke-width="3" stroke-linecap="round"/>
                    <line x1="238" y1="142" x2="254" y2="142" stroke="#FDBA74" stroke-width="3" stroke-linecap="round"/>
                </g>
            `;
        }

        if (st === 'aerospace') {
            return `
                <g class="bp-frame-aerospace">
                    <!-- Sleek Spacecraft Wing Arms -->
                    <polygon points="68,86 150,118 150,158 82,186 116,138" fill="#312E81" stroke="#38BDF8" stroke-width="2.5"/>
                    <polygon points="292,86 210,118 210,158 278,186 244,138" fill="#312E81" stroke="#38BDF8" stroke-width="2.5"/>
                    <!-- Aerodynamic Alloy Core -->
                    <path d="M 180 84 L 248 114 L 240 174 L 180 188 L 120 174 L 112 114 Z"
                        fill="${fill}" stroke="#E0F2FE" stroke-width="3.5"/>
                    <path d="M 180 94 L 234 118 L 228 166 L 180 176 L 132 166 L 126 118 Z"
                        fill="rgba(15,23,42,0.24)" stroke="#22D3EE" stroke-width="2"/>
                </g>
            `;
        }

        // Default: Mini Plastic Chassis
        return `
            <g class="bp-frame-plastic">
                <rect x="96" y="100" width="168" height="80" rx="22" fill="${fill}" stroke="#F8FAFC" stroke-width="3.5"/>
                <rect x="108" y="110" width="144" height="60" rx="14" fill="rgba(255,255,255,0.14)" stroke="${accent}" stroke-width="2"/>
            </g>
        `;
    }

    function renderFastenersLayer(fastener) {
        if (!fastener) return '';
        const id = fastener.id;
        const pts = [[112, 112], [248, 112], [112, 168], [248, 168]];

        if (id === 'snap_clips') {
            return `
                <g class="bp-fastener-clips">
                    ${pts.map(([x, y]) => `
                        <rect x="${x - 6}" y="${y - 4}" width="12" height="8" rx="3" fill="#CBD5E1" stroke="#475569" stroke-width="1.5"/>
                    `).join('')}
                </g>
            `;
        }
        if (id === 'zip_ties') {
            return `
                <g class="bp-fastener-zipties">
                    ${pts.map(([x, y]) => `
                        <rect x="${x - 8}" y="${y - 3}" width="16" height="6" rx="2" fill="#0F172A" stroke="#38BDF8" stroke-width="1.4"/>
                    `).join('')}
                </g>
            `;
        }
        if (id === 'm3_screws') {
            return `
                <g class="bp-fastener-screws">
                    ${pts.map(([x, y]) => `
                        <circle cx="${x}" cy="${y}" r="6" fill="#F59E0B" stroke="#FEF08A" stroke-width="1.5"/>
                        <line x1="${x - 3.5}" y1="${y}" x2="${x + 3.5}" y2="${y}" stroke="#78350F" stroke-width="1.8"/>
                    `).join('')}
                </g>
            `;
        }
        if (id === 'silicone_seals') {
            return `
                <g class="bp-fastener-seals">
                    <rect x="102" y="104" width="156" height="72" rx="18" fill="none" stroke="#22D3EE" stroke-width="3" stroke-dasharray="8 4" opacity="0.85"/>
                    ${pts.map(([x, y]) => `
                        <circle cx="${x}" cy="${y}" r="6.5" fill="#06B6D4" stroke="#E0F2FE" stroke-width="2"/>
                    `).join('')}
                </g>
            `;
        }
        // Titanium Lock-Bolts
        return `
            <g class="bp-fastener-titanium">
                ${pts.map(([x, y]) => `
                    <polygon points="${x},${y - 7} ${x + 6},${y - 3.5} ${x + 6},${y + 3.5} ${x},${y + 7} ${x - 6},${y + 3.5} ${x - 6},${y - 3.5}"
                        fill="#E2E8F0" stroke="#F97316" stroke-width="2"/>
                    <circle cx="${x}" cy="${y}" r="2.2" fill="#0F172A"/>
                `).join('')}
            </g>
        `;
    }

    function renderPowerLayer(power) {
        if (!power) return '';
        const id = power.id;

        if (id === 'solar_9v') {
            return `
                <g class="bp-power-solar" transform="translate(106, 122)">
                    <rect x="0" y="0" width="46" height="30" rx="5" fill="#1D4ED8" stroke="#FDE047" stroke-width="2"/>
                    <line x1="15" y1="0" x2="15" y2="30" stroke="#93C5FD" stroke-width="1"/>
                    <line x1="31" y1="0" x2="31" y2="30" stroke="#93C5FD" stroke-width="1"/>
                    <line x1="0" y1="15" x2="46" y2="15" stroke="#93C5FD" stroke-width="1"/>
                    <text x="23" y="21" text-anchor="middle" fill="#FEF08A" font-size="9.5" font-weight="900" font-family="Nunito, sans-serif">9V☀</text>
                </g>
            `;
        }
        if (id === 'quantum_24v') {
            return `
                <g class="bp-power-quantum" transform="translate(106, 120)">
                    <rect x="0" y="0" width="46" height="34" rx="9" fill="#4C1D95" stroke="#FACC15" stroke-width="2.2"/>
                    <circle cx="23" cy="17" r="10" fill="none" stroke="#38BDF8" stroke-width="1.8" stroke-dasharray="4 2"/>
                    <text x="23" y="20" text-anchor="middle" fill="#FEF08A" font-size="9.5" font-weight="900" font-family="Nunito, sans-serif">24V</text>
                </g>
            `;
        }
        if (id === 'lipo_11v') {
            return `
                <g class="bp-power-lipo" transform="translate(106, 122)">
                    <rect x="0" y="0" width="46" height="30" rx="5" fill="#EA580C" stroke="#FEF08A" stroke-width="2"/>
                    <rect x="44" y="10" width="6" height="10" rx="2" fill="#FACC15"/>
                    <text x="23" y="19" text-anchor="middle" fill="#FFF" font-size="9" font-weight="900" font-family="Nunito, sans-serif">11.1V</text>
                </g>
            `;
        }
        if (id === 'bat_9v') {
            return `
                <g class="bp-power-9v" transform="translate(108, 122)">
                    <rect x="0" y="0" width="42" height="30" rx="5" fill="#F59E0B" stroke="#FEF08A" stroke-width="2"/>
                    <rect x="8" y="-4" width="8" height="4" rx="1" fill="#CBD5E1"/>
                    <rect x="26" y="-4" width="8" height="4" rx="1" fill="#CBD5E1"/>
                    <text x="21" y="19" text-anchor="middle" fill="#0F172A" font-size="10.5" font-weight="900" font-family="Nunito, sans-serif">9V</text>
                </g>
            `;
        }
        // 3V AA Starter Battery
        return `
            <g class="bp-power-3v" transform="translate(108, 124)">
                <rect x="0" y="0" width="42" height="26" rx="5" fill="#10B981" stroke="#A7F3D0" stroke-width="2"/>
                <rect x="42" y="8" width="4" height="10" rx="1.5" fill="#E2E8F0"/>
                <text x="21" y="17" text-anchor="middle" fill="#FFF" font-size="10.5" font-weight="900" font-family="Nunito, sans-serif">3V</text>
            </g>
        `;
    }

    function renderMotorLayer(motor) {
        if (!motor) return '';
        const col = motor.motorType === 'water_jet' ? '#0EA5E9'
            : motor.motorType === 'brushless' || motor.motorType === 'hyper_vector' ? '#A855F7'
            : motor.motorType === 'servo' ? '#F59E0B'
            : motor.motorType === 'stepper' ? '#64748B'
            : '#FB923C';

        return `
            <g class="bp-motor-unit" transform="translate(206, 122)">
                <rect x="0" y="0" width="42" height="30" rx="6" fill="#1E293B" stroke="${col}" stroke-width="2.5"/>
                <circle cx="21" cy="15" r="8" fill="${col}" stroke="#FFF" stroke-width="1.5" stroke-dasharray="4 2"/>
                <circle cx="21" cy="15" r="3" fill="#0F172A"/>
            </g>
        `;
    }

    function renderBrainLayer(brain) {
        if (!brain) return '';
        const lv = brain.smartLevel || 0;

        if (lv === 0) {
            // On/Off Switch
            return `
                <g class="bp-brain-switch" transform="translate(162, 118)">
                    <rect x="0" y="0" width="36" height="24" rx="6" fill="#334155" stroke="#CBD5E1" stroke-width="2"/>
                    <rect x="18" y="4" width="14" height="16" rx="4" fill="#EF4444"/>
                    <text x="10" y="15" text-anchor="middle" fill="#CBD5E1" font-size="7.5" font-weight="900">ON</text>
                </g>
            `;
        }
        const chipBg = lv >= 4 ? '#4C1D95' : lv === 3 ? '#701A75' : lv === 2 ? '#0C4A6E' : '#065F46';
        const chipStroke = lv >= 4 ? '#FACC15' : lv === 3 ? '#F472B6' : lv === 2 ? '#38BDF8' : '#34D399';
        const label = lv >= 4 ? 'Q-AI' : lv === 3 ? 'AI' : lv === 2 ? 'GYRO' : 'MCU';

        return `
            <g class="bp-brain-smart" transform="translate(159, 115)">
                <rect x="0" y="0" width="42" height="28" rx="6" fill="${chipBg}" stroke="${chipStroke}" stroke-width="2.2"/>
                <line x1="8" y1="-4" x2="8" y2="0" stroke="#CBD5E1" stroke-width="2"/>
                <line x1="21" y1="-4" x2="21" y2="0" stroke="#CBD5E1" stroke-width="2"/>
                <line x1="34" y1="-4" x2="34" y2="0" stroke="#CBD5E1" stroke-width="2"/>
                <line x1="8" y1="28" x2="8" y2="32" stroke="#CBD5E1" stroke-width="2"/>
                <line x1="21" y1="28" x2="21" y2="32" stroke="#CBD5E1" stroke-width="2"/>
                <line x1="34" y1="28" x2="34" y2="32" stroke="#CBD5E1" stroke-width="2"/>
                <text x="21" y="17.5" text-anchor="middle" fill="#FFF" font-size="9" font-weight="900" font-family="Nunito, sans-serif">${label}</text>
            </g>
        `;
    }

    function renderSensorLayer(sensor) {
        if (!sensor) return '';
        const st = sensor.sensorType;

        if (st === 'touch') {
            return `
                <g class="bp-sensor-touch">
                    <rect x="164" y="82" width="32" height="14" rx="5" fill="#F59E0B" stroke="#FEF08A" stroke-width="2"/>
                    <line x1="172" y1="82" x2="162" y2="68" stroke="#E2E8F0" stroke-width="2.5" stroke-linecap="round"/>
                    <line x1="188" y1="82" x2="198" y2="68" stroke="#E2E8F0" stroke-width="2.5" stroke-linecap="round"/>
                    <circle cx="162" cy="68" r="3.5" fill="#38BDF8"/>
                    <circle cx="198" cy="68" r="3.5" fill="#38BDF8"/>
                </g>
            `;
        }
        if (st === 'line') {
            return `
                <g class="bp-sensor-line">
                    <rect x="158" y="176" width="44" height="14" rx="5" fill="#065F46" stroke="#34D399" stroke-width="2"/>
                    <circle cx="170" cy="183" r="3.5" fill="#10B981"/>
                    <circle cx="190" cy="183" r="3.5" fill="#10B981"/>
                    <polygon points="170,190 158,214 202,214 190,190" fill="rgba(52,211,153,0.32)"/>
                </g>
            `;
        }
        if (st === 'thermal') {
            return `
                <g class="bp-sensor-thermal">
                    <rect x="162" y="74" width="36" height="22" rx="7" fill="#7C2D12" stroke="#FB923C" stroke-width="2"/>
                    <circle cx="180" cy="85" r="7" fill="#EF4444" stroke="#FDE047" stroke-width="2"/>
                    <circle cx="180" cy="85" r="2.5" fill="#FEF08A"/>
                </g>
            `;
        }
        if (st === 'lidar') {
            return `
                <g class="bp-sensor-lidar">
                    <rect x="166" y="70" width="28" height="24" rx="8" fill="#1E1B4B" stroke="#22D3EE" stroke-width="2.2"/>
                    <rect x="168" y="76" width="24" height="7" rx="3" fill="#22D3EE"/>
                    <path d="M 140 72 Q 180 46 220 72" fill="none" stroke="#22D3EE" stroke-width="2" stroke-dasharray="5 3" opacity="0.8"/>
                    <path d="M 152 64 Q 180 48 208 64" fill="none" stroke="#A78BFA" stroke-width="2" opacity="0.7"/>
                </g>
            `;
        }
        // Ultrasonic Sonar Eye or Waterproof Depth Sonar
        const isDepth = st === 'depth';
        return `
            <g class="bp-sensor-sonar">
                <rect x="156" y="74" width="48" height="22" rx="7" fill="${isDepth ? '#0369A1' : '#1E293B'}" stroke="${isDepth ? '#38BDF8' : '#94A3B8'}" stroke-width="2"/>
                <circle cx="169" cy="85" r="6.5" fill="#0F172A" stroke="#38BDF8" stroke-width="2"/>
                <circle cx="191" cy="85" r="6.5" fill="#0F172A" stroke="#38BDF8" stroke-width="2"/>
                <path d="M 164 66 Q 180 54 196 66" fill="none" stroke="#38BDF8" stroke-width="2" stroke-linecap="round"/>
                <path d="M 154 58 Q 180 42 206 58" fill="none" stroke="#7DD3FC" stroke-width="1.8" stroke-linecap="round" opacity="0.65"/>
            </g>
        `;
    }

    function renderOutputLayer(output, hasPower) {
        if (!output) return '';
        const lv = output.outputLevel || 1;
        const lit = Boolean(hasPower);

        if (lv === 1) {
            // 1. Golden LED Bulb
            return `
                <g class="bp-output-led">
                    ${lit ? `<circle cx="180" cy="60" r="34" fill="url(#bpGoldGlow)"/>` : ''}
                    <rect x="172" y="76" width="16" height="16" rx="3" fill="#64748B"/>
                    <circle cx="180" cy="62" r="14" fill="${lit ? '#FDE047' : '#94A3B8'}" stroke="#FEF9C3" stroke-width="2.5"/>
                    <circle cx="175" cy="57" r="4" fill="#FFFFFF" opacity="0.75"/>
                </g>
            `;
        }

        if (lv === 2) {
            // 2. 3-Bulb Color RGB Signal Beacon
            return `
                <g class="bp-output-rgb">
                    ${lit ? `
                        <polygon points="154,68 118,16 168,16" fill="rgba(239,68,68,0.28)"/>
                        <polygon points="180,66 158,12 202,12" fill="rgba(250,204,21,0.28)"/>
                        <polygon points="206,68 192,16 242,16" fill="rgba(34,211,238,0.28)"/>
                    ` : ''}
                    <rect x="142" y="72" width="76" height="16" rx="6" fill="#1E293B" stroke="#CBD5E1" stroke-width="2"/>
                    <circle cx="156" cy="66" r="9.5" fill="${lit ? '#EF4444' : '#7F1D1D'}" stroke="#FFF" stroke-width="1.8"/>
                    <circle cx="180" cy="62" r="10.5" fill="${lit ? '#FACC15' : '#854D0E'}" stroke="#FFF" stroke-width="1.8"/>
                    <circle cx="204" cy="66" r="9.5" fill="${lit ? '#22D3EE' : '#164E63'}" stroke="#FFF" stroke-width="1.8"/>
                </g>
            `;
        }

        if (lv === 3) {
            // 3. Wide High-Beam Rescue Searchlight
            return `
                <g class="bp-output-searchlight">
                    ${lit ? `<polygon points="164,66 96,10 264,10 196,66" fill="url(#bpSearchBeam)"/>` : ''}
                    <rect x="171" y="78" width="18" height="14" rx="3" fill="#475569"/>
                    <path d="M 156 76 L 164 56 L 196 56 L 204 76 Z" fill="#1E293B" stroke="#F59E0B" stroke-width="2.5"/>
                    <ellipse cx="180" cy="56" rx="16" ry="5.5" fill="${lit ? '#FEF9C3' : '#94A3B8'}" stroke="#FDE047" stroke-width="2"/>
                </g>
            `;
        }

        // 4. Holo-Laser & Siren Beacon
        return `
            <g class="bp-output-holo">
                ${lit ? `
                    <polygon points="170,58 118,8 242,8 190,58" fill="url(#bpHoloBeam)"/>
                    <circle cx="180" cy="56" r="32" fill="none" stroke="#22D3EE" stroke-width="2" stroke-dasharray="6 4" opacity="0.8"/>
                    <circle cx="180" cy="56" r="22" fill="none" stroke="#F472B6" stroke-width="2" opacity="0.8"/>
                ` : ''}
                <rect x="164" y="72" width="32" height="16" rx="6" fill="#0F172A" stroke="#22D3EE" stroke-width="2"/>
                <polygon points="180,42 195,70 165,70" fill="${lit ? '#22D3EE' : '#475569'}" stroke="#F472B6" stroke-width="2"/>
                <circle cx="180" cy="58" r="5" fill="#FFF"/>
            </g>
        `;
    }

    /* ----------------------------------------------------------------------
       MAIN PUBLIC SVG RENDERER
    ---------------------------------------------------------------------- */
    function renderLiveBlueprintSvg(equipped, options) {
        const Catalog = window.RoboForge.Catalog;
        const st = window.RoboForge.state || {};
        const opts = options || {};
        const eq = equipped || {};

        const frame    = Catalog.getPart(eq.frame);
        const power    = Catalog.getPart(eq.power);
        const motor    = Catalog.getPart(eq.motor);
        const mover    = Catalog.getPart(eq.mover);
        const brain    = Catalog.getPart(eq.brain);
        const sensor   = Catalog.getPart(eq.sensor);
        const output   = Catalog.getPart(eq.output);
        const fastener = Catalog.getPart(eq.fastener);

        const paint   = Catalog.getPaint(opts.paintId || st.equippedPaint || 'sky_blue');
        const sticker = Catalog.getSticker(opts.stickerId || st.equippedSticker || 'none');

        const frameStyle = frame ? frame.frameStyle : 'none';
        const showSpecs = !opts.compact;

        return `
            <svg viewBox="0 0 360 250" class="w-full h-full drop-shadow-md select-none" role="img" aria-label="Live Robot Blueprint Preview">
                <defs>
                    <radialGradient id="bpGoldGlow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stop-color="#FEF08A" stop-opacity="0.9"/>
                        <stop offset="60%" stop-color="#FACC15" stop-opacity="0.35"/>
                        <stop offset="100%" stop-color="#FACC15" stop-opacity="0"/>
                    </radialGradient>
                    <linearGradient id="bpSearchBeam" x1="0%" y1="100%" x2="0%" y2="0%">
                        <stop offset="0%" stop-color="#FEF08A" stop-opacity="0.72"/>
                        <stop offset="100%" stop-color="#FEF9C3" stop-opacity="0.05"/>
                    </linearGradient>
                    <linearGradient id="bpHoloBeam" x1="0%" y1="100%" x2="0%" y2="0%">
                        <stop offset="0%" stop-color="#22D3EE" stop-opacity="0.75"/>
                        <stop offset="55%" stop-color="#A855F7" stop-opacity="0.32"/>
                        <stop offset="100%" stop-color="#EC4899" stop-opacity="0.04"/>
                    </linearGradient>
                    <linearGradient id="bpIonGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stop-color="#22D3EE" stop-opacity="0.95"/>
                        <stop offset="60%" stop-color="#C084FC" stop-opacity="0.7"/>
                        <stop offset="100%" stop-color="#C084FC" stop-opacity="0"/>
                    </linearGradient>
                </defs>

                <!-- Technical Blueprint Measurement Ring -->
                <circle cx="180" cy="138" r="96" fill="none" stroke="rgba(56,189,248,0.18)" stroke-width="1.5" stroke-dasharray="6 6"/>
                <line x1="20" y1="218" x2="340" y2="218" stroke="rgba(56,189,248,0.22)" stroke-width="1.5"/>

                <!-- Layer 1: Movers (Wheels / Treads / Thrusters / Propellers / Claw) -->
                ${renderMoversLayer(mover, frameStyle)}

                <!-- Layer 2: Frame / Chassis (With Equipped Paint Coat) -->
                ${renderFrameLayer(frame, paint)}

                <!-- Layer 3: Fasteners (Corners / Seals / Bolts) -->
                ${frame ? renderFastenersLayer(fastener) : ''}

                <!-- Layer 4: Internal Electronics (Power, Motor, Brain) -->
                ${renderPowerLayer(power)}
                ${renderMotorLayer(motor)}
                ${renderBrainLayer(brain)}

                <!-- Layer 5: Sensor & Output Light -->
                ${renderSensorLayer(sensor)}
                ${renderOutputLayer(output, Boolean(power))}

                <!-- Layer 6: Fun Hood Sticker -->
                ${frame && sticker && sticker.emoji ? `
                    <g class="bp-hood-sticker">
                        <circle cx="180" cy="158" r="14" fill="rgba(15,23,42,0.45)" stroke="rgba(255,255,255,0.45)" stroke-width="1.5"/>
                        <text x="180" y="160" text-anchor="middle" dominant-baseline="central" font-size="17">${sticker.emoji}</text>
                    </g>
                ` : ''}

                <!-- Blueprint Footer Spec Line -->
                ${showSpecs ? `
                    <text x="180" y="236" text-anchor="middle" fill="#7DD3FC" font-size="10.5" font-weight="800" font-family="Nunito, sans-serif">
                        ${frame ? frame.name.toUpperCase() : 'NO CHASSIS'} ${power ? '• ' + power.volts + 'V' : ''} ${mover ? '• ' + mover.emoji : ''}
                    </text>
                ` : ''}
            </svg>
        `;
    }

    /* ----------------------------------------------------------------------
       WORKBENCH DOM UPDATE & VOLTAGE READOUT
    ---------------------------------------------------------------------- */
    function renderIntoWorkbench(equipped) {
        const container = document.getElementById('blueprint-svg-container');
        if (container) {
            container.innerHTML = renderLiveBlueprintSvg(equipped);
        }

        const badge = document.getElementById('wb-blueprint-voltage');
        if (badge) {
            const Catalog = window.RoboForge.Catalog;
            const eq = equipped || {};
            const power = Catalog.getPart(eq.power);
            const equippedCount = Object.keys(eq).filter(k => Boolean(eq[k])).length;
            const vText = power ? `${power.volts}V${power.isSolar ? ' ☀️' : ' ⚡'}` : '0V';
            badge.textContent = `${vText} • ${equippedCount} Part${equippedCount === 1 ? '' : 's'}`;
        }
    }

    /* ----------------------------------------------------------------------
       ANIMATED BLUEPRINT FAILURE PHYSICS (2.4s SHOW-DON'T-TELL)
    ---------------------------------------------------------------------- */
    function clearFailureAnimation() {
        if (activeFailTimer) {
            clearTimeout(activeFailTimer);
            activeFailTimer = null;
        }
        const pad = document.getElementById('blueprint-pad');
        if (pad) {
            FAIL_CLASSES.forEach(cls => pad.classList.remove(cls));
        }
        const fx = document.getElementById('blueprint-fx-overlay');
        if (fx) {
            fx.innerHTML = '';
        }
    }

    function playFailureAnimation(failType) {
        clearFailureAnimation();

        const pad = document.getElementById('blueprint-pad');
        const fx = document.getElementById('blueprint-fx-overlay');
        if (!pad || !fx) return;

        const safeType = failType || 'generic';
        const failClass = FAIL_CLASSES.includes('bp-fail-' + safeType) ? ('bp-fail-' + safeType) : 'bp-fail-generic';

        // Force CSS reflow so repeated animations always restart cleanly
        void pad.offsetWidth;
        pad.classList.add(failClass);

        const Audio = window.RoboForge.Audio;

        if (safeType === 'overvoltage') {
            if (Audio) Audio.playSfx('zap');
            fx.innerHTML = `
                <div class="bp-fx-smoke text-3xl" style="left:45%; top:34%; --dx:-14px; --dx2:10px;">💨</div>
                <div class="bp-fx-smoke text-4xl" style="left:52%; top:30%; animation-delay:0.25s; --dx:18px; --dx2:-12px;">💨</div>
                <div class="bp-fx-smoke text-3xl" style="left:40%; top:38%; animation-delay:0.5s; --dx:-10px; --dx2:8px;">💨</div>
                <div class="bp-fx-spark text-3xl" style="left:36%; top:28%; --sx:-34px; --sy:-28px;">⚡</div>
                <div class="bp-fx-spark text-3xl" style="left:58%; top:26%; animation-delay:0.18s; --sx:36px; --sy:-24px;">💥</div>
                <div class="bp-fx-spark text-2xl" style="left:48%; top:46%; animation-delay:0.32s; --sx:10px; --sy:-38px;">⚡</div>
                <div class="absolute bottom-11 left-1/2 -translate-x-1/2 bg-rose-600/95 text-white text-xs font-extrabold px-3 py-1 rounded-full shadow-lg border border-amber-300">
                    ⚡ TOO MUCH VOLTAGE!
                </div>
            `;
        } else if (safeType === 'weak_fastener') {
            if (Audio) Audio.playSfx('pop');
            fx.innerHTML = `
                <div class="bp-fx-clip text-2xl" style="left:28%; top:36%; --tx:-85px; --ty:-55px;">📎</div>
                <div class="bp-fx-clip text-2xl" style="left:68%; top:36%; animation-delay:0.12s; --tx:85px; --ty:-55px;">📎</div>
                <div class="bp-fx-clip text-2xl" style="left:28%; top:60%; animation-delay:0.24s; --tx:-75px; --ty:-30px;">📎</div>
                <div class="bp-fx-clip text-2xl" style="left:68%; top:60%; animation-delay:0.36s; --tx:75px; --ty:-30px;">📎</div>
                <div class="absolute bottom-11 left-1/2 -translate-x-1/2 bg-amber-500 text-slate-950 text-xs font-extrabold px-3 py-1 rounded-full shadow-lg border border-white">
                    🔩 SNAP CLIPS POPPED OFF!
                </div>
            `;
        } else if (safeType === 'too_heavy_flight') {
            if (Audio) {
                Audio.playSfx('propeller');
                setTimeout(() => Audio.playSfx('thud'), 240);
            }
            fx.innerHTML = `
                <div class="bp-fx-spark text-2xl" style="left:22%; top:26%; --sx:-18px; --sy:-18px;">💨</div>
                <div class="bp-fx-spark text-2xl" style="left:72%; top:26%; animation-delay:0.2s; --sx:18px; --sy:-18px;">💨</div>
                <div class="absolute bottom-11 left-1/2 -translate-x-1/2 bg-orange-600/95 text-white text-xs font-extrabold px-3 py-1 rounded-full shadow-lg border border-amber-200">
                    🏋️ THUD! TOO HEAVY TO FLY!
                </div>
            `;
        } else if (safeType === 'water_leak') {
            if (Audio) {
                Audio.playSfx('splash');
                setTimeout(() => Audio.playSfx('zap'), 220);
            }
            fx.innerHTML = `
                <div class="bp-fx-drop text-3xl" style="left:26%; top:46%; --wx:-24px;">💧</div>
                <div class="bp-fx-drop text-3xl" style="left:48%; top:42%; animation-delay:0.2s; --wx:0px;">💦</div>
                <div class="bp-fx-drop text-3xl" style="left:68%; top:46%; animation-delay:0.4s; --wx:24px;">💧</div>
                <div class="bp-fx-spark text-2xl" style="left:50%; top:34%; --sx:18px; --sy:-22px;">⚡</div>
                <div class="absolute bottom-11 left-1/2 -translate-x-1/2 bg-sky-600/95 text-white text-xs font-extrabold px-3 py-1 rounded-full shadow-lg border border-cyan-200">
                    🌊 WATER LEAK SHORT-CIRCUIT!
                </div>
            `;
        } else if (safeType === 'heat_melt') {
            if (Audio) Audio.playSfx('heat');
            fx.innerHTML = `
                <div class="bp-fx-heat text-3xl" style="left:28%; top:58%;">🔥</div>
                <div class="bp-fx-heat text-4xl" style="left:48%; top:54%; animation-delay:0.22s;">🔥</div>
                <div class="bp-fx-heat text-3xl" style="left:66%; top:58%; animation-delay:0.45s;">🌡️</div>
                <div class="absolute bottom-11 left-1/2 -translate-x-1/2 bg-red-600/95 text-white text-xs font-extrabold px-3 py-1 rounded-full shadow-lg border border-amber-300">
                    🔥 OVERHEATING! NEEDS HEAT SHIELD!
                </div>
            `;
        } else {
            if (Audio) Audio.playSfx('wrong');
            const msg = safeType === 'undervoltage' ? '🪫 NOT ENOUGH BATTERY POWER!'
                : safeType === 'missing_part' ? '🧩 FILL ALL EMPTY SLOTS!'
                : '⚙️ CHECK PART COMPATIBILITY!';
            fx.innerHTML = `
                <div class="absolute bottom-11 left-1/2 -translate-x-1/2 bg-amber-500 text-slate-950 text-xs font-extrabold px-3 py-1 rounded-full shadow-lg border border-white">
                    ${msg}
                </div>
            `;
        }

        activeFailTimer = setTimeout(() => {
            clearFailureAnimation();
        }, 2400);
    }

    window.RoboForge.Blueprint = {
        renderLiveBlueprintSvg,
        renderIntoWorkbench,
        playFailureAnimation,
        clearFailureAnimation
    };
})();