import React from 'react';
import "./footer.css";
import { FiArrowRight } from "react-icons/fi";
import { socialLinks } from "./socialLinks";
import { profile } from "../../data/profile";

const linkGroups = [
    {
        title: "General",
        links: [
            { label: "Home", href: "#home" },
            { label: "About", href: "#about" },
            { label: "My story", href: "#/story" },
            { label: "Writing", href: "#blog" },
            { label: "Projects", href: "#portfolio" },
        ],
    },
    {
        title: "Specifics",
        links: [
            { label: "Technical Stack", href: "#skills" },
            { label: "Experience", href: "#experience" },
            { label: "Certifications", href: "#certifications" },
            { label: "Contact", href: "#contact" },
        ],
    },
    {
        title: "Extra",
        links: [
            { label: "GitHub", href: profile.github, external: true },
            { label: "LinkedIn", href: profile.linkedin, external: true },
            { label: "LeetCode", href: profile.leetcode, external: true },
        ],
    },
];

const newTab = { target: "_blank", rel: "noreferrer" };

const Footer = () => {
  return (
    <footer className="footer">
        <div className="container">
            <div className="footer__main">
                <div>
                    <h2 className="footer__title">Have a hard problem?</h2>
                    <p className="footer__text">I always pick the harder one. Tell me what you're building.</p>
                    <a href={`mailto:${profile.email}`} className="footer__button">
                        Email me <FiArrowRight aria-hidden="true" />
                    </a>
                </div>
                <nav className="footer__columns" aria-label="Footer">
                    {linkGroups.map(({ title, links }) => (
                        <div key={title}>
                            <h3 className="footer__heading">{title}</h3>
                            <ul>
                                {links.map(({ label, href, external }) => (
                                    <li key={label}>
                                        <a href={href} className="footer__link" {...(external && newTab)}>{label}</a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </nav>
            </div>
            <div className="footer__bottom">
                <span className="footer__copy">© {new Date().getFullYear()} {profile.brand}</span>
                <div className="footer__social">
                    {socialLinks.map(({ label, href, Icon }) => (
                        <a key={label} href={href} aria-label={label} className="footer__social-link" {...newTab}>
                            <Icon />
                        </a>
                    ))}
                </div>
            </div>
        </div>
    </footer>
  );
}

export default Footer;
