import React, { useEffect } from "react";
import "./blog.css";
import { HiOutlineArrowSmLeft } from "react-icons/hi";

const inline = (text) =>
    text.split(/\*\*(.+?)\*\*/).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));

const listItems = (block, marker) =>
    block.split("\n").map((line, i) => <li key={i}>{inline(line.replace(marker, ""))}</li>);

const renderBlock = (block, key) => {
    if (block.startsWith("### ")) return <h3 key={key}>{inline(block.slice(4))}</h3>;
    if (block.startsWith("## ")) return <h2 key={key}>{inline(block.slice(3))}</h2>;
    if (block.startsWith("> ")) return <blockquote key={key}>{inline(block.slice(2))}</blockquote>;
    if (block.startsWith("- ")) return <ul key={key}>{listItems(block, /^- /)}</ul>;
    if (/^\d+\. /.test(block)) return <ol key={key}>{listItems(block, /^\d+\. /)}</ol>;
    return <p key={key}>{inline(block)}</p>;
};

// Odd parts are fenced code; the rest splits on blank lines, with each heading as its own block.
const renderMarkdown = (markdown) =>
    markdown.split(/```\w*\n([\s\S]*?)```/).map((part, i) => {
        if (i % 2) return <pre key={i} tabIndex={0}><code>{part.trim()}</code></pre>;
        return part
            .replace(/^(#+ .*)$/gm, "$1\n")
            .split(/\n{2,}/)
            .map((block) => block.trim())
            .filter(Boolean)
            .map((block, j) => renderBlock(block, `${i}-${j}`));
    });

// A full post, opened from the blog list (#/blog/<slug>).
const BlogPost = ({ post }) => {
    useEffect(() => {
        const siteTitle = document.title;
        document.title = post.title;
        return () => { document.title = siteTitle; };
    }, [post]);

    return (
        <article className="post section">
            <div className="post__container container">
                <a href="#blog" className="post__back">
                    <HiOutlineArrowSmLeft /> Back to blog
                </a>
                <h1 className="post__heading">{post.title}</h1>
                <p className="post__meta">{post.date} · {post.readTime} read</p>
                <div className="post__body">{renderMarkdown(post.content)}</div>
            </div>
        </article>
    );
};

export default BlogPost;
