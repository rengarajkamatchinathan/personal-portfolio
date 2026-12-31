import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./hoverCard.css";

const EDGE = 12; // smallest gap to the sides of the window
const HEADER = 90; // the card must not slide under the header

/**
 * Words that open a small card on hover, focus or tap. With href they are a link and the card is only
 * a preview; without it they are a button. The card's pictures load only once it opens. Based on Aceternity UI's Tooltip Card and Link Preview.
 */
const HoverCard = ({ label, href, children }) => {
    const wrapRef = useRef(null);
    const cardRef = useRef(null);
    const [open, setOpen] = useState(false);
    const show = () => setOpen(true);

    // Before the card is painted: keep it inside the window, and below the words if there is no room above
    useLayoutEffect(() => {
        if (!open) return;
        const words = wrapRef.current.getBoundingClientRect();
        const { offsetWidth, offsetHeight, style, classList } = cardRef.current;
        const left = words.left + words.width / 2 - offsetWidth / 2;
        const inside = Math.max(EDGE, Math.min(left, document.documentElement.clientWidth - offsetWidth - EDGE));
        style.setProperty("--shift", `${inside - left}px`);
        classList.toggle("hover-card__card--below", words.top - offsetHeight < HEADER);
    }, [open]);

    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e) => e.key === "Escape" && setOpen(false);
        const onPointerDown = (e) => !wrapRef.current.contains(e.target) && setOpen(false);
        document.addEventListener("keydown", onKeyDown);
        document.addEventListener("pointerdown", onPointerDown);
        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.removeEventListener("pointerdown", onPointerDown);
        };
    }, [open]);

    const mouseOnly = (action) => (e) => e.pointerType === "mouse" && action();

    return (
        <span
            className="hover-card"
            ref={wrapRef}
            onPointerEnter={mouseOnly(show)}
            onPointerLeave={mouseOnly(() => setOpen(false))}
            onFocus={show}
            onBlur={(e) => !wrapRef.current.contains(e.relatedTarget) && setOpen(false)}
        >
            {href
                ? <a className="hover-card__words" href={href}>{label}</a>
                : <button type="button" className="hover-card__words" aria-expanded={open} onClick={show}>{label}</button>}
            {/* The preview of a link repeats what the link says, so screen readers skip it */}
            {open && (
                <span ref={cardRef} className="hover-card__card" aria-hidden={href ? true : undefined}>
                    <span className="hover-card__body">{children}</span>
                </span>
            )}
        </span>
    );
};

export default HoverCard;
