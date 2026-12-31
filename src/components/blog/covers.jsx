import React from "react";
import { profile } from "../../data/profile";

// Each cover is drawn on a 400 by 240 grid. The names match "cover" in data/blog.js.
// Parts move only while the post is hovered or focused; see "COVER DRAWINGS" in blog.css.

const STEPS = ["Connected", "Query run", "Summary sent"];

// Code as [text, isData] pairs. Everything that isn't data is what TOON says only once.
const JSON_CODE = [
    { x: 14, parts: [['{ "users": [']] },
    { x: 22, parts: [['{ "id": '], ["1", true], [","]] },
    { x: 34, parts: [['"name": "'], ["Ada", true], ['",']] },
    { x: 34, parts: [['"role": "'], ["admin", true], ['" },']] },
    { x: 22, parts: [['{ "id": '], ["2", true], [","]] },
    { x: 34, parts: [['"name": "'], ["Lin", true], ['",']] },
    { x: 34, parts: [['"role": "'], ["editor", true], ['" }']] },
    { x: 14, parts: [["] }"]] },
];
const TOON_CODE = ["users{id,name,role}:", "1,Ada,admin", "2,Lin,editor"];

// Hearts rising beside the phone: position, size and when each one sets off
const HEARTS = [
    { x: 286, y: 70, size: 1.5, delay: 0 },
    { x: 318, y: 44, size: 0.95, delay: 0.5 },
    { x: 116, y: 42, size: 1.1, delay: 0.9 },
];

const NODES = [[30, 58], [62, 44], [84, 66], [52, 84], [88, 92]];

const DAYS = Array.from({ length: 14 }, (_, i) => ({ day: i + 1, x: 11 + (i % 5) * 20, y: 38 + Math.floor(i / 5) * 21 }));

