import React, { useEffect, useRef, useState } from "react";
import "./revealHeading.css";

// Section heading whose words fade in one by one when it scrolls into view.
const RevealHeading = ({ text, className }) => {
    const ref = useRef(null);
    const [seen, setSeen] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            setSeen(true);
            observer.disconnect();
        }, { rootMargin: "0px 0px -8% 0px" });
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    return (
        <h2 ref={ref} className={`${className} reveal${seen ? " reveal--seen" : ""}`}>
            {text.split(" ").map((word, i) => (
                <React.Fragment key={i}>
                    <span style={{ animationDelay: `${i * 80}ms` }}>{word}</span>{" "}
                </React.Fragment>
            ))}
        </h2>
    );
};

export default RevealHeading;
