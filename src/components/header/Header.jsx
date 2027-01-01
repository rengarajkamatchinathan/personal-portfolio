import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import './header.css';
import { HiOutlineHome, HiOutlineBriefcase, HiOutlinePhotograph, HiOutlineCode, HiOutlinePencilAlt, HiOutlineMail, HiX, HiOutlineMenu } from "react-icons/hi";
import { profile } from "../../data/profile";
import EncryptedLink from "../shared/EncryptedLink";

// In the order the sections appear on the page
const LINKS = [
    { id: "home", text: "Home", Icon: HiOutlineHome },
    { id: "experience", text: "Experience", Icon: HiOutlineBriefcase },
    { id: "portfolio", text: "Projects", Icon: HiOutlinePhotograph },
    { id: "skills", text: "Technical Stack", Icon: HiOutlineCode },
    { id: "blog", text: "Writing", Icon: HiOutlinePencilAlt },
    { id: "contact", text: "Contact", Icon: HiOutlineMail },
];

const READING_LINE = 0.4; // a section counts as current once its top passes this far down the screen

// The link that a separate page belongs to, if any
const linkOfPage = (page) =>
    (page.startsWith("#/projects/") && "portfolio") || (page.startsWith("#/blog") && "blog") || null;

const currentSection = () => {
    const line = window.innerHeight * READING_LINE;
    const passed = [...document.querySelectorAll("main > section[id], footer[id]")].filter((el) => el.getBoundingClientRect().top <= line);
    return passed.length ? passed[passed.length - 1].id : "home";
};

// On larger screens the bar shrinks to a pill once the page scrolls, and a marker slides to the
// section in view. Based on Aceternity UI's Resizable Navbar.
const Header = ({ page }) => {
    const [scrolled, setScrolled] = useState(false);
    const [section, setSection] = useState("home");
    const[Toggle, showMenu] = useState(false);
    const listRef = useRef(null);
    const markerRef = useRef(null);
    // Sections without a link of their own, such as About, leave no link active
    const active = page ? linkOfPage(page) : section;

    useEffect(() => {
        const update = () => {
            setScrolled(window.scrollY >= 80);
            if (!page) setSection(currentSection());
        };
        update();
        window.addEventListener("scroll", update, { passive: true });
        return () => window.removeEventListener("scroll", update);
    }, [page]);

    // Again whenever the list changes size, for example when the web font arrives
    useLayoutEffect(() => {
        const place = () => {
            const link = listRef.current.querySelector(".active-link");
            const { style } = markerRef.current;
            style.opacity = link ? 1 : 0;
            if (!link) return;
            style.width = `${link.offsetWidth}px`;
            style.transform = `translateX(${link.offsetLeft}px)`;
        };
        place();
        const observer = new ResizeObserver(place);
        observer.observe(listRef.current);
        return () => observer.disconnect();
    }, [active]);

    return(
        <header className={scrolled ? "header scroll-header" : "header"}>
            <nav className="nav container">
                <EncryptedLink href="#home" className="nav__logo" text={profile.brand} />
                <div className={Toggle ? "nav__menu show-menu" : "nav__menu"}>
                    <ul className="nav__list grid" ref={listRef}>
                        <li className="nav__marker" ref={markerRef} aria-hidden="true"></li>
                        {LINKS.map(({ id, text, Icon }) => (
                            <li className="nav__item" key={id}>
                                <EncryptedLink
                                    text={text}
                                    href={`#${id}`}
                                    className={active === id ? "nav__link active-link" : "nav__link"}
                                    aria-current={active === id ? "true" : undefined}
                                >
                                    <Icon className="nav__icon"/>
                                </EncryptedLink>
                            </li>
                        ))}
                    </ul>
                    <HiX className="nav__close" onClick={() => showMenu(!Toggle)} />
                </div>
                <div className="nav__toggle" onClick={() => showMenu(!Toggle)}>
                    <HiOutlineMenu />
                </div>
            </nav>
        </header>
    )
}

export default Header;
