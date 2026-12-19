import { useEffect, useRef } from 'react';

const W = 400;
const H = 560;
const SPEED = 6.2; // dance speed (beats per second ~ SPEED/2π)
const SPIN_EVERY = 9; // seconds between automatic spins (click Santa to spin anytime)
const SPIN_TIME = 1.6;
const DENSITY = 0.7; // more = more dots
const DOT_MIN = 0.5;
const DOT_MAX = 1.3; // dot size (smaller = finer glitter)

const FUR = ['#ffffff', '#f2eefa', '#e2daf2', '#cfc4e6'];
const REDS = [
    [0, '#6e0810'],
    [0.35, '#cf1620'],
    [0.65, '#ee2a30'],
    [1, '#7a0a12'],
];

const rnd = (a, b) => a + Math.random() * (b - a);

const lin = (g, x0, y0, x1, y1, st) => {
    const k = g.createLinearGradient(x0, y0, x1, y1);
    st.forEach(([o, c]) => k.addColorStop(o, c));
    return k;
};

const rad = (g, x, y, r1, st, x2 = x, y2 = y) => {
    const k = g.createRadialGradient(x, y, 1, x2, y2, r1);
    st.forEach(([o, c]) => k.addColorStop(o, c));
    return k;
};

const rr = (g, x, y, w, h, r) => {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
};

const ell = (g, x, y, rx, ry, rot = 0) => {
    g.beginPath();
    g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
};

function fur(g, x1, y1, x2, y2, r, n) {
    for (let i = 0; i < n; i++) {
        const t = n > 1 ? i / (n - 1) : 0;
        g.fillStyle = FUR[(Math.random() * 4) | 0];
        g.beginPath();
        g.arc(
            x1 + (x2 - x1) * t + rnd(-r * 0.4, r * 0.4),
            y1 + (y2 - y1) * t + rnd(-r * 0.4, r * 0.4),
            r * rnd(0.7, 1.15),
            0,
            7
        );
        g.fill();
    }
}

function furBlob(g, cx, cy, R, n) {
    for (let i = 0; i < n; i++) {
        const a = rnd(0, 6.28);
        const d = Math.sqrt(Math.random()) * R;
        g.fillStyle = FUR[(Math.random() * 4) | 0];
        g.beginPath();
        g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, rnd(4, 8), 0, 7);
        g.fill();
    }
}

const mirror = (g, fn) => {
    g.save();
    g.translate(W, 0);
    g.scale(-1, 1);
    fn(g);
    g.restore();
};

const thigh = (g) => {
    g.fillStyle = lin(g, 148, 0, 204, 0, REDS);
    rr(g, 148, 364, 56, 84, 18);
    g.fill();
    g.strokeStyle = 'rgba(60,0,8,.45)';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(164, 392);
    g.quadraticCurveTo(170, 414, 164, 436);
    g.stroke();
};

const shin = (g) => {
    g.fillStyle = lin(g, 152, 0, 200, 0, REDS);
    rr(g, 152, 430, 48, 66, 14);
    g.fill();
    // fur cuff
    g.fillStyle = '#f4f0fb';
    rr(g, 146, 486, 60, 22, 10);
    g.fill();
    fur(g, 148, 490, 204, 490, 8, 10);
    fur(g, 148, 503, 204, 503, 7, 10);
    // boot (toe outward)
    g.fillStyle = lin(g, 0, 505, 0, 548, [
        [0, '#8a5ad8'],
        [0.55, '#4a2a8a'],
        [1, '#2a1458'],
    ]);
    g.beginPath();
    g.moveTo(152, 505);
    g.lineTo(204, 505);
    g.lineTo(206, 530);
    g.quadraticCurveTo(160, 536, 112, 542);
    g.quadraticCurveTo(96, 540, 100, 524);
    g.quadraticCurveTo(112, 512, 152, 510);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(200,160,255,.4)';
    ell(g, 168, 516, 16, 5);
    g.fill();
};

