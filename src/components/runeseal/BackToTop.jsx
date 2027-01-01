import React, { useEffect, useRef, useState } from "react";
import RuneSeal, { lightRunes, splitRunes } from "./RuneSeal";
import "./runeseal.css";

const SHOW_AFTER = 560; // px scrolled before the button appears

// The rune seal in the corner. It appears once the page is scrolled, its runes light up on the way
// down, and a click goes back to the top.
const BackToTop = () => {
    const [visible, setVisible] = useState(false);
    const runesRef = useRef(null);

    useEffect(() => {
        const update = () => {
            setVisible(window.scrollY >= SHOW_AFTER);
            const length = document.documentElement.scrollHeight - window.innerHeight;
            lightRunes(runesRef.current, length > 0 ? window.scrollY / length : 0);
            // The runes change colour where the dark footer begins
            const footer = document.querySelector(".footer");
            splitRunes(runesRef.current, footer ? footer.getBoundingClientRect().top : Infinity);
        };
        update();
        const observer = new ResizeObserver(update); // the page grows as its pictures load
        observer.observe(document.body);
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        return () => {
            observer.disconnect();
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
        };
    }, []);

    return (
        <button
            type="button"
            className={`back-to-top${visible ? " back-to-top--visible" : ""}`}
            aria-label="Back to top"
            title="Back to top"
            onClick={() => window.scrollTo({ top: 0 })}
        >
            <RuneSeal ref={runesRef} />
        </button>
    );
};

export default BackToTop;
