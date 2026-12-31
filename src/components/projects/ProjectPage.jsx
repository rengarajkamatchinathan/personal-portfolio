import React, { useEffect, useRef, useState } from "react";
import "./projects.css";
import "./projectPage.css";
import { HiOutlineArrowSmLeft, HiOutlineArrowSmRight } from "react-icons/hi";
import { FaAngleLeft, FaAngleRight } from "react-icons/fa6";
import { projects } from "../../data/projects";
import { projectStories } from "../../data/projectStories";
import ProjectImage from "./ProjectImage";
import { TerminalCover } from "./ProjectItems";
import { ContainerScroll, Spotlight, TracingBeam } from "./effects";
import RichText from "../shared/RichText";
import AgentLoop from "./AgentLoop";
import CloudSplit from "./CloudSplit";
import Lens from "./Lens";

// Drawings that a chapter can name in projectStories.js
const DRAWINGS = { "agent-loop": AgentLoop };

const Gallery = ({ title, images, lens }) => {
    const [index, setIndex] = useState(0);
    const count = images.length;
    const move = (step) => setIndex((index + step + count) % count);
    const current = process.env.PUBLIC_URL + images[index];

    return (
        <div className="project-page__gallery">
            <ContainerScroll>
                <div className="project__stage">
                    {count > 0 ? (
                        <>
                            {/* Blurred copy fills the space around screenshots of another shape */}
                            <ProjectImage className="project-page__backdrop" src={images[index]} folder="thumb" />
                            <img src={current} alt={`${title} screenshot ${index + 1} of ${count}`} />
                            {lens && <Lens src={current} />}
                        </>
                    ) : <TerminalCover />}
                    {count > 1 && (
                        <>
                            <button type="button" className="project__round project__prev" aria-label="Previous screenshot" onClick={() => move(-1)}><FaAngleLeft /></button>
                            <button type="button" className="project__round project__next" aria-label="Next screenshot" onClick={() => move(1)}><FaAngleRight /></button>
                        </>
                    )}
                </div>
            </ContainerScroll>
            {count > 1 && (
                <ul className="project-page__thumbs">
                    {images.map((src, i) => (
                        <li key={src}>
                            <button type="button" aria-label={`Show screenshot ${i + 1}`} aria-current={i === index ? "true" : undefined} onClick={() => setIndex(i)}>
                                <ProjectImage src={src} folder="thumb" loading="lazy" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

const Chapter = ({ title, paragraphs, shot, drawing }) => {
    const Drawing = DRAWINGS[drawing];
    return (
        <section className="project-page__chapter">
            <h2>{title}</h2>
            {/* Small screens: the picture sits inside its chapter */}
            {shot && <ProjectImage className="project-page__inline-shot" src={shot.src} alt={shot.alt} folder="card" loading="lazy" />}
            {paragraphs.map((paragraph) => <p key={paragraph}><RichText text={paragraph} /></p>)}
            {Drawing && <Drawing />}
        </section>
    );
};

// Larger screens: the picture stays in place and changes with the chapter being read.
// Based on Aceternity UI's Sticky Scroll Reveal.
const PinnedStory = ({ chapters }) => {
    const textRef = useRef(null);
    const [active, setActive] = useState(0);

    useEffect(() => {
        const sections = [...textRef.current.querySelectorAll(".project-page__chapter")];
        const observer = new IntersectionObserver((entries) => {
            const current = entries.find((entry) => entry.isIntersecting);
            if (current) setActive(sections.indexOf(current.target));
        }, { rootMargin: "-50% 0px -50% 0px" });
        sections.forEach((section) => observer.observe(section));
        return () => observer.disconnect();
    }, []);

    return (
        <div className="project-page__story project-page__story--pinned">
            <div ref={textRef}>
                <TracingBeam>{chapters.map((chapter) => <Chapter {...chapter} key={chapter.title} />)}</TracingBeam>
            </div>
            <div className="project-page__pinned">
                <div className="project-page__shots">
                    {chapters.map(({ title, shot }, i) => (
                        <ProjectImage
                            className={i === active ? "project-page__shot project-page__shot--on" : "project-page__shot"}
                            src={shot.src}
                            alt={i === active ? shot.alt : ""}
                            folder="card"
                            loading="lazy"
                            key={title}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

// A project's own page, opened from the project cards (#/projects/<id>).
const ProjectPage = ({ project }) => {
    const { id, title, label, tags, live, github, lens, screenshots = [] } = project;
    const { lead, chapters, highlights, clouds } = projectStories[id];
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

                <header className="project-page__intro">
                    {label && <p className="project-page__label">{label}</p>}
                    <h1 className="project-page__heading">{title}</h1>
                    <p className="project-page__lead">{lead}</p>
                    {(live || github) && (
                        <div className="project__links">
                            {live && <a className="button" href={live} target="_blank" rel="noreferrer">Open live site</a>}
                            {github && <a className="button project__source" href={github} target="_blank" rel="noreferrer">Source code</a>}
                        </div>
                    )}
                </header>

                <Gallery title={title} images={screenshots} lens={lens} />

                {clouds && <CloudSplit />}

                {chapters.every(({ shot }) => shot) ? <PinnedStory chapters={chapters} /> : (
                    <div className="project-page__story">
                        <TracingBeam>{chapters.map((chapter) => <Chapter {...chapter} key={chapter.title} />)}</TracingBeam>
                    </div>
                )}

                <section className="project-page__bento" aria-label="Highlights">
                    {highlights.map((item) => (
                        <Spotlight className="project-page__tile" key={item.title}>
                            <h3>{item.title}</h3>
                            <p>{item.text}</p>
                        </Spotlight>
                    ))}
                    <Spotlight className="project-page__tile">
                        <h3>Built with</h3>
                        <ul className="project__tags">
                            {tags.map((tag) => <li key={tag}>{tag}</li>)}
                        </ul>
                    </Spotlight>
                </section>

                <Spotlight as="a" href={`#/projects/${next.id}`} className="project-page__next">
                    <span>Next project</span>
                    <strong>{next.title} <HiOutlineArrowSmRight /></strong>
                </Spotlight>
            </div>
        </article>
    );
};

export default ProjectPage;
