import React from "react";
import "./certifications.css";
import { HiOutlineArrowSmRight } from "react-icons/hi";
import { certifications } from "../../data/certifications";

const Certifications = () => {
    return (
        <section className="certifications section" id="certifications">
            <h2 className="section__title">Certifications</h2>
            <span className="section__subtitle">Credentials I've earned along the way</span>

            <div className="certifications__container container grid">
                {certifications.map(({ id, name, issuer, year, logo, url }) => (
                    <div className="certifications__card" key={id}>
                        <img src={process.env.PUBLIC_URL + logo} alt="" className="certifications__logo" />
                        <h3 className="certifications__name">{name}</h3>
                        <span className="certifications__issuer">{issuer} · {year}</span>
                        <a href={url} className="services__button" target="_blank" rel="noreferrer">
                            Verify <HiOutlineArrowSmRight className="services__button-icon" />
                        </a>
                    </div>
                ))}
            </div>
        </section>
    );
}

export default Certifications;