const torso = (g) => {
    g.fillStyle = lin(g, 112, 0, 288, 0, REDS);
    g.beginPath();
    g.moveTo(134, 228);
    g.quadraticCurveTo(200, 214, 266, 228);
    g.quadraticCurveTo(300, 300, 284, 378);
    g.lineTo(116, 378);
    g.quadraticCurveTo(100, 300, 134, 228);
    g.fill();
    g.strokeStyle = 'rgba(50,0,8,.35)';
    g.lineWidth = 3;
    [
        [146, 262, 136, 340],
        [254, 262, 266, 340],
        [166, 292, 158, 346],
        [236, 292, 246, 346],
    ].forEach(([a, b, c, d]) => {
        g.beginPath();
        g.moveTo(a, b);
        g.quadraticCurveTo((a + c) / 2 + 8, (b + d) / 2, c, d);
        g.stroke();
    });
    g.fillStyle = 'rgba(255,130,110,.28)';
    ell(g, 160, 296, 18, 44, 0.1);
    g.fill();
    g.fillStyle = '#f6f2fc';
    rr(g, 186, 228, 28, 152, 10);
    g.fill();
    fur(g, 193, 230, 193, 378, 8, 22);
    fur(g, 207, 230, 207, 378, 8, 22);
    g.fillStyle = '#f4f0fb';
    rr(g, 108, 364, 184, 26, 12);
    g.fill();
    fur(g, 110, 372, 290, 372, 9, 26);
    fur(g, 110, 386, 290, 386, 8, 26);
    g.fillStyle = lin(g, 0, 320, 0, 356, [
        [0, '#2a2a2e'],
        [0.5, '#0c0c10'],
        [1, '#000'],
    ]);
    rr(g, 114, 320, 172, 34, 4);
    g.fill();
    g.fillStyle = lin(g, 172, 0, 228, 0, [
        [0, '#8a5a0a'],
        [0.3, '#ffe27a'],
        [0.6, '#d9a020'],
        [1, '#7a4e08'],
    ]);
    rr(g, 172, 313, 56, 46, 7);
    g.fill();
    g.fillStyle = '#0a0a0e';
    rr(g, 187, 326, 26, 20, 3);
    g.fill();
};

const upperArm = (g) => {
    g.fillStyle = lin(g, 0, 230, 0, 284, [
        [0, '#ee2a30'],
        [0.5, '#c4141d'],
        [1, '#6e0810'],
    ]);
    rr(g, 86, 230, 80, 52, 22);
    g.fill();
    g.strokeStyle = 'rgba(60,0,8,.4)';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(128, 238);
    g.quadraticCurveTo(120, 256, 128, 276);
    g.stroke();
    g.fillStyle = 'rgba(255,140,120,.25)';
    ell(g, 120, 244, 18, 6);
    g.fill();
};

const foreArm = (g) => {
    g.fillStyle = lin(g, 0, 232, 0, 282, [
        [0, '#ee2a30'],
        [0.5, '#c4141d'],
        [1, '#6e0810'],
    ]);
    rr(g, 50, 233, 58, 46, 18);
    g.fill();
    g.fillStyle = '#f4f0fb';
    rr(g, 40, 228, 20, 56, 9);
    g.fill();
    fur(g, 50, 230, 50, 284, 8, 9);
    g.fillStyle = rad(
        g,
        24,
        250,
        34,
        [
            [0, '#ffffff'],
            [0.65, '#ddd3f0'],
            [1, '#a58ee0'],
        ],
        20,
        248
    );
    ell(g, 28, 257, 29, 27);
    g.fill();
    ell(g, 20, 230, 11, 17, -0.5);
    g.fill();
    g.strokeStyle = 'rgba(120,100,180,.5)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(32, 246);
    g.quadraticCurveTo(40, 258, 34, 270);
    g.stroke();
};

