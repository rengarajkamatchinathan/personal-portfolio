import React, { useEffect, useRef, useState } from "react";
import "./story.css";
import { HiOutlineArrowSmLeft } from "react-icons/hi";
import RichText from "../shared/RichText";
import { about } from "../../data/about";
import { profile } from "../../data/profile";

const PAGE_TITLE = "The full story";
const { portrait, storyLead, storySections, influences } = about;

const chapters = [
    ...storySections.map(({ path, title }) => ({ id: path, title })),
    { id: "influences", title: influences.heading },
];

// The chapter currently crossing the upper part of the screen.
const useActiveChapter = (articleRef) => {
    const [active, setActive] = useState(chapters[0].id);

    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            const current = entries.find((entry) => entry.isIntersecting);
            if (current) setActive(current.target.dataset.chapter);
        }, { rootMargin: "-25% 0px -70% 0px" });
        articleRef.current.querySelectorAll("[data-chapter]").forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, [articleRef]);

    return active;
};

// The long version of the About section, opened from "Read the full story" (#/story).
const Story = () => {
    const articleRef = useRef(null);
    const active = useActiveChapter(articleRef);

    useEffect(() => {
        const siteTitle = document.title;
        document.title = `${PAGE_TITLE} — ${profile.brand}`;
        return () => { document.title = siteTitle; };
    }, []);

    // Buttons rather than #links, because the URL hash decides which page is shown.
    const goTo = (id) => articleRef.current.querySelector(`[data-chapter="${id}"]`).scrollIntoView();

    return (
        <article className="story section" ref={articleRef}>
            <div className="story__container container">
                <a href="#about" className="story__back">
                    <HiOutlineArrowSmLeft /> Back to home
                </a>

                <header className="story__intro">
                    <div>
                        <h1 className="story__heading">{PAGE_TITLE}</h1>
                        <p className="story__lead">{storyLead}</p>
                    </div>
                    <img className="story__portrait" src={`${process.env.PUBLIC_URL}${portrait.src}`} alt={portrait.alt} />
                </header>

                <div className="story__layout">
                    <nav className="story__nav" aria-label="Chapters">
                        <ul>
                            {chapters.map(({ id, title }) => (
                                <li key={id}>
                                    <button
                                        type="button"
                                        className="story__nav-link"
                                        aria-current={active === id ? "true" : undefined}
                                        onClick={() => goTo(id)}
                                    >
                                        {title}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <div className="story__chapters">
                        {storySections.map(({ path, title, paragraphs }) => (
                            <section className="story__section" data-chapter={path} key={path}>
                                <h2 className="story__title">{title}</h2>
                                {paragraphs.map((paragraph) => <p key={paragraph}><RichText text={paragraph} /></p>)}
                            </section>
                        ))}
                    </div>
                </div>

                <section className="story__influences" data-chapter="influences">
                    <h2 className="story__title">{influences.heading}</h2>
                    <div className="story__columns">
                        {influences.columns.map((column) => (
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
