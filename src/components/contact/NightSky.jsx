import React, { useEffect, useRef } from "react";

const TAU = Math.PI * 2;
const MAX_DENSITY = 1.5; // sharper than this is not visible here, only slower
const WISH_MS = 2500; // how long the shower after a sent message lasts
const STILL_TIME = 22; // the moment drawn for visitors who prefer less motion

// The same "random" number for the same seed, so stars stay put between frames
const random = (seed) => {
    const n = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return n - Math.floor(n);
};

const dot = (ctx, x, y, radius) => {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fill();
};

const drawSky = (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#14160f");
    sky.addColorStop(0.7, "#2b311c");
    sky.addColorStop(1, "#46502a");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
};

const drawStars = (ctx, w, h, time) => {
    ctx.fillStyle = "#f3f8dd";
    for (let i = 0; i < w / 6; i++) {
        const twinkle = 0.7 + 0.3 * Math.sin(time * (1 + random(i) * 2) + i);
        ctx.globalAlpha = (0.25 + 0.6 * random(i + 0.3)) * twinkle;
        dot(ctx, random(i + 9) * w, random(i + 77) * h * 0.8, 0.5 + random(i + 5) * 1.2);
    }
    ctx.globalAlpha = 1;
};

// progress goes from 0 to 1 along the star's path; seed picks the path
const drawShootingStar = (ctx, w, h, progress, seed) => {
    const angle = 0.42 + random(seed) * 0.25;
    const travelled = progress * w * 0.35;
    const x = w * (0.05 + random(seed * 3) * 0.7) + travelled * Math.cos(angle);
    const y = h * (0.03 + random(seed * 7) * 0.3) + travelled * Math.sin(angle);
    const length = 150 * Math.sin(progress * Math.PI);
    const tailX = x - length * Math.cos(angle);
    const tailY = y - length * Math.sin(angle);
    const light = ctx.createLinearGradient(x, y, tailX, tailY);
    light.addColorStop(0, "#fff");
    light.addColorStop(0.25, "#c9dc8b");
    light.addColorStop(1, "rgba(201, 220, 139, 0)");
    ctx.strokeStyle = light;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(tailX, tailY);
    ctx.stroke();
};

const drawShootingStars = (ctx, w, h, time, wish) => {
    for (let k = 0; k < 3; k++) {
        const rounds = time / (3.4 + k * 1.3) + k * 0.37;
        const progress = ((rounds % 1) * (3.4 + k * 1.3)) / 1.1; // flies for 1.1s, then waits
        if (progress < 1) drawShootingStar(ctx, w, h, progress, Math.floor(rounds) + k + 1);
    }
    // wish: 0 to 1 through the shower that follows a sent message
    for (let i = 0; wish < 1 && i < 14; i++) {
        const progress = (wish - i * 0.05) / 0.35;
        if (progress > 0 && progress < 1) drawShootingStar(ctx, w, h, progress, i + 40);
    }
};

const drawHill = (ctx, w, h, color, top) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + 8; x += 8) ctx.lineTo(x, top(x));
    ctx.lineTo(w, h);
    ctx.fill();
};

const drawHouse = (ctx, x, y, time) => {
    const flicker = 0.9 + 0.1 * Math.sin(time * 5) * Math.sin(time * 3.1);
    const glow = ctx.createRadialGradient(x + 4, y - 20, 2, x + 4, y - 20, 95);
    glow.addColorStop(0, `rgba(226, 242, 160, ${0.5 * flicker})`);
    glow.addColorStop(1, "rgba(226, 242, 160, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - 95, y - 120, 200, 200);

    ctx.fillStyle = "#12150b";
    ctx.fillRect(x - 26, y - 34, 52, 40); // walls
    ctx.fillRect(x + 10, y - 66, 8, 24); // chimney
    ctx.beginPath(); // roof
    ctx.moveTo(x - 34, y - 32);
    ctx.lineTo(x, y - 62);
    ctx.lineTo(x + 34, y - 32);
    ctx.fill();
    ctx.fillStyle = "#eaf7ae"; // window
    ctx.fillRect(x - 4, y - 27, 17, 17);
    ctx.fillStyle = "#12150b";
    ctx.fillRect(x + 3.7, y - 27, 1.8, 17);
    ctx.fillRect(x - 4, y - 19.5, 17, 1.8);

    ctx.fillStyle = "#c6cbb0"; // smoke
    for (let i = 0; i < 4; i++) {
        const risen = (time * 0.16 + i / 4) % 1;
        ctx.globalAlpha = 0.28 * (1 - risen);
        dot(ctx, x + 14 + Math.sin(risen * 5 + i) * 6 + risen * 16, y - 70 - risen * 52, 3 + risen * 8);
    }
    ctx.globalAlpha = 1;
};

const draw = (ctx, w, h, time, wish) => {
    const span = Math.min(w, 1300); // keeps the hills from flattening on wide screens
    const far = (x) => h - 118 - 34 * Math.sin((x / span) * 5 + 1) - 14 * Math.sin((x / span) * 11);
    const middle = (x) => h - 62 - 40 * Math.cos((x / span) * 4.2 - 0.9);
    const near = (x) => h - 22 - 16 * Math.sin((x / span) * 6 + 2);
    const houseX = w * (w < 820 ? 0.3 : 0.25);

    drawSky(ctx, w, h);
    drawStars(ctx, w, h, time);
    drawShootingStars(ctx, w, h, time, wish);
    drawHill(ctx, w, h, "#333a1f", far);
    drawHill(ctx, w, h, "#232816", middle);
    drawHouse(ctx, houseX, middle(houseX) + 5, time);
    drawHill(ctx, w, h, "#171a0e", near); // the same color as .contact, which continues below it
};

/**
 * Stars, shooting stars and a house with its light on. Moves only while on screen. Turning wish on
 * sends a shower of shooting stars. Based on Aceternity UI's Shooting Stars and Stars Background.
 */
const NightSky = ({ wish }) => {
    const canvasRef = useRef(null);
    const wishedAt = useRef(-Infinity);

    useEffect(() => {
        if (wish) wishedAt.current = performance.now();
    }, [wish]);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
        let frame = 0;
        let onScreen = false;

        const paint = (now) => {
            const time = calm.matches ? STILL_TIME : now / 1000;
            const wishShare = calm.matches ? 1 : (now - wishedAt.current) / WISH_MS;
            draw(ctx, canvas.clientWidth, canvas.clientHeight, time, wishShare);
        };
        const loop = (now) => {
            paint(now);
            frame = onScreen && !calm.matches ? requestAnimationFrame(loop) : 0;
        };
        const start = () => {
            if (!frame) frame = requestAnimationFrame(loop);
        };

        const sizes = new ResizeObserver(() => {
            const density = Math.min(window.devicePixelRatio, MAX_DENSITY);
            canvas.width = canvas.clientWidth * density;
            canvas.height = canvas.clientHeight * density;
            ctx.setTransform(density, 0, 0, density, 0, 0);
            paint(performance.now());
        });
        const visibility = new IntersectionObserver(([entry]) => {
            onScreen = entry.isIntersecting;
            if (onScreen) start();
        });
        sizes.observe(canvas);
        visibility.observe(canvas);
        calm.addEventListener("change", start);
        return () => {
            cancelAnimationFrame(frame);
            sizes.disconnect();
            visibility.disconnect();
            calm.removeEventListener("change", start);
        };
    }, []);

    return <canvas ref={canvasRef} className="contact__sky" aria-hidden="true" />;
};

export default NightSky;
