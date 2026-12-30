import React, { useEffect, useState } from 'react';
import './scrollup.css';
import { HiOutlineArrowSmUp } from "react-icons/hi";

const ScrollUp = () => {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const onScroll = () => setVisible(window.scrollY >= 560);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
    <a href="#home" className={visible ? "scrollup show-scroll" : "scrollup"} aria-label="Scroll to top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0 }); }}><HiOutlineArrowSmUp className="scrollup__icon"/></a>
  );
}

export default ScrollUp;