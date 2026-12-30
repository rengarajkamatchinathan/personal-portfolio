import React from 'react';
import "./about.css";
import { HiOutlineArrowSmRight } from "react-icons/hi";
import { about } from "../../data/about";

const About = () => {
  return (
    <section className="about section" id="about">
        <h2 className="section__title">{about.heading}</h2>
        <span className="section__subtitle">About Me</span>
        <div className="about__container container grid">
            <div className="about__data">
                <div className="about__description">
                    {about.bio.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
                <a href="#/story" className="button button--flex">
                    {about.cta.label}
                    <HiOutlineArrowSmRight className="button__icon about__cta-icon" />
                </a>
            </div>
            <dl className="about__facts">
                {about.facts.map(({ label, value }) => (
                    <div className="about__fact" key={label}>
                        <dt>{label}</dt>
                        <dd className={label === "status" ? "about__status" : undefined}>{value}</dd>
                    </div>
                ))}
            </dl>
        </div>
    </section>
  );
}

export default About;
