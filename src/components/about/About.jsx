import React, { useEffect, useRef, useState } from 'react';
import "./about.css";
import { HiOutlineArrowSmRight, HiX } from "react-icons/hi";
import RevealHeading from "../shared/RevealHeading";
import { about } from "../../data/about";
import { profile } from "../../data/profile";
import { Icon, Wallpaper } from "./drawings";

const TASKBAR = 40; // px, matches .about__taskbar
const PHONE = "(max-width: 768px)"; // there the window fills the width and stays put

const clamp = (value, max) => Math.max(0, Math.min(value, max));

// Lets the visitor drag the window by its title bar, always inside the desktop.
// It moves the element directly, so dragging never re-renders.
const useDrag = (windowRef) => {
  const grab = useRef(null); // where in the window the pointer took hold

  // A dragged position may be outside the desktop once the page changes size
  useEffect(() => {
    const reset = () => {
      grab.current = null;
      windowRef.current?.removeAttribute("style");
    };
    window.addEventListener("resize", reset);
    return () => window.removeEventListener("resize", reset);
  }, [windowRef]);

  const drop = () => { grab.current = null; };

  return {
    onPointerDown: (e) => {
      if (e.button !== 0 || e.target.closest("button") || window.matchMedia(PHONE).matches) return;
      const { offsetLeft, offsetTop } = windowRef.current;
      grab.current = { x: e.clientX - offsetLeft, y: e.clientY - offsetTop };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e) => {
      if (!grab.current) return;
      const box = windowRef.current;
      const desktop = box.offsetParent;
      box.style.left = `${clamp(e.clientX - grab.current.x, desktop.clientWidth - box.offsetWidth)}px`;
      box.style.top = `${clamp(e.clientY - grab.current.y, desktop.clientHeight - TASKBAR - box.offsetHeight)}px`;
    },
    onPointerUp: drop,
    onPointerCancel: drop,
  };
};

const About = () => {
  const { heading, files, status, cta } = about;
  const [openId, setOpenId] = useState(files[0].id);
  const windowRef = useRef(null);
  const iconsRef = useRef(null);
  const titleBar = useDrag(windowRef);
  const file = files.find(({ id }) => id === openId);

  const close = () => {
    // Keyboard users go back to the icon they came from
    iconsRef.current.querySelector(`[data-file="${openId}"]`).focus({ preventScroll: true });
    setOpenId(null);
  };

  return (
    <section className="about section" id="about">
        <div className="container about__container">
            <p className="section__label">About</p>
            <RevealHeading className="about__heading" text={heading} />

            <div className="about__desktop">
                <Wallpaper />
                <ul className="about__icons" ref={iconsRef}>
                    {files.map(({ id, icon, name }) => (
                        <li key={id}>
                            <button
                                type="button"
                                className="about__icon"
                                data-file={id}
                                aria-pressed={id === openId}
                                onClick={() => setOpenId(id)}
                            >
                                <Icon name={icon} />
                                {name}
                            </button>
                        </li>
                    ))}
                </ul>

                <div aria-live="polite">
                    {file && (
                        <div className="about__window" ref={windowRef}>
                            <div className="about__titlebar" {...titleBar}>
                                <span>{file.name}</span>
                                <button type="button" className="about__close" aria-label="Close window" onClick={close}><HiX /></button>
                            </div>
                            <div className="about__file" key={file.id}>
                                <h3>{file.title}</h3>
                                <p>{file.text}</p>
                                {file.link && (
                                    <a className="about__link" href={file.link.href}>{file.link.label} <HiOutlineArrowSmRight /></a>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <div className="about__taskbar">
                    <span>{profile.brand}</span>
                    <span className="about__status">{status}</span>
                </div>
            </div>

            <div className="about__more">
                <a href={cta.href} className="button button--flex">
                    {cta.label} <HiOutlineArrowSmRight className="button__icon" />
                </a>
            </div>
        </div>
    </section>
  );
}

export default About;
