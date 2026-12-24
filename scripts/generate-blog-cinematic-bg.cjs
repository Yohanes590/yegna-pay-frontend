const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

const W = 2400;
const H = 1350;
const HORIZON = Math.round(H * 0.62);

function clamp(value, min = 0, max = 255) {
    return Math.max(min, Math.min(max, value));
}

function lerp(a, b, t) {
    return a + (b - a) * t;
}

function hash(n) {
    const x = Math.sin(n * 127.1) * 43758.5453;
    return x - Math.floor(x);
}

function createBuffer() {
    return Buffer.alloc(W * H * 4);
}

function idx(x, y) {
    return (y * W + x) * 4;
}

function blend(buf, x, y, r, g, b, a) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return;
    const i = idx(x, y);
    const srcA = clamp(a) / 255;
    const dstA = buf[i + 3] / 255;
    const outA = srcA + dstA * (1 - srcA);
    if (outA <= 0) return;
    buf[i] = Math.round((r * srcA + buf[i] * dstA * (1 - srcA)) / outA);
    buf[i + 1] = Math.round((g * srcA + buf[i + 1] * dstA * (1 - srcA)) / outA);
    buf[i + 2] = Math.round((b * srcA + buf[i + 2] * dstA * (1 - srcA)) / outA);
    buf[i + 3] = Math.round(outA * 255);
}

function fillSky(buf) {
    for (let y = 0; y < H; y += 1) {
        const t = y / H;
        for (let x = 0; x < W; x += 1) {
            const nx = x / W;
            const horizon = Math.exp(-Math.pow((y - HORIZON) / 210, 2));
            const moon = Math.exp(-Math.hypot((nx - 0.78) * 2.1, (y / H - 0.18) * 2.6) * 3.4);
            const i = idx(x, y);
            buf[i] = clamp(lerp(1, 7, t) + horizon * 8 + moon * 18);
            buf[i + 1] = clamp(lerp(4, 22, t) + horizon * 38 + moon * 28);
            buf[i + 2] = clamp(lerp(10, 20, t) + horizon * 24 + moon * 22);
            buf[i + 3] = 255;
        }
    }
}

function addStars(buf) {
    for (let i = 0; i < 280; i += 1) {
        const x = Math.floor(hash(i + 3) * W);
        const y = Math.floor(hash(i + 19) * HORIZON * 0.55);
        blend(buf, x, y, 220, 236, 230, 30 + hash(i + 41) * 80);
    }
}

function addGlow(buf, cx, cy, radius, r, g, b, strength) {
    const minX = Math.max(0, Math.floor(cx - radius));
    const maxX = Math.min(W - 1, Math.ceil(cx + radius));
    const minY = Math.max(0, Math.floor(cy - radius));
    const maxY = Math.min(H - 1, Math.ceil(cy + radius));
    for (let y = minY; y <= maxY; y += 1) {
        for (let x = minX; x <= maxX; x += 1) {
            const d = Math.hypot(x - cx, y - cy) / radius;
            if (d >= 1) continue;
            blend(buf, x, y, r, g, b, Math.pow(1 - d, 2.4) * strength);
        }
    }
}

function drawSkyline(buf, options) {
    const { seedOffset, baseY, minH, maxH, minW, maxW, alpha, windowAlpha, blurWindows } = options;
    let x = -80;
    let seed = seedOffset;
    while (x < W + 80) {
        seed += 1;
        const width = minW + Math.floor(hash(seed) * (maxW - minW));
        const height = minH + Math.floor(hash(seed + 4) * (maxH - minH));
        const top = baseY - height;
        const tone = 5 + Math.floor(hash(seed + 8) * 8);
        for (let yy = top; yy < Math.min(H, baseY + 40); yy += 1) {
            for (let xx = x; xx < x + width; xx += 1) {
                blend(buf, xx, yy, tone, tone + 5, tone + 8, alpha);
            }
        }

        const cols = Math.max(2, Math.floor((width - 12) / 13));
        const rows = Math.max(3, Math.floor((height - 16) / 15));
        for (let row = 0; row < rows; row += 1) {
            for (let col = 0; col < cols; col += 1) {
                if (hash(seed * 13 + row * 7 + col) < 0.58) continue;
                const wx = x + 7 + col * 12;
                const wy = top + 10 + row * 14;
                const warm = hash(seed + row * 3 + col) > 0.78;
                const r = warm ? 255 : 110;
                const g = warm ? 188 : 232;
                const b = warm ? 118 : 196;
                const size = blurWindows ? 3 : 2;
                for (let oy = 0; oy < size + 2; oy += 1) {
                    for (let ox = 0; ox < size; ox += 1) {
                        blend(buf, wx + ox, wy + oy, r, g, b, windowAlpha);
                    }
                }
            }
        }
        x += width + 4 + Math.floor(hash(seed + 9) * 16);
    }
}

function addStreet(buf) {
    for (let y = HORIZON + 18; y < H; y += 1) {
        const t = (y - HORIZON) / (H - HORIZON);
        for (let x = 0; x < W; x += 1) {
            const ripple = Math.sin(x * 0.035 + y * 0.02) * 6;
            blend(buf, x, y, 3, 12 + ripple, 14, 70 + t * 120);
        }
    }
}

