import React, { useState } from "react";
import RevealHeading from "../shared/RevealHeading";
import FolderToggle from "../shared/FolderToggle";
import Cover from "./covers";
import "./blog.css";
import { blogHeading, blogPosts } from "../../data/blog";

const FIRST_COUNT = 3;

/**
 * The newest posts, as titles beside one large drawing, with a link to the page with all of them. The post you point at or tab to opens its excerpt and
 * brings up its drawing. Phones show every post in full, each under its own drawing.
 * Based on Aceternity UI's Sticky Scroll Reveal.
 */
const Blog = () => {
    const [active, setActive] = useState(blogPosts[0].slug);

    return (
        <section className="blog section" id="blog">
            <div className="blog__container container">
                <p className="section__label">Writing</p>
                <RevealHeading className="blog__heading" text={blogHeading} />
                <ul className="blog__list">
                    {blogPosts.slice(0, FIRST_COUNT).map(({ slug, title, excerpt, date, readTime, topic, cover }) => (
                        <li className={slug === active ? "blog__post blog__post--active" : "blog__post"} key={slug}>
                            <a
                                href={`#/blog/${slug}`}
                                className="blog__link"
                                onPointerEnter={() => setActive(slug)}
                                onFocus={() => setActive(slug)}
                            >
                                <Cover name={cover} />
                                <span className="blog__meta"><b>{topic}</b> · {date} · {readTime}</span>
                                <h3 className="blog__title">{title}</h3>
                                <div className="blog__more">
                                    <p className="blog__excerpt">{excerpt}</p>
                                </div>
                            </a>
                        </li>
                    ))}
                </ul>
                {blogPosts.length > FIRST_COUNT && (
                    <FolderToggle href="#/blog" label={`Show all ${blogPosts.length} posts`}>
                        {blogPosts.slice(FIRST_COUNT, FIRST_COUNT + 3).map(({ slug, cover }) => (
                            <Cover name={cover} key={slug} />
                        ))}
                    </FolderToggle>
                )}
            </div>
        </section>
    );
};

export default Blog;
