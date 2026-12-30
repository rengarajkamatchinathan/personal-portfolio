import React, { useState } from 'react';
import { projects, FEATURED_COUNT } from "../../data/projects";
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
            <button type="button" className="button project__toggle" aria-expanded={showAll} onClick={toggle}>
                {showAll ? "Show fewer" : `Show all ${projects.length} projects`}
            </button>
        </div>
    );
}

export default Projects;
