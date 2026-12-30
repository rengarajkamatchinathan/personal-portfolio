import React, { useState } from 'react';
import './services.css';
import { HiOutlineClipboardList, HiOutlineArrowSmRight, HiOutlineCheckCircle, HiX } from 'react-icons/hi';
import { services } from "../../data/services";
import { capabilities } from "../../data/capabilities";

const Services = () => {
    const [openDomain, setOpenDomain] = useState(null);

    return (
    <section className="services section" id="services">
        <h2 className="section__title">Services</h2>
        <span className="section__subtitle">What I build</span>

        <div className="services__container container grid">
            {services.map(({ title, domain, description }) => {
                const { tagline, tools } = capabilities.domains.find((d) => d.title === domain);
                return (
                    <div className="services__content" key={domain}>
                        <div>
                            <HiOutlineClipboardList className="services__icon" />
                            <h3 className="services__title">{title[0]}<br />{title[1]}</h3>
                        </div>
                        <span className="services__button" onClick={() => setOpenDomain(domain)}>
                            View More
                            <HiOutlineArrowSmRight className="services__button-icon" />
                        </span>
                        <div className={openDomain === domain ? "services__modal active-modal" : "services__modal"}>
                            <div className="services__modal-content">
                                <HiX onClick={() => setOpenDomain(null)} className="services__modal-close" />
                                <h3 className="services__modal-title">{title.join(" ")}</h3>
                                <p className="services__modal-description">{description}</p>
                                <ul className="services__modal-services grid">
                                    <li className="services__modal-service">
                                        <HiOutlineCheckCircle className="services__modal-icon" />
                                        <p className="services__modal-info">{tagline}</p>
                                    </li>
                                    <li className="services__modal-service">
                                        <HiOutlineCheckCircle className="services__modal-icon" />
                                        <p className="services__modal-info">{tools.join(", ")}</p>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    </section>
  );
}

export default Services;
