import React, { useRef } from 'react';
import useSeen from '../shared/useSeen';
import ProjectImage from './ProjectImage';
import loadProjectPage from './loadProjectPage';

// The example session from Reno's landing page: [mark, text, seconds until the line appears]
const SESSION = [
    ["$", "my-code", 0.3],
    [">", "Find the authentication bug, fix it, and run the tests.", 1.2],
    ["●", "Reading src/auth/", 3],
    ["●", "Searching 42 files", 3.6],
    ["●", "Editing middleware.ts", 4.4],
    ["●", "Running tests", 5.2],
    ["✓", "Authentication bug fixed", 6.4],
    ["✓", "18 tests passed", 6.8],
];

// Terminal cover for command-line projects. Plays once, the first time it is mostly in view.
export const TerminalCover = () => {
    const ref = useRef(null);
    const seen = useSeen(ref, 0.6);

    return (
        <pre ref={ref} className={seen ? "project__terminal project__terminal--play" : "project__terminal"} aria-hidden="true">
            {SESSION.map(([mark, text, delay]) => (
                <span className="project__line" style={{ animationDelay: `${delay}s` }} key={text}>
                    <em>{mark}</em> <span style={{ animationDelay: `${delay}s` }}>{text}</span>
                </span>
            ))}
        </pre>
    );
};

// Screenshots are wider than the covers they fill, so these are the drawn widths, not the card widths
const COVER_SIZES = "(max-width: 576px) 390px, 640px";
const SMALL_COVER_SIZES = "290px";

// A failed preload is not a problem here: the click tries again
const preload = () => { loadProjectPage().catch(() => {}); };

const actionLabel = ({ live, github }) => (live ? "Live demo" : github ? "Source code" : "Details");

// The title link stretches over the whole card, so a click anywhere opens the project page.
const ProjectCard = ({ item, small }) => (
    <article className={small ? "project__card project__card--small" : "project__card"} onPointerEnter={preload} onFocus={preload}>
        <div className="project__cover">
            {item.image && !item.terminalCover
                ? <ProjectImage src={item.image} folder="card" sizes={small ? SMALL_COVER_SIZES : COVER_SIZES} loading="lazy" style={{ objectPosition: item.imagePosition }} />
                : <TerminalCover />}
            {!small && <span className="project__label">{item.label}</span>}
        </div>
        <div className="project__text">
            <h3 className="project__title">
                <a href={`#/projects/${item.id}`}>{item.title}</a>
            </h3>
            {!small && <p>{item.summary}</p>}
        </div>
        {!small && (
            <div className="project__footer">
                <span>{item.tags.slice(0, 2).join(" · ")}</span>
                <b>{actionLabel(item)}</b>
            </div>
        )}
    </article>
);

export default ProjectCard;
