import React, { useEffect, useRef, useState } from "react";
import RevealHeading from "../shared/RevealHeading";
import "./qualification.css";
import RichText from "../shared/RichText";
import { experience } from "../../data/experience";
import { education } from "../../data/education";

const BEAM_AT = 0.55; // the beam reaches this far down the screen

// "2024-08" → [2024, 8]
const parse = (iso) => iso.split("-").map(Number);

// "2024-08" → "Aug 2024"
const monthLabel = (iso) => {
    const [year, month] = parse(iso);
    return new Date(year, month - 1, 1).toLocaleString("en-US", { month: "short", year: "numeric" });
};

const plural = (n, unit) => (n ? `${n} ${unit}${n > 1 ? "s" : ""}` : "");

// Counts both the first and last month; an entry without an end runs until today.
const duration = (start, end) => {
    const now = new Date();
    const [startYear, startMonth] = parse(start);
    const [endYear, endMonth] = end ? parse(end) : [now.getFullYear(), now.getMonth() + 1];
    const months = (endYear - startYear) * 12 + endMonth - startMonth + 1;
    return [plural(Math.floor(months / 12), "year"), plural(months % 12, "month")].filter(Boolean).join(" ");
};

const entries = [
    ...experience.map((job) => ({
        ...job,
        title: job.role,
        subtitle: [job.company, job.location].filter(Boolean).join(" · "),
    })),
    ...education.map((edu) => ({ ...edu, title: edu.degree, subtitle: edu.institution })),
];

const Qualification = () => {
    const timelineRef = useRef(null);
    const beamRef = useRef(null);
    const [reached, setReached] = useState(1); // entries the beam has passed

    useEffect(() => {
        const update = () => {
            const line = window.innerHeight * BEAM_AT;
            const { top, height } = timelineRef.current.getBoundingClientRect();
            beamRef.current.style.transform = `scaleY(${Math.min(1, Math.max(0.04, (line - top) / height))})`;
            const passed = [...timelineRef.current.querySelectorAll(".qualification__dot")]
                .filter((dot) => dot.getBoundingClientRect().top < line).length;
            setReached(Math.max(1, passed));
        };
        update();
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        return () => {
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
        };
    }, []);

    return (
        <section className="qualification section" id="experience">
            <div className="container">
                <p className="section__label">Experience</p>
                <RevealHeading className="qualification__heading" text="Where I've worked and studied" />
                <div className="qualification__timeline" ref={timelineRef}>
                    <div className="qualification__rail"><div className="qualification__beam" ref={beamRef}></div></div>
                    {entries.map(({ id, title, subtitle, start, end, highlights, mainTags }, index) => (
                        <div className={`qualification__entry ${index < reached ? "qualification__entry--on" : ""}`} key={id}>
                            <div className="qualification__when">
                                <strong>{monthLabel(start)} – {end ? monthLabel(end) : "Present"}</strong>
                                <span>{duration(start, end)}</span>
                                {!end && <span className="qualification__current">Current role</span>}
                            </div>
                            <span className="qualification__dot"></span>
                            <div className="qualification__card">
                                <h3>{title}</h3>
                                <p className="qualification__place">{subtitle}</p>
                                <ul className="qualification__points">
                                    {highlights.map((point) => <li key={point}><RichText text={point} /></li>)}
                                </ul>
                                {mainTags && (
                                    <ul className="qualification__tags">
                                        {mainTags.map((tag) => <li key={tag}>{tag}</li>)}
                                    </ul>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default Qualification;
