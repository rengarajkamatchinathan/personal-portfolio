import React from "react";
import "./story.css";
import { HiOutlineArrowSmLeft } from "react-icons/hi";
import { about } from "../../data/about";

// The long version of the About section, opened from "Read the full story" (#/story).
const Story = () => {
    return (
        <article className="story section">
            <div className="story__container container">
                <a href="#about" className="story__back">
                    <HiOutlineArrowSmLeft /> Back to home
                </a>
                <h1 className="story__heading">The full story</h1>
                <p className="story__lead">{about.storyLead}</p>

                {about.storySections.map(({ path, title, paragraphs }) => (
                    <section className="story__section" key={path}>
                        <h2 className="story__title">{title}</h2>
                        {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                    </section>
                ))}

                <section className="story__influences">
                    <h2 className="story__title">{about.influences.heading}</h2>
                    <div className="story__columns grid">
                        {about.influences.columns.map((column) => (
                            <div className="story__card" key={column.title}>
                                <h3 className="story__card-title">{column.title}</h3>
                                {column.items.map(({ name, note }) => (
                                    <div className="story__person" key={name}>
                                        <h4>{name}</h4>
                                        <p>{note}</p>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </article>
    );
};

export default Story;
