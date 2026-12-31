import { useEffect, useState } from "react";

/** True from the first time the element is on screen. threshold: how much of it must show (0 to 1). */
const useSeen = (ref, threshold = 0) => {
    const [seen, setSeen] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            setSeen(true);
            observer.disconnect();
        }, { threshold, rootMargin: "0px 0px -8% 0px" });
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, [ref, threshold]);

    return seen;
};

export default useSeen;
