import React, { forwardRef } from "react";

// Elder Futhark letters as strokes around 0,0, about 8 wide and 16 high. Drawn rather than typed,
// because many phones have no font for them.
const LETTERS = {
    R: "M-3 8V-8L3-4L-3 0L3.5 8",
    E: "M-4 8V-8L0-3.5L4-8V8",
    N: "M0-8V8M-3.5-2.5L3.5 2.5",
    G: "M-4-7.5L4 7.5M4-7.5L-4 7.5",
    A: "M-3 8V-8L3.5-4M-3-2.5L3.5 1.5",
    J: "M.2-8L-4-3L.2 2.8M-.2-2.8L4 3L-.2 8",
};
const NAME = [..."RENGARAJ"];
const RUNE_DISTANCE = 82; // from the middle, in a drawing 200 wide

/** The radius of the free space inside the runes, as a share of the seal's width. */
export const SOCKET_RADIUS = 50 / 200;

const CROWN = "M76 117l-5-32 16 13 13-21 13 21 16-13-5 32z";

/** Lights the runes one after another. share goes from 0 (none) to 1 (all, and the crown). */
export const lightRunes = (seal, share) => {
    seal.querySelectorAll(".seal__runes").forEach((drawing) => {
        drawing.querySelectorAll(".seal__rune").forEach((rune, i) => {
            const lit = Math.min(1, Math.max(0, share * NAME.length - i));
            rune.style.setProperty("--lit", lit.toFixed(3));
        });
    });
    seal.classList.toggle("seal--done", share > 0.995);
};

/** Changes the colours below a line, such as the top of a dark footer. y is in pixels from the top of the screen. */
export const splitRunes = (seal, y) => {
    const box = seal.getBoundingClientRect();
    const share = ((y - box.top) / box.height) * 100;
    // A little past both ends, so the glow outside the drawing is not cut off
    seal.style.setProperty("--split", `${Math.min(110, Math.max(-10, share)).toFixed(1)}%`);
};

const Runes = ({ tone }) => (
    <svg className={`seal__runes seal__runes--${tone}`} viewBox="0 0 200 200">
        {NAME.map((letter, i) => {
            const angle = (360 / NAME.length) * i;
            const d = LETTERS[letter];
            return (
                <g className="seal__rune" style={{ "--wait": `${i * 0.35}s` }} transform={`rotate(${angle} 100 100) translate(100 ${100 - RUNE_DISTANCE}) scale(2.1)`} key={angle}>
                    <path className="seal__cut" d={d} />
                    {/* The glow is two wide, see-through strokes: blur filters are slow while scrolling */}
                    <path className="seal__light seal__light--far" pathLength="1" d={d} />
                    <path className="seal__light seal__light--near" pathLength="1" d={d} />
                    <path className="seal__light" pathLength="1" d={d} />
                </g>
            );
        })}
        <path className="seal__crown" d={CROWN} />
        <path className="seal__crown seal__crown--lit" d={CROWN} />
    </svg>
);

/**
 * A circle of runes that spells RENGARAJ, clockwise from the top, around a crown. It is drawn twice,
 * in colours for a light and for a dark page; splitRunes decides where one ends and the other begins.
 */
const RuneSeal = forwardRef((_, ref) => (
    <span ref={ref} className="seal" aria-hidden="true">
        <Runes tone="on-light" />
        <Runes tone="on-dark" />
    </span>
));

export default RuneSeal;
