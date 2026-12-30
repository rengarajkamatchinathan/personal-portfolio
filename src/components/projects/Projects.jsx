import React, { useState } from 'react';
import { projects, projectFilters } from "../../data/projects";
import ProjectItems from "./ProjectItems";
import './projects.css'

const Projects = () => {
    const [filter, setFilter] = useState("all");
    const visible = projects.filter((project) => filter === "all" || project.status === filter);

    return (
        <div>
            <div className="project__filters">
                {projectFilters.map((name) => (
                    <span onClick={() => setFilter(name)}
                        className={`${filter === name ? 'active__project' : ''} project__item`}
                        key={name}>{name.replace("-", " ")}</span>
                ))}
            </div>
            <div className="project__container container grid">
                {visible.map((project) => <ProjectItems item={project} key={project.id}/>)}
            </div>
        </div>
    );
}

export default Projects;
