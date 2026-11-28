/* ==========================================================================
   ROBOFORGE JUNIOR — js/catalog.js
   Parts Catalog, 3-Tier Marketplace Hierarchy, Spec Badges, Paint & Stickers
   ========================================================================== */

(function () {
    'use strict';

    window.RoboForge = window.RoboForge || {};

    /* ----------------------------------------------------------------------
       SLOT METADATA (8 Core Robotics Assembly Slots)
    ---------------------------------------------------------------------- */
    const SLOT_META = {
        frame:    { id: 'frame',    label: 'Frame',     short: 'Frame',    emoji: '🏗️', dept: 'hardware',       sub: 'frames',    color: 'sky' },
        power:    { id: 'power',    label: 'Power',     short: 'Power',    emoji: '🔋', dept: 'power_motors',   sub: 'batteries', color: 'amber' },
        motor:    { id: 'motor',    label: 'Motor',     short: 'Motor',    emoji: '⚙️', dept: 'power_motors',   sub: 'motors',    color: 'orange' },
        mover:    { id: 'mover',    label: 'Mover',     short: 'Mover',    emoji: '🛞', dept: 'hardware',       sub: 'movers',    color: 'emerald' },
        brain:    { id: 'brain',    label: 'Brain',     short: 'Brain',    emoji: '🧠', dept: 'brains_sensors', sub: 'brains',    color: 'violet' },
        sensor:   { id: 'sensor',   label: 'Sensor',    short: 'Sensor',   emoji: '👁️', dept: 'brains_sensors', sub: 'sensors',   color: 'cyan' },
        output:   { id: 'output',   label: 'Light',     short: 'Light',    emoji: '💡', dept: 'power_motors',   sub: 'outputs',   color: 'yellow' },
        fastener: { id: 'fastener', label: 'Fastener',  short: 'Bolts',    emoji: '🔩', dept: 'hardware',       sub: 'fasteners', color: 'slate' }
    };

    const SLOT_ORDER = ['frame', 'power', 'motor', 'mover', 'brain', 'sensor', 'output', 'fastener'];

    /* ----------------------------------------------------------------------
       3-TIER MARKETPLACE HIERARCHY (Department -> Sub-Section -> Items)
    ---------------------------------------------------------------------- */
    const MARKET_HIERARCHY = [
        {
            id: 'hardware',
            name: 'Hardware & Frames',
            emoji: '🏗️',
            desc: 'Chassis, wheels, propellers, claws & bolts',
            color: 'from-sky-500 to-blue-600',
            subs: [
                { id: 'frames',    name: 'Frames & Hulls',       emoji: '🧱', slot: 'frame' },
                { id: 'movers',    name: 'Wheels, Wings & Claws', emoji: '🛞', slot: 'mover' },
                { id: 'fasteners', name: 'Fasteners & Seals',    emoji: '🔩', slot: 'fastener' }
            ]
        },
        {
            id: 'power_motors',
            name: 'Power & Motors',
            emoji: '⚡',
            desc: 'Batteries, solar panels, motors & bright lights',
            color: 'from-amber-500 to-orange-600',
            subs: [
                { id: 'batteries', name: 'Batteries & Solar',    emoji: '🔋', slot: 'power' },
                { id: 'motors',    name: 'Motors & Drives',      emoji: '⚙️', slot: 'motor' },
                { id: 'outputs',   name: 'Lights & Outputs',     emoji: '💡', slot: 'output' }
            ]
        },
        {
            id: 'brains_sensors',
            name: 'Brains & Sensors',
            emoji: '🧠',
            desc: 'Switches, micro-computers, sonar & LiDAR',
            color: 'from-violet-500 to-purple-600',
            subs: [
                { id: 'brains',    name: 'Switches & Brains',    emoji: '💻', slot: 'brain' },
                { id: 'sensors',   name: 'Sensors & Scanners',   emoji: '👁️', slot: 'sensor' }
            ]
        },
        {
            id: 'paint_studio',
            name: 'Paint & Stickers',
            emoji: '🎨',
            desc: 'Customize your robots with cool coats & decals!',
            color: 'from-pink-500 to-rose-500',
            isCosmetic: true,
            subs: [
                { id: 'paints',    name: 'Robot Paint Coats',    emoji: '🖌️', cosmeticType: 'paint' },
                { id: 'stickers',  name: 'Fun Hood Stickers',    emoji: '✨', cosmeticType: 'sticker' }
            ]
        }
    ];

    /* ----------------------------------------------------------------------
       ROBOTICS PARTS CATALOG (All Engineering Parts for Levels 1–100)
       Visual Spec Badges: { icon, text, tone }
    ---------------------------------------------------------------------- */
    const PARTS_CATALOG = [
        /* ==================== FRAMES (6) ==================== */
        {
            id: 'plastic_frame', slot: 'frame', dept: 'hardware', sub: 'frames',
            name: 'Mini Plastic Chassis', emoji: '📦', cost: 0, starter: true,
            frameStyle: 'plastic', weight: 'light', heavyBase: false, flyable: false, waterproof: false, heatProof: false, spaceGrade: false,
            desc: 'Lightweight starter plastic body. Great for flashlights and indoor mini racers!',
            badges: [
                { icon: '🆓', text: 'Free', tone: 'emerald' },
                { icon: '🪶', text: 'Light', tone: 'sky' }
            ]
        },
        {
            id: 'waterproof_hull', slot: 'frame', dept: 'hardware', sub: 'frames',
            name: 'Waterproof Boat Hull', emoji: '🚤', cost: 65,
            frameStyle: 'boat', weight: 'medium', heavyBase: false, flyable: false, waterproof: true, heatProof: false, spaceGrade: false,
            desc: 'Sealed buoyant hull that keeps water out of batteries and electronics!',
            badges: [
                { icon: '💧', text: 'Waterproof', tone: 'cyan' },
                { icon: '🚤', text: 'Ocean Hull', tone: 'sky' }
            ]
        },
        {
            id: 'metal_frame', slot: 'frame', dept: 'hardware', sub: 'frames',
            name: 'Metal Rover Chassis', emoji: '🛡️', cost: 70,
            frameStyle: 'metal', weight: 'heavy', heavyBase: true, flyable: false, waterproof: false, heatProof: false, spaceGrade: false,
            desc: 'Heavy steel base so cranes never tip over and rovers survive rocky bumps. Too heavy to fly!',
            badges: [
                { icon: '🏋️', text: 'Heavy', tone: 'slate' },
                { icon: '🦾', text: 'Steady Base', tone: 'amber' }
            ]
        },
        {
            id: 'carbon_drone', slot: 'frame', dept: 'hardware', sub: 'frames',
            name: 'Carbon X-Drone Frame', emoji: '✖️', cost: 130,
            frameStyle: 'drone_x', weight: 'feather', heavyBase: false, flyable: true, waterproof: false, heatProof: false, spaceGrade: false,
            desc: 'Featherweight 4-arm carbon fiber X-frame built specifically for flying quadcopters!',
            badges: [
                { icon: '🪶', text: 'Feather', tone: 'emerald' },
                { icon: '✈️', text: 'Flies', tone: 'sky' }
            ]
        },
        {
            id: 'titanium_heat', slot: 'frame', dept: 'hardware', sub: 'frames',
            name: 'Heat-Shield Titanium Frame', emoji: '🔥', cost: 220,
            frameStyle: 'titanium', weight: 'heavy', heavyBase: true, flyable: false, waterproof: true, heatProof: true, spaceGrade: false,
            desc: 'Armor-plated sealed titanium frame that resists volcano lava heat and deep ocean pressure!',
            badges: [
                { icon: '🔥', text: 'Fireproof', tone: 'orange' },
                { icon: '💧', text: 'Waterproof', tone: 'cyan' },
                { icon: '🏋️', text: 'Heavy', tone: 'slate' }
            ]
        },
        {
            id: 'aerospace_alloy', slot: 'frame', dept: 'hardware', sub: 'frames',
            name: 'Aero-Space Alloy Frame', emoji: '🚀', cost: 340,
            frameStyle: 'aerospace', weight: 'feather', heavyBase: true, flyable: true, waterproof: true, heatProof: true, spaceGrade: true,
            desc: 'Ultra-light spacecraft alloy! Flies effortlessly, resists volcano heat, and seals airtight in space or ocean.',
            badges: [
                { icon: '✈️', text: 'Flies', tone: 'sky' },
                { icon: '🪶', text: 'Feather', tone: 'emerald' },
                { icon: '🔥', text: 'Fireproof', tone: 'orange' },
                { icon: '💧', text: 'Waterproof', tone: 'cyan' }
            ]
        },

        /* ==================== FASTENERS (5) ==================== */
        {
            id: 'snap_clips', slot: 'fastener', dept: 'hardware', sub: 'fasteners',
            name: 'Plastic Snap Clips', emoji: '📎', cost: 0, starter: true,
            strength: 1, lightFastener: true, strong: false, waterproof: false, heatProof: false,
            desc: 'Easy snap-on clips for gentle non-motorized bots. Warning: spinning motors pop them right off!',
            badges: [
                { icon: '🆓', text: 'Free', tone: 'emerald' },
                { icon: '📎', text: 'Light Hold', tone: 'slate' }
            ]
        },
        {
            id: 'zip_ties', slot: 'fastener', dept: 'hardware', sub: 'fasteners',
            name: 'Heavy-Duty Zip Ties', emoji: '🪢', cost: 25,
            strength: 2, lightFastener: false, strong: false, waterproof: false, heatProof: false,
            desc: 'Super-light nylon ties that keep drone motors locked tight without weighing down flying bots!',
            badges: [
                { icon: '🪶', text: 'Feather', tone: 'emerald' },
                { icon: '🪢', text: 'Motor-Safe', tone: 'sky' }
            ]
        },
        {
            id: 'm3_screws', slot: 'fastener', dept: 'hardware', sub: 'fasteners',
            name: 'M3 Brass Screws', emoji: '🔩', cost: 30,
            strength: 3, lightFastener: false, strong: true, waterproof: false, heatProof: false,
            desc: 'Real threaded brass bolts that hold spinning racers, geared buggies, and lifting cranes rock-solid!',
            badges: [
                { icon: '🔩', text: 'Strong Bolt', tone: 'amber' }
            ]
        },
        {
            id: 'silicone_seals', slot: 'fastener', dept: 'hardware', sub: 'fasteners',
            name: 'Waterproof Silicone Seals', emoji: '💧', cost: 55,
            strength: 3, lightFastener: false, strong: true, waterproof: true, heatProof: false,
            desc: 'Watertight rubber gaskets and stainless bolts that stop ocean leaks and short circuits!',
            badges: [
                { icon: '💧', text: 'Waterproof', tone: 'cyan' },
                { icon: '🔩', text: 'Strong Bolt', tone: 'amber' }
            ]
        },
        {
            id: 'titanium_bolts', slot: 'fastener', dept: 'hardware', sub: 'fasteners',
            name: 'Titanium Lock-Bolts', emoji: '🛡️', cost: 150,
            strength: 4, lightFastener: false, strong: true, waterproof: true, heatProof: true,
            desc: 'Aerospace-grade lock bolts that never melt in volcano rescue zones and seal out water completely.',
            badges: [
                { icon: '🔥', text: 'Fireproof', tone: 'orange' },
                { icon: '💧', text: 'Waterproof', tone: 'cyan' },
                { icon: '🔩', text: 'Strong Bolt', tone: 'amber' }
            ]
        },

        /* ==================== MOVERS (8) ==================== */
        {
            id: 'rubber_wheels', slot: 'mover', dept: 'hardware', sub: 'movers',
            name: 'Smooth Rubber Wheels', emoji: '🛞', cost: 0, starter: true,
            moverType: 'floor_wheel',
            desc: 'Zippy indoor rubber tires made for smooth race tracks and shiny workshop floors!',
            badges: [
                { icon: '🆓', text: 'Free', tone: 'emerald' },
                { icon: '🏎️', text: 'Fast Floor', tone: 'sky' }
            ]
        },
        {
            id: 'offroad_wheels', slot: 'mover', dept: 'hardware', sub: 'movers',
            name: 'Off-Road Grip Wheels', emoji: '🚜', cost: 65,
            moverType: 'offroad_wheel',
            desc: 'Deep knobby rubber treads that grip dusty Mars craters, desert sand, and rocky hills!',
            badges: [
                { icon: '🪨', text: 'Off-Road', tone: 'orange' },
                { icon: '🚜', text: 'High Grip', tone: 'amber' }
            ]
        },
        {
            id: 'marine_thrusters', slot: 'mover', dept: 'hardware', sub: 'movers',
            name: 'Marine Water Thrusters', emoji: '🌊', cost: 85,
            moverType: 'water_thruster', waterproof: true,
            desc: 'Twin underwater hydro-propellers that glide submarines smoothly through deep ocean reefs!',
            badges: [
                { icon: '💧', text: 'Waterproof', tone: 'cyan' },
                { icon: '🚤', text: 'Swim', tone: 'sky' }
            ]
        },
        {
            id: 'servo_claw', slot: 'mover', dept: 'hardware', sub: 'movers',
            name: 'Servo Robotic Claw', emoji: '🦾', cost: 110,
            moverType: 'claw',
            desc: 'Articulated twin-finger mechanical grabber for lifting and sorting workshop cargo cubes!',
            badges: [
                { icon: '🦾', text: 'Lifter Claw', tone: 'amber' }
            ]
        },
        {
            id: 'propellers_4x', slot: 'mover', dept: 'hardware', sub: 'movers',
            name: 'High-Speed Propellers (4x)', emoji: '🚁', cost: 110,
            moverType: 'propeller', flyable: true,
            desc: 'Balanced 4-rotor drone blades that generate strong upward lift with brushless motors!',
            badges: [
                { icon: '✈️', text: 'Flies', tone: 'sky' },
                { icon: '🪶', text: 'Feather', tone: 'emerald' }
            ]
        },
        {
            id: 'tank_treads', slot: 'mover', dept: 'hardware', sub: 'movers',
            name: 'Heavy Tank Treads', emoji: '⛓️', cost: 165,
            moverType: 'treads',
            desc: 'Continuous caterpillar tracks that glide right across Mars craters without ever bumping!',
            badges: [
                { icon: '🛡️', text: 'Crater-Glide', tone: 'emerald' },
                { icon: '🪨', text: 'All-Terrain', tone: 'orange' }
            ]
        },
        {
            id: 'mag_gripper', slot: 'mover', dept: 'hardware', sub: 'movers',
            name: 'Magnetic Rescue Gripper', emoji: '🧲', cost: 210,
            moverType: 'mag_gripper',
            desc: 'Electromagnetic factory crane head that locks onto heavy metal cargo and steel girders!',
            badges: [
                { icon: '🧲', text: 'Magnet Lift', tone: 'violet' },
                { icon: '🦾', text: 'Heavy Grip', tone: 'amber' }
            ]
        },
        {
            id: 'ion_thrusters', slot: 'mover', dept: 'hardware', sub: 'movers',
            name: 'Ion Space Thrusters (4x)', emoji: '🌌', cost: 320,
            moverType: 'ion_thruster', flyable: true, spaceGrade: true,
            desc: 'Glowing plasma-ion hover thrusters for high-speed cyber drones and orbital spacecraft!',
            badges: [
                { icon: '✈️', text: 'Flies', tone: 'sky' },
                { icon: '🚀', text: 'Plasma Ion', tone: 'violet' }
            ]
        },

        /* ==================== BATTERIES & POWER (5) ==================== */
        {
            id: 'bat_3v', slot: 'power', dept: 'power_motors', sub: 'batteries',
            name: '3V AA Starter Battery', emoji: '🔋', cost: 0, starter: true,
            volts: 3, isSolar: false,
            desc: 'Gentle 3-Volt kid-safe power pack! Perfect for LED bulbs and mini DC starter racers.',
            badges: [
                { icon: '⚡', text: '3V', tone: 'emerald' },
                { icon: '🆓', text: 'Free', tone: 'sky' }
            ]
        },
        {
            id: 'bat_9v', slot: 'power', dept: 'power_motors', sub: 'batteries',
            name: '9V High-Torque Battery', emoji: '⚡', cost: 60,
            volts: 9, isSolar: false,
            desc: 'Strong 9-Volt brick battery that powers geared rover motors, servos, searchlights, and smart brains!',
            badges: [
                { icon: '⚡', text: '9V', tone: 'amber' }
            ]
        },
        {
            id: 'solar_9v', slot: 'power', dept: 'power_motors', sub: 'batteries',
            name: 'Solar Recharge Panel (9V)', emoji: '☀️', cost: 95,
            volts: 9, isSolar: true,
            desc: 'Clean sunlight-harvesting 9V battery panel! Never runs dry in Eco Gardens or sunny Space orbit.',
            badges: [
                { icon: '⚡', text: '9V', tone: 'amber' },
                { icon: '☀️', text: 'Solar', tone: 'emerald' }
            ]
        },
        {
            id: 'lipo_11v', slot: 'power', dept: 'power_motors', sub: 'batteries',
            name: '11.1V LiPo Flight Battery', emoji: '🚀', cost: 120,
            volts: 11.1, isSolar: false,
            desc: 'High-discharge 3-Cell LiPo flight pack for Quadcopters! Warning: too hot for tiny 3V LEDs or Mini DC motors!',
            badges: [
                { icon: '⚡', text: '11.1V', tone: 'orange' },
                { icon: '✈️', text: 'Flight Pack', tone: 'sky' }
            ]
        },
        {
            id: 'quantum_24v', slot: 'power', dept: 'power_motors', sub: 'batteries',
            name: '24V Quantum Solar Core', emoji: '⚛️', cost: 290,
            volts: 24, isSolar: true,
            desc: 'Ultimate 24-Volt solar-charged power cell for Master-tier Titan bots! Gives maximum toy speed boost!',
            badges: [
                { icon: '⚡', text: '24V', tone: 'violet' },
                { icon: '☀️', text: 'Solar', tone: 'emerald' }
            ]
        },

        /* ==================== MOTORS (7) ==================== */
        {
            id: 'mini_dc', slot: 'motor', dept: 'power_motors', sub: 'motors',
            name: 'Mini DC Motor', emoji: '⚙️', cost: 0, starter: true,
            motorType: 'mini_dc', minVolts: 3, maxVolts: 9,
            desc: 'Zippy little starter motor (3V–9V) for light racers. Burns out if wired to 11.1V+ batteries!',
            badges: [
                { icon: '⚡', text: '3V–9V', tone: 'emerald' },
                { icon: '🆓', text: 'Free', tone: 'sky' }
            ]
        },
        {
            id: 'geared_motor', slot: 'motor', dept: 'power_motors', sub: 'motors',
            name: 'Dual Geared Rover Motors', emoji: '🔧', cost: 85,
            motorType: 'geared', minVolts: 9, maxVolts: 24,
            desc: 'High-torque metal gearbox motors (9V+) built to climb Mars craters and pull heavy loads!',
            badges: [
                { icon: '⚡', text: '9V+', tone: 'amber' },
                { icon: '💪', text: 'High Torque', tone: 'orange' }
            ]
        },
        {
            id: 'servo_motor', slot: 'motor', dept: 'power_motors', sub: 'motors',
            name: 'Precision Servo Motor', emoji: '🦾', cost: 95,
            motorType: 'servo', minVolts: 9, maxVolts: 24,
            desc: 'Angle-controlled 9V+ servo motor designed to open, close, and lift robotic claws accurately!',
            badges: [
                { icon: '⚡', text: '9V+', tone: 'amber' },
                { icon: '🎯', text: 'Precision', tone: 'violet' }
            ]
        },
        {
            id: 'water_jet_motor', slot: 'motor', dept: 'power_motors', sub: 'motors',
            name: 'Waterproof Jet Motor', emoji: '🌊', cost: 105,
            motorType: 'water_jet', minVolts: 9, maxVolts: 24, waterproof: true,
            desc: 'Sealed submersible marine drive (9V+) that spins underwater thrusters without short-circuiting!',
            badges: [
                { icon: '💧', text: 'Waterproof', tone: 'cyan' },
                { icon: '⚡', text: '9V+', tone: 'amber' }
            ]
        },
        {
            id: 'brushless_4x', slot: 'motor', dept: 'power_motors', sub: 'motors',
            name: 'Brushless Drone Motors (4x)', emoji: '💨', cost: 140,
            motorType: 'brushless', minVolts: 11.1, maxVolts: 24, flyable: true,
            desc: 'Four ultra-fast 11.1V+ brushless flight motors that spin quadcopter propellers at 15,000 RPM!',
            badges: [
                { icon: '✈️', text: 'Flies', tone: 'sky' },
                { icon: '⚡', text: '11.1V+', tone: 'orange' }
            ]
        },
        {
            id: 'stepper_drive', slot: 'motor', dept: 'power_motors', sub: 'motors',
            name: 'Heavy Stepper Drive', emoji: '🏭', cost: 190,
            motorType: 'stepper', minVolts: 11.1, maxVolts: 24,
            desc: 'Industrial high-power stepper motor (11.1V+) for heavy tank treads and magnetic factory cranes!',
            badges: [
                { icon: '⚡', text: '11.1V+', tone: 'orange' },
                { icon: '🏋️', text: 'Heavy Drive', tone: 'slate' }
            ]
        },
        {
            id: 'hyper_vector', slot: 'motor', dept: 'power_motors', sub: 'motors',
            name: 'Hyper-Vector Space Motors', emoji: '🌠', cost: 310,
            motorType: 'hyper_vector', minVolts: 11.1, maxVolts: 24, flyable: true, spaceGrade: true,
            desc: 'Next-gen gimbaled aerospace motors (11.1V–24V) for Ion Space Thrusters and Titan Drones!',
            badges: [
                { icon: '✈️', text: 'Flies', tone: 'sky' },
                { icon: '🚀', text: 'Space Drive', tone: 'violet' },
                { icon: '⚡', text: '11.1V+', tone: 'orange' }
            ]
        },

        /* ==================== LIGHTS & OUTPUTS (4) ==================== */
        {
            id: 'led_gold', slot: 'output', dept: 'power_motors', sub: 'outputs',
            name: 'Golden LED Bulb', emoji: '💡', cost: 0, starter: true,
            outputLevel: 1, minVolts: 3, maxVolts: 9,
            desc: 'Cozy warm golden glow bulb (3V–9V). Burns out with electric sparks if wired to 11.1V+!',
            badges: [
                { icon: '⚡', text: '3V–9V', tone: 'emerald' },
                { icon: '🆓', text: 'Free', tone: 'sky' }
            ]
        },
        {
            id: 'rgb_beacon', slot: 'output', dept: 'power_motors', sub: 'outputs',
            name: 'Color RGB Beacon LED', emoji: '🌈', cost: 40,
            outputLevel: 2, minVolts: 3, maxVolts: 11.1,
            desc: '3-bulb Red, Gold & Cyan Rainbow Signal Beacon (3V–11.1V) for color-matching puzzles!',
            badges: [
                { icon: '🌈', text: '3-Color RGB', tone: 'pink' },
                { icon: '⚡', text: '3V–11.1V', tone: 'amber' }
            ]
        },
        {
            id: 'searchlight', slot: 'output', dept: 'power_motors', sub: 'outputs',
            name: 'High-Beam Rescue Searchlight', emoji: '🔦', cost: 85,
            outputLevel: 3, minVolts: 9, maxVolts: 24,
            desc: 'Super-wide 9V+ emergency floodlight! Widens your Glow-Bug spotlight beam by 45% in play mode!',
            badges: [
                { icon: '🔦', text: 'Wide Beam', tone: 'amber' },
                { icon: '⚡', text: '9V+', tone: 'orange' }
            ]
        },
        {
            id: 'holo_laser', slot: 'output', dept: 'power_motors', sub: 'outputs',
            name: 'Holo-Laser & Siren Beacon', emoji: '🚨', cost: 210,
            outputLevel: 4, minVolts: 11.1, maxVolts: 24,
            desc: 'Sci-fi cyan holo-projector & rescue siren (11.1V–24V) for Cyber Neon and Quantum Titan bots!',
            badges: [
                { icon: '🚨', text: 'Holo-Laser', tone: 'cyan' },
                { icon: '⚡', text: '11.1V+', tone: 'violet' }
            ]
        },

        /* ==================== BRAINS & SWITCHES (5) ==================== */
        {
            id: 'toggle_switch', slot: 'brain', dept: 'brains_sensors', sub: 'brains',
            name: 'Simple On/Off Switch', emoji: '🔘', cost: 0, starter: true,
            smartLevel: 0,
            desc: 'Basic manual flip switch for simple cars. Cannot read sensors or stabilize flying drones!',
            badges: [
                { icon: '🆓', text: 'Free', tone: 'emerald' },
                { icon: '🔘', text: 'Manual', tone: 'slate' }
            ]
        },
        {
            id: 'arduino_mini', slot: 'brain', dept: 'brains_sensors', sub: 'brains',
            name: 'Arduino Mini Brain', emoji: '💻', cost: 90,
            smartLevel: 1,
            desc: 'Real programmable robot microcontroller! Reads sensors & unlocks Smart Auto-Sensor Assist in play mode!',
            badges: [
                { icon: '🧠', text: 'Smart Lv.1', tone: 'violet' }
            ]
        },
        {
            id: 'flight_gyro', slot: 'brain', dept: 'brains_sensors', sub: 'brains',
            name: 'Flight Stabilizer Gyro Chip', emoji: '🧭', cost: 120,
            smartLevel: 2,
            desc: '3-Axis balance computer that keeps flying Quadcopters level in the air and reads sensors!',
            badges: [
                { icon: '✈️', text: 'Flight Gyro', tone: 'sky' },
                { icon: '🧠', text: 'Smart Lv.2', tone: 'violet' }
            ]
        },
        {
            id: 'ai_vision', slot: 'brain', dept: 'brains_sensors', sub: 'brains',
            name: 'AI Vision Brain', emoji: '🤖', cost: 230,
            smartLevel: 3,
            desc: 'High-speed neural computer for Volcano Rescue and Cyber Neon autonomous robotics!',
            badges: [
                { icon: '🧠', text: 'Smart Lv.3', tone: 'violet' },
                { icon: '✨', text: 'AI Vision', tone: 'pink' }
            ]
        },
        {
            id: 'quantum_core', slot: 'brain', dept: 'brains_sensors', sub: 'brains',
            name: 'Quantum Core Brain', emoji: '🌌', cost: 360,
            smartLevel: 4,
            desc: 'Master-tier Level 100 Quantum Processor! Stabilizes any vehicle and powers full Auto-Sensor Assist!',
            badges: [
                { icon: '🧠', text: 'Smart Lv.4', tone: 'violet' },
                { icon: '👑', text: 'Quantum', tone: 'amber' }
            ]
        },

        /* ==================== SENSORS (6) ==================== */
        {
            id: 'touch_sensor', slot: 'sensor', dept: 'brains_sensors', sub: 'sensors',
            name: 'Bump Touch Sensor', emoji: '👆', cost: 55,
            sensorType: 'touch',
            desc: 'Tactile micro-switch that lets robotic claws feel the exact moment they grip a cargo cube!',
            badges: [
                { icon: '👆', text: 'Touch Grip', tone: 'amber' }
            ]
        },
        {
            id: 'ir_line_eye', slot: 'sensor', dept: 'brains_sensors', sub: 'sensors',
            name: 'IR Line-Tracker Eye', emoji: '👁️', cost: 70,
            sensorType: 'line',
            desc: 'Infrared optical eye that locks onto glowing floor tracks and guides your robot around corners!',
            badges: [
                { icon: '👁️', text: 'IR Track', tone: 'emerald' }
            ]
        },
        {
            id: 'sonar_eye', slot: 'sensor', dept: 'brains_sensors', sub: 'sensors',
            name: 'Ultrasonic Sonar Eye', emoji: '📡', cost: 80,
            sensorType: 'sonar',
            desc: 'Sends sound wave pings to spot obstacles, buried Mars crystals, and drifting space asteroids!',
            badges: [
                { icon: '📡', text: 'Sonar Ping', tone: 'sky' }
            ]
        },
        {
            id: 'depth_sonar', slot: 'sensor', dept: 'brains_sensors', sub: 'sensors',
            name: 'Waterproof Depth Sonar', emoji: '🐬', cost: 110,
            sensorType: 'depth', waterproof: true,
            desc: 'Sealed marine echo-sounder built for submarines to navigate deep reefs and find ocean pearls!',
            badges: [
                { icon: '💧', text: 'Waterproof', tone: 'cyan' },
                { icon: '📡', text: 'Depth Ping', tone: 'sky' }
            ]
        },
        {
            id: 'thermal_sensor', slot: 'sensor', dept: 'brains_sensors', sub: 'sensors',
            name: 'Thermal Heat Sensor', emoji: '🌡️', cost: 175,
            sensorType: 'thermal',
            desc: 'Infrared heat camera that spots volcano flames through thick smoke for emergency fire-bots!',
            badges: [
                { icon: '🔥', text: 'Heat Cam', tone: 'orange' }
            ]
        },
        {
            id: 'lidar_360', slot: 'sensor', dept: 'brains_sensors', sub: 'sensors',
            name: '360° Laser LiDAR Scanner', emoji: '🎯', cost: 280,
            sensorType: 'lidar', waterproof: true,
            desc: 'Spinning 360-degree laser rangefinder! Works for tracks, oceans, space stations, and Master Arenas!',
            badges: [
                { icon: '🎯', text: '360° LiDAR', tone: 'violet' },
                { icon: '💧', text: 'All-Env', tone: 'cyan' }
            ]
        }
    ];

    /* ----------------------------------------------------------------------
       PAINT COATS (6) & HOOD STICKERS (6 + None)
    ---------------------------------------------------------------------- */
    const PAINT_COATS = [
        { id: 'sky_blue',      name: 'Sky Racer Blue',    hex: '#0EA5E9', accent: '#BAE6FD', cost: 0,  starter: true, desc: 'Classic RoboForge workshop sky blue!' },
        { id: 'lava_red',      name: 'Turbo Rescue Red',  hex: '#EF4444', accent: '#FECACA', cost: 40, desc: 'Bold emergency fire-bot & speedster red!' },
        { id: 'emerald_lime',  name: 'Eco Solar Green',   hex: '#10B981', accent: '#A7F3D0', cost: 40, desc: 'Fresh botanical green for solar explorers!' },
        { id: 'sun_gold',      name: 'Champion Gold',     hex: '#F59E0B', accent: '#FEF08A', cost: 60, desc: 'Shiny trophy gold coat for star engineers!' },
        { id: 'cyber_violet',  name: 'Neon Cyber Purple', hex: '#8B5CF6', accent: '#DDD6FE', cost: 75, desc: 'Futuristic purple plasma paint for cyber bots!' },
        { id: 'cosmic_pink',   name: 'Cosmic Star Pink',  hex: '#EC4899', accent: '#FBCFE8', cost: 75, desc: 'Super-bright galaxy magenta paint!' }
    ];

    const HOOD_STICKERS = [
        { id: 'none',      name: 'No Sticker',    emoji: '',   preview: '🚫', cost: 0,  starter: true, desc: 'Clean minimalist robot hood.' },
        { id: 'googly',    name: 'Googly Eyes',   emoji: '👀', preview: '👀', cost: 25, desc: 'Gives every robot silly, expressive cartoon eyes!' },
        { id: 'star',      name: 'Golden Star',   emoji: '⭐', preview: '⭐', cost: 25, desc: 'A lucky golden star badge on your robot hood!' },
        { id: 'lightning', name: 'Turbo Bolt',    emoji: '⚡', preview: '⚡', cost: 35, desc: 'Electric lightning decal for super-fast bots!' },
        { id: 'flames',    name: 'Rocket Flames', emoji: '🔥', preview: '🔥', cost: 45, desc: 'Blazing hot-rod flames for race & rescue bots!' },
        { id: 'rocket',    name: 'Astro Rocket',  emoji: '🚀', preview: '🚀', cost: 50, desc: 'Space explorer emblem for orbital missions!' },
        { id: 'crown',     name: 'Master Crown',  emoji: '👑', preview: '👑', cost: 60, desc: 'Royal engineer crown for Boss-level champions!' }
    ];

    /* ----------------------------------------------------------------------
       LOOKUP HELPERS & BADGE TONE STYLES
    ---------------------------------------------------------------------- */
    const PARTS_MAP = {};
    PARTS_CATALOG.forEach(p => { PARTS_MAP[p.id] = p; });

    const PAINTS_MAP = {};
    PAINT_COATS.forEach(p => { PAINTS_MAP[p.id] = p; });

    const STICKERS_MAP = {};
    HOOD_STICKERS.forEach(s => { STICKERS_MAP[s.id] = s; });

    const STARTER_PART_IDS = PARTS_CATALOG.filter(p => p.starter).map(p => p.id);

    const BADGE_TONES = {
        emerald: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
        sky:     'bg-sky-100 text-sky-800 border border-sky-200',
        cyan:    'bg-cyan-100 text-cyan-800 border border-cyan-200',
        amber:   'bg-amber-100 text-amber-900 border border-amber-200',
        orange:  'bg-orange-100 text-orange-800 border border-orange-200',
        violet:  'bg-violet-100 text-violet-800 border border-violet-200',
        pink:    'bg-pink-100 text-pink-800 border border-pink-200',
        slate:   'bg-slate-100 text-slate-700 border border-slate-200'
    };

    function getPart(id) {
        return id ? (PARTS_MAP[id] || null) : null;
    }

    function getPartsBySlot(slot) {
        return PARTS_CATALOG.filter(p => p.slot === slot);
    }

    function getPartsBySub(subId) {
        return PARTS_CATALOG.filter(p => p.sub === subId);
    }

    function getPaint(id) {
        return PAINTS_MAP[id] || PAINT_COATS[0];
    }

    function getSticker(id) {
        return STICKERS_MAP[id] || HOOD_STICKERS[0];
    }

    function renderSpecBadgesHtml(part) {
        if (!part || !part.badges || !part.badges.length) return '';
        return part.badges.map(b => {
            const cls = BADGE_TONES[b.tone] || BADGE_TONES.slate;
            return `<span class="spec-pill ${cls}"><span>${b.icon}</span><span>${b.text}</span></span>`;
        }).join('');
    }

    window.RoboForge.Catalog = {
        SLOT_META,
        SLOT_ORDER,
        MARKET_HIERARCHY,
        PARTS_CATALOG,
        PARTS_MAP,
        PAINT_COATS,
        HOOD_STICKERS,
        STARTER_PART_IDS,
        getPart,
        getPartsBySlot,
        getPartsBySub,
        getPaint,
        getSticker,
        renderSpecBadgesHtml
    };
})();