const head = (g) => {
    // face
    g.fillStyle = rad(
        g,
        200,
        175,
        78,
        [
            [0, '#ffe0b0'],
            [0.55, '#f0b070'],
            [1, '#c07a42'],
        ],
        192,
        162
    );
    ell(g, 200, 168, 56, 52);
    g.fill();
    g.fillStyle = rad(g, 156, 186, 26, [
        [0, 'rgba(255,90,70,.7)'],
        [1, 'rgba(255,90,70,0)'],
    ]);
    ell(g, 156, 186, 26, 18);
    g.fill();
    g.fillStyle = rad(g, 244, 186, 26, [
        [0, 'rgba(255,90,70,.7)'],
        [1, 'rgba(255,90,70,0)'],
    ]);
    ell(g, 244, 186, 26, 18);
    g.fill();
    // beard
    g.fillStyle = rad(
        g,
        200,
        215,
        100,
        [
            [0, '#ffffff'],
            [0.65, '#ebe5f5'],
            [1, '#b5a6d6'],
        ],
        200,
        235
    );
    g.beginPath();
    g.moveTo(140, 188);
    g.quadraticCurveTo(124, 254, 166, 284);
    g.quadraticCurveTo(200, 304, 234, 284);
    g.quadraticCurveTo(276, 254, 260, 188);
    g.quadraticCurveTo(238, 218, 200, 218);
    g.quadraticCurveTo(162, 218, 140, 188);
    g.fill();
    furBlob(g, 200, 256, 42, 80);
    fur(g, 144, 196, 164, 268, 7, 12);
    fur(g, 256, 196, 236, 268, 7, 12);
    // open smiling mouth
    g.fillStyle = '#7a0c14';
    g.beginPath();
    g.moveTo(180, 224);
    g.quadraticCurveTo(200, 222, 220, 224);
    g.quadraticCurveTo(216, 252, 200, 252);
    g.quadraticCurveTo(184, 252, 180, 224);
    g.fill();
    g.fillStyle = '#ff6a74';
    ell(g, 200, 246, 10, 5);
    g.fill();
    // moustache
    g.fillStyle = rad(g, 176, 206, 34, [
        [0, '#fff'],
        [1, '#d6cceb'],
    ]);
    ell(g, 172, 208, 34, 14, 0.4);
    g.fill();
    g.fillStyle = rad(g, 224, 206, 34, [
        [0, '#fff'],
        [1, '#d6cceb'],
    ]);
    ell(g, 228, 208, 34, 14, -0.4);
    g.fill();
    fur(g, 142, 216, 196, 204, 6, 12);
    fur(g, 258, 216, 204, 204, 6, 12);
    // nose
    g.fillStyle = rad(g, 196, 188, 16, [
        [0, '#ffb49e'],
        [1, '#e0705a'],
    ]);
    ell(g, 200, 192, 14, 12);
    g.fill();
    // happy eyes
    [-1, 1].forEach((s) => {
        const ex = 200 + s * 25;
        g.strokeStyle = '#3a1c08';
        g.lineWidth = 5.5;
        g.lineCap = 'round';
        g.beginPath();
        g.arc(ex, 166, 10, Math.PI * 1.12, Math.PI * 1.88);
        g.stroke();
        g.fillStyle = '#fff';
        g.beginPath();
        g.arc(ex - 3, 163, 1.8, 0, 7);
        g.fill();
        g.fillStyle = '#f2eefa';
        ell(g, ex + s * 2, 146, 17, 7, s * -0.3);
        g.fill();
        fur(g, ex - 14, 150, ex + 16, 144, 4, 7);
    });
    // hat (bent to the right)
    g.fillStyle = lin(g, 136, 36, 310, 134, [
        [0, '#ff3e3e'],
        [0.5, '#c4141d'],
        [1, '#6e0810'],
    ]);
    g.beginPath();
    g.moveTo(132, 134);
    g.quadraticCurveTo(138, 24, 238, 38);
    g.quadraticCurveTo(318, 50, 326, 124);
    g.quadraticCurveTo(266, 92, 268, 136);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(50,0,8,.35)';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(190, 58);
    g.quadraticCurveTo(222, 90, 232, 128);
    g.stroke();
    g.fillStyle = '#f4f0fb';
    ell(g, 198, 134, 72, 20);
    g.fill();
    fur(g, 130, 134, 268, 134, 10, 24);
    fur(g, 134, 125, 266, 125, 9, 24);
    fur(g, 136, 145, 262, 145, 9, 24);
    furBlob(g, 324, 130, 25, 80);
};