const covers = {
    followers: (
        <>
            {/* A post, after the real ones on the page */}
            <g transform="translate(12 88) rotate(-9)">
                <rect width="118" height="118" rx="14" fill="#fdf5e8" />
                <rect x="12" y="14" width="94" height="92" rx="10" fill="#2b3018" />
                <circle cx="23" cy="25" r="3" fill="#e08a4a" />
                <circle cx="33" cy="25" r="3" fill="#f0c25a" />
                <circle cx="43" cy="25" r="3" fill="#9dbc48" />
                <path d="M30 58L62 44L84 66L52 84L30 58M62 44L52 84L88 92L84 66" fill="none" stroke="#c9dc8b" strokeWidth="2" />
                {NODES.map(([x, y]) => <circle cx={x} cy={y} r="6" fill="#2b3018" stroke="#e6f3b8" strokeWidth="2.5" key={x} />)}
            </g>
            {/* The bio, as a second post */}
            <g transform="translate(270 112) rotate(8)">
                <rect width="118" height="96" rx="14" fill="#64791f" />
                <text className="cover__quote" x="16" y="34">Too many</text>
                <text className="cover__quote" x="16" y="54">ideas, one</text>
                <text className="cover__quote" x="16" y="74">timeline.</text>
            </g>
            {/* The phone */}
            <rect x="136" y="6" width="128" height="228" rx="24" fill="#2b3018" />
            <rect className="cover__paper" x="142" y="12" width="116" height="216" rx="18" />
            <rect x="182" y="17" width="36" height="8" rx="4" fill="#2b3018" />
            <circle cx="200" cy="66" r="34" fill="none" stroke="#7d9a2b" strokeWidth="3.5" />
            <image href="/blog/instagram-photo.webp" x="170" y="36" width="60" height="60" />
            <text className="cover__count" x="200" y="126">{profile.instagramCard.followers}</text>
            <text x="200" y="141">followers</text>
            <rect x="154" y="149" width="92" height="22" rx="8" fill="#64791f" />
            <text className="cover__follow" x="200" y="164.5">Follow</text>
            {["#d9ec9e", "#2b3018", "#c9dc8b", "#9dbc48", "#e6f0c4", "#64791f"].map((color, i) => (
                <rect x={150 + (i % 3) * 34} y={i < 3 ? 178 : 201} width="32" height="21" rx="4" fill={color} key={color} />
            ))}
            {HEARTS.map(({ x, y, size, delay }) => (
                <g transform={`translate(${x} ${y}) scale(${size})`} key={x}>
                    <path className="cover__heart" style={{ animationDelay: `${delay}s` }} d="M0 11C-18 0-14-12-6-12c4 0 6 4 6 4s2-4 6-4c8 0 12 12-6 23z" />
                </g>
            ))}
        </>
    ),
    twoWeeks: (
        <>
            {/* The calendar: the days fill in one by one on hover */}
            <g transform="translate(10 84) rotate(-8)">
                <rect className="cover__paper" width="120" height="108" rx="14" />
                <path d="M14 0h92q14 0 14 14v15H0V14Q0 0 14 0z" fill="#64791f" />
                <text className="cover__follow" x="60" y="20">Two weeks</text>
                {DAYS.map(({ day, x, y }) => (
                    <rect
                        className="cover__day" style={{ animationDelay: `${day * 0.11}s` }}
                        x={x} y={y} width="17" height="17" rx="5" fill={day === 14 ? "#64791f" : "#c9dc8b"} key={day}
                    />
                ))}
                <path d="M75 88.5l3.5 3.5 6-7" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            {/* The exam: a question sheet with one answer chosen */}
            <g transform="translate(276 76) rotate(8)">
                <rect width="116" height="116" rx="14" fill="#2b3018" />
                <text className="cover__follow" x="58" y="27">65 questions</text>
                {[44, 67, 90].map((y, i) => (
                    <g key={y}>
                        <circle cx="21" cy={y + 6} r="6.5" fill={i === 1 ? "#c9dc8b" : "none"} stroke="#c9dc8b" strokeWidth="2" />
                        <rect x="36" y={y + 2} width={[60, 48, 54][i]} height="8" rx="4" fill="#c9dc8b" opacity={i === 1 ? 1 : 0.4} />
                    </g>
                ))}
            </g>
            {/* The certification */}
            <rect x="130" y="6" width="140" height="196" rx="18" fill="#2b3018" />
            <rect className="cover__paper" x="136" y="12" width="128" height="184" rx="13" />
            <image href="/logos/aws.svg" x="163" y="10" width="74" height="74" />
            <text x="200" y="96">Certified</text>
            <text className="cover__cert" x="200" y="118">Cloud</text>
            <text className="cover__cert" x="200" y="139">Practitioner</text>
            <text x="200" y="158">CLF-C02</text>
            <path d="M181 200l-9 36 15-6 9 10 5-36zM219 200l9 36-15-6-9 10-5-36z" fill="#7d9a2b" />
            <g transform="translate(200 195)">
                <g className="cover__seal">
                    <circle r="29" fill="#d9ec9e" stroke="#64791f" strokeWidth="5" />
                    <path d="M-12 1l8 9 16-18" fill="none" stroke="#2b3018" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
                </g>
            </g>
        </>
    ),
    mcp: (
        <>
            {/* The database the AI looks into */}
            <g transform="translate(16 84) rotate(-8)">
                <rect className="cover__paper" width="114" height="108" rx="14" />
                <path d="M81 32c0 10-48 10-48 0s48-10 48 0v44c0 11-48 11-48 0V32" fill="#c9dc8b" stroke="#2b3018" strokeWidth="3" />
                <path d="M33 47c0 10 48 10 48 0M33 62c0 10 48 10 48 0" fill="none" stroke="#2b3018" strokeWidth="3" />
                <text x="57" y="100">Database</text>
            </g>
            {/* A browser it can drive */}
            <g transform="translate(272 74) rotate(8)">
                <rect width="116" height="108" rx="14" fill="#64791f" />
                <rect className="cover__paper" x="12" y="12" width="92" height="62" rx="8" />
                <path d="M20 12h76q8 0 8 8v6H12v-6q0-8 8-8z" fill="#d9ec9e" />
                <path d="M50 38l26 11-11 4-5 11z" fill="#2b3018" />
                <text className="cover__follow" x="58" y="96">Browser</text>
            </g>
            {/* The chat: its steps tick off one by one */}
            <rect x="122" y="8" width="156" height="224" rx="22" fill="#2b3018" />
            <rect className="cover__paper" x="128" y="38" width="144" height="188" rx="16" />
            <text className="cover__follow" x="200" y="28">AI + MCP</text>
            <path d="M156 50h96q10 0 10 10v28q0 4-4 4H156q-10 0-10-10V60q0-10 10-10z" fill="#d9ec9e" />
            <text x="204" y="67">How many users</text>
            <text x="204" y="84">signed up today?</text>
            {STEPS.map((step, i) => (
                <g className="cover__day" style={{ animationDelay: `${0.3 + i * 0.6}s` }} key={step}>
                    <circle cx="149" cy={118 + i * 34} r="11" fill="#64791f" />
                    <path d={`M144 ${118 + i * 34}l4 4 7-8`} fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    <text className="cover__step" x="168" y={123 + i * 34}>{step}</text>
                </g>
            ))}
        </>
    ),
    toon: (
        <>
            {/* The same two records twice. On hover, only the data stays in the JSON. */}
            <g transform="translate(22 28) rotate(-5)">
                <rect className="cover__paper" width="184" height="186" rx="16" />
                <text className="cover__cert cover__cert--left" x="16" y="30">JSON</text>
                {JSON_CODE.map(({ x, parts }, row) => (
                    <text className="cover__code" x={x} y={52 + row * 17} key={row}>
                        {parts.map(([text, isData]) => (
                            <tspan className={isData ? "cover__data" : "cover__noise"} key={text}>{text}</tspan>
                        ))}
                    </text>
                ))}
            </g>
            <g transform="translate(204 100) rotate(4)">
                <rect width="178" height="108" rx="16" fill="#2b3018" />
                <text className="cover__cert cover__cert--light cover__cert--left" x="16" y="30">TOON</text>
                {TOON_CODE.map((line, row) => (
                    <text className="cover__code cover__code--light" x="16" y={54 + row * 19} key={line}>{line}</text>
                ))}
            </g>
            <g transform="translate(318 62)">
                <g className="cover__seal">
                    <circle r="44" fill="#64791f" stroke="#fff" strokeWidth="5" />
                    <text className="cover__percent" y="3">~57%</text>
                    <text className="cover__follow" y="20">smaller</text>
                </g>
            </g>
        </>
    ),
    outage: (
        <>
            {/* What visitors see when one server is all there is */}
            <g transform="translate(12 74) rotate(-8)">
                <rect className="cover__paper" width="122" height="112" rx="14" />
                <circle cx="17" cy="16" r="4" fill="#c8452c" />
                <circle cx="29" cy="16" r="4" fill="#c9ccbf" />
                <circle cx="41" cy="16" r="4" fill="#c9ccbf" />
                <text className="cover__error" x="61" y="68">500</text>
                <text x="61" y="90">Server error</text>
            </g>
            {/* What they see when another one takes over */}
            <g transform="translate(272 70) rotate(8)">
                <rect width="118" height="112" rx="14" fill="#64791f" />
                <path d="M12 46h22l8-20 13 42 10-30 6 8h35" fill="none" stroke="#a9c25a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                <path className="cover__beam" d="M12 46h22l8-20 13 42 10-30 6 8h35" />
                <text className="cover__follow" x="59" y="95">Traffic moved</text>
            </g>
            {/* The rack, with one server down */}
            <rect x="132" y="8" width="136" height="216" rx="20" fill="#2b3018" />
            <path d="M152 224h22v8h-22zM226 224h22v8h-22z" fill="#2b3018" />
            {[0, 1, 2, 3].map((unit) => {
                const y = 20 + unit * 49;
                const down = unit === 1;
                return (
                    <g key={unit}>
                        <rect x="143" y={y} width="114" height="42" rx="10" fill={down ? "#f6d3ca" : "#e6f0c4"} />
                        <path d={`M156 ${y + 15}h48M156 ${y + 27}h34`} stroke={down ? "#e0a393" : "#9dbc48"} strokeWidth="5" strokeLinecap="round" />
                        <circle className={down ? "cover__alarm" : undefined} cx="238" cy={y + 21} r="8" fill={down ? "#c8452c" : "#64791f"} />
                    </g>
                );
            })}
        </>
    ),
};

/** A post's drawing. Decorative: the title beside it says the same. */
const Cover = ({ name }) => (
    <span className="blog__cover" aria-hidden="true">
        {covers[name] && <svg className="cover" viewBox="0 0 400 240">{covers[name]}</svg>}
    </span>
);

export default Cover;
