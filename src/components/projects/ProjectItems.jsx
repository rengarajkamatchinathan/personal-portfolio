import React from 'react';

// Stand-in cover for a command-line project that has no screenshot yet
export const TerminalCover = () => (
    <pre className="project__terminal" aria-hidden="true">
        <em>$</em>{" reno new\nStack? "}<em>Next.js + FastAPI</em>{"\nWhat are we building?\n"}
        <em>&gt;</em>{" a booking app with login\n"}
        <em>✓</em>{" Scaffold project\n"}<em>✓</em>{" Write routes and pages"}
    </pre>
);

const actionLabel = ({ live, github }) => (live ? "Live demo" : github ? "Source code" : "Details");

// The title link stretches over the whole card, so a click anywhere opens the project page.
const ProjectCard = ({ item, small }) => (
    <article className={small ? "project__card project__card--small" : "project__card"}>
        <div className="project__cover">
            {item.image
                ? <img src={process.env.PUBLIC_URL + item.image} alt="" loading="lazy" />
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
