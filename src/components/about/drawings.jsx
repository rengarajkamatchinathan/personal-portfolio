import React from "react";

// Icons on the desktop, drawn on an 80 by 80 grid. The names match "icon" in data/about.js.
const drawings = {
    folder: (
        <>
            <path d="M8 22c0-4 2-6 6-6h18l7 8h27c4 0 6 2 6 6v32c0 4-2 6-6 6H14c-4 0-6-2-6-6z" fill="#7d9a2b" />
            <path d="M8 34h64v28c0 4-2 6-6 6H14c-4 0-6-2-6-6z" fill="#f1f8d8" stroke="#7d9a2b" strokeWidth="1.5" />
        </>
    ),
    controller: (
        <>
            <path d="M24 24h32c12 0 18 12 20 26 1 10-3 14-8 14-7 0-9-7-14-12H26c-5 5-7 12-14 12-5 0-9-4-8-14 2-14 8-26 20-26z" fill="#c9dc8b" stroke="#64791f" strokeWidth="1.5" />
            <path d="M20 31h5v5h5v5h-5v5h-5v-5h-5v-5h5z" fill="#2b3018" />
            <circle cx="57" cy="33" r="3.6" fill="#fff" />
            <circle cx="57" cy="45" r="3.6" fill="#7d9a2b" />
            <circle cx="51" cy="39" r="3.6" fill="#7d9a2b" />
            <circle cx="63" cy="39" r="3.6" fill="#fff" />
        </>
    ),
    disk: (
        <>
            <rect x="14" y="8" width="52" height="64" rx="7" fill="#8b927a" />
            <rect x="14" y="8" width="52" height="58" rx="7" fill="#dfe4d0" />
            <circle cx="40" cy="34" r="20" fill="#fff" stroke="#8b927a" strokeWidth="1.5" />
            <circle cx="40" cy="34" r="6" fill="#7d9a2b" />
            <path d="M58 60L43 37" stroke="#2b3018" strokeWidth="4" strokeLinecap="round" />
            <circle cx="58" cy="60" r="4" fill="#2b3018" />
        </>
    ),
    editor: (
        <>
            <rect x="6" y="12" width="68" height="56" rx="7" fill="#2b3018" />
            <rect x="6" y="12" width="15" height="56" rx="7" fill="#4a5327" />
            <path d="M29 25h22M35 34h30M35 43h18M29 52h28" stroke="#c9dc8b" strokeWidth="4" strokeLinecap="round" />
            <path d="M57 43h8" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        </>
    ),
    bin: (
        <>
            <path d="M18 22h44l-5 50H23z" fill="#f1f5e4" stroke="#64791f" strokeWidth="1.5" />
            <path d="M31 32l2 30M40 32v30M49 32l-2 30" stroke="#8b927a" strokeWidth="3" strokeLinecap="round" />
            <rect x="13" y="14" width="54" height="8" rx="4" fill="#64791f" />
            <path d="M33 14v-4h14v4" fill="none" stroke="#64791f" strokeWidth="4" />
        </>
    ),
};

export const Icon = ({ name }) => <svg viewBox="0 0 80 80" aria-hidden="true">{drawings[name]}</svg>;

// Green hills, a nod to the wallpaper every PC had back then
export const Wallpaper = () => (
    <svg className="about__wallpaper" viewBox="0 0 960 480" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <rect width="960" height="480" fill="#dfecb4" />
        <circle cx="770" cy="110" r="56" fill="#fbfdf0" />
        <path d="M0 330c180-120 330-90 500-10s300 40 460-60v220H0z" fill="#b7d06b" />
        <path d="M0 400c220-90 420-50 560-20s260 10 400-50v150H0z" fill="#8fae3a" />
    </svg>
);
