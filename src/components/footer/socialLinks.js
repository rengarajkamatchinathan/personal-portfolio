import { FiInstagram, FiGithub, FiLinkedin, FiTwitter, FiCode } from "react-icons/fi";
import { profile } from "../../data/profile";

export const socialLinks = [
    { label: "GitHub", href: profile.github, Icon: FiGithub },
    { label: "LinkedIn", href: profile.linkedin, Icon: FiLinkedin },
    { label: "X", href: profile.x, Icon: FiTwitter },
    { label: "LeetCode", href: profile.leetcode, Icon: FiCode },
    { label: "Instagram", href: profile.instagram, Icon: FiInstagram },
];
