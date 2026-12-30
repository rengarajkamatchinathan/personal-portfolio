import React from 'react';
import ProjectImage from './ProjectImage';
import loadProjectPage from './loadProjectPage';

// Stand-in cover for a command-line project that has no screenshot yet
export const TerminalCover = () => (
    <pre className="project__terminal" aria-hidden="true">
        <em>$</em>{" reno new\nStack? "}<em>Next.js + FastAPI</em>{"\nWhat are we building?\n"}
        <em>&gt;</em>{" a booking app with login\n"}
        <em>✓</em>{" Scaffold project\n"}<em>✓</em>{" Write routes and pages"}
    </pre>
);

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
            {item.image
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
