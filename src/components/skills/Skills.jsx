import React, { useEffect, useRef, useState } from 'react';
import RevealHeading from "../shared/RevealHeading";
import "./skills.css";
import { capabilities } from "../../data/capabilities";
import { projects } from "../../data/projects";
import { toolIcons } from "./toolIcons";

const LEVELS = { 3: "Core", 2: "Working", 1: "Familiar" };
const MAX_NAMED = 2; // projects named in a card's header before "+3 more"

const levelOf = (domain, tool) => {
    if (domain.core?.includes(tool)) return 3;
    if (domain.familiar?.includes(tool)) return 1;
    return 2;
};

// Projects built with a tool: those tagged with it, plus the ones listed in capabilities.usedIn
const projectsWith = (tool) => {
    const { tag = tool, ids = [] } = capabilities.usedIn[tool] || {};
    return projects
        .filter(({ id, tags }) => tags.includes(tag) || ids.includes(id))
        .map(({ title }) => title.replace(/ \(.*\)$/, "")); // "InfraGenie (Infra0)" → "InfraGenie"
};

const columns = capabilities.domains.map((domain) => ({
    ...domain,
    tools: domain.tools
        .map((name) => ({ name, level: levelOf(domain, name), usedIn: projectsWith(name) }))
        .sort((a, b) => b.level - a.level),
}));

const Meter = ({ level }) => (
    <span className="skills__meter" role="img" aria-label={LEVELS[level]}>
        {[1, 2, 3].map((step) => <i key={step} className={step <= level ? "skills__step-on" : ""} />)}
    </span>
);

const Usage = ({ level, usedIn }) => {
    const more = usedIn.length - MAX_NAMED;
    return (
        <>
            <strong>{LEVELS[level]}</strong>
            {usedIn.length > 0 && <> · Used in {usedIn.slice(0, MAX_NAMED).join(", ")}{more > 0 && ` +${more} more`}</>}
        </>
    );
};

// The dots around the pointer follow it through CSS variables, so moving the mouse never re-renders
const moveDots = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - box.top}px`);
};

// Hovering (or tapping) a tool glides a lime tile behind it and shows in the header where it was used.
// Based on Aceternity UI's Card Hover Effect, Canvas Reveal Effect and Container Text Flip.
const Column = ({ title, tagline, tools }) => {
    const [active, setActive] = useState(null); // { tool, place }, where place is the row's box
    const open = (tool, { offsetTop, offsetLeft, offsetWidth, offsetHeight }) => setActive({
        tool,
        place: { transform: `translate(${offsetLeft}px, ${offsetTop}px)`, width: offsetWidth, height: offsetHeight },
    });
    const close = () => setActive(null);

    // The rows move when the page changes size
    useEffect(() => {
        window.addEventListener("resize", close);
        return () => window.removeEventListener("resize", close);
    }, []);

    return (
        <div className="skills__column" onPointerMove={moveDots} onPointerLeave={(e) => e.pointerType === "mouse" && close()}>
            <div className="skills__head">
                <h3 className="skills__title">{title}</h3>
                <p className="skills__tagline" key={active?.tool.name || "tagline"}>
                    {active ? <Usage {...active.tool} /> : tagline}
                </p>
            </div>
            <div className="skills__body">
                {active && <span className="skills__glide" style={active.place} aria-hidden="true" />}
                <ul className="skills__list">
                    {tools.map((tool, index) => {
                        const [Icon, color] = toolIcons[tool.name] || [];
                        const isActive = active?.tool === tool;
                        return (
                            <li
                                key={tool.name}
                                className={isActive ? "skills__tool skills__tool-active" : "skills__tool"}
                                style={{ "--row": index }}
                                onPointerEnter={(e) => e.pointerType === "mouse" && open(tool, e.currentTarget)}
                                onClick={(e) => open(tool, e.currentTarget)}
                            >
                                {Icon && <Icon className="skills__logo" style={{ color }} aria-hidden="true" />}
                                <span className="skills__name">{tool.name}</span>
                                <Meter level={tool.level} />
                                {tool.usedIn.length > 0 && <span className="skills__sr">Used in {tool.usedIn.join(", ")}</span>}
                            </li>
                        );
                    })}
                </ul>
            </div>
        </div>
    );
};

const Skills = () => {
  const panelRef = useRef(null);
  const [inView, setInView] = useState(false);

  // Fill the meters the first time the cards scroll into view
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        setInView(true);
        observer.disconnect();
    }, { threshold: 0.1 });
    observer.observe(panelRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="skills section" id="skills">
        <p className="section__label">Technical Stack</p>
        <RevealHeading className="skills__heading" text={capabilities.heading} />
        <div className="skills__container container">
            <div ref={panelRef} className={inView ? "skills__panel skills__panel-visible" : "skills__panel"}>
                {columns.map((column) => <Column key={column.title} {...column} />)}
            </div>
            <div className="skills__legend">
                {[3, 2, 1].map((level) => <span key={level}><Meter level={level} /> {LEVELS[level]}</span>)}
            </div>
        </div>
    </section>
  );
}

export default Skills;
