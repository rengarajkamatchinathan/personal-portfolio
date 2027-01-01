import React, { useLayoutEffect, useRef } from "react";
import "./folderToggle.css";

/**
 * Shows and hides the rest of a list, or links to all of it when given an href. While closed it's a folder with a few hidden items
 * (the children, up to three) peeking out. Based on Aceternity UI's Images Badge.
 */
const FolderToggle = ({ open, onToggle, href, label, children }) => {
    const ref = useRef(null);
    const wasOpen = useRef(open);

    // Closing a long list moves the button up and off the screen, so bring it back into view
    useLayoutEffect(() => {
        if (wasOpen.current && !open && ref.current.getBoundingClientRect().top < 100) {
            ref.current.scrollIntoView({ block: "center", behavior: "instant" });
        }
        wasOpen.current = open;
    }, [open]);

    if (href) {
        return (
            <a href={href} className="folder-toggle folder">
                {children}
                <span className="folder__label">{label}</span>
            </a>
        );
    }

    return (
        <button
            ref={ref}
            type="button"
            className={open ? "button folder-toggle" : "folder-toggle folder"}
            aria-expanded={open}
            onClick={onToggle}
        >
            {!open && children}
            <span className={open ? undefined : "folder__label"}>{open ? "Show fewer" : label}</span>
        </button>
    );
};

export default FolderToggle;
