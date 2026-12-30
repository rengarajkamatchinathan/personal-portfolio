import React, { useEffect, useRef, useState } from "react";
import "./encryptedLink.css";

// Grouped by width, so a wide character never overlaps its neighbours.
const NARROW = "iljtfr1!:;|";
const MEDIUM = "abcdeghknopqsuvxyz023456789$?*+=";
const WIDE = "ABCDEGHKNOPQRSUVXYZ#&";
const STEP_MS = 50;

const randomChar = (char) => {
    const set = /[iljtfrI]/.test(char) ? NARROW : /[A-Zmw]/.test(char) ? WIDE : MEDIUM;
    return set[Math.floor(Math.random() * set.length)];
};

/** A link whose label turns to gibberish on hover, then resolves left to right. */
const EncryptedLink = ({ text, children, ...linkProps }) => {
    // Number of characters already resolved; null when idle.
    const [revealed, setRevealed] = useState(null);
    const timer = useRef(null);

    useEffect(() => () => clearInterval(timer.current), []);

    const start = () => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        clearInterval(timer.current);
        let count = 0;
        setRevealed(0);
        timer.current = setInterval(() => {
            count += 1;
            if (count >= text.length) {
                clearInterval(timer.current);
                setRevealed(null);
            } else {
                setRevealed(count);
            }
        }, STEP_MS);
    };

    return (
        <a {...linkProps} aria-label={text} onMouseEnter={start}>
            {children}
            <span className="encrypted">
                {revealed === null
                    ? text
                    : Array.from(text).map((char, i) =>
                        i < revealed || char === " " ? char : (
                            // The real letter keeps its space, so the navbar never shifts.
                            <span key={i} className="encrypted__char">
                                {char}
                                <span className="encrypted__glyph">{randomChar(char)}</span>
                            </span>
                        )
                    )}
            </span>
        </a>
    );
};

export default EncryptedLink;
