import React, { useState } from 'react';
import { projects, FEATURED_COUNT } from "../../data/projects";
import ProjectImage from "./ProjectImage";
import ProjectCard from "./ProjectItems";
import FolderToggle from "../shared/FolderToggle";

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
            <FolderToggle open={showAll} onToggle={toggle} label={`Show all ${projects.length} projects`}>
                {projects.slice(FEATURED_COUNT, FEATURED_COUNT + 3).map(({ id, image }) => (
                    <ProjectImage src={image} folder="card" loading="lazy" key={id} />
                ))}
            </FolderToggle>
        </div>
    );
}

export default Projects;
