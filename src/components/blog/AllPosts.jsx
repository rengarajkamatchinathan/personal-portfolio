import React, { useEffect, useState } from "react";
import { FiBookmark, FiInstagram } from "react-icons/fi";
import Cover from "./covers";
import "./blog.css";
import "./allPosts.css";
import { blogHeading, blogPosts } from "../../data/blog";
import { profile } from "../../data/profile";

const ALL = "All topics";
const TOPICS = [ALL, ...new Set(blogPosts.map(({ topic }) => topic))];
const TABS = ["Latest", "Quick reads", "Saved"];

const SAVED_KEY = "savedPosts";

// Storage can be blocked, in which case posts stay saved until the page is closed
const readSaved = () => {
    try {
        const slugs = JSON.parse(localStorage.getItem(SAVED_KEY));
        return Array.isArray(slugs) ? slugs : [];
    } catch {
        return [];
    }
};

// Keeps the chosen topic and tab after reading a post and coming back
let lastView = { topic: ALL, tab: TABS[0] };

/** Every post on one page (#/blog): topics on the left, the list, and a card about me. */
const AllPosts = () => {
    const [view, setView] = useState(lastView);
    const [saved, setSaved] = useState(readSaved);
    const { topic, tab } = view;

    useEffect(() => {
        const siteTitle = document.title;
        document.title = `Writing — ${profile.brand}`;
        return () => { document.title = siteTitle; };
    }, []);

    const change = (part) => {
        lastView = { ...view, ...part };
        setView(lastView);
    };

    const toggleSaved = (slug) => {
        const next = saved.includes(slug) ? saved.filter((other) => other !== slug) : [...saved, slug];
        setSaved(next);
        try {
            localStorage.setItem(SAVED_KEY, JSON.stringify(next));
        } catch { /* see readSaved */ }
    };

    const posts = blogPosts.filter((post) =>
        (topic === ALL || post.topic === topic) && (tab !== "Saved" || saved.includes(post.slug)));
    if (tab === "Quick reads") posts.sort((a, b) => parseInt(a.readTime, 10) - parseInt(b.readTime, 10));

    return (
        <section className="feed section">
            <div className="feed__container">
                <header className="feed__banner">
                    <h1 className="feed__heading">{blogHeading}</h1>
                    <p>Everything I've written about AI, the cloud and sharing what I learn.</p>
                </header>
                <div className="feed__columns">
                    <div className="feed__topics" role="group" aria-label="Topic">
                        {TOPICS.map((name) => (
                            <button type="button" className="feed__topic" aria-pressed={name === topic} onClick={() => change({ topic: name })} key={name}>
                                {name}
                            </button>
                        ))}
                    </div>
                    <div>
                        <div className="feed__tabs" role="group" aria-label="Show">
                            {TABS.map((name) => (
                                <button type="button" className="feed__tab" aria-pressed={name === tab} onClick={() => change({ tab: name })} key={name}>
                                    {name}
                                </button>
                            ))}
                        </div>
                        <ul>
                            {posts.map(({ slug, title, date, readTime, topic: postTopic, cover }) => (
                                <li className="feed__post" key={slug}>
                                    <button
                                        type="button"
                                        className="feed__save"
                                        aria-pressed={saved.includes(slug)}
                                        aria-label={`Save “${title}”`}
                                        onClick={() => toggleSaved(slug)}
                                    >
                                        <FiBookmark aria-hidden="true" />
                                    </button>
                                    <a href={`#/blog/${slug}`} className="blog__link feed__link">
                                        <span className="feed__text">
                                            <span className="blog__meta"><b>{postTopic}</b> · {date} · {readTime}</span>
                                            <h2 className="feed__title">{title}</h2>
                                        </span>
                                        <Cover name={cover} />
                                    </a>
                                </li>
                            ))}
                        </ul>
                        {posts.length === 0 && (
                            <div className="feed__empty">
                                <p>{saved.length ? "None of your saved posts are on this topic." : "Nothing saved yet. Use the bookmark beside a post to keep it here."}</p>
                                <button type="button" className="feed__topic" onClick={() => change({ topic: ALL, tab: TABS[0] })}>Show all posts</button>
                            </div>
                        )}
                    </div>
                    <aside className="feed__aside">
                        <div className="feed__card feed__card--dark">
                            <img src={profile.avatar} alt="" width="64" height="64" />
                            <h2>Written by {profile.name}</h2>
                            <p>I also share what I know on Instagram, where {profile.instagramCard.followers} people follow along.</p>
                            <a href={profile.instagram} target="_blank" rel="noopener noreferrer" className="feed__button">
                                <FiInstagram aria-hidden="true" /> See my page
                            </a>
                        </div>
                        <div className="feed__card">
                            <h2>Want me to cover something?</h2>
                            <p>Tell me what you're stuck on. It might be the next post.</p>
                            <a href="#contact" className="feed__button feed__button--dark">Ask me</a>
                        </div>
                    </aside>
                </div>
            </div>
        </section>
    );
};

export default AllPosts;
