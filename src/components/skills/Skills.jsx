import React, { useEffect, useRef, useState } from 'react';
import RevealHeading from "../shared/RevealHeading";
import "./skills.css";
import { capabilities } from "../../data/capabilities";
import { toolIcons } from "./toolIcons";

const LEVELS = { 3: "Core", 2: "Working", 1: "Familiar" };

const levelOf = (domain, tool) => {
    if (domain.core?.includes(tool)) return 3;
    if (domain.familiar?.includes(tool)) return 1;
    return 2;
};

const Dots = ({ level }) => (
    <span className="skills__dots" role="img" aria-label={LEVELS[level]} title={LEVELS[level]}>
        {[1, 2, 3].map((dot) => <i key={dot} className={dot <= level ? "skills__dot-on" : ""} />)}
    </span>
);

const Tool = ({ name, level, index }) => {
    const [Icon, color] = toolIcons[name] || [];
    return (
        <li className="skills__tool">
            <div className="skills__row">
                {Icon && <Icon className="skills__logo" style={{ color }} aria-hidden="true" />}
                <span className="skills__name">{name}</span>
                <Dots level={level} />
            </div>
            <div className="skills__track">
                <div
                    className={level === 3 ? "skills__bar skills__bar-core" : "skills__bar"}
                    style={{ width: `${(level / 3) * 100}%`, transitionDelay: `${index * 50}ms` }}
                />
            </div>
        </li>
    );
};

// The spotlight follows the pointer through CSS variables, so moving the mouse never re-renders.
const moveSpotlight = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - box.top}px`);
};

const Skills = () => {
  const { domains, heading, intro } = capabilities;
  const panelRef = useRef(null);
  const [inView, setInView] = useState(false);

  // Fill the bars the first time the panel scrolls into view
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        setInView(true);
        observer.disconnect();
    }, { threshold: 0.1 });
    observer.observe(panelRef.current);
    return () => observer.disconnect();
  }, []);

  const pad = (n) => String(n).padStart(2, "0");

  return (
    <section className="skills section" id="skills">
        <p className="section__label">Skills</p>
        <RevealHeading className="section__title" text={heading} />
        <span className="section__subtitle">{intro}</span>
        <div className="skills__container container">
            <div ref={panelRef} className={inView ? "skills__panel skills__panel-visible" : "skills__panel"}>
                {domains.map((domain, i) => {
                    const tools = domain.tools
                        .map((name) => ({ name, level: levelOf(domain, name) }))
                        .sort((a, b) => b.level - a.level);
                    return (
                        <div className="skills__column" key={domain.title} onMouseMove={moveSpotlight}>
                            <div className="skills__head">
                                <h3 className="skills__title">{domain.title}</h3>
                                <span className="skills__count">{pad(i + 1)} / {pad(domains.length)}</span>
                            </div>
                            <ul className="skills__list">
                                {tools.map((tool, index) => <Tool key={tool.name} index={index} {...tool} />)}
                            </ul>
                        </div>
                    );
                })}
            </div>
            <div className="skills__legend">
                {[3, 2, 1].map((level) => <span key={level}><Dots level={level} /> {LEVELS[level]}</span>)}
            </div>
        </div>
    </section>
  );
}

export default Skills;
