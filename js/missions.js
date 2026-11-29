/* ==========================================================================
   ROBOFORGE JUNIOR — js/missions.js
   10 Themed Worlds, 100 Distinct Robotics Missions & Real STEM Validation
   ========================================================================== */

(function () {
    'use strict';

    window.RoboForge = window.RoboForge || {};

    const GAME_MODE_LABELS = {
        glowbug:   'Firefly Spotlight',
        racer:     '3-Lane Turbo Highway',
        beacon:    'Rainbow Color Catch',
        rover:     'Mars Crater Jump',
        linetrack: 'Smart Line Circuit',
        claw:      'Servo Claw Crane',
        submarine: 'Ocean Pearl Dive',
        rescue:    'Fire Water-Cannon',
        space:     'Asteroid Blaster',
        drone:     'Quadcopter Flight'
    };

    const CHAPTERS = [
        {
            id: 1, name: 'Spark Workshop', age: 'Age 5+', emoji: '🔦', startLv: 1, endLv: 10,
            desc: 'Starter discovery world! Build 10 totally different robots—from Glow-Bug & Racer to Submarine & Drone!',
            twist: '🌟 Starter Lab', mutator: 'classic',
            bgTop: '#0B172A', bgBot: '#1E293B', ground: '#10B981', track: '#10B981', accent: '#FACC15',
            targetIcon: '⭐', hazardIcon: '🦇', gemIcon: '💎', pearlIcon: '🦪', satIcon: '🛰️', fireIcon: '🔥'
        },
        {
            id: 2, name: 'Turbo Desert Rally', age: 'Age 5–6', emoji: '🌵', startLv: 11, endLv: 20,
            desc: 'Sun-baked dunes & desert gusts! Upgrade to M3 screws, geared drives & desert-ready sensors.',
            twist: '💨 Desert Gusts', mutator: 'wind',
            bgTop: '#78350F', bgBot: '#D97706', ground: '#F59E0B', track: '#D97706', accent: '#FDE047',
            targetIcon: '🪙', hazardIcon: '🌵', gemIcon: '🏺', pearlIcon: '🐚', satIcon: '🌞', fireIcon: '🔥'
        },
        {
            id: 3, name: 'Robo-Claw Factory', age: 'Age 6–7', emoji: '🏭', startLv: 21, endLv: 30,
            desc: 'Moving conveyor belts & precision servo sorting inside a bustling automated factory!',
            twist: '⚙️ Conveyor Shift', mutator: 'conveyor',
            bgTop: '#1E293B', bgBot: '#475569', ground: '#64748B', track: '#F59E0B', accent: '#38BDF8',
            targetIcon: '⚙️', hazardIcon: '⚡', gemIcon: '🔋', pearlIcon: '🔩', satIcon: '📡', fireIcon: '💥'
        },
        {
            id: 4, name: 'Coral Abyss Ocean', age: 'Age 6–7', emoji: '🌊', startLv: 31, endLv: 40,
            desc: 'Glowing underwater reefs, deep-sea currents & waterproof marine engineering!',
            twist: '🌊 Ocean Swell', mutator: 'wave',
            bgTop: '#0369A1', bgBot: '#082F49', ground: '#0EA5E9', track: '#06B6D4', accent: '#38BDF8',
            targetIcon: '🐚', hazardIcon: '🪼', gemIcon: '🪸', pearlIcon: '🫧', satIcon: '🐠', fireIcon: '🌋'
        },
        {
            id: 5, name: 'Mars Red Canyon', age: 'Age 7–8', emoji: '🪐', startLv: 41, endLv: 50,
            desc: 'Low-gravity red canyons! Leap giant craters & scan Martian soil with solar-powered rovers.',
            twist: '🪶 Low Gravity', mutator: 'lowgrav',
            bgTop: '#450A0A', bgBot: '#9A3412', ground: '#EA580C', track: '#FB923C', accent: '#FB923C',
            targetIcon: '🔮', hazardIcon: '☄️', gemIcon: '💎', pearlIcon: '🪨', satIcon: '🛸', fireIcon: '🔥'
        },
        {
            id: 6, name: 'Cloud City Skyways', age: 'Age 7–8', emoji: '☁️', startLv: 51, endLv: 60,
            desc: 'High-altitude sky rings, floating wind currents & nimble carbon-frame drones!',
            twist: '🌀 Sky Currents', mutator: 'drift',
            bgTop: '#0284C7', bgBot: '#7DD3FC', ground: '#38BDF8', track: '#0284C7', accent: '#F59E0B',
            targetIcon: '🌟', hazardIcon: '🦅', gemIcon: '💠', pearlIcon: '☁️', satIcon: '🎈', fireIcon: '⚡'
        },
        {
            id: 7, name: 'Eco Solar Garden', age: 'Age 8–9', emoji: '🌿', startLv: 61, endLv: 70,
            desc: 'Lush solar-powered botanical dome with zigzag garden trails & fast-blooming targets!',
            twist: '☀️ Solar Turbo', mutator: 'turbo_targets',
            bgTop: '#064E3B', bgBot: '#059669', ground: '#22C55E', track: '#10B981', accent: '#A3E635',
            targetIcon: '🌻', hazardIcon: '🐝', gemIcon: '🍀', pearlIcon: '🪷', satIcon: '🦋', fireIcon: '🔥'
        },
        {
            id: 8, name: 'Volcano Rescue Zone', age: 'Age 8–9', emoji: '🌋', startLv: 71, endLv: 80,
            desc: 'Intense heat-shield missions! Brave rising embers & thermal smoke with 24V rescue bots.',
            twist: '🔥 Ember Storm', mutator: 'ember',
            bgTop: '#450A0A', bgBot: '#7F1D1D', ground: '#B91C1C', track: '#F97316', accent: '#F97316',
            targetIcon: '🛡️', hazardIcon: '🔥', gemIcon: '🔶', pearlIcon: '💎', satIcon: '🚁', fireIcon: '🌋'
        },
        {
            id: 9, name: 'Cyber Neon Station', age: 'Age 9–10', emoji: '🛰️', startLv: 81, endLv: 90,
            desc: 'Orbital cyber-grid powered by 360° LiDAR, Ion Thrusters & AI Vision micro-brains!',
            twist: '⚡ Hyper Pulse', mutator: 'hyper',
            bgTop: '#0F172A', bgBot: '#312E81', ground: '#4F46E5', track: '#EC4899', accent: '#22D3EE',
            targetIcon: '⚡', hazardIcon: '👾', gemIcon: '🔷', pearlIcon: '💿', satIcon: '🛰️', fireIcon: '⚡'
        },
        {
            id: 10, name: 'Quantum Master Arena', age: 'Age 10+ Pro', emoji: '👑', startLv: 91, endLv: 100,
            desc: 'The ultimate 8-slot autonomous gauntlet ending with Level 100: RoboForge Titan Drone!',
            twist: '🌌 Quantum Warp', mutator: 'quantum',
            bgTop: '#1E1B4B', bgBot: '#581C87', ground: '#7C3AED', track: '#FACC15', accent: '#FACC15',
            targetIcon: '👑', hazardIcon: '☄️', gemIcon: '💎', pearlIcon: '🌟', satIcon: '🚀', fireIcon: '🔥'
        }
    ];

    /* ----------------------------------------------------------------------
       REAL STEM ENGINEERING DIAGNOSTIC ENGINE
       Returns { ok, failType, title, message, tip, missingSlots }
    ---------------------------------------------------------------------- */
    function evaluateMissionBuild(mission, equipped) {
        const Catalog = window.RoboForge.Catalog;
        const eq = equipped || {};
        const req = mission.req || {};

        // 1. Check for empty required slots
        const missingSlots = mission.slots.filter(s => !eq[s]);
        if (missingSlots.length > 0) {
            const labels = missingSlots.map(s => Catalog.SLOT_META[s] ? `${Catalog.SLOT_META[s].emoji} ${Catalog.SLOT_META[s].label}` : s);
            return {
                ok: false,
                failType: 'missing_part',
                missingSlots,
                title: 'Missing Robot Parts!',
                message: `Your robot still needs: ${labels.join(', ')}.`,
                tip: 'Tap any empty slot to see matching parts in your Toolbox or visit the Marketplace!'
            };
        }

        const frame    = Catalog.getPart(eq.frame);
        const power    = Catalog.getPart(eq.power);
        const motor    = Catalog.getPart(eq.motor);
        const mover    = Catalog.getPart(eq.mover);
        const brain    = Catalog.getPart(eq.brain);
        const sensor   = Catalog.getPart(eq.sensor);
        const output   = Catalog.getPart(eq.output);
        const fastener = Catalog.getPart(eq.fastener);

        // 2. Overvoltage Burnout Check (Real Electrical Safety)
        if (power && output && output.maxVolts && power.volts > output.maxVolts) {
            return {
                ok: false,
                failType: 'overvoltage',
                title: 'ZAP! Voltage Overload!',
                message: `Your ${power.volts}V ${power.name} sent too much electricity and burned out the ${output.name} (max ${output.maxVolts}V)!`,
                tip: `Use a safer ${output.minVolts}V–${output.maxVolts}V battery, or upgrade to a higher-voltage light!`
            };
        }
        if (power && motor && motor.maxVolts && power.volts > motor.maxVolts) {
            return {
                ok: false,
                failType: 'overvoltage',
                title: 'ZAP! Motor Burned Out!',
                message: `Whoa! ${power.volts}V is way too strong for the ${motor.name} (max ${motor.maxVolts}V)—sparks flew out!`,
                tip: `Switch to a ${motor.minVolts}V–${motor.maxVolts}V battery, or upgrade to a tougher motor!`
            };
        }

        // 3. Undervoltage Check (Motor / Light / Mission Min Volts)
        if (power && motor && motor.minVolts && power.volts < motor.minVolts) {
            return {
                ok: false,
                failType: 'undervoltage',
                title: 'Not Enough Battery Power!',
                message: `Your ${power.volts}V battery is too weak to spin the ${motor.name}—it needs at least ${motor.minVolts}V!`,
                tip: `Upgrade to a ${motor.minVolts}V or stronger battery in Market → Power & Motors!`
            };
        }
        if (power && output && output.minVolts && power.volts < output.minVolts) {
            return {
                ok: false,
                failType: 'undervoltage',
                title: 'Light Too Dim — Low Voltage!',
                message: `The ${output.name} needs at least ${output.minVolts}V to shine, but your battery only gives ${power.volts}V.`,
                tip: `Equip a ${output.minVolts}V+ battery from Power & Motors!`
            };
        }
        if (req.minVolts && power && power.volts < req.minVolts) {
            return {
                ok: false,
                failType: 'undervoltage',
                title: `Needs ${req.minVolts}V+ Power!`,
                message: `This mission requires at least ${req.minVolts}V of power, but you equipped a ${power.volts}V battery.`,
                tip: `Visit Market → Power & Motors → Batteries & Solar for a ${req.minVolts}V+ power pack!`
            };
        }

        // 4. Waterproofing Check (Ocean / Submarine Missions)
        if (req.waterproof) {
            if (frame && !frame.waterproof) {
                return {
                    ok: false,
                    failType: 'water_leak',
                    title: 'SPLASH! Water Leaked Inside!',
                    message: `Your ${frame.name} is not waterproof! Ocean water flooded the electronics.`,
                    tip: 'Equip a Waterproof Boat Hull, Heat-Shield Titanium Frame, or Aero-Space Alloy Frame!'
                };
            }
            if (req.waterproofFastener && fastener && !fastener.waterproof) {
                return {
                    ok: false,
                    failType: 'water_leak',
                    title: 'SPLASH! Fasteners Leaked!',
                    message: `${fastener.name} let water seep into the hull! Underwater bots need watertight seals.`,
                    tip: 'Buy Waterproof Silicone Seals or Titanium Lock-Bolts in Hardware → Fasteners!'
                };
            }
            if (motor && !motor.waterproof) {
                return {
                    ok: false,
                    failType: 'water_leak',
                    title: 'SPLASH! Motor Short-Circuited!',
                    message: `${motor.name} isn't sealed for water! Submarines need a Waterproof Jet Motor.`,
                    tip: 'Equip the Waterproof Jet Motor from Market → Power & Motors → Motors!'
                };
            }
            if (mover && !mover.waterproof) {
                return {
                    ok: false,
                    failType: 'water_leak',
                    title: 'Can’t Swim Underwater!',
                    message: `${mover.name} can't push a submarine through water.`,
                    tip: 'Equip Marine Water Thrusters from Market → Hardware → Wheels, Wings & Claws!'
                };
            }
        }

        // 5. Heat Shielding & Space Grade Checks (Volcano & Orbital Missions)
        if (req.heatProof && frame && !frame.heatProof) {
            return {
                ok: false,
                failType: 'heat_melt',
                title: 'HOT! Frame Overheating!',
                message: `Volcano temperatures are melting your ${frame.name}!`,
                tip: 'Equip a Fireproof Heat-Shield Titanium Frame or Aero-Space Alloy Frame!'
            };
        }
        if (req.spaceGrade && frame && !frame.spaceGrade) {
            return {
                ok: false,
                failType: 'heat_melt',
                title: 'Needs Aero-Space Frame!',
                message: `Deep orbital missions need an ultra-strong, featherweight Aero-Space Alloy Frame instead of ${frame.name}.`,
                tip: 'Upgrade to the Aero-Space Alloy Frame in Market → Hardware → Frames!'
            };
        }
        if (req.heatFastener && fastener && !fastener.heatProof) {
            return {
                ok: false,
                failType: 'heat_melt',
                title: 'HOT! Bolts Softening!',
                message: `${fastener.name} can't survive extreme volcano or space heat!`,
                tip: 'Lock your robot together with Fireproof Titanium Lock-Bolts!'
            };
        }

        // 6. Weight vs. Flight Physics Check
        if (req.flyable && frame && !frame.flyable) {
            return {
                ok: false,
                failType: 'too_heavy_flight',
                title: 'THUD! Too Heavy to Fly!',
                message: `Your propellers spun furiously, but the ${frame.name} is too heavy to lift off the ground!`,
                tip: 'Flying drones need a featherweight Carbon X-Drone Frame or Aero-Space Alloy Frame!'
            };
        }

        // 7. Fastener Strength Check (Vibration & Heavy Loads)
        if ((req.noLightFastener || req.strongFastener) && fastener && fastener.lightFastener) {
            return {
                ok: false,
                failType: 'weak_fastener',
                title: 'POP! Snap Clips Flew Off!',
                message: 'Motor vibrations rattled your Plastic Snap Clips right off the chassis!',
                tip: req.strongFastener
                    ? 'Use M3 Brass Screws, Silicone Seals, or Titanium Lock-Bolts!'
                    : 'Use Heavy-Duty Zip Ties (great for drones) or M3 Brass Screws!'
            };
        }
        if (req.strongFastener && fastener && !fastener.strong) {
            return {
                ok: false,
                failType: 'weak_fastener',
                title: 'Fasteners Too Loose!',
                message: `${fastener.name} aren't strong enough for this heavy-duty build.`,
                tip: 'Equip M3 Brass Screws, Waterproof Silicone Seals, or Titanium Lock-Bolts!'
            };
        }

        // 8. Heavy Steady Base Check (Cranes / Heavy Lifters)
        if (req.heavyBase && frame && !frame.heavyBase) {
            return {
                ok: false,
                failType: 'motor_mismatch',
                title: 'Crane Tipped Over!',
                message: `A ${frame.name} is too light to hold up a lifting crane arm—it tipped forward!`,
                tip: 'Use a steady Metal Rover Chassis, Titanium Frame, or Aero-Space Alloy Frame!'
            };
        }

        // 9. Solar Power Requirement
        if (req.needsSolar && power && !power.isSolar) {
            return {
                ok: false,
                failType: 'undervoltage',
                title: 'Needs Clean Solar Power!',
                message: `This eco/space mission runs far from wall chargers—your ${power.name} can't recharge from sunlight!`,
                tip: 'Equip the Solar Recharge Panel (9V) or 24V Quantum Solar Core!'
            };
        }

        // 10. Motor & Mover Compatibility Checks
        if (req.allowedMotors && motor && !req.allowedMotors.includes(motor.motorType)) {
            return {
                ok: false,
                failType: 'motor_mismatch',
                title: 'Wrong Motor Type!',
                message: `The ${motor.name} isn't built for this robot's job.`,
                tip: `This mission needs: ${req.motorHint || 'upgraded motors'} (Market → Power & Motors → Motors).`
            };
        }
        if (req.allowedMovers && mover && !req.allowedMovers.includes(mover.moverType)) {
            return {
                ok: false,
                failType: 'motor_mismatch',
                title: 'Wrong Wheels / Movers!',
                message: `The ${mover.name} can't handle this terrain or task!`,
                tip: `Equip ${req.moverHint || 'matching movers'} from Market → Hardware → Wheels, Wings & Claws.`
            };
        }

        // 11. Output Light Level Check
        if (req.minOutputLevel && output && (output.outputLevel || 0) < req.minOutputLevel) {
            return {
                ok: false,
                failType: 'brain_mismatch',
                title: 'Needs Upgraded Light!',
                message: `Your ${output.name} isn't bright or advanced enough for this mission.`,
                tip: `Upgrade to ${req.outputHint || 'a brighter light'} in Market → Power & Motors → Lights!`
            };
        }

        // 12. Smart Brain vs. On/Off Switch & Sensor Checks
        if (sensor && brain && (brain.smartLevel || 0) < 1) {
            return {
                ok: false,
                failType: 'brain_mismatch',
                title: 'Switch Can’t Read Sensors!',
                message: `A simple ${brain.name} has no computer chip—it can't understand signals from your ${sensor.name}!`,
                tip: 'Upgrade to an Arduino Mini Brain (or smarter brain) in Market → Brains & Sensors!'
            };
        }
        if (req.minSmartLevel && brain && (brain.smartLevel || 0) < req.minSmartLevel) {
            const neededName = req.minSmartLevel >= 4 ? 'Quantum Core Brain'
                : req.minSmartLevel === 3 ? 'AI Vision Brain'
                : req.minSmartLevel === 2 ? 'Flight Stabilizer Gyro Chip'
                : 'Arduino Mini Brain';
            return {
                ok: false,
                failType: 'brain_mismatch',
                title: 'Needs a Smarter Robot Brain!',
                message: `Your ${brain.name} can't keep up with this mission's balance and sensor math!`,
                tip: `Upgrade to a ${neededName} in Market → Brains & Sensors → Switches & Brains!`
            };
        }
        if (req.allowedSensors && sensor && !req.allowedSensors.includes(sensor.sensorType)) {
            return {
                ok: false,
                failType: 'brain_mismatch',
                title: 'Wrong Sensor Equipped!',
                message: `Your ${sensor.name} can't detect what this mission needs to track!`,
                tip: `Equip ${req.sensorHint || 'the matching sensor'} from Market → Brains & Sensors → Sensors!`
            };
        }

        // ALL DIAGNOSTICS PASSED!
        return {
            ok: true,
            title: 'All STEM Diagnostics Passed!',
            message: mission.winMsg
        };
    }

    /* ----------------------------------------------------------------------
       LIVE "NEEDS" CHECKLIST HELPER (Turns Green ✅ as Kid Equips Parts)
    ---------------------------------------------------------------------- */
    function getMissionChecklist(mission, equipped) {
        const Catalog = window.RoboForge.Catalog;
        const eq = equipped || {};
        const req = mission.req || {};
        const frame    = Catalog.getPart(eq.frame);
        const power    = Catalog.getPart(eq.power);
        const motor    = Catalog.getPart(eq.motor);
        const mover    = Catalog.getPart(eq.mover);
        const brain    = Catalog.getPart(eq.brain);
        const sensor   = Catalog.getPart(eq.sensor);
        const output   = Catalog.getPart(eq.output);
        const fastener = Catalog.getPart(eq.fastener);

        const items = [];

        // Frame requirement
        if (req.flyable) {
            items.push({ icon: '✈️', label: req.spaceGrade ? 'Aero-Space Frame' : 'Feather Fly Frame', met: Boolean(frame && frame.flyable && (!req.spaceGrade || frame.spaceGrade)), slot: 'frame' });
        } else if (req.spaceGrade) {
            items.push({ icon: '🚀', label: 'Aero-Space Frame', met: Boolean(frame && frame.spaceGrade), slot: 'frame' });
        } else if (req.waterproof) {
            items.push({ icon: '💧', label: 'Waterproof Hull', met: Boolean(frame && frame.waterproof), slot: 'frame' });
        } else if (req.heatProof) {
            items.push({ icon: '🔥', label: 'Fireproof Frame', met: Boolean(frame && frame.heatProof), slot: 'frame' });
        } else if (req.heavyBase) {
            items.push({ icon: '🏋️', label: 'Heavy Metal Frame', met: Boolean(frame && frame.heavyBase), slot: 'frame' });
        } else {
            items.push({ icon: '🏗️', label: 'Robot Frame', met: Boolean(frame), slot: 'frame' });
        }

        // Power requirement
        if (req.needsSolar) {
            items.push({ icon: '☀️', label: `${req.minVolts || 9}V+ Solar`, met: Boolean(power && power.isSolar && power.volts >= (req.minVolts || 9)), slot: 'power' });
        } else {
            const safeMax = Math.min(
                output && output.maxVolts ? output.maxVolts : 99,
                motor && motor.maxVolts ? motor.maxVolts : 99
            );
            items.push({
                icon: '🔋',
                label: `${req.minVolts || 3}V+ Power`,
                met: Boolean(power && power.volts >= (req.minVolts || 3) && power.volts <= safeMax),
                slot: 'power'
            });
        }

        // Motor requirement
        if (mission.slots.includes('motor')) {
            items.push({
                icon: '⚙️',
                label: req.motorHint ? req.motorHint.split('(')[0].trim() : 'Motor',
                met: Boolean(motor && (!req.allowedMotors || req.allowedMotors.includes(motor.motorType)) && (!req.waterproof || motor.waterproof)),
                slot: 'motor'
            });
        }

        // Mover requirement
        if (mission.slots.includes('mover')) {
            items.push({
                icon: '🛞',
                label: req.moverHint || 'Wheels / Mover',
                met: Boolean(mover && (!req.allowedMovers || req.allowedMovers.includes(mover.moverType)) && (!req.waterproof || mover.waterproof)),
                slot: 'mover'
            });
        }

        // Light / Output requirement
        if (mission.slots.includes('output')) {
            items.push({
                icon: '💡',
                label: req.outputHint || 'LED Light',
                met: Boolean(output && (output.outputLevel || 0) >= (req.minOutputLevel || 1)),
                slot: 'output'
            });
        }

        // Brain requirement
        if (mission.slots.includes('brain')) {
            const sm = req.minSmartLevel || 0;
            const brainLabel = sm >= 4 ? 'Quantum Brain' : sm === 3 ? 'AI Vision Brain' : sm === 2 ? 'Flight Gyro Brain' : sm === 1 ? 'Smart Brain' : 'Switch / Brain';
            items.push({
                icon: '🧠',
                label: brainLabel,
                met: Boolean(brain && (brain.smartLevel || 0) >= sm),
                slot: 'brain'
            });
        }

        // Sensor requirement
        if (mission.slots.includes('sensor')) {
            items.push({
                icon: '👁️',
                label: req.sensorHint || 'Sensor',
                met: Boolean(sensor && (!req.allowedSensors || req.allowedSensors.includes(sensor.sensorType))),
                slot: 'sensor'
            });
        }

        // Fastener requirement
        if (mission.slots.includes('fastener')) {
            let fLabel = 'Fastener';
            let fMet = Boolean(fastener);
            if (req.heatFastener) {
                fLabel = 'Fireproof Bolts';
                fMet = Boolean(fastener && fastener.heatProof);
            } else if (req.waterproofFastener) {
                fLabel = 'Waterproof Seals';
                fMet = Boolean(fastener && fastener.waterproof);
            } else if (req.strongFastener) {
                fLabel = 'Strong Bolts';
                fMet = Boolean(fastener && fastener.strong);
            } else if (req.noLightFastener) {
                fLabel = 'Screws / Zip Ties';
                fMet = Boolean(fastener && !fastener.lightFastener);
            }
            items.push({ icon: '🔩', label: fLabel, met: fMet, slot: 'fastener' });
        }

        return items;
    }

    /* ----------------------------------------------------------------------
       BUILD ALL 100 MISSIONS (10 HANDCRAFTED STARTER + 90 THEMED WORLD LEVELS)
    ---------------------------------------------------------------------- */
    function buildAll100Missions() {
        const list = [];

        const HANDCRAFTED_1_TO_10 = [
            {
                level: 1, emoji: '🔦', title: 'Glow-Bug Flashlight Bot', toyMode: 'glowbug', rewardCoins: 120, rewardStars: 2,
                slots: ['frame', 'power', 'output', 'fastener'],
                req: { minOutputLevel: 1, minVolts: 3 },
                brief: 'Your very first robot! Build a safe starter glowing flashlight bot using your FREE toolbox parts.',
                hints: ['Everything for Level 1 is FREE in your Toolbox! Equip Mini Plastic Chassis, 3V Battery, Golden LED & Snap Clips.', 'Tap Test & Build Robot once all 4 slots have green checkmarks!'],
                winMsg: 'Glow-Bug shines bright and safe! Let’s hunt hiding Fireflies in the dark!'
            },
            {
                level: 2, emoji: '🏎️', title: 'Zippy 3-Lane Mini Racer', toyMode: 'racer', rewardCoins: 150, rewardStars: 2,
                slots: ['frame', 'power', 'motor', 'mover', 'brain', 'fastener'],
                req: { noLightFastener: true, allowedMovers: ['floor_wheel', 'offroad_wheel', 'treads'], moverHint: 'Wheels', allowedMotors: ['mini_dc', 'geared', 'stepper'], motorHint: 'DC or Geared Motors', minVolts: 3 },
                brief: 'Build a speedy 4-wheel racing car! Visit Market → Hardware → Fasteners for M3 Brass Screws so spinning wheels don’t pop snap clips off!',
                hints: ['Buy M3 Brass Screws (🪙 30) in Market → Hardware → Fasteners so motor vibrations stay tight!', 'Use your free Mini Chassis, 3V Battery, Mini DC Motor, Rubber Wheels & On/Off Switch with M3 Screws!'],
                winMsg: 'Vroom! Zippy Racer is bolted rock-solid and ready for the 3-Lane Turbo Highway!'
            },
            {
                level: 3, emoji: '🌈', title: 'Rainbow RGB Signal Bot', toyMode: 'beacon', rewardCoins: 175, rewardStars: 2,
                slots: ['frame', 'power', 'output', 'fastener'],
                req: { minOutputLevel: 2, outputHint: 'Color RGB Beacon LED', minVolts: 3, noLightFastener: true },
                brief: 'Upgrade from a single golden bulb to a 3-color Rainbow RGB Beacon LED (Market → Power → Lights) to catch colored energy orbs!',
                hints: ['Visit Market → Power & Motors → Lights & Outputs to buy the Color RGB Beacon LED (🪙 40)!', 'Fasten it tightly with your M3 Brass Screws and power it with your 3V or 9V Battery!'],
                winMsg: 'Red, Gold & Cyan beams online! Let’s play Rainbow Color Catch!'
            },
            {
                level: 4, emoji: '🚜', title: 'Crater-Hopper Off-Road Buggy', toyMode: 'rover', rewardCoins: 220, rewardStars: 3,
                slots: ['frame', 'power', 'motor', 'mover', 'brain', 'fastener'],
                req: { noLightFastener: true, allowedMovers: ['offroad_wheel', 'treads'], moverHint: 'Off-Road Grip Wheels', allowedMotors: ['geared', 'stepper'], motorHint: 'Dual Geared Rover Motors (9V+)', minVolts: 9 },
                brief: 'Rocky Mars craters ahead! Smooth indoor wheels slip—upgrade to 9V Battery, Dual Geared Motors & Off-Road Grip Wheels!',
                hints: ['Shop in Market for 9V High-Torque Battery (🪙 60), Dual Geared Motors (🪙 85) & Off-Road Grip Wheels (🪙 65)!', 'Pair them with your Chassis, On/Off Switch & M3 Brass Screws!'],
                winMsg: 'High torque locked in! Jump Mars craters and scan for Space Crystals!'
            },
            {
                level: 5, emoji: '👁️', title: 'Smart IR Line-Track Bot', toyMode: 'linetrack', rewardCoins: 240, rewardStars: 3,
                slots: ['frame', 'power', 'motor', 'mover', 'brain', 'sensor', 'fastener'],
                req: { noLightFastener: true, allowedMovers: ['floor_wheel', 'offroad_wheel', 'treads'], moverHint: 'Wheels', allowedMotors: ['mini_dc', 'geared', 'stepper'], motorHint: 'DC or Geared Motors', minVolts: 9, minSmartLevel: 1, allowedSensors: ['line', 'lidar'], sensorHint: 'IR Line-Tracker Eye' },
                brief: 'Give your robot its first computer brain! Pair an Arduino Mini Brain with an IR Line-Tracker Eye to follow glowing floor tracks!',
                hints: ['Visit Market → Brains & Sensors to buy Arduino Mini Brain (🪙 90) and IR Line-Tracker Eye (🪙 70)!', 'An On/Off switch cannot read sensors—equip your Arduino Mini Brain + 9V Battery + Wheels + M3 Screws!'],
                winMsg: 'Optical IR sensor calibrated! Stay on the glowing green circuit!'
            },
            {
                level: 6, emoji: '🦾', title: 'Workshop Robo-Claw Crane', toyMode: 'claw', rewardCoins: 290, rewardStars: 3,
                slots: ['frame', 'power', 'motor', 'mover', 'brain', 'sensor', 'fastener'],
                req: { heavyBase: true, strongFastener: true, allowedMovers: ['claw', 'mag_gripper'], moverHint: 'Servo Robotic Claw', allowedMotors: ['servo', 'stepper'], motorHint: 'Precision Servo Motor (9V+)', minVolts: 9, minSmartLevel: 1, allowedSensors: ['touch', 'sonar', 'lidar'], sensorHint: 'Bump Touch Sensor' },
                brief: 'Build a real lifting crane! Needs a steady Metal Rover Chassis, Precision Servo Motor, Servo Robotic Claw & Bump Touch Sensor!',
                hints: ['Buy Metal Rover Chassis (🪙 70) + Servo Robotic Claw (🪙 110) in Hardware, Precision Servo (🪙 95) in Power, and Touch Sensor (🪙 55) in Brains!', 'Use your 9V Battery, Arduino Mini Brain & M3 Brass Screws to keep the crane steady!'],
                winMsg: 'Precision Servo calibrated! Grab and sort every cargo cube into the green bin!'
            },
            {
                level: 7, emoji: '🚤', title: 'Splash-Duck Ocean Submarine', toyMode: 'submarine', rewardCoins: 320, rewardStars: 3,
                slots: ['frame', 'power', 'motor', 'mover', 'brain', 'sensor', 'fastener'],
                req: { waterproof: true, waterproofFastener: true, allowedMovers: ['water_thruster'], moverHint: 'Marine Water Thrusters', allowedMotors: ['water_jet'], motorHint: 'Waterproof Jet Motor', minVolts: 9, minSmartLevel: 1, allowedSensors: ['depth', 'sonar', 'lidar'], sensorHint: 'Waterproof Depth Sonar' },
                brief: 'Dive underwater! Regular parts short-circuit in water—seal a Waterproof Boat Hull with Silicone Seals, Marine Thrusters & Waterproof Jet Motor!',
                hints: ['Shop in Hardware for Waterproof Boat Hull (🪙 65), Silicone Seals (🪙 55) & Marine Water Thrusters (🪙 85)!', 'Add Waterproof Jet Motor (🪙 105) from Power and Depth Sonar (🪙 110) from Brains & Sensors!'],
                winMsg: '100% watertight seal! Dive past bobbing jellyfish to gather glowing Ocean Pearls!'
            },
            {
                level: 8, emoji: '🚒', title: 'Rescue Searchlight Fire-Bot', toyMode: 'rescue', rewardCoins: 320, rewardStars: 3,
                slots: ['frame', 'power', 'output', 'brain', 'sensor', 'fastener'],
                req: { strongFastener: true, minOutputLevel: 3, outputHint: 'High-Beam Rescue Searchlight', minVolts: 9, minSmartLevel: 1, allowedSensors: ['sonar', 'thermal', 'lidar'], sensorHint: 'Ultrasonic Sonar Eye' },
                brief: 'Nighttime emergency rescue! Mount a bright High-Beam Rescue Searchlight (9V+) and Ultrasonic Sonar Eye onto a sturdy chassis!',
                hints: ['Buy High-Beam Rescue Searchlight (🪙 85) in Power → Lights and Ultrasonic Sonar Eye (🪙 80) in Brains → Sensors!', 'Power it with your 9V Battery, Arduino Mini Brain & M3 Brass Screws!'],
                winMsg: 'Searchlight & Water-Cannon ready! Put out every flickering flame!'
            },
            {
                level: 9, emoji: '🛰️', title: 'Solar Astro Space Scout', toyMode: 'space', rewardCoins: 350, rewardStars: 4,
                slots: ['frame', 'power', 'motor', 'mover', 'brain', 'sensor', 'fastener'],
                req: { strongFastener: true, needsSolar: true, allowedMovers: ['offroad_wheel', 'treads'], moverHint: 'Off-Road Wheels or Tank Treads', allowedMotors: ['geared', 'stepper'], motorHint: 'Geared or Stepper Motors', minVolts: 9, minSmartLevel: 1, allowedSensors: ['sonar', 'lidar'], sensorHint: 'Ultrasonic Sonar Eye' },
                brief: 'Head into orbit! Equip a clean Solar Recharge Panel (9V) so your Space Scout charges from starlight while blasting drifting asteroids!',
                hints: ['Buy the Solar Recharge Panel (🪙 95) in Market → Power & Motors → Batteries & Solar!', 'Combine with your Metal Chassis, Geared Motors, Off-Road Wheels, Arduino Mini Brain, Sonar Eye & M3 Screws!'],
                winMsg: 'Solar panels deployed! Catch glowing satellites and zap drifting asteroids!'
            },
            {
                level: 10, emoji: '🚁', title: 'BOSS: SkySprout Quadcopter Drone', toyMode: 'drone', rewardCoins: 420, rewardStars: 5, isBoss: true,
                slots: ['frame', 'power', 'motor', 'mover', 'brain', 'sensor', 'fastener'],
                req: { flyable: true, noLightFastener: true, allowedMovers: ['propeller', 'ion_thruster'], moverHint: 'High-Speed Propellers (4x)', allowedMotors: ['brushless', 'hyper_vector'], motorHint: 'Brushless Drone Motors (4x)', minVolts: 11.1, minSmartLevel: 2, allowedSensors: ['sonar', 'lidar'], sensorHint: 'Ultrasonic Sonar Eye' },
                brief: 'CHAPTER 1 BOSS BUILD: Your very own Flyable Quadcopter Drone! Needs Carbon X-Frame, 11.1V LiPo, 4x Brushless Motors, Propellers & Gyro Chip!',
                hints: ['Heavy metal frames can’t lift off! Buy Carbon X-Drone Frame (🪙 130), High-Speed Propellers 4x (🪙 110) & Zip Ties (🪙 25) in Hardware.', 'Buy 11.1V LiPo Flight Battery (🪙 120), Brushless Motors 4x (🪙 140) in Power, and Flight Stabilizer Gyro Chip (🪙 120) in Brains!'],
                winMsg: 'ALL 4 ROTORS SPINNING! Cleared for takeoff—fly your Quadcopter Drone through the sky rings!'
            }
        ];

        const CHAPTER_MODE_ORDERS = [
            ['glowbug','racer','beacon','rover','linetrack','claw','submarine','rescue','space','drone'],
            ['beacon','rover','claw','submarine','linetrack','glowbug','rescue','space','drone','racer'],
            ['racer','linetrack','glowbug','beacon','rover','submarine','rescue','space','drone','claw'],
            ['glowbug','beacon','racer','linetrack','rover','claw','rescue','space','drone','submarine'],
            ['linetrack','glowbug','racer','beacon','claw','submarine','rescue','space','drone','rover'],
            ['rover','racer','linetrack','glowbug','beacon','claw','submarine','rescue','space','drone'],
            ['glowbug','beacon','claw','rover','racer','submarine','rescue','space','drone','linetrack'],
            ['racer','rover','claw','submarine','linetrack','glowbug','beacon','space','drone','rescue'],
            ['beacon','linetrack','glowbug','racer','rover','claw','submarine','rescue','drone','space'],
            ['glowbug','racer','beacon','rover','linetrack','claw','submarine','rescue','space','drone']
        ];

        const MODE_EMOJIS = { glowbug:'🔦', racer:'🏎️', beacon:'🌈', rover:'🚜', linetrack:'👁️', claw:'🦾', submarine:'🚤', rescue:'🚒', space:'🛰️', drone:'🚁' };

        const WORLD_TITLES = {
            2: { glowbug:'Dune Lantern Scout', racer:'BOSS: Sahara Turbo Dragster', beacon:'Mirage Prism Bot', rover:'Sand-Dune Hopper', linetrack:'Oasis Trail Runner', claw:'Relic Lifter Crane', submarine:'Oasis Well Diver', rescue:'Sun-Heat Fire Bot', space:'Desert Star-Gazer', drone:'Canyon Wind Glider' },
            3: { glowbug:'Factory Dark-Bay Lamp', racer:'Assembly Belt Kart', beacon:'Signal Tower RGB', rover:'Scrapyard Treads Bot', linetrack:'Warehouse Rail Guide', claw:'BOSS: Titan Factory Magnet Arm', submarine:'Coolant Tank Sub', rescue:'Spark-Hazard Sprayer', space:'Orbital Parts Drone', drone:'Warehouse Cargo Quad' },
            4: { glowbug:'Abyss Biolume Scout', racer:'Tidal Causeway Racer', beacon:'Reef Prism Buoy', rover:'Seafloor Trench Crawler', linetrack:'Kelp Current Tracker', claw:'Sunken Anchor Lifter', submarine:'BOSS: Atlantis Depth Explorer', rescue:'Harbor Foam Fire-Boat', space:'Ocean-Orbit Relay', drone:'Pelican Coastline Quad' },
            5: { glowbug:'Lava-Tube Glow Bot', racer:'Red-Dust Speed Buggy', beacon:'Martian Aurora Beacon', rover:'BOSS: Olympus Mons Super-Rover', linetrack:'Base-Camp Line Bot', claw:'Core-Sample Arm', submarine:'Ice-Cap Melt Sub', rescue:'Dust-Storm Rescuer', space:'Phobos Scout Orbiter', drone:'Thin-Air Mars Chopper' },
            6: { glowbug:'Twilight Beacon Bot', racer:'Skybridge Turbo Car', beacon:'Cloud-Bow Catcher', rover:'Floating-Island Hopper', linetrack:'Sky-Rail Express', claw:'Air-Dock Cargo Crane', submarine:'Rain-Cloud Collector', rescue:'Lightning Fire-Guard', space:'Stratosphere Probe', drone:'BOSS: SkySprout Ace Quadcopter' },
            7: { glowbug:'Firefly Garden Lantern', racer:'Park Path Eco-Kart', beacon:'Pollen Rainbow Bot', rover:'Orchard Hill Climber', linetrack:'BOSS: Dream Smart-Home Guide', claw:'Solar Compost Sorter', submarine:'Lily-Pond Eco Sub', rescue:'Greenhouse Mist Bot', space:'Solar Canopy Scout', drone:'Pollinator Hover Quad' },
            8: { glowbug:'Cave Smoke-Light Bot', racer:'Emergency Sprint Truck', beacon:'SOS Flare Beacon', rover:'Rubble-Climb Tank', linetrack:'Evacuation Path Bot', claw:'Girder-Clear Magnet', submarine:'Thermal Vent Sub', rescue:'BOSS: Inferno Titan Fire-Bot', space:'Volcano Rim Satellite', drone:'Thermal Rescue Quad' },
            9: { glowbug:'Holo-Deck Lantern', racer:'Neon Grid Speedster', beacon:'Cyber-Wave Catcher', rover:'Lunar Crater Tank', linetrack:'Circuit-Board Runner', claw:'Zero-G Satellite Claw', submarine:'Cryo-Moon Ocean Sub', rescue:'Reactor Cool-Jet Bot', space:'BOSS: Astro-Forge Space Commander', drone:'Ion-Drive Micro Flyer' },
            10:{ glowbug:'Quantum Holo-Sentinel', racer:'Apex Cyber-Dragster', beacon:'Prism Nova Catcher', rover:'Galactic Canyon Titan', linetrack:'AI Quantum Pathmaster', claw:'Omni-Magnet Titan Arm', submarine:'Abyssal Quantum Sub', rescue:'Solar-Flare Fire Mech', space:'Hyper-Ion Star Cruiser', drone:'FINAL BOSS: RoboForge Titan Drone' }
        };

        for (let lv = 1; lv <= 100; lv++) {
            const ch = Math.ceil(lv / 10);
            const idxInCh = (lv - 1) % 10;
            const chObj = CHAPTERS[ch - 1];
            const isBoss = lv % 10 === 0;
            const id = 'lv' + lv;

            if (lv <= 10) {
                const hc = HANDCRAFTED_1_TO_10[lv - 1];
                const mObj = {
                    id, level: lv, chapter: 1, isBoss: Boolean(hc.isBoss),
                    age: chObj.age, difficulty: hc.isBoss ? 'Ch.1 BOSS' : lv <= 3 ? 'Starter' : lv <= 7 ? 'Explorer' : 'Engineer',
                    emoji: hc.isBoss ? '👑' : hc.emoji, title: hc.title, toyName: hc.title + ' Toy',
                    toyMode: hc.toyMode, worldTheme: chObj,
                    toyGoal: hc.toyMode === 'claw' ? 3 : 4,
                    rewardCoins: hc.rewardCoins, rewardStars: hc.rewardStars,
                    slots: hc.slots, req: hc.req, brief: hc.brief, hints: hc.hints, winMsg: hc.winMsg
                };
                mObj.validate = eq => evaluateMissionBuild(mObj, eq);
                list.push(mObj);
                continue;
            }

            const toyMode = CHAPTER_MODE_ORDERS[ch - 1][idxInCh];
            const emoji = isBoss ? '👑' : MODE_EMOJIS[toyMode];
            const title = (WORLD_TITLES[ch] && WORLD_TITLES[ch][toyMode]) || `${chObj.name} ${GAME_MODE_LABELS[toyMode]}`;
            const rewardCoins = (isBoss ? 280 : 145) + ch * 34 + idxInCh * 12;
            const rewardStars = isBoss ? (4 + ch) : (2 + Math.floor(ch / 3));

            const needSolar = ch >= 7 && (idxInCh % 2 === 0 || ch >= 9);
            const needHeat = ch >= 8 && ['rover', 'claw', 'rescue', 'racer'].includes(toyMode);
            const needSpace = ch >= 9 && ['drone', 'space', 'glowbug', 'beacon'].includes(toyMode);
            const minSmart = ch >= 10 ? 4 : ch >= 8 ? 3 : (toyMode === 'drone' ? 2 : ch >= 3 ? 1 : 0);
            const minVolts = ch >= 10 ? 24 : (ch >= 8 || toyMode === 'drone') ? 11.1 : 9;

            let slots, req, brief, hints;
            if (toyMode === 'glowbug' || toyMode === 'beacon' || toyMode === 'rescue') {
                const outLv = ch >= 9 ? 4 : (toyMode === 'rescue' || ch >= 5) ? 3 : 2;
                slots = ['frame', 'power', 'output', 'brain', 'sensor', 'fastener'];
                req = {
                    strongFastener: ch >= 3, heatFastener: needHeat || needSpace,
                    heatProof: needHeat, spaceGrade: needSpace, needsSolar: needSolar,
                    minVolts: outLv <= 2 ? 9 : minVolts,
                    minOutputLevel: outLv,
                    outputHint: outLv === 4 ? 'Holo-Laser & Siren Beacon' : outLv === 3 ? 'High-Beam Rescue Searchlight' : 'Color RGB Beacon LED',
                    minSmartLevel: Math.max(1, minSmart),
                    allowedSensors: ch >= 9 ? ['lidar'] : toyMode === 'rescue' && ch >= 8 ? ['thermal', 'lidar'] : ['sonar', 'thermal', 'line', 'lidar'],
                    sensorHint: ch >= 9 ? '360° Laser LiDAR Scanner' : toyMode === 'rescue' && ch >= 8 ? 'Thermal Heat Sensor' : 'Ultrasonic Sonar Eye'
                };
                brief = `${chObj.name} (${chObj.twist}): Engineer ${title} using ${req.outputHint}, ${req.minVolts}V+ power & ${req.sensorHint}!`;
                hints = [
                    `Equip ${req.outputHint} (Power → Lights), a ${req.minVolts}V+ Battery${needSolar ? ' (Solar/Quantum)' : ''}, and ${req.sensorHint}.`,
                    `${needSpace ? 'Use Aero-Space Alloy Frame & Titanium Lock-Bolts. ' : needHeat ? 'Use Heat-Shield Titanium Frame & Titanium Lock-Bolts. ' : 'Fasten tightly with M3 Screws or better!'}`
                ];
            } else if (toyMode === 'submarine') {
                slots = ch >= 10 ? ['frame', 'power', 'motor', 'mover', 'brain', 'sensor', 'output', 'fastener'] : ['frame', 'power', 'motor', 'mover', 'brain', 'sensor', 'fastener'];
                req = {
                    waterproof: true, waterproofFastener: true,
                    allowedMovers: ['water_thruster'], moverHint: 'Marine Water Thrusters',
                    allowedMotors: ['water_jet'], motorHint: 'Waterproof Jet Motor',
                    minVolts: Math.max(9, minVolts), minSmartLevel: Math.max(1, minSmart),
                    minOutputLevel: ch >= 10 ? 3 : undefined, outputHint: 'Searchlight or Holo-Laser',
                    allowedSensors: ch >= 9 ? ['depth', 'lidar'] : ['depth', 'sonar', 'lidar'],
                    sensorHint: 'Waterproof Depth Sonar'
                };
                brief = `${chObj.name} (${chObj.twist}): Seal a Waterproof Frame with Silicone Seals or Titanium Bolts, Marine Water Thrusters & Waterproof Jet Motor!`;
                hints = [
                    'Water ruins normal parts—use Waterproof Boat Hull (or Titanium/Space Frame) + Silicone Seals/Titanium Bolts.',
                    `Pair Marine Water Thrusters + Waterproof Jet Motor + ${req.minVolts}V+ Battery + ${req.sensorHint}!`
                ];
            } else if (toyMode === 'claw') {
                const useMag = ch >= 6;
                const useStep = ch >= 7;
                slots = ch >= 10 ? ['frame', 'power', 'motor', 'mover', 'brain', 'sensor', 'output', 'fastener'] : ['frame', 'power', 'motor', 'mover', 'brain', 'sensor', 'fastener'];
                req = {
                    heavyBase: !needSpace, heatProof: needHeat, spaceGrade: needSpace,
                    strongFastener: true, heatFastener: needHeat || needSpace, needsSolar: needSolar,
                    allowedMovers: useMag ? ['mag_gripper'] : ['claw', 'mag_gripper'],
                    moverHint: useMag ? 'Magnetic Rescue Gripper' : 'Servo Robotic Claw',
                    allowedMotors: useStep ? ['stepper'] : ['servo', 'stepper'],
                    motorHint: useStep ? 'Heavy Stepper Drive' : 'Precision Servo Motor',
                    minVolts: useStep ? Math.max(11.1, minVolts) : Math.max(9, minVolts),
                    minSmartLevel: Math.max(1, minSmart),
                    minOutputLevel: ch >= 10 ? 4 : undefined, outputHint: 'Holo-Laser & Siren Beacon',
                    allowedSensors: ch >= 9 ? ['lidar'] : ['touch', 'thermal', 'sonar', 'lidar'],
                    sensorHint: ch >= 9 ? '360° Laser LiDAR Scanner' : 'Bump Touch Sensor'
                };
                brief = `${chObj.name} (${chObj.twist}): Build ${title} with a steady base, ${req.motorHint}, ${req.moverHint} & smart sensor feedback!`;
                hints = [
                    `Use ${needHeat ? 'Heat-Shield Titanium' : needSpace ? 'Aero-Space Alloy' : 'Metal Rover'} Frame + ${req.motorHint} + ${req.moverHint}.`,
                    `Power with ${req.minVolts}V+${needSolar ? ' Solar' : ''} Battery, Smart Brain, ${req.sensorHint} & strong bolts!`
                ];
            } else if (toyMode === 'drone' || (toyMode === 'space' && ch >= 9)) {
                const useIon = ch >= 9;
                slots = ch >= 10 ? ['frame', 'power', 'motor', 'mover', 'brain', 'sensor', 'output', 'fastener'] : ['frame', 'power', 'motor', 'mover', 'brain', 'sensor', 'fastener'];
                req = {
                    flyable: true, spaceGrade: useIon, noLightFastener: true, heatFastener: useIon, needsSolar: useIon,
                    allowedMovers: useIon ? ['ion_thruster'] : ['propeller', 'ion_thruster'],
                    moverHint: useIon ? 'Ion Space Thrusters (4x)' : 'High-Speed Propellers (4x)',
                    allowedMotors: useIon ? ['hyper_vector'] : ['brushless', 'hyper_vector'],
                    motorHint: useIon ? 'Hyper-Vector Space Motors' : 'Brushless Drone Motors (4x)',
                    minVolts: ch >= 10 ? 24 : 11.1,
                    minSmartLevel: Math.max(2, minSmart),
                    minOutputLevel: ch >= 10 ? 4 : undefined, outputHint: 'Holo-Laser & Siren Beacon',
                    allowedSensors: ch >= 9 ? ['lidar'] : ch >= 8 ? ['thermal', 'lidar'] : ['sonar', 'lidar'],
                    sensorHint: ch >= 9 ? '360° Laser LiDAR Scanner' : ch >= 8 ? 'Thermal Heat Sensor' : 'Ultrasonic Sonar Eye'
                };
                brief = `${chObj.name} (${chObj.twist}): Engineer ${title} using featherweight ${useIon ? 'Aero-Space Alloy' : 'Carbon X-Drone'} Frame, ${req.motorHint}, ${req.moverHint} & Flight Brain!`;
                hints = [
                    `Light flight hardware required: ${useIon ? 'Aero-Space Alloy Frame + Ion Space Thrusters + Hyper-Vector Motors' : 'Carbon X-Drone Frame + High-Speed Propellers + Brushless Motors'}.`,
                    `Add ${req.minVolts}V+${useIon ? ' Quantum Solar' : ' LiPo'} Battery, Gyro/AI/Quantum Brain, ${req.sensorHint} & Zip Ties/Bolts!`
                ];
            } else {
                const useTreads = ch >= 5 && (toyMode === 'rover' || ch >= 8);
                const useStep = ch >= 7 && useTreads;
                slots = ch >= 10 ? ['frame', 'power', 'motor', 'mover', 'brain', 'sensor', 'output', 'fastener'] : ['frame', 'power', 'motor', 'mover', 'brain', 'sensor', 'fastener'];
                req = {
                    ruggedGround: toyMode === 'rover' || ch >= 5,
                    heatProof: needHeat, spaceGrade: needSpace,
                    noLightFastener: true, strongFastener: ch >= 4, heatFastener: needHeat || needSpace, needsSolar: needSolar,
                    allowedMovers: useTreads ? ['treads'] : (toyMode === 'rover' ? ['offroad_wheel', 'treads'] : ['floor_wheel', 'offroad_wheel', 'treads']),
                    moverHint: useTreads ? 'Heavy Tank Treads' : toyMode === 'rover' ? 'Off-Road Grip Wheels or Tank Treads' : 'Wheels or Tank Treads',
                    allowedMotors: useStep ? ['stepper'] : (ch >= 4 ? ['geared', 'stepper'] : ['mini_dc', 'geared', 'stepper']),
                    motorHint: useStep ? 'Heavy Stepper Drive' : 'Dual Geared Rover Motors',
                    minVolts: useStep ? Math.max(11.1, minVolts) : Math.max(9, minVolts),
                    minSmartLevel: Math.max(1, minSmart),
                    minOutputLevel: ch >= 10 ? 4 : undefined, outputHint: 'Holo-Laser & Siren Beacon',
                    allowedSensors: toyMode === 'linetrack' ? ['line', 'lidar'] : ch >= 9 ? ['lidar'] : ch >= 8 ? ['thermal', 'lidar'] : ['sonar', 'line', 'lidar'],
                    sensorHint: toyMode === 'linetrack' ? 'IR Line-Tracker Eye' : ch >= 9 ? '360° Laser LiDAR Scanner' : ch >= 8 ? 'Thermal Heat Sensor' : 'Ultrasonic Sonar Eye'
                };
                brief = `${chObj.name} (${chObj.twist}): Build ${title} with ${req.moverHint}, ${req.motorHint}, ${req.minVolts}V+${needSolar ? ' Solar' : ''} power & ${req.sensorHint}!`;
                hints = [
                    `Chassis & Drive: ${needSpace ? 'Aero-Space Alloy' : needHeat ? 'Heat-Shield Titanium' : ch >= 5 ? 'Metal Rover' : 'Sturdy'} Frame + ${req.moverHint} + ${req.motorHint}.`,
                    `Electronics: ${req.minVolts}V+${needSolar ? ' Solar' : ''} Battery + Smart Brain + ${req.sensorHint} + strong bolts!`
                ];
            }

            const mObj = {
                id, level: lv, chapter: ch, isBoss,
                age: chObj.age,
                difficulty: isBoss ? `Ch.${ch} BOSS` : ch <= 2 ? 'Starter' : ch <= 4 ? 'Explorer' : ch <= 6 ? 'Engineer' : ch <= 8 ? 'Specialist' : 'Master',
                emoji, title, toyName: title + ' Toy',
                toyMode, worldTheme: chObj,
                toyGoal: toyMode === 'claw' ? Math.min(6, 3 + Math.floor(ch / 3)) : Math.min(8, 4 + Math.floor(ch / 2)),
                rewardCoins, rewardStars, slots, req, brief, hints,
                winMsg: lv === 100
                    ? 'LEGENDARY! You conquered ALL 100 MISSIONS across all 10 Worlds and engineered the RoboForge Titan Drone!'
                    : `${title} passed every diagnostic! Ready for ${chObj.name} (${chObj.twist})!`
            };
            mObj.validate = eq => evaluateMissionBuild(mObj, eq);
            list.push(mObj);
        }

        return list;
    }

    const ALL_MISSIONS = buildAll100Missions();
    const MISSIONS_BY_ID = {};
    ALL_MISSIONS.forEach(m => { MISSIONS_BY_ID[m.id] = m; });

    function getMissionByLevel(level) {
        const idx = Math.max(1, Math.min(100, Number(level) || 1)) - 1;
        return ALL_MISSIONS[idx];
    }

    function getMissionById(id) {
        return MISSIONS_BY_ID[id] || ALL_MISSIONS[0];
    }

    function getChapter(chNum) {
        return CHAPTERS[Math.max(1, Math.min(10, Number(chNum) || 1)) - 1];
    }

    window.RoboForge.Missions = {
        GAME_MODE_LABELS,
        CHAPTERS,
        ALL_MISSIONS,
        MISSIONS_BY_ID,
        evaluateMissionBuild,
        getMissionChecklist,
        getMissionByLevel,
        getMissionById,
        getChapter
    };
})();