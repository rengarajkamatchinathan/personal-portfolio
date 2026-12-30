import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { HiX } from 'react-icons/hi';
import { FaAngleLeft, FaAngleRight } from "react-icons/fa6";
import { TerminalCover } from "./ProjectItems";

const SLIDE_MS = 4000;

const ProjectModal = ({ item, onClose }) => {
    const dialogRef = useRef(null);
    const [index, setIndex] = useState(0);
    const images = item.screenshots || [];
    const count = images.length;
    const move = (step) => setIndex((index + step + count) % count);

    // Native dialog: handles Escape and focus. Layout effect, so it closes before it is
    // removed from the page and focus goes back to the card.
    useLayoutEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog.open) dialog.showModal();
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = "";
            dialog.close();
        };
    }, []);

    useEffect(() => {
        if (count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const timeout = setTimeout(() => setIndex((index + 1) % count), SLIDE_MS);
        return () => clearTimeout(timeout);
    }, [index, count]);

    return (
        <dialog
            ref={dialogRef}
            className="project__modal"
            aria-labelledby="project-modal-title"
            onClose={onClose}
            onClick={(e) => e.target === dialogRef.current && onClose()}
        >
            <div className="project__modal-inner">
                <button type="button" className="project__round project__close" aria-label="Close" onClick={onClose}><HiX /></button>
                <div className="project__stage">
                    {count > 0
                        ? <img src={process.env.PUBLIC_URL + images[index]} alt={`${item.title} screenshot ${index + 1} of ${count}`} />
                        : <TerminalCover />}
                    {count > 1 && (
                        <>
                            <button type="button" className="project__round project__prev" aria-label="Previous screenshot" onClick={() => move(-1)}><FaAngleLeft /></button>
                            <button type="button" className="project__round project__next" aria-label="Next screenshot" onClick={() => move(1)}><FaAngleRight /></button>
                            <span className="project__count">{index + 1} / {count}</span>
                        </>
                    )}
                </div>
                <div className="project__modal-body">
                    <h3 id="project-modal-title">{item.title}</h3>
                    <p>{item.description}</p>
                    <ul className="project__tags">
                        {item.tags.map((tag) => <li key={tag}>{tag}</li>)}
                    </ul>
                    {(item.live || item.github) && (
                        <div className="project__links">
                            {item.live && <a className="button" href={item.live} target="_blank" rel="noreferrer">Open live site</a>}
                            {item.github && <a className="button project__source" href={item.github} target="_blank" rel="noreferrer">Source code</a>}
                        </div>
                    )}
                </div>
            </div>
        </dialog>
    );
};

export default ProjectModal;
