import React from 'react';
import Projects from './Projects';
import "./projects.css";

const Portfolio = () => {
  return (
    <section className="portfolio section" id="portfolio">
        <p className="section__label">Projects</p>
        <h2 className="section__title project__heading">Things I've built, and rebuilt</h2>
        <Projects />
    </section>
  );
}

export default Portfolio;
