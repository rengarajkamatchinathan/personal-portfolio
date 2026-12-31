import React, { useState } from 'react';
import { projects, FEATURED_COUNT } from "../../data/projects";
import ProjectImage from "./ProjectImage";
import ProjectCard from "./ProjectItems";

// Keeps the full list open after visiting a project page and coming back
let listWasOpen = false;

const Projects = () => {
    const [showAll, setShowAll] = useState(listWasOpen);
    const toggle = () => {
        listWasOpen = !showAll;
        setShowAll(listWasOpen);
    };

    return (
        <div className="container">
            <div className="project__featured">
                {projects.slice(0, FEATURED_COUNT).map((project) => (
                    <ProjectCard item={project} key={project.id} />
                ))}
            </div>
            {showAll && (
                <div className="project__more" id="more-projects">
                    {projects.slice(FEATURED_COUNT).map((project) => (
                        <ProjectCard item={project} small key={project.id} />
                    ))}
                </div>
            )}
            {/* A folder with a few hidden projects peeking out. Based on Aceternity UI's Images Badge. */}
            <button
                type="button"
                className={showAll ? "button project__toggle" : "project__toggle project__folder"}
                aria-expanded={showAll}
                onClick={toggle}
            >
                {!showAll && projects.slice(FEATURED_COUNT, FEATURED_COUNT + 3).map(({ id, image }) => (
                    <ProjectImage src={image} folder="card" loading="lazy" key={id} />
                ))}
                <span>{showAll ? "Show fewer" : `Show all ${projects.length} projects`}</span>
            </button>
        </div>
    );
}

export default Projects;
