import React, { useEffect, useState } from "react";
import "./projectPage.css";
import { HiOutlineArrowSmLeft, HiOutlineArrowSmRight } from "react-icons/hi";
import { FaAngleLeft, FaAngleRight } from "react-icons/fa6";
import { projects } from "../../data/projects";
import { TerminalCover } from "./ProjectItems";

const Gallery = ({ title, images }) => {
    const [index, setIndex] = useState(0);
    const count = images.length;
    const move = (step) => setIndex((index + step + count) % count);

    return (
        <div className="project-page__gallery">
            <div className="project__stage">
                {count > 0
                    ? <img src={process.env.PUBLIC_URL + images[index]} alt={`${title} screenshot ${index + 1} of ${count}`} />
                    : <TerminalCover />}
                {count > 1 && (
                    <>
                        <button type="button" className="project__round project__prev" aria-label="Previous screenshot" onClick={() => move(-1)}><FaAngleLeft /></button>
                        <button type="button" className="project__round project__next" aria-label="Next screenshot" onClick={() => move(1)}><FaAngleRight /></button>
                    </>
                )}
            </div>
            {count > 1 && (
                <ul className="project-page__thumbs">
                    {images.map((src, i) => (
                        <li key={src}>
                            <button type="button" aria-label={`Show screenshot ${i + 1}`} aria-current={i === index ? "true" : undefined} onClick={() => setIndex(i)}>
                                <img src={process.env.PUBLIC_URL + src} alt="" loading="lazy" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

// A project's own page, opened from the project cards (#/projects/<id>).
const ProjectPage = ({ project }) => {
    const { title, label, description, tags, live, github, screenshots = [] } = project;
    const next = projects[(projects.indexOf(project) + 1) % projects.length];

    useEffect(() => {
        const siteTitle = document.title;
        document.title = title;
        return () => { document.title = siteTitle; };
    }, [title]);

    return (
        <article className="project-page section">
            <div className="project-page__container container">
                <a href="#portfolio" className="project-page__back">
                    <HiOutlineArrowSmLeft /> Back to projects
                </a>
                <h1 className="project-page__heading">{title}</h1>
                {label && <p className="project-page__label">{label}</p>}

                <Gallery title={title} images={screenshots} />

                <div className="project-page__details">
                    <div>
                        <h2>About this project</h2>
                        <p>{description}</p>
                        {(live || github) && (
                            <div className="project__links">
                                {live && <a className="button" href={live} target="_blank" rel="noreferrer">Open live site</a>}
                                {github && <a className="button project__source" href={github} target="_blank" rel="noreferrer">Source code</a>}
                            </div>
                        )}
                    </div>
                    <div>
                        <h2>Built with</h2>
                        <ul className="project__tags">
                            {tags.map((tag) => <li key={tag}>{tag}</li>)}
                        </ul>
                    </div>
                </div>

                <a href={`#/projects/${next.id}`} className="project-page__next">
                    <span>Next project</span>
                    <strong>{next.title} <HiOutlineArrowSmRight /></strong>
                </a>
            </div>
        </article>
    );
};

export default ProjectPage;
