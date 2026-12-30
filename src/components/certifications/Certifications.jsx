import React from "react";
import RevealHeading from "../shared/RevealHeading";
import "./certifications.css";
import { certifications } from "../../data/certifications";

// Newest first
const sorted = [...certifications].sort((a, b) => b.year - a.year);

const Certifications = () => {
    return (
        <section className="certifications section" id="certifications">
            <div className="container">
                <p className="section__label">Certifications</p>
                <RevealHeading className="certifications__heading" text="What I'm certified in" />
                <div className="certifications__grid">
                    {sorted.map(({ id, name, issuer, code, year, logo, url }) => (
                        <a
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="certifications__card"
                            key={id}
                        >
                            <span className="certifications__top">
                                <span className="certifications__logo">
                                    <img src={process.env.PUBLIC_URL + logo} alt="" />
                                </span>
                                <span>{year}</span>
                            </span>
                            <h3>{name}</h3>
                            <span className="certifications__issuer">{issuer}{code && <> · <span className="certifications__code">{code}</span></>}</span>
                            <span className="certifications__verify">Verify <span aria-hidden="true">↗</span></span>
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default Certifications;
