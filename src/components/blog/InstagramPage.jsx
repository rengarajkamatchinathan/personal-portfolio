import React from "react";
import { FiInstagram } from "react-icons/fi";
import { profile } from "../../data/profile";

const { handle, followers, asOf } = profile.instagramCard;

/** A screenshot of the real Instagram page. Written as "::instagram" on its own line in a post. */
const InstagramPage = () => (
    <figure className="insta">
        <div className="insta__bar" aria-hidden="true">
            <i /><i /><i /><span>instagram.com/{handle}</span>
        </div>
        <picture>
            {/* Phones get a closer crop, so the text stays readable */}
            <source media="(max-width: 576px)" srcSet="/blog/instagram-small.webp" width="640" height="272" />
            <img
                src="/blog/instagram.webp"
                alt={`My Instagram page, @${handle}, with ${followers} followers`}
                width="1200"
                height="779"
            />
        </picture>
        <figcaption>
            <span><b>{followers}</b> followers, {asOf}</span>
            <a className="insta__link" href={profile.instagram} target="_blank" rel="noopener noreferrer">
                <FiInstagram aria-hidden="true" /> See my page
            </a>
        </figcaption>
    </figure>
);

export default InstagramPage;
