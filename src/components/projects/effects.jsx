import React, { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import "./effects.css";

// Effects based on Aceternity UI (ui.aceternity.com), rebuilt without Tailwind in the site's colors.

/** Container Scroll: the content starts tilted back and settles flat as the page scrolls. */
export const ContainerScroll = ({ children }) => {
    const still = useReducedMotion();
    const { scrollY } = useScroll();
    const rotateX = useTransform(scrollY, [0, 320], [16, 0]);
    const scale = useTransform(scrollY, [0, 320], [0.95, 1]);

    return (
        <div className="container-scroll">
            <motion.div className="container-scroll__card" style={still ? undefined : { rotateX, scale }}>
                {children}
            </motion.div>
        </div>
    );
};

/** Tracing Beam: a line beside the text that fills up to the reader's position. */
export const TracingBeam = ({ children }) => {
    const ref = useRef(null);
    const still = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start 65%", "end 65%"] });
    const progress = useSpring(scrollYProgress, { stiffness: 260, damping: 40 });
    const top = useTransform(progress, (value) => `${Math.min(Math.max(value, 0), 1) * 100}%`);

    return (
        <div className="tracing-beam" ref={ref}>
            <div className="tracing-beam__track" aria-hidden="true">
                <motion.div className="tracing-beam__fill" style={{ scaleY: still ? 1 : progress }} />
                {!still && <motion.span className="tracing-beam__dot" style={{ top }} />}
            </div>
            {children}
        </div>
    );
};

/** Card Spotlight: a soft light follows the cursor. Works as any element, such as a link. */
export const Spotlight = ({ as: Tag = "div", className = "", children, ...props }) => {
    const onPointerMove = ({ currentTarget, clientX, clientY }) => {
        const { left, top } = currentTarget.getBoundingClientRect();
        currentTarget.style.setProperty("--spot-x", `${clientX - left}px`);
        currentTarget.style.setProperty("--spot-y", `${clientY - top}px`);
    };

    return (
        <Tag className={`spotlight ${className}`} onPointerMove={onPointerMove} {...props}>
            {children}
        </Tag>
    );
};
