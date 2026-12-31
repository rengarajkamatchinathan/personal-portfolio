import React from 'react';
import { HiOutlineArrowSmRight } from "react-icons/hi";
import { profile } from "../../data/profile";
import HoverCard from "../shared/HoverCard";
import ProjectImage from "../projects/ProjectImage";
import Social from "./Social";

const Note = ({ name, note }) => (
  <HoverCard label={name}>
    {note.image && <span className="hover-card__picture"><ProjectImage src={note.image} folder="card" /></span>}
    <span className="hover-card__text">
      {note.text}
      {note.href && <> <a href={note.href}>See the project</a></>}
    </span>
  </HoverCard>
);

// Renders **bold** segments from the profile text. Names with a note open a small card.
const withBold = (text, notes) =>
  text.split("**").map((part, i) => {
    if (i % 2 === 0) return part;
    return notes[part] ? <Note name={part} note={notes[part]} key={i} /> : <strong key={i}>{part}</strong>;
  });

const Data = () => {
  const { greeting, headline, accent, headlineEnd, intro, notes } = profile.hero;

  return (
    <div className="home__data">
        <h1 className="home__title">
            <span className="home__title-line">{greeting} </span>
            <span className="home__title-line">{headline} </span>
            <span className="home__title-line">
                <span className="home__title-accent">
                    {accent}
                    <span className="home__select" aria-hidden="true">
                        <svg className="home__cursor" viewBox="0 0 24 24"><path d="M3 3l7 18 3-8 8-3z" /></svg>
                    </span>
                </span> {headlineEnd}
            </span>
        </h1>
        <p className="home__description">{withBold(intro, notes)}</p>

        <div className="home__actions">
            <a href="#portfolio" className="button button--flex">
                See my work
                <HiOutlineArrowSmRight className="button__icon" />
            </a>
            <a href="#contact" className="button button--flex home__button-outline">
                Say Hello
            </a>
        </div>
        <Social />
    </div>
  )
}

export default Data;
