import React, { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

// The same drawing for wide and narrow screens, so the labels stay readable on phones
const LAYOUTS = {
    wide: {
        box: "0 0 760 270",
        prompt: { x: 10, y: 118, anchor: "start" },
        input: "M10 135H300",
        node: { x: 300, y: 106 },
        clouds: [
            { name: "AWS", path: "M440 135C520 135 520 45 610 45", x: 622, y: 51 },
            { name: "Azure", path: "M440 135H610", x: 622, y: 141 },
            { name: "Google Cloud", path: "M440 135C520 135 520 225 610 225", x: 622, y: 231 },
        ],
        anchor: "start",
    },
    narrow: {
        box: "0 0 320 300",
        prompt: { x: 160, y: 18, anchor: "middle" },
        input: "M160 32V104",
        node: { x: 90, y: 104 },
        clouds: [
            { name: "AWS", path: "M160 162C160 220 40 200 40 262", x: 40, y: 286 },
            { name: "Azure", path: "M160 162V262", x: 150, y: 286 },
            { name: "Google Cloud", path: "M160 162C160 220 265 200 265 262", x: 265, y: 286 },
        ],
        anchor: "middle",
    },
};

const Drawing = ({ name, enter, split, labels }) => {
    const { box, prompt, input, node, clouds, anchor } = LAYOUTS[name];
    return (
        <svg className={`cloud-split__${name}`} viewBox={box} aria-hidden="true">
            <text x={prompt.x} y={prompt.y} textAnchor={prompt.anchor}>“a web app with a private database”</text>
            <path className="cloud-split__rail" d={input} />
            <motion.path d={input} style={{ pathLength: enter }} />
            {clouds.map((cloud) => (
                <g key={cloud.name}>
                    <path className="cloud-split__rail" d={cloud.path} />
                    <motion.path d={cloud.path} style={{ pathLength: split }} />
                    <motion.text x={cloud.x} y={cloud.y} textAnchor={anchor} style={{ opacity: labels }}>{cloud.name}</motion.text>
                </g>
            ))}
            <rect x={node.x} y={node.y} width="140" height="58" rx="16" />
            <text className="cloud-split__node" x={node.x + 70} y={node.y + 35} textAnchor="middle">InfraGenie</text>
        </svg>
    );
};

/** One prompt becomes code for three clouds as the page scrolls. Based on Aceternity UI's Google Gemini Effect. */
const CloudSplit = () => {
    const ref = useRef(null);
    const still = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "center 50%"] });
    const enter = useTransform(scrollYProgress, [0, 0.4], [0, 1]);
    const split = useTransform(scrollYProgress, [0.45, 0.95], [0, 1]);
    const labels = useTransform(scrollYProgress, [0.8, 1], [0.35, 1]);
    const values = still ? { enter: 1, split: 1, labels: 1 } : { enter, split, labels };

    return (
        <figure className="cloud-split" ref={ref}>
            <Drawing name="wide" {...values} />
            <Drawing name="narrow" {...values} />
            <figcaption>One sentence in, infrastructure code for AWS, Azure or Google Cloud out.</figcaption>
        </figure>
    );
};

export default CloudSplit;
