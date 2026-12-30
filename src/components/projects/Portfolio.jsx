import React from 'react';
import RevealHeading from "../shared/RevealHeading";
import Projects from './Projects';
import "./projects.css";

const Portfolio = () => {
  return (
    <section className="portfolio section" id="portfolio">
        <p className="section__label">Projects</p>
        <RevealHeading className="section__title project__heading" text="Things I've built, and rebuilt" />
        <Projects />
    </section>
  );
}

export default Portfolio;
