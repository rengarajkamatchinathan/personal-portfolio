import React from "react";

// "/projects/web/reno-1.jpg" → "/projects/web/card/reno-1.webp"
const smallCopy = (src, folder) =>
    process.env.PUBLIC_URL + src.replace(/([^/]+)\.jpg$/, `${folder}/$1.webp`);

/**
 * Screenshot that downloads a small copy where that is sharp enough. folder is "card" or "thumb".
 * The copies come from scripts/make-small-images.py; without one, the original is shown.
 */
const ProjectImage = ({ src, folder, sizes, ...props }) => {
    const original = process.env.PUBLIC_URL + src;
    const small = smallCopy(src, folder);
    return (
        <img
            alt=""
            {...props}
            decoding="async"
            sizes={sizes}
            srcSet={sizes ? `${small} 960w, ${original} 1366w` : small}
            src={original}
            onError={(e) => e.currentTarget.removeAttribute("srcset")}
        />
    );
};

export default ProjectImage;
