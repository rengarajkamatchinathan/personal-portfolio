import React from "react";
import { FiInstagram, FiGithub, FiLinkedin, FiTwitter, FiCode } from "react-icons/fi";
import { profile } from "../../data/profile";

export const socialLinks = [
    { label: "GitHub", href: profile.github, Icon: FiGithub },
    { label: "LinkedIn", href: profile.linkedin, Icon: FiLinkedin },
    { label: "X", href: profile.x, Icon: FiTwitter },
    { label: "LeetCode", href: profile.leetcode, Icon: FiCode },
    { label: "Instagram", href: profile.instagram, Icon: FiInstagram },
];

const Social = () => {
    return (
        <div className="home__social">
            {socialLinks.map(({ label, href, Icon }) => (
                <a key={label} href={href} aria-label={label} className="home__social-icon" target="_blank" rel="noreferrer">
                    <Icon />
                </a>
            ))}
        </div>
    );
}

export default Social;
