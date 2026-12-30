import React from "react";
import RevealHeading from "../shared/RevealHeading";
import "./blog.css";
import { blogHeading, blogPosts } from "../../data/blog";

const Blog = () => (
    <section className="blog section" id="blog">
        <div className="blog__container container">
            <p className="section__label">Blog</p>
            <RevealHeading className="blog__heading" text={blogHeading} />
            <ul className="blog__list">
                {blogPosts.map(({ slug, title, excerpt, date, readTime }) => (
                    <li key={slug}>
                        <a href={`#/blog/${slug}`} className="blog__row">
                            <span className="blog__meta">{date}</span>
                            <div>
                                <h3 className="blog__title">{title}</h3>
                                <p className="blog__excerpt">{excerpt}</p>
                            </div>
                            <span className="blog__meta">{readTime}</span>
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    </section>
);

export default Blog;
