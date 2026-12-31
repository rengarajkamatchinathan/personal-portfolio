import React, { useEffect, useState } from 'react';
import RevealHeading from "../shared/RevealHeading";
import "./contact.css";
import emailjs from '@emailjs/browser';
import { HiCheck } from "react-icons/hi";
import { profile } from "../../data/profile";

// "https://github.com/someone" → "@someone" (with or without a trailing slash)
const handle = (url) => `@${url.split("/").filter(Boolean).pop()}`;

const details = [
    { label: "Email", text: profile.email, href: `mailto:${profile.email}` },
    { label: "Phone", text: profile.phone, href: `tel:${profile.phone.replace(/\s/g, "")}` },
    { label: "LinkedIn", text: handle(profile.linkedin), href: profile.linkedin },
    { label: "GitHub", text: handle(profile.github), href: profile.github },
    { label: "LeetCode", text: handle(profile.leetcode), href: profile.leetcode },
    { label: "X", text: profile.xHandle, href: profile.x },
];

const messages = {
    sent: "Message sent. Thank you!",
    failed: `That didn't send. Please try again, or email ${profile.email}.`,
};

const SENT_MS = 2500; // how long the button shows its check mark

const Contact = () => {
    const [status, setStatus] = useState("idle"); // idle | sending | sent | failed
    const [celebrating, setCelebrating] = useState(false);

    // The check mark and the ripple, only after the email has really gone out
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
        <section className="contact section" id="contact">
            <div className="container">
                <div className="contact__panel">
                    {celebrating && <span className="contact__ripple" aria-hidden="true" />}
                    <div>
                        <p className="section__label">Contact</p>
                        <RevealHeading className="contact__heading" text="Got a hard problem? Let's talk." />
                        <p className="contact__intro">I'm open to work on AI agents, cloud and full-stack products.</p>
                        <dl className="contact__details">
                            {details.map(({ label, text, href }) => (
                                <div key={label}>
                                    <dt>{label}</dt>
                                    <dd><a href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noreferrer" })}>{text}</a></dd>
                                </div>
                            ))}
                        </dl>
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
            </div>
        </section>
    );
}

export default Contact;
