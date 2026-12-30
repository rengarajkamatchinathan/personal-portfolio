import React from 'react';
import "./skills.css";
import { HiCheckBadge } from "react-icons/hi2";
import { capabilities } from "../../data/capabilities";

const levelOf = (domain, tool) => {
    if (domain.core?.includes(tool)) return "Core";
    if (domain.familiar?.includes(tool)) return "Familiar";
    return "Working";
};
const order = ["Core", "Working", "Familiar"];

const SkillCard = ({ domain }) => {
    const tools = domain.tools
        .map((name) => ({ name, level: levelOf(domain, name) }))
        .sort((a, b) => order.indexOf(a.level) - order.indexOf(b.level));

    return (
        <div className="skills__content">
            <h3 className="skills__title">{domain.title}</h3>
            <div className="skills__box">
                {tools.map(({ name, level }) => (
                    <div className="skills__data" key={name}>
                        <HiCheckBadge />
                        <div>
                            <h3 className="skills__name">{name}</h3>
                            <span className="skills__level">{level}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const Skills = () => {
  return (
    <section className="skills section" id="skills">
        <h2 className="section__title">Skills</h2>
        <span className="section__subtitle">{capabilities.heading}</span>
        <div className="skills__container container grid">
            {capabilities.domains.map((domain) => <SkillCard domain={domain} key={domain.title} />)}
        </div>
    </section>
  );
}

export default Skills;
