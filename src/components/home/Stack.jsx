import React, { useEffect, useRef } from "react";
import { profile } from "../../data/profile";

const REACH = 40; // px around a card within which its border lights up

/**
 * What I work with, at a glance. The border of a card lights up on the side nearest the pointer.
 * Based on Aceternity UI's Glowing Effect.
 */
const Stack = () => {
    const ref = useRef(null);

    useEffect(() => {
        const cards = [...ref.current.children];
        const angles = cards.map(() => 0);

        const onMove = ({ clientX, clientY, pointerType }) => {
            if (pointerType === "touch") return;
            cards.forEach((card, i) => {
                const { left, right, top, bottom } = card.getBoundingClientRect();
                const near = clientX > left - REACH && clientX < right + REACH && clientY > top - REACH && clientY < bottom + REACH;
                card.style.setProperty("--glow", near ? 1 : 0);
                if (!near) return;
                const target = Math.atan2(clientY - (top + bottom) / 2, clientX - (left + right) / 2) * 180 / Math.PI + 90;
                // Turn the short way round, also when passing from 360 to 0 degrees
                const turn = (((target - angles[i]) % 360) + 540) % 360 - 180;
                angles[i] += turn;
                card.style.setProperty("--glow-angle", `${angles[i]}deg`);
            });
        };
        const onLeave = () => cards.forEach((card) => card.style.setProperty("--glow", 0));

        const page = document.documentElement;
        page.addEventListener("pointermove", onMove, { passive: true });
        page.addEventListener("pointerleave", onLeave);
        return () => {
            page.removeEventListener("pointermove", onMove);
            page.removeEventListener("pointerleave", onLeave);
        };
    }, []);

    return (
        <dl className="home__stack" ref={ref}>
            {profile.hero.stack.map(({ area, tools }) => (
                <div className="home__stack-card" key={area}>
                    <dt>{area}</dt>
                    <dd>{tools.join(" · ")}</dd>
                </div>
            ))}
        </dl>
    );
};

export default Stack;
