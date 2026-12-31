import React, { useRef } from "react";
import { projects } from "../../data/projects";
import ProjectImage from "../projects/ProjectImage";
import HoverCard from "./HoverCard";
import useSeen from "./useSeen";
import "./richText.css";

/** A lime marker that sweeps over the words once. Based on Aceternity UI's Hero Highlight. */
const Marker = ({ children }) => {
    const ref = useRef(null);
    const seen = useSeen(ref, 1);
    return <mark ref={ref} className={seen ? "marker marker--on" : "marker"}>{children}</mark>;
};

/** A project's name, linked to its page, with its screenshot on hover. */
const ProjectLink = ({ id, label }) => {
    const { title, image } = projects.find((project) => project.id === id);
    return (
        <HoverCard label={label} href={`#/projects/${id}`}>
            <span className="hover-card__picture"><ProjectImage src={image} folder="card" /></span>
            <span className="hover-card__text">{title}</span>
        </HoverCard>
    );
};

/** Text from the data files: ==marked words== and [[project-id|linked words]]. */
const RichText = ({ text }) =>
    text.split(/(==.+?==|\[\[.+?\]\])/).map((part, i) => {
        if (part.startsWith("==")) return <Marker key={i}>{part.slice(2, -2)}</Marker>;
        if (part.startsWith("[[")) {
            const [id, label] = part.slice(2, -2).split("|");
            return <ProjectLink id={id} label={label} key={i} />;
        }
        return part;
    });

export default RichText;