const PARTS = [
    { n: 'thighL', pv: [176, 372], par: 'torso', draw: thigh },
    { n: 'shinL', pv: [176, 440], par: 'thighL', draw: shin },
    { n: 'thighR', pv: [224, 372], par: 'torso', draw: (g) => mirror(g, thigh) },
    { n: 'shinR', pv: [224, 440], par: 'thighR', draw: (g) => mirror(g, shin) },
    { n: 'torso', pv: [200, 372], par: null, draw: torso },
    { n: 'upArmL', pv: [152, 256], par: 'torso', draw: upperArm },
    { n: 'upArmR', pv: [248, 256], par: 'torso', draw: (g) => mirror(g, upperArm) },
    { n: 'foArmL', pv: [96, 256], par: 'upArmL', draw: foreArm },
    { n: 'foArmR', pv: [304, 256], par: 'upArmR', draw: (g) => mirror(g, foreArm) },
    { n: 'head', pv: [200, 250], par: 'torso', draw: head },
];

const rot = (a, px, py) => {
    const c = Math.cos(a);
    const s = Math.sin(a);
    return [c, s, -s, c, px - px * c + py * s, py - px * s - py * c];
};

const mul = (P, R) => [
    P[0] * R[0] + P[2] * R[1],
    P[1] * R[0] + P[3] * R[1],
    P[0] * R[2] + P[2] * R[3],
    P[1] * R[2] + P[3] * R[3],
    P[0] * R[4] + P[2] * R[5] + P[4],
    P[1] * R[4] + P[3] * R[5] + P[5],
];

const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const pos = (v) => Math.max(0, v);

/**
 * Interactive Bhangra Glitter Santa canvas component.
 * Renders a glitter-particle Santa performing Bhangra choreography with automatic
 * and click-triggered 360° spins, plus floating purple/gold/white stardust.
 */
