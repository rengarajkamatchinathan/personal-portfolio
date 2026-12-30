import React, {useEffect, useState} from "react";
import './header.css';
import { HiOutlineHome, HiOutlineUser, HiOutlineBadgeCheck, HiOutlinePhotograph, HiOutlinePencilAlt, HiOutlineMail, HiX, HiOutlineMenu } from "react-icons/hi";
import { profile } from "../../data/profile";
import EncryptedLink from "../shared/EncryptedLink";


const Header = () => {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY >= 80);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const[Toggle, showMenu] = useState(false);
    const[activeNav, setActiveNav] = useState("#home");

    return(
        <header className={scrolled ? "header scroll-header" : "header"}>
            <nav className="nav container">
                <EncryptedLink href="#home" className="nav__logo" text={profile.brand} />
                <div className={Toggle ? "nav__menu show-menu" : "nav__menu"}>
                    <ul className="nav__list grid">
                        <li className="nav__item">
                            <EncryptedLink text="Home" href="#home" onClick={() => setActiveNav("#home")} 
                            className={activeNav === "#home" ? "nav__link active-link" : "nav__link"}>
                                <HiOutlineHome className="nav__icon"/>
                            </EncryptedLink>
                        </li>
                        <li className="nav__item">
                            <EncryptedLink text="About" href="#about" onClick={() => setActiveNav("#about")} 
                            className={activeNav === "#about" ? "nav__link active-link" : "nav__link"}>
                                <HiOutlineUser className="nav__icon"/>
                            </EncryptedLink>
                        </li>
                        <li className="nav__item">
                            <EncryptedLink text="Skills" href="#skills" onClick={() => setActiveNav("#skills")} 
                            className={activeNav === "#skills" ? "nav__link active-link" : "nav__link"}>
                                <HiOutlineBadgeCheck className="nav__icon"/>
                            </EncryptedLink>
                        </li>
                        <li className="nav__item">
                            <EncryptedLink text="Projects" href="#portfolio" onClick={() => setActiveNav("#portfolio")} 
                            className={activeNav === "#portfolio" ? "nav__link active-link" : "nav__link"}>
                                <HiOutlinePhotograph className="nav__icon"/>
                            </EncryptedLink>
                        </li>
                        <li className="nav__item">
                            <EncryptedLink text="Blog" href="#blog" onClick={() => setActiveNav("#blog")} 
                            className={activeNav === "#blog" ? "nav__link active-link" : "nav__link"}>
                                <HiOutlinePencilAlt className="nav__icon"/>
                            </EncryptedLink>
                        </li>
                        <li className="nav__item">
                            <EncryptedLink text="Contact" href="#contact" onClick={() => setActiveNav("#contact")} 
                            className={activeNav === "#contact" ? "nav__link active-link" : "nav__link"}>
                                <HiOutlineMail className="nav__icon"/>
                            </EncryptedLink>
                        </li>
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

export default Header