function addReflections(buf) {
    for (let i = 0; i < 90; i += 1) {
        const x = Math.floor(hash(i + 300) * W);
        const warm = hash(i + 17) > 0.7;
        const r = warm ? 255 : 80;
        const g = warm ? 190 : 220;
        const b = warm ? 120 : 190;
        const height = 70 + hash(i + 9) * 180;
        for (let y = 0; y < height; y += 1) {
            const fade = 1 - y / height;
            const wobble = Math.sin(y * 0.18 + i) * 2;
            blend(buf, x + wobble, HORIZON + 28 + y, r, g, b, 34 * fade);
            blend(buf, x + wobble + 1, HORIZON + 28 + y, r, g, b, 18 * fade);
        }
    }
}

function addFog(buf) {
    for (let y = 0; y < H; y += 1) {
        const band = Math.exp(-Math.pow((y - HORIZON + 10) / 120, 2));
        const low = Math.max(0, (y - HORIZON) / (H - HORIZON));
        for (let x = 0; x < W; x += 1) {
            const n = hash(x * 0.07 + y * 0.11) * 0.35 + 0.65;
            blend(buf, x, y, 18, 42, 40, band * 55 * n);
            blend(buf, x, y, 6, 16, 18, low * 40);
        }
    }
}

function addRain(buf) {
    for (let i = 0; i < 1800; i += 1) {
        const x = Math.floor(hash(i + 80) * W);
        const y = Math.floor(hash(i + 180) * H);
        const length = 12 + Math.floor(hash(i + 280) * 22);
        for (let k = 0; k < length; k += 1) {
            blend(buf, x + Math.floor(k * 0.28), y + k, 190, 226, 214, 14);
        }
    }
}

function addGrainAndVignette(buf) {
    for (let y = 0; y < H; y += 1) {
        for (let x = 0; x < W; x += 1) {
            const i = idx(x, y);
            const grain = (hash(x * 12.2 + y * 78.1) - 0.5) * 16;
            const nx = (x / W) * 2 - 1;
            const ny = (y / H) * 2 - 1;
            const vignette = Math.min(1, Math.hypot(nx * 0.88, ny * 1.08));
            const shade = 1 - Math.pow(vignette, 1.55) * 0.62;
            buf[i] = clamp(buf[i] * shade + grain);
            buf[i + 1] = clamp(buf[i + 1] * shade + grain);
            buf[i + 2] = clamp(buf[i + 2] * shade + grain);
        }
    }
}

async function toSharp(buf) {
    return sharp(buf, { raw: { width: W, height: H, channels: 4 } });
}

async function main() {
    const sky = createBuffer();
    fillSky(sky);
    addStars(sky);
    addGlow(sky, W * 0.5, HORIZON - 20, 640, 16, 185, 129, 78);
    addGlow(sky, W * 0.78, H * 0.18, 180, 180, 220, 200, 36);

    const far = createBuffer();
    drawSkyline(far, {
        seedOffset: 20,
        baseY: HORIZON - 8,
        minH: 70,
        maxH: 210,
        minW: 50,
        maxW: 140,
        alpha: 150,
        windowAlpha: 70,
        blurWindows: true,
    });

    const near = createBuffer();
    drawSkyline(near, {
        seedOffset: 80,
        baseY: HORIZON + 16,
        minH: 150,
        maxH: 360,
        minW: 70,
        maxW: 170,
        alpha: 220,
        windowAlpha: 150,
        blurWindows: false,
    });
    addStreet(near);
    addReflections(near);

    const atmosphere = createBuffer();
    addFog(atmosphere);
    addGlow(atmosphere, W * 0.22, H * 0.28, 220, 52, 211, 153, 34);
    addGlow(atmosphere, W * 0.7, H * 0.34, 260, 45, 212, 191, 30);
    addGlow(atmosphere, W * 0.12, H * 0.82, 280, 16, 185, 129, 26);
    addRain(atmosphere);

    const skyPng = await (await toSharp(sky)).png().toBuffer();
    const farPng = await (await toSharp(far)).blur(5.5).png().toBuffer();
    const nearPng = await (await toSharp(near)).blur(0.6).png().toBuffer();
    const airPng = await (await toSharp(atmosphere)).blur(1.2).png().toBuffer();

    const composed = await sharp(skyPng)
        .composite([
            { input: farPng, blend: "over" },
            { input: nearPng, blend: "over" },
            { input: airPng, blend: "over" },
        ])
        .png()
        .toBuffer();

    const bloom = await sharp(composed).blur(18).modulate({ brightness: 1.15 }).png().toBuffer();
    const graded = createBuffer();
    const raw = await sharp(composed)
        .composite([{ input: bloom, blend: "screen" }])
        .raw()
        .toBuffer();
    raw.copy(graded);
    addGrainAndVignette(graded);

    const outDir = path.join(__dirname, "..", "public", "blog");
    fs.mkdirSync(outDir, { recursive: true });
    const webpFile = path.join(outDir, "cinematic-bg.webp");
    const jpgFile = path.join(outDir, "cinematic-bg.jpg");

    const image = sharp(graded, { raw: { width: W, height: H, channels: 4 } }).modulate({
        brightness: 0.94,
        saturation: 1.12,
    });

    await image.clone().webp({ quality: 80 }).toFile(webpFile);
    await image.clone().jpeg({ quality: 86 }).toFile(jpgFile);
    console.log(webpFile);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
