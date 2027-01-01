import React, { useEffect } from "react";
import "./blog.css";
import { HiOutlineArrowSmLeft } from "react-icons/hi";
import CodeBlock from "./CodeBlock";
import InstagramPage from "./InstagramPage";

const LINK = /^\[(.+)\]\((.+)\)$/;

// **bold** and [links](https://…)
const inline = (text) =>
    text.split(/(\*\*.+?\*\*|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
        if (i % 2 === 0) return part;
        const link = part.match(LINK);
        return link
            ? <a href={link[2]} target="_blank" rel="noopener noreferrer" key={i}>{link[1]}</a>
            : <strong key={i}>{part.slice(2, -2)}</strong>;
    });

const listItems = (block, marker) =>
    block.split("\n").map((line, i) => <li key={i}>{inline(line.replace(marker, ""))}</li>);

const renderBlock = (block, key) => {
    if (block === "::instagram") return <InstagramPage key={key} />;
    if (block.startsWith("### ")) return <h3 key={key}>{inline(block.slice(4))}</h3>;
    if (block.startsWith("## ")) return <h2 key={key}>{inline(block.slice(3))}</h2>;
    if (block.startsWith("> ")) return <blockquote key={key}>{inline(block.slice(2))}</blockquote>;
    if (block.startsWith("- ")) return <ul key={key}>{listItems(block, /^- /)}</ul>;
    if (/^\d+\. /.test(block)) return <ol key={key}>{listItems(block, /^\d+\. /)}</ol>;
    return <p key={key}>{inline(block)}</p>;
};

const FENCE = /```(\w*)\n([\s\S]*?)```/g;
// Fenced blocks with only blank space between them belong together and become tabs
const FENCE_GROUP = /((?:```\w*\n[\s\S]*?```\s*)+)/;

// Odd parts are fenced code; the rest splits on blank lines, with each heading as its own block.
const renderMarkdown = (markdown) =>
    markdown.split(FENCE_GROUP).map((part, i) => {
        if (i % 2) {
            const files = [...part.matchAll(FENCE)].map(([, language, code]) => ({ language: language || "code", code: code.trim() }));
            return <CodeBlock files={files} key={i} />;
        }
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
                    <HiOutlineArrowSmLeft /> Back to writing
                </a>
                <h1 className="post__heading">{post.title}</h1>
                <p className="post__meta">{post.date} · {post.readTime} read</p>
                <div className="post__body">{renderMarkdown(post.content)}</div>
            </div>
        </article>
    );
};

export default BlogPost;