const ThreeDottedSanta = () => {
    const wrapRef = useRef(null);
    const canvasRef = useRef(null);
    const spinTriggerRef = useRef(null);

    useEffect(() => {
        const cv = canvasRef.current;
        const wrap = wrapRef.current;
        if (!cv || !wrap) return;

        const ctx = cv.getContext('2d');
        if (!ctx) return;

        // Build glitter particles per articulated body part
        const DATA = PARTS.map((p) => {
            const c = document.createElement('canvas');
            c.width = W;
            c.height = H;
            const g = c.getContext('2d', { willReadFrequently: true });
            p.draw(g);
            return g.getImageData(0, 0, W, H).data;
        });

        const parts = [];
        const byName = {};
        PARTS.forEach((p, pi) => {
            const d = DATA[pi];
            const pts = [];
            for (let y = 0; y < H; y++) {
                for (let x = 0; x < W; x++) {
                    const i = (y * W + x) * 4;
                    if (d[i + 3] < 150 || Math.random() > DENSITY) continue;
                    let hidden = false;
                    for (let q = pi + 1; q < DATA.length; q++) {
                        if (PARTS[q].n === 'torso' && p.n.startsWith('thigh')) continue;
                        if (DATA[q][i + 3] > 150) {
                            hidden = true;
                            break;
                        }
                    }
                    if (hidden) continue;
                    let r = d[i];
                    let gr = d[i + 1];
                    let b = d[i + 2];
                    const k = rnd(0.7, 1.3);
                    if (r > 200 && gr > 200 && b > 200 && Math.random() < 0.45) {
                        r = 190;
                        gr = 160;
                        b = 235;
                    }
                    r = Math.min(255, r * k);
                    gr = Math.min(255, gr * k);
                    b = Math.min(255, b * k);
                    let c = `rgb(${r | 0},${gr | 0},${b | 0})`;
                    if (r > 150 && gr < 70 && Math.random() < 0.05) c = '#ffb030'; // golden sparks on red
                    pts.push({
                        x: x + rnd(-0.5, 0.5),
                        y: y + rnd(-0.5, 0.5),
                        c,
                        s: rnd(DOT_MIN, DOT_MAX),
                        z: rnd(-26, 26),
                        tw: rnd(0, 6.28),
                        tr: rnd(1, 5),
                        sp: Math.random() < 0.5 ? '#ffffff' : '#ffd96a',
                    });
                }
            }
            const partObj = { n: p.n, pv: p.pv, par: p.par, pts };
            parts.push(partObj);
            byName[p.n] = partObj;
        });

        // Ambient dust (purple / gold / white) floating around Santa
        const dust = [];
        for (let i = 0; i < 650; i++) {
            const a = rnd(0, 6.28);
            const r = Math.pow(Math.random(), 0.6) * 300;
            dust.push({
                x: 200 + Math.cos(a) * r,
                y: 290 + Math.sin(a) * r * 1.05,
                vx: rnd(-0.2, 0.2),
                vy: rnd(-0.35, 0.1),
                c: ['#7b3fe0', '#a066ff', '#5a2aa8', '#ffc84a', '#ffffff', '#c4141d'][
                    (Math.random() * 6) | 0
                ],
                s: rnd(0.5, 2.1),
                tw: rnd(0, 6.28),
                tr: rnd(1, 4),
            });
        }

        // Ground glitter pool
        const ground = [];
        for (let i = 0; i < 1200; i++) {
            const a = rnd(0, 6.28);
            const r = Math.sqrt(Math.random());
            ground.push({
                x: 200 + Math.cos(a) * r * 190,
                y: 548 + Math.sin(a) * r * 20,
                c: ['#7a4ac8', '#c4141d', '#fff', '#ffd24a', '#4a2a8a'][i % 5],
                s: rnd(0.5, 1.3),
                tw: rnd(0, 6.28),
                tr: rnd(1, 5),
            });
        }

        let cw = 0;
        let ch = 0;
        let sc = 1;
        let dotScale = 1;

        const resize = () => {
            const d = Math.min(window.devicePixelRatio || 1, 2);
            cw = cv.clientWidth || wrap.clientWidth || 200;
            ch = cv.clientHeight || wrap.clientHeight || 320;
            cv.width = Math.max(1, Math.floor(cw * d));
            cv.height = Math.max(1, Math.floor(ch * d));
            ctx.setTransform(d, 0, 0, d, 0, 0);
            sc = Math.min(cw / (W + 76), ch / (H + 36));
            dotScale = Math.max(sc, 0.66);
        };

        resize();
        window.addEventListener('resize', resize);

        let ro = null;
        if (typeof ResizeObserver !== 'undefined') {
            ro = new ResizeObserver(resize);
            ro.observe(wrap);
        }

        let spinStart = -1;
        let lastSpin = 0;
        spinTriggerRef.current = () => {
            spinStart = performance.now() / 1000;
        };

        let rafId = 0;
        const frame = (now) => {
            const t = now / 1000;
            const b = t * SPEED;
            if (spinStart < 0 && t - lastSpin > SPIN_EVERY) spinStart = t;
            let phi = 0;
            if (spinStart >= 0) {
                const k = (t - spinStart) / SPIN_TIME;
                if (k >= 1) {
                    spinStart = -1;
                    lastSpin = t;
                } else {
                    phi = ease(k) * Math.PI * 2;
                }
            }
            const cp = Math.cos(phi);
            const sp = Math.sin(phi);

            // Bhangra choreography
            const A = Math.sin(b);
            const A2 = Math.sin(b * 2);
            const shim = Math.sin(b * 4);
            const liftL = pos(A);
            const liftR = pos(-A);
            const bounce = -Math.abs(Math.sin(b)) * 24 - (spinStart >= 0 ? 10 : 0);
            const ang = {
                torso: 0.1 * A + 0.03 * shim,
                head: -0.16 * A + 0.07 * Math.sin(b * 2 + 1),
                upArmL: 0.5 + 0.62 * A,
                upArmR: -(0.5 - 0.62 * A),
                foArmL: 0.3 + 0.35 * A2,
                foArmR: -(0.3 + 0.35 * Math.sin(b * 2 + Math.PI)),
                thighL: 1.0 * liftL,
                thighR: -1.0 * liftR,
                shinL: -1.1 * liftL,
                shinR: 1.1 * liftR,
            };

            const M = {};
            const rootTilt = rot(0.05 * Math.sin(b + 0.4), 200, 540);
            rootTilt[5] += bounce;

            const world = (n) => {
                if (M[n]) return M[n];
                const p = byName[n];
                M[n] = mul(p.par ? world(p.par) : rootTilt, rot(ang[n] || 0, p.pv[0], p.pv[1]));
                return M[n];
            };
            parts.forEach((p) => world(p.n));

            const offX = (cw - W * sc) / 2;
            const offY = (ch - H * sc) / 2 + 4;

            ctx.clearRect(0, 0, cw, ch);

            for (const d of dust) {
                d.x += d.vx;
                d.y += d.vy;
                if (d.y < -40) d.y = 600;
                if (d.x < -80) d.x = 480;
                if (d.x > 480) d.x = -80;
                const sx = 200 + (d.x - 200) * cp;
                ctx.fillStyle = Math.sin(t * d.tr + d.tw) > 0.7 ? '#fff' : d.c;
                ctx.fillRect(offX + sx * sc, offY + d.y * sc, d.s * dotScale, d.s * dotScale);
            }

            for (const p of ground) {
                const sx = 200 + (p.x - 200) * cp;
                ctx.fillStyle = Math.sin(t * p.tr + p.tw) > 0.8 ? '#fff' : p.c;
                ctx.fillRect(
                    offX + sx * sc,
                    offY + (p.y + Math.sin(t * 3 + p.tw)) * sc,
                    p.s * dotScale,
                    p.s * dotScale
                );
            }

            for (const part of parts) {
                const m = M[part.n];
                for (const p of part.pts) {
                    const x = m[0] * p.x + m[2] * p.y + m[4];
                    const y = m[1] * p.x + m[3] * p.y + m[5];
                    const sx = 200 + (x - 200) * cp + p.z * sp;
                    ctx.fillStyle = Math.sin(t * p.tr + p.tw) > 0.965 ? p.sp : p.c;
                    const s = p.s * dotScale;
                    ctx.fillRect(offX + sx * sc, offY + y * sc, s, s);
                }
            }

            rafId = requestAnimationFrame(frame);
        };

        rafId = requestAnimationFrame(frame);

        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener('resize', resize);
            if (ro) ro.disconnect();
            spinTriggerRef.current = null;
        };
    }, []);

    return (
        <div
            ref={wrapRef}
            onClick={() => spinTriggerRef.current && spinTriggerRef.current()}
            title="Click to spin!"
            className="relative w-full h-full cursor-pointer select-none"
            style={{ filter: 'drop-shadow(0 0 30px rgba(140,70,220,.35))' }}
        >
            <canvas ref={canvasRef} className="w-full h-full block" />
        </div>
    );
};

export default ThreeDottedSanta;
