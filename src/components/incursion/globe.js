// The small planet in the corner: a flat picture wrapped around a ball, without any 3D library.
const SIZE = 224;
const RADIUS = 84;

/** The planet's radius as a share of its canvas's width. */
export const GLOBE_RADIUS = RADIUS / SIZE;

const MAP_WIDTH = 512;
const MAP_HEIGHT = 256;

const clamp = (x) => Math.min(1, Math.max(0, x));

// For every pixel inside the ball: which part of the map it shows, how lit it is, and how solid.
// Typed arrays, because all of them are read for every frame.
const measurePixels = () => {
    const at = new Uint32Array(SIZE * SIZE);
    const column = new Float32Array(SIZE * SIZE);
    const row = new Uint32Array(SIZE * SIZE);
    const light = new Float32Array(SIZE * SIZE);
    const alpha = new Uint8ClampedArray(SIZE * SIZE);
    let count = 0;
    for (let y = 0; y < SIZE; y++) {
        for (let x = 0; x < SIZE; x++) {
            const u = (x - SIZE / 2 + 0.5) / RADIUS;
            const v = (y - SIZE / 2 + 0.5) / RADIUS;
            const r = Math.hypot(u, v);
            if (r >= 1.012) continue;
            const inside = r > 0.999 ? 0.999 / r : 1;
            const a = u * inside;
            const b = v * inside;
            const z = Math.sqrt(1 - a * a - b * b);
            at[count] = (y * SIZE + x) * 4;
            column[count] = (Math.atan2(a, z) / (2 * Math.PI) + 0.5) * MAP_WIDTH;
            row[count] = Math.min(MAP_HEIGHT - 1, Math.floor((b * 0.5 + 0.5) * MAP_HEIGHT)) * MAP_WIDTH;
            light[count] = 0.34 + 0.86 * clamp(-a * 0.5 - b * 0.55 + z * 0.68);
            alpha[count] = clamp((1.012 - r) * RADIUS) * 255;
            count++;
        }
    }
    return { count, at, column, row, light, alpha };
};

const loadMap = (src) => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = MAP_WIDTH;
        canvas.height = MAP_HEIGHT;
        const context = canvas.getContext("2d");
        context.drawImage(image, 0, 0, MAP_WIDTH, MAP_HEIGHT);
        resolve(context.getImageData(0, 0, MAP_WIDTH, MAP_HEIGHT).data);
    };
    image.onerror = reject;
    image.src = src;
});

/** Resolves to draw(time, turn, glow): time in seconds, turn in full turns, glow from 0 to 1. */
const createGlobe = async (canvas, src) => {
    const map = await loadMap(src);
    const { count, at, column, row, light, alpha } = measurePixels();
    canvas.width = SIZE;
    canvas.height = SIZE;
    const context = canvas.getContext("2d");
    const image = context.createImageData(SIZE, SIZE);
    const out = image.data;

    const drawChips = (time, glow) => {
        for (let i = 0; i < 12; i++) {
            const life = (time * 0.35 + i * 0.37) % 1;
            const distance = RADIUS * (0.96 + life * 0.3);
            context.save();
            context.globalAlpha = glow * Math.sin(Math.PI * life);
            context.translate(SIZE / 2 + Math.cos(i * 2.4) * distance, SIZE / 2 + Math.sin(i * 2.4) * distance);
            context.rotate(time + i);
            context.fillStyle = i % 3 ? "#d9d5cc" : "#dda032";
            context.beginPath();
            context.moveTo(-4, -3);
            context.lineTo(5, -1);
            context.lineTo(0, 5);
            context.fill();
            context.restore();
        }
    };

    return (time, turn, glow) => {
        const pulse = 0.12 + 0.2 * (0.5 + 0.5 * Math.sin(time * 1.7)) + glow * 0.5;
        const shift = (((turn % 1) + 1) % 1) * MAP_WIDTH;
        for (let i = 0; i < count; i++) {
            const x = column[i] + shift;
            const whole = Math.floor(x);
            const mix = x - whole;
            const p = (row[i] + (whole % MAP_WIDTH)) * 4;
            const q = (row[i] + ((whole + 1) % MAP_WIDTH)) * 4;
            const red = map[p] + (map[q] - map[p]) * mix;
            const green = map[p + 1] + (map[q + 1] - map[p + 1]) * mix;
            const blue = map[p + 2] + (map[q + 2] - map[p + 2]) * mix;
            const gold = clamp((red - blue - 45) / 80) * pulse; // only the gold cracks glow
            const o = at[i];
            out[o] = red * light[i] + gold * 255;
            out[o + 1] = green * light[i] + gold * 175;
            out[o + 2] = blue * light[i] + gold * 50;
            out[o + 3] = alpha[i];
        }
        context.clearRect(0, 0, SIZE, SIZE);
        context.putImageData(image, 0, 0);
        if (glow > 0.01) drawChips(time, glow);
    };
};

export default createGlobe;
