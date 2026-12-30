import React from "react";
import "./qualification.css";
import { HiOutlineCalendar } from "react-icons/hi";
import { experience } from "../../data/experience";
import { education } from "../../data/education";

// "2024-08" → "Aug 2024"
const monthLabel = (iso) => {
    const [year, month] = iso.split("-").map(Number);
    return new Date(year, month - 1, 1).toLocaleString("en-US", { month: "short", year: "numeric" });
};

const entries = [
    ...experience.map((job) => ({
        id: job.id,
        title: job.role,
        subtitle: [job.company, job.location].filter(Boolean).join(" · "),
        period: `${monthLabel(job.start)} - ${job.end ? monthLabel(job.end) : "Present"}`,
        points: job.highlights || [],
    })),
    ...education.map((edu) => ({
        id: edu.id,
        title: edu.degree,
        subtitle: edu.institution,
        period: edu.period.replace("—", "-"),
        points: edu.detail ? [edu.detail] : [],
    })),
];

const Entry = ({ title, subtitle, period, points }) => (
    <div className="qualification__entry">
        <h3 className="qualification__title">{title}</h3>
        <span className="qualification__subtitle">{subtitle}</span>
        <div className="qualification__calendar">
            <HiOutlineCalendar className="qualification__calendar-icon" /> {period}
        </div>
        <ul className="qualification__points">
            {points.map((point) => <li key={point}>{point}</li>)}
        </ul>
    </div>
);

const Qualification = () => {
    return (
        <section className="qualification section" id="experience">
            <h2 className="section__title">Experience & Education</h2>
            <span className="section__subtitle">My Journey</span>

            <div className="qualification__container container">
                <div className="qualification__sections">
                    <div className="qualification__content qualification__content-active">
                        {entries.map((entry, index) => (
                            <div className="qualification__data" key={entry.id}>
                                {index % 2 === 0 ? <Entry {...entry} /> : <div></div>}
                                <div>
                                    <span className="qualification__rounder"></span>
                                    <span className="qualification__line"></span>
                                </div>
                                {index % 2 === 1 ? <Entry {...entry} /> : <div></div>}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}

export default Qualification;
