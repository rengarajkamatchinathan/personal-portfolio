import React, { useEffect, useState } from 'react';
import RevealHeading from "../shared/RevealHeading";
import NightSky from "./NightSky";
import "./contact.css";
import emailjs from '@emailjs/browser';
import { FiCode, FiGithub, FiInstagram, FiLinkedin, FiMail, FiPhone, FiTwitter } from "react-icons/fi";
import { HiCheck } from "react-icons/hi";
import { profile } from "../../data/profile";

const links = [
    { text: profile.email, href: `mailto:${profile.email}`, Icon: FiMail },
    { text: profile.phone, href: `tel:${profile.phone.replace(/\s/g, "")}`, Icon: FiPhone },
    { text: "LinkedIn", href: profile.linkedin, Icon: FiLinkedin },
    { text: "GitHub", href: profile.github, Icon: FiGithub },
    { text: "LeetCode", href: profile.leetcode, Icon: FiCode },
    { text: "X", href: profile.x, Icon: FiTwitter },
    { text: "Instagram", href: profile.instagram, Icon: FiInstagram },
];

// Places the header has no link to
const pages = [
    { text: "About", href: "#about" },
    { text: "My story", href: "#/story" },
    { text: "Certifications", href: "#certifications" },
];

const messages = {
    sent: "Message sent. Thank you!",
    failed: `That didn't send. Please try again, or email ${profile.email}.`,
};

const SENT_MS = 2500; // how long the button shows its check mark

/** The contact section, which is also the footer of every page. */
const Contact = () => {
    const [status, setStatus] = useState("idle"); // idle | sending | sent | failed
    const [celebrating, setCelebrating] = useState(false);

    // The check mark and the shooting stars, only after the email has really gone out
    useEffect(() => {
        if (status !== "sent") return;
        setCelebrating(true);
        const timeout = setTimeout(() => setCelebrating(false), SENT_MS);
        return () => {
            clearTimeout(timeout);
            setCelebrating(false);
        };
    }, [status]);

    const sendEmail = async (e) => {
        e.preventDefault();
        const form = e.target;
        setStatus("sending");
        try {
            await emailjs.sendForm('service_wujfppt', 'template_6wizudt', form, '0mkOsld4uolZ3enJe');
            form.reset();
            setStatus("sent");
        } catch {
            setStatus("failed"); // keeps what the visitor typed
        }
    };

    return (
        <footer className="contact" id="contact">
            <NightSky wish={celebrating} />
            <div className="container contact__content">
                <div>
                    <p className="section__label">Contact</p>
                    {/* The non-breaking spaces keep the second sentence on one line */}
                    <RevealHeading className="contact__heading" text={"Got a hard problem? My\u00a0light's\u00a0on."} />
                    <p className="contact__intro">I'm open to work on AI agents, cloud and full-stack products.</p>
                    <ul className="contact__links">
                        {links.map(({ text, href, Icon }) => (
                            <li key={text}>
                                <a href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noreferrer" })}>
                                    <Icon aria-hidden="true" /> {text}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Field names must match the EmailJS template */}
                <form onSubmit={sendEmail} className="contact__form">
                    <label>
                        Name
                        <input type="text" name="name" placeholder="Your name" autoComplete="name" required />
                    </label>
                    <label>
                        Email
                        <input type="email" name="email" placeholder="you@company.com" autoComplete="email" required />
                    </label>
                    <label className="contact__message">
                        Message
                        <textarea name="project" placeholder="Tell me what's on your mind" required></textarea>
                    </label>
                    <button type="submit" className="button contact__send" disabled={status === "sending"}>
                        {status === "sending" && <span className="contact__spinner" aria-hidden="true" />}
                        {celebrating && <HiCheck className="contact__check" aria-hidden="true" />}
                        {status === "sending" ? "Sending..." : celebrating ? "Sent" : "Send message"}
                    </button>
                    <p role="status" className={`contact__result ${status === "failed" ? "contact__result--failed" : ""}`}>
                        {messages[status]}
                    </p>
                </form>
            </div>
            <div className="container contact__bottom">
                <span>© {new Date().getFullYear()} {profile.brand}</span>
                <nav className="contact__pages" aria-label="More pages">
                    {pages.map(({ text, href }) => <a key={text} href={href}>{text}</a>)}
                </nav>
            </div>
        </footer>
    );
}

export default Contact;
