import React, { useEffect, useState } from 'react';
import { HiOutlineArrowSmRight, HiOutlineCheckCircle, HiX } from 'react-icons/hi';
import { FaAngleLeft, FaAngleRight } from "react-icons/fa6";

const SLIDE_MS = 4000;

const ProjectItems = ({ item }) => {
    const [open, setOpen] = useState(false);
    const [imageIndex, setImageIndex] = useState(0);
    const images = item.screenshots || [];
    const count = images.length;
    const move = (step) => setImageIndex((index) => (index + step + count) % count);

    // Auto-advance the slideshow, only while the modal is open
    useEffect(() => {
        if (!open || count < 2) return;
        const timeout = setTimeout(() => setImageIndex((imageIndex + 1) % count), SLIDE_MS);
        return () => clearTimeout(timeout);
    }, [open, imageIndex, count]);

    const links = [
        { label: "Live", href: item.live },
        { label: "Source Code", href: item.github },
    ].filter((link) => link.href);

    return (
    <>
        <div className="project__card">
            {item.image
                ? <img className="project__img" src={process.env.PUBLIC_URL + item.image} alt="" loading="lazy" />
                : <div className="project__img project__img-empty">{item.title}</div>}
            <h3 className="project__title">{item.title}</h3>
            <span className="project__button" onClick={() => setOpen(true)}>
                View <HiOutlineArrowSmRight className="project__button-icon" />
            </span>
        </div>

        <div className={open ? "services__modal active-modal" : "services__modal"}>
            <div className="services__modal-content project__modal-content">
                <HiX onClick={() => setOpen(false)} className="services__modal-close" />
                <h3 className="services__modal-title">{item.title}</h3>

                {open && count > 0 && (
                    <div className="project__slider">
                        {count > 1 && <FaAngleLeft onClick={() => move(-1)} />}
                        <img className="project__img" src={process.env.PUBLIC_URL + images[imageIndex]} alt="" />
                        {count > 1 && <FaAngleRight onClick={() => move(1)} />}
                    </div>
                )}
                <p className="project__modal-stack">[{item.tags.join(", ")}]</p>
                <p className="project__modal-description">{item.description}</p>
                <ul className="services__modal-services grid">
                    {links.map(({ label, href }) => (
                        <li className="services__modal-service" key={label}>
                            <HiOutlineCheckCircle className="services__modal-icon" />
                            <p>{label}:</p>
                            <p className="services__modal-info">
                                <a href={href} target="_blank" rel="noreferrer">{href}</a>
                            </p>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    </>
    );
}

export default ProjectItems;
