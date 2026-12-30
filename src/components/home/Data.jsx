import React from 'react';
import { HiOutlineArrowSmRight } from "react-icons/hi";
import { profile } from "../../data/profile";
import Social from "./Social";

// Renders **bold** segments from the profile text.
const withBold = (text) =>
  text.split("**").map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));

const Data = () => {
  const { greeting, headline, accent, headlineEnd, intro } = profile.hero;

  return (
    <div className="home__data">
        <h1 className="home__title">
            <span className="home__title-line">{greeting} </span>
            <span className="home__title-line">{headline} </span>
            <span className="home__title-line">
                <span className="home__title-accent">{accent}</span> {headlineEnd}
            </span>
        </h1>
        <p className="home__description">{withBold(intro)}</p>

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
