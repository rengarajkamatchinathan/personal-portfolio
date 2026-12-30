import React from 'react';
import "./footer.css";
import { socialLinks } from "../home/Social";
import { profile } from "../../data/profile";

const Footer = () => {
  return (
    <footer className="footer">
        <div className="footer__container container">
            <h1 className="footer__title">{profile.brand}</h1>
            <ul className="footer__list">
                <li>
                    <a href="#about" className="footer__link">About</a>
                </li>
                <li>
                    <a href="#portfolio" className="footer__link">Projects</a>
                </li>
                <li>
                    <a href="#certifications" className="footer__link">Certifications</a>
                </li>
            </ul>
            <div className="footer__social">
                {socialLinks.map(({ label, href, Icon }) => (
                    <a key={label} href={href} aria-label={label} className="home__social-icon" target="_blank" rel="noreferrer">
                        <Icon />
                    </a>
                ))}
            </div>
            <span className="footer__copy"></span>
        </div>
    </footer>
  );
}

export default Footer;